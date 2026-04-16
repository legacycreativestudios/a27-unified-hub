<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use App\Models\JobListing;
use App\Models\Property;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RecommendationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $resume = $user->resumes()->where('is_primary', true)->first();

        // Use VettingService for accurate scoring and ranking
        $vettingService = app(\App\Services\VettingService::class);
        $recommendations = collect();

        // ---------------------------------------------------------
        // 1. Fetch & Score Jobs
        // ---------------------------------------------------------

        // Exclude jobs already applied to
        $appliedJobIds = JobApplication::where('applicant_id', $user->id)->pluck('job_id');

        // Base query
        $baseQuery = JobListing::with(['employer:id,name,company_name,avatar', 'categories:id,name'])
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->whereNotIn('id', $appliedJobIds);

        $jobs = collect();

        // A. Content-Based Filtering (if resume exists)
        if ($resume) {
            $skillQuery = clone $baseQuery;
            $userKeywords = $resume->skills ?? [];

            // Extract keywords form Bio/Title/CV
            $textToScan = ($resume->title.' '.$resume->bio.' '.($resume->cv_content ?? ''));
            $bioWords = explode(' ', str_replace(['/', '&', '-', ',', '.', '(', ')'], ' ', strip_tags($textToScan)));
            foreach ($bioWords as $word) {
                if (strlen(trim($word)) > 1) {
                    $userKeywords[] = trim($word);
                }
            }

            // Extract from Experience
            if (! empty($resume->experience)) {
                foreach ($resume->experience as $exp) {
                    $context = ($exp['role'] ?? '').' '.($exp['description'] ?? '');
                    $expWords = explode(' ', str_replace(['/', '&', '-', ','], ' ', $context));
                    foreach ($expWords as $word) {
                        if (strlen(trim($word)) > 1) {
                            $userKeywords[] = trim($word);
                        }
                    }
                }
            }

            $userKeywords = array_unique(array_filter($userKeywords));

            if (! empty($userKeywords)) {
                $skillQuery->where(function ($q) use ($userKeywords) {
                    foreach (array_slice($userKeywords, 0, 20) as $keyword) {
                        $q->orWhere('title', 'like', "%{$keyword}%")
                            ->orWhere('description', 'like', "%{$keyword}%")
                            ->orWhereJsonContains('screening_criteria->skills', $keyword);
                    }
                });
                $jobs = $skillQuery->take(15)->get();
            }
        }

        // B. Fallback to Random
        if ($jobs->isEmpty()) {
            $jobs = $baseQuery->inRandomOrder()->take(6)->get();
        }

        // C. Ultimate Fallback (Ignore 'applied' if empty)
        if ($jobs->isEmpty()) {
            $jobs = JobListing::with(['employer:id,name,company_name,avatar', 'categories:id,name'])
                ->where('status', 'active')
                ->where(function ($q) {
                    $q->whereNull('expires_at')
                        ->orWhere('expires_at', '>', now());
                })
                ->inRandomOrder()
                ->take(6)
                ->get();
        }

        // Score & Format Jobs
        foreach ($jobs as $job) {
            $score = 0;
            $flags = [];

            if ($resume) {
                $analysis = $vettingService->analyzeApplication($job, $resume);
                $score = $analysis['score'];
                $flags = $analysis['flags'] ?? [];
            }

            $recommendations->push([
                'type' => 'job',
                'id' => "job-{$job->id}",
                'score' => $score, // 0 if no resume
                'data' => array_merge($job->toArray(), [
                    'match_score' => $resume ? $score : null, // explicit null if no profile
                    'vetting_flags' => $flags,
                ]),
                'timestamp' => $job->created_at,
            ]);
        }

        // ---------------------------------------------------------
        // 2. Future: Properties / Services
        // ---------------------------------------------------------
        // Fetch properties (Featured or Latest)
        $properties = Property::with('media') // Assuming media relationship
            ->where('status', 'available')
            ->inRandomOrder()
            ->take(4)
            ->get();

        foreach ($properties as $property) {
            $recommendations->push([
                'type' => 'property',
                'id' => "prop-{$property->id}",
                'score' => $property->is_featured ? 80 : 50, // Higher score for featured
                'data' => [
                    'id' => $property->id,
                    'title' => $property->title,
                    'location' => $property->city.', '.$property->state,
                    'price' => $property->formatted_price ?? $property->price,
                    'type' => $property->listing_type, // sale/rent
                    'image' => $property->images[0] ?? null, // Assuming images cast
                    'beds' => $property->bedrooms,
                    'baths' => $property->bathrooms,
                ],
                'timestamp' => $property->created_at,
            ]);
        }

        // Sort by Score desc, then Date desc
        $sorted = $recommendations->sortByDesc('score')->values();

        return response()->json($sorted);
    }
}
