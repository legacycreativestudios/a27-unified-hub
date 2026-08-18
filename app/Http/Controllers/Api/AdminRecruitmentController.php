<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Interview;
use App\Models\JobApplication;
use App\Models\JobListing;
use App\Models\RecruitmentActivity;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AdminRecruitmentController extends Controller
{
    /**
     * Get platform-wide recruitment statistics for the admin dashboard.
     */
    public function stats(Request $request)
    {
        // Ensure admin access
        if (! $request->user() || ! ($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $queueRequested = $request->query('queue');

        // 1. Summary, Trends & KPIs (Cached for 10 minutes)
        $summaryData = Cache::remember('admin_recruitment_summary_stats', 600, function () {
            $activeJobsCount = JobListing::active()->count();

            // Re-calculate pipeline stages efficiently
            $rawPipeline = JobApplication::selectRaw('status, count(*) as count')
                ->whereIn('status', ['pending', 'reviewed', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected'])
                ->groupBy('status')
                ->pluck('count', 'status');

            $pipelineMapping = [
                ['label' => 'Applied', 'statuses' => ['pending']],
                ['label' => 'Screening', 'statuses' => ['reviewed', 'shortlisted']],
                ['label' => 'Interview', 'statuses' => ['interviewed']],
                ['label' => 'Offer', 'statuses' => ['offered']],
                ['label' => 'Hired', 'statuses' => ['hired']],
                ['label' => 'Rejected', 'statuses' => ['rejected']],
            ];

            $totalApps = JobApplication::count() ?: 1;
            $formattedPipeline = [];

            foreach ($pipelineMapping as $stage) {
                $count = 0;
                foreach ($stage['statuses'] as $status) {
                    $count += $rawPipeline->get($status, 0);
                }
                $formattedPipeline[] = [
                    'status' => $stage['label'],
                    'label' => $stage['label'],
                    'count' => $count,
                    'percentage' => round(($count / $totalApps) * 100, 1),
                ];
            }

            // Performance Trend
            $last6Months = collect();
            for ($i = 5; $i >= 0; $i--) {
                $month = now()->subMonths($i);
                $last6Months->put($month->format('Y-m'), [
                    'date' => $month->format('M Y'),
                    'jobs' => 0,
                    'applications' => 0,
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

            // Top Employers
            $topEmployers = User::whereHas('postedJobs')
                ->whereNotIn('role', ['admin', 'staff'])
                ->withCount(['postedJobs as active_jobs_count' => function ($query) {
                    $query->where('status', 'active');
                }])
                ->orderByDesc('active_jobs_count')
                ->take(5)
                ->get()
                ->map(fn ($user) => [
                    'name' => $user->name,
                    'company' => $user->company_name ?? $user->name,
                    'count' => $user->active_jobs_count,
                ]);

            return [
                'kpis' => [
                    'active_jobs' => $activeJobsCount,
                    'total_applications' => $totalApps,
                    'new_applications' => JobApplication::where('status', 'pending')->count(),
                    'scheduled_interviews' => Interview::where('scheduled_at', '>=', now())->count(),
                    'new_interviews' => Interview::where('created_at', '>=', now()->subDays(7))->count(),
                    'hired_candidates' => JobApplication::where('status', 'hired')->count(),
                    'safety_alerts' => \App\Models\JobReport::where('status', 'pending')->count(),
                ],
                'pipeline' => $formattedPipeline,
                'trends' => $last6Months->values(),
                'top_employers' => $topEmployers,
                'counts' => [
                    'pending_jobs' => JobListing::where('status', 'pending')->count(),
                    'vetting_needed' => $rawPipeline->get('pending', 0),
                    'safety_alerts' => \App\Models\JobReport::where('status', 'pending')->count(),
                    'total_active' => $activeJobsCount,
                ],
            ];
        });

        // 2. Global Activity (Always live, small query)
        $activities = RecruitmentActivity::with(['user', 'subject'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($activity) {
                $title = ucfirst(str_replace('_', ' ', $activity->action));
                if ($activity->data && isset($activity->data['job_title'])) {
                    $title .= ': '.$activity->data['job_title'];
                } elseif ($activity->subject && isset($activity->subject->title)) {
                    $title .= ': '.$activity->subject->title;
                }

                return [
                    'id' => $activity->id,
                    'type' => $activity->action,
                    'title' => $title,
                    'user' => $activity->user ? [
                        'name' => $activity->user->name,
                        'avatar' => $activity->user->avatar,
                    ] : null,
                    'time' => $activity->created_at->diffForHumans(),
                ];
            });

        // 3. Lazy Load Queues
        $queues = [];

        // If no queue requested, we only return summary + safety/pending (usually small)
        // If a specific queue requested, we only return that one
        if (! $queueRequested || $queueRequested === 'jobs') {
            $queues['jobs'] = $this->getAllJobsList($request);
        }

        if (! $queueRequested || $queueRequested === 'applications') {
            $queues['applications'] = $this->getAllApplicationsList($request);
        }

        if (! $queueRequested || $queueRequested === 'pending') {
            $queues['pending'] = $this->getPendingJobsList($request);
        }

        if (! $queueRequested || $queueRequested === 'safety') {
            $queues['safety'] = $this->getSafetyQueueList($request);
        }

        $response = [
            'summary' => $summaryData['counts'],
            'kpis' => $summaryData['kpis'] ?? [],
            'pipeline' => $summaryData['pipeline'] ?? [],
            'trends' => $summaryData['trends'] ?? [],
            'top_employers' => $summaryData['top_employers'] ?? [],
            'activities' => $activities,
            'queues' => $queues,
        ];

        if ($request->query('debug') === 'true') {
            DB::enableQueryLog();
            if ($queueRequested === 'applications') {
                $this->getAllApplicationsList($request);
            } elseif ($queueRequested === 'pending') {
                $this->getPendingJobsList($request);
            } elseif ($queueRequested === 'safety') {
                $this->getSafetyQueueList($request);
            } else {
                $this->getAllJobsList($request);
            }
            $response['debug_queries'] = DB::getQueryLog();
        }

        return response()->json($response);
    }

    private function getPendingJobsList($request = null)
    {
        return JobListing::with('employer:id,name,company_name,role')
            ->where('status', 'pending')
            ->when($request?->query('search'), function ($q, $search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'LIKE', "%{$search}%")
                        ->orWhere('description', 'LIKE', "%{$search}%")
                        ->orWhere('location', 'LIKE', "%{$search}%")
                        ->orWhere('city', 'LIKE', "%{$search}%")
                        ->orWhere('state', 'LIKE', "%{$search}%")
                        ->orWhereHas('employer', function ($e) use ($search) {
                            $e->where('company_name', 'LIKE', "%{$search}%")
                                ->orWhere('name', 'LIKE', "%{$search}%")
                                ->orWhere('email', 'LIKE', "%{$search}%");
                        });
                });
            })
            ->latest()
            ->get()
            ->map(fn ($job) => [
                'id' => $job->id,
                'title' => $job->title,
                'employer' => $job->employer?->company_name ?? $job->employer?->name ?? 'Unknown Employer',
                'is_internal' => $job->employer && in_array($job->employer->role, ['admin', 'staff']),
                'created_at' => $job->created_at->diffForHumans(),
            ]);
    }

    private function getVettingQueueList()
    {
        return JobApplication::with(['applicant:id,name,avatar', 'job:id,title'])
            ->where('status', 'pending')
            ->latest()
            ->limit(20)
            ->get()
            ->map(fn ($app) => [
                'id' => $app->id,
                'applicant' => $app->applicant?->name ?? 'Deleted User',
                'avatar' => $app->applicant?->avatar,
                'job' => $app->job?->title ?? 'Deleted Job',
                'created_at' => $app->created_at->diffForHumans(),
            ]);
    }

    private function getSafetyQueueList($request = null)
    {
        return \App\Models\JobReport::with(['job:id,title', 'reporter:id,name'])
            ->where('status', 'pending')
            ->when($request?->query('search'), function ($q, $search) {
                $q->where(function ($sub) use ($search) {
                    $sub->whereHas('job', function ($query) use ($search) {
                        $query->where('title', 'LIKE', "%{$search}%");
                    })->orWhereHas('reporter', function ($query) use ($search) {
                        $query->where('name', 'LIKE', "%{$search}%")
                            ->orWhere('email', 'LIKE', "%{$search}%");
                    })->orWhere('reason', 'LIKE', "%{$search}%");
                });
            })
            ->latest()
            ->get()
            ->map(fn ($report) => [
                'id' => $report->id,
                'reason' => $report->reason,
                'job' => $report->job?->title ?? 'Deleted Job',
                'reporter' => $report->reporter?->name ?? 'System',
                'created_at' => $report->created_at->diffForHumans(),
            ]);
    }

    private function getAllJobsList($request = null)
    {
        $status = $request ? ($request->query('status') ?: $request->query('job_status')) : 'all';
        $type = $request ? ($request->query('type') ?: $request->query('job_type')) : 'all';
        $scope = $request ? $request->query('scope', 'all') : 'all';

        $query = JobListing::with('employer:id,name,company_name,role')
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($type && $type !== 'all', fn ($q) => $q->where('job_type', $type))
            ->when($request?->query('search'), function ($q, $search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'LIKE', "%{$search}%")
                        ->orWhere('description', 'LIKE', "%{$search}%")
                        ->orWhere('location', 'LIKE', "%{$search}%")
                        ->orWhere('city', 'LIKE', "%{$search}%")
                        ->orWhere('state', 'LIKE', "%{$search}%")
                        ->orWhere('must_have_skills', 'LIKE', "%{$search}%")
                        ->orWhereHas('employer', function ($e) use ($search) {
                            $e->where('company_name', 'LIKE', "%{$search}%")
                                ->orWhere('name', 'LIKE', "%{$search}%")
                                ->orWhere('email', 'LIKE', "%{$search}%");
                        });
                });
            })
            ->when($scope === 'platform', fn ($q) => $q->management())
            ->when($scope === 'external', fn ($q) => $q->external())
            ->latest();

        if ($request && $request->query('paginate') === 'true') {
            return $query->paginate($request->query('per_page', 20))->through(fn ($job) => [
                'id' => $job->id,
                'title' => $job->title,
                'employer' => $job->employer?->company_name ?? $job->employer?->name ?? 'Unknown Employer',
                'is_internal' => $job->employer && in_array($job->employer->role, ['admin', 'staff']),
                'status' => $job->status,
                'created_at' => $job->created_at->diffForHumans(),
                'is_featured' => $job->is_featured,
            ]);
        }

        return $query->limit(100)->get()->map(fn ($job) => [
            'id' => $job->id,
            'title' => $job->title,
            'employer' => $job->employer?->company_name ?? $job->employer?->name ?? 'Unknown Employer',
            'is_internal' => $job->employer && in_array($job->employer->role, ['admin', 'staff']),
            'status' => $job->status,
            'created_at' => $job->created_at->diffForHumans(),
            'is_featured' => $job->is_featured,
        ]);
    }

    private function getAllApplicationsList($request = null)
    {
        $status = $request ? ($request->query('status') ?: $request->query('app_status')) : 'all';
        $scope = $request ? $request->query('scope', 'all') : 'all';

        $query = JobApplication::with(['applicant:id,name,avatar', 'job:id,title,employer_id', 'job.employer:id,role'])
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($request?->query('search'), function ($q, $search) {
                $q->where(function ($sub) use ($search) {
                    $sub->whereHas('applicant', function ($a) use ($search) {
                        $a->where('name', 'LIKE', "%{$search}%")
                            ->orWhere('email', 'LIKE', "%{$search}%")
                            ->orWhere('phone', 'LIKE', "%{$search}%");
                    })->orWhereHas('job', function ($j) use ($search) {
                        $j->where('title', 'LIKE', "%{$search}%")
                            ->orWhereHas('employer', function ($e) use ($search) {
                                $e->where('company_name', 'LIKE', "%{$search}%")
                                    ->orWhere('name', 'LIKE', "%{$search}%");
                            });
                    })->orWhere('status', 'LIKE', "%{$search}%");
                });
            })
            ->when($scope === 'platform', function ($q) {
                $q->whereHas('job', fn ($j) => $j->management());
            })
            ->when($scope === 'external', function ($q) {
                $q->whereHas('job', fn ($j) => $j->external());
            })
            ->latest();

        if ($request && $request->query('paginate') === 'true') {
            return $query->paginate($request->query('per_page', 20))->through(fn ($app) => [
                'id' => $app->id,
                'applicant' => $app->applicant?->name ?? 'Deleted User',
                'avatar' => $app->applicant?->avatar,
                'job' => $app->job?->title ?? 'Deleted Job',
                'status' => $app->status,
                'created_at' => $app->created_at->diffForHumans(),
                'match_score' => $app->match_score,
                'screening_score' => $app->screening_score,
                'admin_viewed_at' => $app->admin_viewed_at,
                'employer_viewed_at' => $app->employer_viewed_at,
                'is_manageable' => $app->job && $app->job->employer && in_array($app->job->employer->role, ['admin', 'staff']),
            ]);
        }

        return $query->limit(100)->get()->map(fn ($app) => [
            'id' => $app->id,
            'applicant' => $app->applicant?->name ?? 'Deleted User',
            'avatar' => $app->applicant?->avatar,
            'job' => $app->job?->title ?? 'Deleted Job',
            'status' => $app->status,
            'created_at' => $app->created_at->diffForHumans(),
            'match_score' => $app->match_score,
            'screening_score' => $app->screening_score,
            'admin_viewed_at' => $app->admin_viewed_at,
            'employer_viewed_at' => $app->employer_viewed_at,
            'is_manageable' => $app->job && $app->job->employer && in_array($app->job->employer->role, ['admin', 'staff']),
        ]);
    }

    /**
     * Export recruitment data as CSV.
     */
    public function export(Request $request)
    {
        if (! $request->user() || ! ($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $type = $request->query('type', 'jobs'); // 'jobs' or 'applications'

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="recruitment_'.$type.'_'.now()->format('YmdHis').'.csv"',
        ];

        $callback = function () use ($type, $request) {
            $file = fopen('php://output', 'w');

            if ($type === 'jobs') {
                fputcsv($file, ['ID', 'Title', 'Employer', 'Status', 'Type', 'Salary Min', 'Salary Max', 'Created At']);

                $query = JobListing::with('employer:id,name,company_name')
                    ->when($request->query('job_status'), fn ($q, $s) => $q->where('status', $s))
                    ->when($request->query('search'), function ($q, $search) {
                        $q->where('title', 'like', "%{$search}%")
                            ->orWhereHas('employer', fn ($e) => $e->where('company_name', 'like', "%{$search}%"));
                    })
                    ->when($request->query('scope') === 'platform', fn ($q) => $q->management())
                    ->when($request->query('scope') === 'external', fn ($q) => $q->external());

                $query->chunk(100, function ($jobs) use ($file) {
                    foreach ($jobs as $job) {
                        fputcsv($file, [
                            $job->id,
                            $job->title,
                            $job->employer->company_name ?? $job->employer->name,
                            $job->status,
                            $job->job_type,
                            $job->salary_min,
                            $job->salary_max,
                            $job->created_at->format('Y-m-d'),
                        ]);
                    }
                });
            } else {
                fputcsv($file, ['ID', 'Applicant', 'Job Title', 'Status', 'Match Score', 'Screening Score', 'Applied At']);

                $query = JobApplication::with(['applicant:id,name', 'job:id,title'])
                    ->when($request->query('app_status'), fn ($q, $s) => $q->where('status', $s))
                    ->when($request->query('search'), function ($q, $search) {
                        $q->whereHas('applicant', fn ($a) => $a->where('name', 'like', "%{$search}%"))
                            ->orWhereHas('job', fn ($j) => $j->where('title', 'like', "%{$search}%"));
                    })
                    ->when($request->query('scope') === 'platform', fn ($q) => $q->whereHas('job', fn ($j) => $j->management()))
                    ->when($request->query('scope') === 'external', fn ($q) => $q->whereHas('job', fn ($j) => $j->external()));

                $query->chunk(100, function ($apps) use ($file) {
                    foreach ($apps as $app) {
                        fputcsv($file, [
                            $app->id,
                            $app->applicant->name,
                            $app->job->title ?? 'N/A',
                            $app->status,
                            $app->match_score,
                            $app->screening_score,
                            $app->created_at->format('Y-m-d'),
                        ]);
                    }
                });
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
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
                'id' => 'job_review_'.$job->id,
                'type' => 'job_approval',
                'priority' => 'critical',
                'title' => 'Review Job Listing',
                'description' => "{$job->title} by ".($job->employer->company_name ?? $job->employer->name),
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
                'id' => 'company_vetting_'.$user->id,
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
                'id' => 'job_report_'.$report->id,
                'type' => 'safety_alert',
                'priority' => 'critical',
                'title' => 'Job Flagged: '.($report->reason ?? 'Spam/Scam'),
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
                'link' => '/dashboard/admin/applications?status=pending',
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
        if (! $request->user() || ! ($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($this->getPendingActionsData());
    }

    /**
     * Resolve a job safety report.
     */
    public function resolveReport(Request $request, $id)
    {
        // Ensure admin or staff access
        if (! $request->user() || ! ($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $report = \App\Models\JobReport::findOrFail($id);
        $report->update(['status' => 'resolved']);

        return response()->json(['message' => 'Report resolved successfully']);
    }
}
