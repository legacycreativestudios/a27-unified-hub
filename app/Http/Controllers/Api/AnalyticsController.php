<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PageView;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AnalyticsController extends Controller
{
    /**
     * Analytics overview: total views, unique visitors, top pages, views over time.
     */
    public function overview(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $days = (int) $request->query('days', 30);
        $since = Carbon::now()->subDays($days);

        // Total views in period
        $totalViews = PageView::where('created_at', '>=', $since)->count();

        // Unique visitors (unique IP hashes)
        $uniqueVisitors = PageView::where('created_at', '>=', $since)
            ->distinct('ip_hash')
            ->count('ip_hash');

        // Views today
        $todayViews = PageView::whereDate('created_at', Carbon::today())->count();

        // Top pages (limit 15)
        $topPages = PageView::where('created_at', '>=', $since)
            ->select('path', DB::raw('COUNT(*) as views'))
            ->groupBy('path')
            ->orderByDesc('views')
            ->limit(15)
            ->get();

        // Views by day (for chart)
        $viewsByDay = PageView::where('created_at', '>=', $since)
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('COUNT(*) as views'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Device breakdown
        $deviceBreakdown = PageView::where('created_at', '>=', $since)
            ->select('device_type', DB::raw('COUNT(*) as count'))
            ->whereNotNull('device_type')
            ->groupBy('device_type')
            ->orderByDesc('count')
            ->get();

        // Top referrers
        $referrers = PageView::where('created_at', '>=', $since)
            ->whereNotNull('referrer')
            ->where('referrer', '!=', '')
            ->select('referrer', DB::raw('COUNT(*) as count'))
            ->groupBy('referrer')
            ->orderByDesc('count')
            ->limit(10)
            ->get()
            ->map(function ($r) {
                // Extract domain from referrer URL
                $parsed = parse_url($r->referrer);
                return [
                    'referrer' => $parsed['host'] ?? $r->referrer,
                    'full_url' => $r->referrer,
                    'count'    => $r->count,
                ];
            });

        return response()->json([
            'total_views'      => $totalViews,
            'unique_visitors'  => $uniqueVisitors,
            'today_views'      => $todayViews,
            'top_pages'        => $topPages,
            'views_by_day'     => $viewsByDay,
            'device_breakdown' => $deviceBreakdown,
            'referrers'        => $referrers,
            'period_days'      => $days,
        ]);
    }

    private function authorizeAdmin(Request $request): void
    {
        $user = $request->user();
        if (!$user || !$user->isAdmin()) {
            abort(403, 'Unauthorized.');
        }
    }
}
