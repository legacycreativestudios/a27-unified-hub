<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Interview;
use App\Models\JobApplication;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;

class RecruitmentDashboardController extends Controller
{
    /**
     * Get statistics and data for the employer dashboard.
     */
    public function employerStats(Request $request)
    {
        $user = Auth::user();
        if (! $user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        if (! $user->isCompany() && ! $user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Cache employer stats for 5 minutes, specific to filters
        $jobStatus = $request->query('job_status', 'all');
        $appStatus = $request->query('app_status', 'all');
        $search = $request->query('search', '');
        $cacheKey = "user_{$user->id}_recruitment_employer_stats_{$jobStatus}_{$appStatus}_{$search}";

        return Cache::remember($cacheKey, 300, function () use ($user, $request) {
            // Get Employer's Job IDs (Using for subqueries)
            $jobQuery = \App\Models\JobListing::where('employer_id', $user->id);

            // 1. KPIs Consolidated
            $kpiStats = JobApplication::selectRaw("
                count(*) as total_apps,
                count(case when status = 'hired' then 1 end) as hired
            ")->whereIn('job_id', function($q) use ($user) {
                $q->select('id')->from('job_listings')->where('employer_id', $user->id);
            })->first();

            $activeJobs = (clone $jobQuery)->where('status', 'active')->count();
            
            $interviews = Interview::whereHas('application', fn ($q) => 
                $q->whereIn('job_id', function($sq) use ($user) {
                    $sq->select('id')->from('job_listings')->where('employer_id', $user->id);
                })
            )->where('status', 'scheduled')->count();

            // 2. Pipeline Summary Consolidated
            $pipelineCounts = JobApplication::selectRaw("status, count(*) as count")
                ->whereIn('job_id', function($q) use ($user) {
                    $q->select('id')->from('job_listings')->where('employer_id', $user->id);
                })
                ->groupBy('status')
                ->pluck('count', 'status');

            $pipeline = [
                'pending' => $pipelineCounts['pending'] ?? 0,
                'reviewed' => $pipelineCounts['reviewed'] ?? 0,
                'shortlisted' => $pipelineCounts['shortlisted'] ?? 0,
                'interviewed' => ($pipelineCounts['interviewed'] ?? 0) + ($pipelineCounts['offered'] ?? 0),
                'hired' => $pipelineCounts['hired'] ?? 0,
                'rejected' => $pipelineCounts['rejected'] ?? 0,
            ];

            // 3. Application Trend (Last 30 Days)
            $trend = JobApplication::whereIn('job_id', function($q) use ($user) {
                    $q->select('id')->from('job_listings')->where('employer_id', $user->id);
                })
                ->where('created_at', '>=', now()->subDays(30))
                ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
                ->groupBy('date')
                ->orderBy('date')
                ->get()
                ->map(fn ($item) => ['date' => $item->date, 'count' => $item->count]);

            // Fill in missing dates for the chart
            $chartData = [];
            for ($i = 29; $i >= 0; $i--) {
                $date = now()->subDays($i)->format('Y-m-d');
                $found = $trend->firstWhere('date', $date);
                $chartData[] = [
                    'date' => \Carbon\Carbon::parse($date)->format('M d'),
                    'applications' => $found ? $found['count'] : 0,
                ];
            }

            // 4. Upcoming Interviews
            $upcomingInterviews = Interview::with(['application.applicant', 'application.job:id,title'])
                ->whereHas('application', fn ($q) => 
                    $q->whereIn('job_id', function($sq) use ($user) {
                        $sq->select('id')->from('job_listings')->where('employer_id', $user->id);
                    })
                )
                ->where('scheduled_at', '>=', now())
                ->orderBy('scheduled_at')
                ->take(5)
                ->get();

            // 5. Recent Activity (Latest Applications for now)
            $activities = JobApplication::with(['applicant', 'job:id,title'])
                ->whereIn('job_id', function($q) use ($user) {
                    $q->select('id')->from('job_listings')->where('employer_id', $user->id);
                })
                ->orderByDesc('created_at')
                ->take(5)
                ->get()
                ->map(function ($app) {
                    return [
                        'id' => $app->id,
                        'type' => 'application',
                        'title' => 'New Application',
                        'description' => "{$app->applicant->name} applied for {$app->job->title}",
                        'time' => $app->created_at->diffForHumans(),
                        'user' => $app->applicant,
                    ];
                });

            return [
                'kpis' => [
                    'active_jobs' => $activeJobs,
                    'total_applications' => $kpiStats->total_apps ?? 0,
                    'interviews_scheduled' => $interviews,
                    'hired_candidates' => $kpiStats->hired ?? 0,
                    'safety_alerts' => \App\Models\JobReport::whereIn('job_id', function($q) use ($user) {
                        $q->select('id')->from('job_listings')->where('employer_id', $user->id);
                    })->where('status', 'pending')->count(),
                ],
                'queues' => [
                    'jobs' => \App\Models\JobListing::where('employer_id', $user->id)
                        ->when($request->query('job_status'), function ($q, $status) {
                            return $status === 'all' ? $q : $q->where('status', $status);
                        })
                        ->when($request->query('search'), function ($q, $search) {
                            $q->where(function ($sub) use ($search) {
                                $sub->where('title', 'LIKE', "%{$search}%")
                                    ->orWhere('description', 'LIKE', "%{$search}%")
                                    ->orWhere('location', 'LIKE', "%{$search}%");
                            });
                        })
                        ->latest()
                        ->limit(100)
                        ->get()
                        ->map(fn ($job) => [
                            'id' => $job->id,
                            'title' => $job->title,
                            'status' => $job->status,
                            'created_at' => $job->created_at->diffForHumans(),
                            'is_featured' => $job->is_featured,
                        ]),
                    'applications' => JobApplication::with(['applicant:id,name,avatar', 'job:id,title'])
                        ->whereIn('job_id', function($q) use ($user) {
                            $q->select('id')->from('job_listings')->where('employer_id', $user->id);
                        })
                        ->when($request->query('app_status'), function ($q, $status) {
                            return $status === 'all' ? $q : $q->where('status', $status);
                        })
                        ->when($request->query('search'), function ($q, $search) {
                            $q->where(function ($sub) use ($search) {
                                $sub->whereHas('applicant', fn ($a) => $a->where('name', 'LIKE', "%{$search}%"))
                                    ->orWhereHas('job', fn ($j) => $j->where('title', 'LIKE', "%{$search}%"));
                            });
                        })
                        ->latest()
                        ->limit(100)
                        ->get()
                        ->map(fn ($app) => [
                            'id' => $app->id,
                            'applicant' => $app->applicant->name,
                            'avatar' => $app->applicant->avatar_url,
                            'job' => $app->job->title,
                            'status' => $app->status,
                            'created_at' => $app->created_at->diffForHumans(),
                            'match_score' => $app->match_score,
                            'screening_score' => $app->screening_score,
                            'admin_viewed_at' => $app->admin_viewed_at,
                            'employer_viewed_at' => $app->employer_viewed_at,
                        ]),
                    'pending' => \App\Models\JobListing::where('employer_id', $user->id)
                        ->where('status', 'pending')
                        ->latest()
                        ->get()
                        ->map(fn ($job) => [
                            'id' => $job->id,
                            'title' => $job->title,
                            'created_at' => $job->created_at->diffForHumans(),
                        ]),
                    'interviews' => Interview::with(['application.applicant', 'application.job:id,title'])
                        ->whereHas('application', fn ($q) => 
                            $q->whereIn('job_id', function($sq) use ($user) {
                                $sq->select('id')->from('job_listings')->where('employer_id', $user->id);
                            })
                        )
                        ->orderByDesc('scheduled_at')
                        ->limit(50)
                        ->get()
                        ->map(fn ($int) => [
                            'id' => $int->id,
                            'applicant' => $int->application->applicant->name,
                            'job' => $int->application->job->title,
                            'scheduled_at' => $int->scheduled_at->diffForHumans(),
                            'status' => $int->status,
                        ]),
                    'safety' => \App\Models\JobReport::with(['job:id,title'])
                        ->whereIn('job_id', function($q) use ($user) {
                            $q->select('id')->from('job_listings')->where('employer_id', $user->id);
                        })
                        ->when($request->query('search'), function ($q, $search) {
                            $q->where(function ($sub) use ($search) {
                                $sub->whereHas('job', fn ($j) => $j->where('title', 'LIKE', "%{$search}%"))
                                    ->orWhere('reason', 'LIKE', "%{$search}%");
                            });
                        })
                        ->latest()
                        ->get()
                        ->map(fn ($report) => [
                            'id' => $report->id,
                            'reason' => $report->reason,
                            'description' => $report->description,
                            'job' => $report->job?->title ?? 'Deleted Job',
                            'reporter' => 'Candidate', // Masking for privacy
                            'created_at' => $report->created_at->diffForHumans(),
                        ]),
                ],
                'pipeline' => $pipeline,
                'trend' => $chartData,
            ];
        });
    }

    /**
     * Get statistics and data for the candidate dashboard.
     */
    public function candidateStats(Request $request)
    {
        $user = Auth::user();
        if (! $user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        // Cache candidate stats for 5 minutes
        $cacheKey = "user_{$user->id}_recruitment_candidate_stats";

        return \Illuminate\Support\Facades\Cache::remember($cacheKey, 300, function () use ($user) {
            // 1. Profile Completeness (Based on Primary Resume)
            $resume = $user->resumes()->where('is_primary', true)->first();
            $completeness = 0;
            $missingSections = [];

            if ($resume) {
                $completeness += 20; // Base for having a resume
                if (! empty($resume->bio)) {
                    $completeness += 20;
                }
                if (! empty($resume->skills) && count($resume->skills) > 0) {
                    $completeness += 20;
                }
                if (! empty($resume->experience) && count($resume->experience) > 0) {
                    $completeness += 20;
                }
                if (! empty($resume->education) && count($resume->education) > 0) {
                    $completeness += 20;
                }

                if (empty($resume->bio)) {
                    $missingSections[] = 'Professional Summary';
                }
                if (empty($resume->skills)) {
                    $missingSections[] = 'Skills';
                }
                if (empty($resume->experience)) {
                    $missingSections[] = 'Work Experience';
                }
            } else {
                $missingSections[] = 'Create a Resume';
            }

            // 2. KPIs Consolidated
            $kpiStats = JobApplication::selectRaw("
                count(*) as sent,
                count(case when status = 'shortlisted' then 1 end) as shortlisted
            ")->where('applicant_id', $user->id)->first();

            $interviewCount = Interview::whereHas('application', fn ($q) => 
                $q->where('applicant_id', $user->id)
            )->count();

            $kpis = [
                'applications_sent' => $kpiStats->sent ?? 0,
                'interviews_scheduled' => $interviewCount,
                'shortlisted' => $kpiStats->shortlisted ?? 0,
            ];

            // 3. Recent Applications
            $recentApplications = JobApplication::with(['job:id,slug,title,employer_id', 'job.employer:id,name,company_name,avatar'])
                ->where('applicant_id', $user->id)
                ->orderByDesc('created_at')
                ->take(5)
                ->get();

            // 4. Upcoming Interviews
            // A. Scheduled Interviews
            $scheduledInterviews = Interview::with(['application.job:id,title'])
                ->whereHas('application', fn ($q) => $q->where('applicant_id', $user->id))
                ->where('scheduled_at', '>=', now()->startOfDay())
                ->orderBy('scheduled_at')
                ->take(3)
                ->get();

            // B. Pending Scheduling (Status 'interviewed' but no Interview record)
            $pendingInterviews = JobApplication::with(['job:id,title'])
                ->where('applicant_id', $user->id)
                ->where('status', 'interviewed')
                ->doesntHave('interview') // Ensure we don't duplicate
                ->take(3)
                ->get()
                ->map(function ($app) {
                    // Mock an Interview object structure for the frontend
                    return [
                        'id' => 'pending_'.$app->id,
                        'application' => $app, // Attach the full app so app.job is accessible
                        'scheduled_at' => null, // Frontend should handle null
                        'type' => 'Pending Scheduling',
                        'status' => 'pending',
                    ];
                });

            // Merge and take 3 total
            $upcomingInterviews = $scheduledInterviews->concat($pendingInterviews)->take(3);

            // 5. Job Invitations
            $invitationsCount = \App\Models\JobInvitation::where('candidate_id', $user->id)
                ->where('status', 'pending')
                ->count();

            $recentInvitations = \App\Models\JobInvitation::with(['job:id,slug,title,employer_id', 'employer:id,name,company_name,avatar'])
                ->where('candidate_id', $user->id)
                ->where('status', 'pending')
                ->orderByDesc('created_at')
                ->take(5)
                ->get();

            // 6. Outstanding Fees
            $outstandingFees = JobApplication::where('applicant_id', $user->id)
                ->whereIn('status', ['hired', 'offered'])
                ->whereNotNull('commission_amount')
                ->sum('commission_amount');

            return [
                'profile_completeness' => $completeness,
                'missing_sections' => $missingSections,
                'kpis' => array_merge($kpis, [
                    'invitations_count' => $invitationsCount,
                ]),
                'recent_applications' => $recentApplications,
                'upcoming_interviews' => $upcomingInterviews,
                'recent_invitations' => $recentInvitations,
                'primary_resume' => $resume,
                'outstanding_fees' => $outstandingFees,
            ];
        });
    }
}
