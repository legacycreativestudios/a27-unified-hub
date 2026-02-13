<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobListing;
use App\Models\JobApplication;
use App\Models\Placement;
use App\Models\Interview;
use App\Models\RecruitmentActivity;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AdminRecruitmentController extends Controller
{
    /**
     * Get platform-wide recruitment statistics for the admin dashboard.
     */
    public function stats(Request $request)
    {
        // Ensure admin access
        if (!$request->user() || !($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // 1. KPIs
        $activeJobsCount = JobListing::active()->count();
        $totalApplicationsCount = JobApplication::count();
        $scheduledInterviewsCount = Interview::where('scheduled_at', '>=', now())->count();

        // 2. Application Pipeline Distribution (Focused Stages)
        $pipelineStages = [
            ['label' => 'Applied', 'statuses' => ['pending']],
            ['label' => 'Screening', 'statuses' => ['reviewed', 'shortlisted']],
            ['label' => 'Interview', 'statuses' => ['interviewed']],
            ['label' => 'Offer', 'statuses' => ['offered']],
            ['label' => 'Hired', 'statuses' => ['hired']],
            ['label' => 'Rejected', 'statuses' => ['rejected']],
        ];

        $formattedPipeline = [];
        $totalApps = $totalApplicationsCount ?: 1;

        foreach ($pipelineStages as $stage) {
            $count = JobApplication::whereIn('status', $stage['statuses'])->count();
            $formattedPipeline[] = [
                'status' => $stage['label'],
                'label' => $stage['label'],
                'count' => $count,
                'percentage' => round(($count / $totalApps) * 100, 1)
            ];
        }

        // 3. Performance Trend (Last 6 Months: Jobs vs Applications)
        $last6Months = collect();
        for ($i = 5; $i >= 0; $i--) {
            $month = now()->subMonths($i);
            $last6Months->put($month->format('Y-m'), [
                'date' => $month->format('M Y'),
                'jobs' => 0,
                'applications' => 0
            ]);
        }

        $jobsTrend = JobListing::where('created_at', '>=', now()->subMonths(6))
            ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, count(*) as count")
            ->groupBy('month')
            ->get();

        $appsTrend = JobApplication::where('created_at', '>=', now()->subMonths(6))
            ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, count(*) as count")
            ->groupBy('month')
            ->get();

        foreach ($jobsTrend as $item) {
            if ($last6Months->has($item->month)) {
                $monthData = $last6Months->get($item->month);
                $monthData['jobs'] = $item->count;
                $last6Months->put($item->month, $monthData);
            }
        }

        foreach ($appsTrend as $item) {
            if ($last6Months->has($item->month)) {
                $monthData = $last6Months->get($item->month);
                $monthData['applications'] = $item->count;
                $last6Months->put($item->month, $monthData);
            }
        }

        // 4. Top Employers (by active jobs)
        $topEmployers = User::whereHas('postedJobs')
            ->withCount(['postedJobs as active_jobs_count' => function($query) {
                $query->where('status', 'active');
            }])
            ->orderByDesc('active_jobs_count')
            ->take(5)
            ->get()
            ->map(fn($user) => [
                'name' => $user->name,
                'company' => $user->company_name ?? $user->name,
                'count' => $user->active_jobs_count
            ]);

        // 5. Global Activity (Recent Recruitment Events)
        $activities = RecruitmentActivity::with(['user', 'subject'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function($activity) {
                // Construct a friendly title based on action and data
                $title = ucfirst(str_replace('_', ' ', $activity->action));
                if ($activity->data && isset($activity->data['job_title'])) {
                    $title .= ": " . $activity->data['job_title'];
                } elseif ($activity->subject && isset($activity->subject->title)) {
                    $title .= ": " . $activity->subject->title;
                }

                return [
                    'id' => $activity->id,
                    'type' => $activity->action,
                    'title' => $title,
                    'user' => $activity->user ? [
                        'name' => $activity->user->name,
                        'avatar' => $activity->user->avatar_url
                    ] : null,
                    'time' => $activity->created_at->diffForHumans(),
                ];
            });

        return response()->json([
            'kpis' => [
                ['label' => 'Active Jobs', 'value' => $activeJobsCount, 'icon' => 'Briefcase', 'trend' => '+5%'],
                ['label' => 'Total Applications', 'value' => $totalApplicationsCount, 'icon' => 'TrendingUp'],
                ['label' => 'Interviews', 'value' => $scheduledInterviewsCount, 'icon' => 'Users'],
            ],
            'pipeline' => $formattedPipeline,
            'trends' => $last6Months->values(),
            'top_employers' => $topEmployers,
            'activities' => $activities,
            'pending_actions' => $this->getPendingActionsData(),
        ]);
    }

    /**
     * Internal helper to fetch pending recruitment actions.
     */
    private function getPendingActionsData()
    {
        $actions = [];

        // 1. Pending Job Reviews
        $pendingJobs = JobListing::with('employer:id,name,company_name')
            ->where('status', 'pending')
            ->orderBy('created_at', 'asc')
            ->limit(5)
            ->get();

        foreach ($pendingJobs as $job) {
            $actions[] = [
                'id' => 'job_review_' . $job->id,
                'type' => 'job_approval',
                'priority' => 'critical',
                'title' => 'Review Job Listing',
                'description' => "{$job->title} by " . ($job->employer->company_name ?? $job->employer->name),
                'count' => null,
                'link' => "/dashboard/admin/jobs?status=pending&id={$job->id}",
                'icon' => 'briefcase',
                'color' => 'blue',
                'created_at' => $job->created_at->diffForHumans(),
            ];
        }

        // 2. Company Vetting (Users requesting company status)
        $pendingUpgrades = User::where('verification_status', 'pending')
            ->orderBy('created_at', 'asc')
            ->limit(5)
            ->get();

        foreach ($pendingUpgrades as $user) {
            $actions[] = [
                'id' => 'company_vetting_' . $user->id,
                'type' => 'company_verification',
                'priority' => 'high',
                'title' => 'Company Verification',
                'description' => "Vetting request from {$user->name} ({$user->email})",
                'count' => null,
                'link' => "/dashboard/admin/users?verification_status=pending&id={$user->id}",
                'icon' => 'shield-check',
                'color' => 'emerald',
                'created_at' => $user->created_at->diffForHumans(),
            ];
        }

        // 3. Flagged/Reported Content (Critical Safety)
        $flags = \App\Models\JobReport::with('job', 'reporter')
            ->where('status', 'pending')
            ->orderBy('created_at', 'asc')
            ->limit(5)
            ->get();

        foreach ($flags as $report) {
            $actions[] = [
                'id' => 'job_report_' . $report->id,
                'type' => 'safety_alert',
                'priority' => 'critical',
                'title' => 'Job Flagged: ' . ($report->reason ?? 'Spam/Scam'),
                'description' => "Report on '{$report->job->title}' by {$report->reporter->name}",
                'count' => null,
                'link' => "/dashboard/admin/jobs/reports?id={$report->id}",
                'icon' => 'alert',
                'color' => 'red',
                'created_at' => $report->created_at->diffForHumans(),
            ];
        }

        // 4. Application Oversight (High Volume)
        $unreviewedCount = JobApplication::where('status', 'pending')->count();
        if ($unreviewedCount > 0) {
            $actions[] = [
                'id' => 'app_oversight_summary',
                'type' => 'oversight',
                'priority' => $unreviewedCount > 50 ? 'high' : 'medium',
                'title' => 'Unprocessed Applications',
                'description' => "There are {$unreviewedCount} applications awaiting initial review.",
                'count' => $unreviewedCount,
                'link' => "/dashboard/admin/applications?status=pending",
                'icon' => 'users',
                'color' => 'blue',
                'created_at' => 'Real-time',
            ];
        }

        return $actions;
    }

    /**
     * Public endpoint for pending actions if needed separately.
     */
    public function pendingActions(Request $request): \Illuminate\Http\JsonResponse
    {
        if (!$request->user() || !($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($this->getPendingActionsData());
    }
}
