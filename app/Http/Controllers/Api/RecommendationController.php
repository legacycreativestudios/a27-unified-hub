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

        // A. Tiered Matching (if resume exists)
        if ($resume) {
            $userKeywords = $this->extractKeywords($resume);
            $industryId = $resume->job_industry_id;
            $categoryIds = $resume->job_category_ids ?? [];

            // Tier 1: Industry + Keywords
            if ($industryId) {
                $tier1 = (clone $baseQuery)->where('job_industry_id', $industryId);
                if (! empty($userKeywords)) {
                    $tier1->where(function ($q) use ($userKeywords) {
                        foreach (array_slice($userKeywords, 0, 10) as $keyword) {
                            $q->orWhere('title', 'like', "%{$keyword}%");
                        }
                    });
                }
                $jobs = $jobs->merge($tier1->take(10)->get());
            }

            // Tier 2: Industry Only (if still need more)
            if ($jobs->count() < 10 && $industryId) {
                $tier2 = (clone $baseQuery)->where('job_industry_id', $industryId)
                    ->whereNotIn('id', $jobs->pluck('id'));
                $jobs = $jobs->merge($tier2->take(10 - $jobs->count())->get());
            }

            // Tier 3: Category or Keywords (Fallback for specific profile)
            if ($jobs->count() < 15) {
                $tier3 = clone $baseQuery;
                $tier3->where(function ($q) use ($categoryIds, $userKeywords) {
                    if (! empty($categoryIds)) {
                        $q->orWhereHas('categories', function ($cq) use ($categoryIds) {
                            $cq->whereIn('job_categories.id', $categoryIds);
                        });
                    }
                    if (! empty($userKeywords)) {
                        foreach (array_slice($userKeywords, 0, 10) as $keyword) {
                            $q->orWhere('title', 'like', "%{$keyword}%");
                        }
                    }
                })->whereNotIn('id', $jobs->pluck('id'));
                
                $jobs = $jobs->merge($tier3->take(15 - $jobs->count())->get());
            }
        }

        // B. Fallback for new/empty profiles (Random within categories if any, else random)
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

    protected function extractKeywords($resume): array
    {
        $keywords = $resume->skills ?? [];
        if (is_string($keywords)) {
            $keywords = array_map('trim', explode(',', $keywords));
        }

        // Extract keywords form Bio/Title/CV
        $textToScan = ($resume->title.' '.$resume->bio.' '.($resume->cv_content ?? ''));
        
        // Add experience context
        if (! empty($resume->experience)) {
            foreach ($resume->experience as $exp) {
                $textToScan .= ' '.($exp['role'] ?? '').' '.($exp['description'] ?? '');
            }
        }

        $words = explode(' ', str_replace(['/', '&', '-', ',', '.', '(', ')', "\n", "\r"], ' ', strip_tags($textToScan)));
        
        $stopWords = ['to', 'the', 'and', 'a', 'in', 'is', 'it', 'you', 'that', 'he', 'was', 'for', 'on', 'are', 'with', 'as', 'I', 'his', 'they', 'be', 'at', 'one', 'have', 'this', 'from', 'or', 'had', 'by', 'hot', 'word', 'but', 'some', 'what', 'there', 'we', 'can', 'out', 'other', 'were', 'all', 'your', 'when', 'up', 'use', 'how', 'said', 'an', 'each', 'she', 'excellent', 'strong', 'good', 'skilled', 'highly', 'motivated'];

        foreach ($words as $word) {
            $word = strtolower(trim($word));
            if (strlen($word) > 2 && ! in_array($word, $stopWords) && ! is_numeric($word)) {
                $keywords[] = $word;
            }
        }

        return array_unique(array_filter($keywords));
    }
}

