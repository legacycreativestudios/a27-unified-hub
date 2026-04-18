<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\PropertyInquiry;
use App\Models\PropertyViewing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;

class RealEstateDashboardController extends Controller
{
    /**
     * Get statistics and data for the user real estate dashboard.
     */
    public function userStats(Request $request): JsonResponse
    {
        $user = Auth::user();
        if (! $user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $cacheKey = "user_real_estate_stats_{$user->id}";

        $data = Cache::remember($cacheKey, 300, function () use ($user) {
            // Consolidated counts for stats
            $viewingCount = PropertyViewing::where('user_id', $user->id)->count();
            $inquiryCount = PropertyInquiry::where('user_id', $user->id)->count();
            $savedCount = $user->savedProperties()->count();

            $stats = [
                'saved' => $savedCount,
                'viewings' => $viewingCount,
                'inquiries' => $inquiryCount,
            ];

            // Recent Inquiries with relationships
            $recentActivities = PropertyInquiry::with('property')
                ->where('user_id', $user->id)
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($inquiry) {
                    return [
                        'id' => $inquiry->id,
                        'title' => $this->getActivityTitle($inquiry),
                        'description' => 'Property: '.($inquiry->property->title ?? 'Deleted Property'),
                        'time' => $inquiry->created_at->diffForHumans(),
                        'status' => $inquiry->status,
                    ];
                });

            // Featured/Recommended
            $recommendedQuery = Property::where('status', 'available');

            if ($user->city) {
                $recommendedQuery->where('city', $user->city);
            }

            // Optimization: Use seeded random order to allow DB caching for the day
            $recommended = $recommendedQuery->inRandomOrder(crc32(today()->toDateString()))
                ->take(5)
                ->get(['id', 'title', 'price', 'listing_type', 'city', 'state', 'images', 'bedrooms', 'bathrooms', 'slug']);

            return [
                'stats' => $stats,
                'recent_activities' => $recentActivities,
                'recommended' => $recommended,
            ];
        });

        return response()->json($data);
    }

    private function getActivityTitle($inquiry)
    {
        return match ($inquiry->status) {
            'pending' => 'Inquiry Sent',
            'responded' => 'Agent Responded',
            'scheduled' => 'Viewing Scheduled',
            'closed' => 'Inquiry Closed',
            'viewing_requested' => 'Viewing Requested',
            default => 'Inquiry Updated',
        };
    }
}
