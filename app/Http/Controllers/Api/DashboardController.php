<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Inquiry;
use App\Models\Interview;
use App\Models\Invoice;
use App\Models\JobApplication;
use App\Models\JobInvitation;
use App\Models\JobListing;
use App\Models\Notification;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use App\Services\FeatureService;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics (role-aware)
     */
    /**
     * Get all dashboard data in a single request (Optimization)
     */
    public function init(Request $request): JsonResponse
    {
        // Execute all 3 logic blocks
        // We use ->original to extract the raw array data from the JsonResponse objects returned by existing methods
        // This avoids refactoring the entire controller while giving us the performance benefit of 1 request

        $statsResponse = $this->stats($request);
        $activitiesResponse = $this->activities($request);
        $actionsResponse = $this->userPendingActions($request);

        return response()->json([
            'stats' => $statsResponse->original, // This contains user, modules, stats, etc.
            'activities' => $activitiesResponse->original,
            'pending_actions' => $actionsResponse->original,
        ]);
    }

    /**
     * Get dashboard data with service modules
     */
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();
        $isCompany = $user->account_type === 'company';
        $isStaff = $user->role === 'staff';
        $isAdmin = $user->role === 'admin';

        // Staff get specialized dashboard for now
        if ($isStaff) {
            return $this->staffStats();
        }

        $notificationCount = Notification::where('notifiable_id', $user->id)
            ->where('notifiable_type', 'App\Models\User')
            ->whereNull('read_at')
            ->count();

        // Cache dashboard data for 5 minutes per user
        $cacheKey = "user_dashboard_stats_{$user->id}";

        $cachedData = Cache::remember($cacheKey, 300, function () use ($user, $isAdmin, $isCompany) {
            // Build Modules Data
            $modules = [];
            $featureService = app(FeatureService::class);

            // 1. RECRUITMENT MODULE
            if ($featureService->isEnabled('enable_recruitment')) {
                if ($isAdmin) {
                    $jobStats = JobListing::selectRaw("
                        count(case when status = 'active' then 1 end) as active,
                        count(case when status = 'pending' then 1 end) as pending
                    ")->first();
                    
                    $modules['recruitment'] = [
                        'type' => 'admin',
                        'stats' => [
                            'active_jobs' => $jobStats->active ?? 0,
                            'pending_reviews' => $jobStats->pending ?? 0,
                        ],
                    ];
                } elseif ($isCompany || $user->role === 'employer') {
                    $activeJobs = JobListing::where('employer_id', $user->id)
                        ->where('status', 'active')
                        ->count();
                    $newApplicants = JobApplication::whereHas('job', function ($q) use ($user) {
                        $q->where('employer_id', $user->id);
                    })->where('status', 'pending')->count();

                    $modules['recruitment'] = [
                        'type' => 'employer',
                        'stats' => [
                            'active_jobs' => $activeJobs,
                            'new_applicants' => $newApplicants,
                        ],
                    ];
                } else {
                    $pendingApps = JobApplication::where('applicant_id', $user->id)
                        ->where('status', 'pending')
                        ->count();
                    $interviews = JobApplication::where('applicant_id', $user->id)
                        ->whereIn('status', ['shortlisted', 'interviewed'])
                        ->count();

                    $modules['recruitment'] = [
                        'type' => 'seeker',
                        'stats' => [
                            'pending_apps' => $pendingApps,
                            'interviews' => $interviews,
                        ],
                        'active_application' => JobApplication::with(['job.employer', 'interview'])
                            ->where('applicant_id', $user->id)
                            ->whereIn('status', ['pending', 'reviewed', 'shortlisted', 'interviewed', 'offered'])
                            ->latest()
                            ->first(),
                    ];
                }
            }



            // Admin specific global stats
            $adminStats = [];
            $adminModuleStats = [];
            if ($isAdmin) {
                $revenue30d = 0;
                try {
                    $revenue30d = Invoice::where('status', 'paid')
                        ->where('paid_at', '>=', now()->subDays(30))
                        ->sum('total');
                } catch (\Throwable $e) {
                    $revenue30d = 0;
                }

                $userStats = User::selectRaw("
                    count(*) as total,
                    count(case when date(created_at) = ? then 1 end) as today
                ", [today()->toDateString()])->first();

                $adminStats = [];
                if ($featureService->isEnabled('enable_recruitment')) {
                    $adminStats[] = ['label' => 'Active Jobs', 'value' => $jobStats->active ?? 0, 'icon' => 'briefcase', 'color' => 'green'];
                }


                $adminStats = array_merge($adminStats, [
                    ['label' => 'Total Users', 'value' => $userStats->total ?? 0, 'icon' => 'users', 'color' => 'blue'],
                    ['label' => 'New Today', 'value' => $userStats->today ?? 0, 'icon' => 'trending-up', 'color' => 'purple'],
                    ['label' => 'Revenue (30d)', 'value' => $revenue30d, 'icon' => 'dollar-sign', 'color' => 'gold', 'format' => 'currency'],
                ]);

                $adminModuleStats = [];
                if ($featureService->isEnabled('enable_recruitment')) {
                    $adminModuleStats['recruitment'] = [
                        'label' => 'Recruitment', 'icon' => 'briefcase', 'color' => 'blue',
                        'stats' => [
                            ['label' => 'Active Jobs', 'value' => $jobStats->active ?? 0],
                            ['label' => 'Pending Approval', 'value' => $jobStats->pending ?? 0],
                            ['label' => 'Applications', 'value' => JobApplication::count()],
                        ],
                    ];
                }

            }

            return [
                'user' => [
                    'name' => $user->name,
                    'company_name' => $user->company_name,
                    'role' => $user->role,
                    'account_type' => $user->account_type,
                ],
                'modules' => $modules,
                'stats' => $adminStats,
                'moduleStats' => $adminModuleStats,
                'is_company' => $isCompany,
                'is_admin' => $isAdmin,
            ];
        });

        // Add real-time notification count to the response
        $data = $cachedData;
        $data['notification_count'] = $notificationCount;

        return response()->json($data);
    }

    /**
     * Get pending actions for user dashboard (Unified)
     */
    public function userPendingActions(Request $request): JsonResponse
    {
        $user = $request->user();
        $isCompany = $user->account_type === 'company' || $user->role === 'employer';

        if (($user->role === 'admin' || $user->role === 'staff') && ! $isCompany) {
            return $this->adminPendingActions($request);
        }

        $actions = [];
        $featureService = app(FeatureService::class);

        // 1. RECRUITMENT
        if ($featureService->isEnabled('enable_recruitment')) {
            if ($isCompany) {
                // Employer Actions - Batch load for count and latest
                $pendingAppsResult = JobApplication::selectRaw("count(*) as aggregate, max(created_at) as latest")
                    ->whereHas('job', function ($q) use ($user) {
                        $q->where('employer_id', $user->id);
                    })->where('status', 'pending')
                    ->first();

                $count = $pendingAppsResult->aggregate ?? 0;
                if ($count > 0) {
                    $actions[] = [
                        'id' => 'recruitment_apps',
                        'module' => 'recruitment',
                        'type' => 'review',
                        'title' => 'New Applications',
                        'description' => "You have {$count} new applications to review",
                        'action_label' => 'Review',
                        'link' => '/dashboard/recruitment/employer/applications?status=pending',
                        'priority' => 'critical',
                        'icon' => 'briefcase',
                        'color' => 'blue',
                        'created_at' => $pendingAppsResult->latest ? \Carbon\Carbon::parse($pendingAppsResult->latest)->diffForHumans() : 'Now',
                        'timestamp' => $pendingAppsResult->latest ? \Carbon\Carbon::parse($pendingAppsResult->latest)->timestamp : time(),
                    ];
                }

                // Employer: Interview Feedback Required
                $pastInterviews = Interview::whereHas('application', function ($q) use ($user) {
                    $q->whereIn('status', ['shortlisted', 'interviewed', 'offered'])
                        ->whereHas('job', fn ($jq) => $jq->where('employer_id', $user->id));
                })
                    ->where('scheduled_at', '<', now())
                    ->where('status', 'scheduled')
                    ->count();

                if ($pastInterviews > 0) {
                    $actions[] = [
                        'id' => 'interview_feedback',
                        'module' => 'recruitment',
                        'type' => 'feedback',
                        'title' => 'Interview Feedback Needed',
                        'description' => "{$pastInterviews} interviews have passed. Please update the candidate status.",
                        'action_label' => 'Update Status',
                        'link' => '/dashboard/recruitment/employer/interviews',
                        'priority' => 'high',
                        'icon' => 'check-circle',
                        'color' => 'emerald',
                        'created_at' => 'Awaiting response',
                    ];
                }
            } else {
                // Candidate Actions: Upcoming Interviews & Job Offers
                $recruitmentActions = JobApplication::with('job', 'interview')
                    ->where('applicant_id', $user->id)
                    ->whereIn('status', ['interviewed', 'offered'])
                    ->get();

                foreach ($recruitmentActions as $app) {
                    if (! $app->job) continue;

                    if ($app->status === 'offered') {
                        $actions[] = [
                            'id' => 'offer_'.$app->id,
                            'module' => 'recruitment',
                            'type' => 'offer',
                            'title' => 'Job Offer Received',
                            'description' => "You have received an offer for '{$app->job->title}'",
                            'action_label' => 'View Offer',
                            'link' => '/dashboard/recruitment/applications',
                            'priority' => 'critical',
                            'icon' => 'sparkles',
                            'color' => 'emerald',
                            'created_at' => $app->updated_at->diffForHumans(),
                        ];
                    } elseif ($app->status === 'interviewed' && $app->interview) {
                        $actions[] = [
                            'id' => 'interview_'.$app->id,
                            'module' => 'recruitment',
                            'type' => 'interview',
                            'title' => 'Interview Scheduled',
                            'description' => "For {$app->job->title} at ".Carbon::parse($app->interview->scheduled_at)->format('M d, H:i'),
                            'action_label' => 'View Details',
                            'link' => '/dashboard/recruitment/interviews',
                            'priority' => 'high',
                            'icon' => 'video',
                            'color' => 'blue',
                            'created_at' => Carbon::parse($app->interview->created_at)->diffForHumans(),
                        ];
                    }
                }
            }
        }

        // 1.5 INVOICES
        $unpaidInvoices = Invoice::where('user_id', $user->id)
            ->where('status', 'pending')
            ->orderBy('due_date', 'asc')
            ->get();

        foreach ($unpaidInvoices as $invoice) {
            $isOverdue = $invoice->due_date && $invoice->due_date->isPast();
            $actions[] = [
                'id' => 'invoice_'.$invoice->id,
                'module' => 'finance',
                'type' => 'payment',
                'title' => $isOverdue ? 'Overdue Invoice' : 'Unpaid Invoice',
                'description' => "Invoice #{$invoice->invoice_number} for ".number_format($invoice->total, 2).' '.(config('app.currency', 'NGN')).' is '.($isOverdue ? 'OVERDUE' : 'due on '.$invoice->due_date->format('M d')),
                'action_label' => 'Pay Now',
                'link' => '/dashboard/recruitment/commissions',
                'priority' => $isOverdue ? 'critical' : 'high',
                'icon' => 'credit-card',
                'color' => $isOverdue ? 'red' : 'amber',
                'created_at' => $invoice->created_at->diffForHumans(),
            ];
        }

        // 5. RECRUITMENT SUPPLEMENTS
        if ($featureService->isEnabled('enable_recruitment')) {
            // Profile Completeness
            $resume = $user->resumes()->where('is_primary', true)->first();
            if ($resume && (empty($resume->experience) || empty($resume->skills))) {
                $actions[] = [
                    'id' => 'profile_incomplete',
                    'module' => 'recruitment',
                    'type' => 'profile',
                    'title' => 'Complete Your Resume',
                    'description' => 'Add your skills and work experience to increase your chances of being hired.',
                    'action_label' => 'Edit Resume',
                    'link' => '/dashboard/recruitment/cv',
                    'priority' => 'medium',
                    'icon' => 'user-plus',
                    'color' => 'indigo',
                    'created_at' => 'Portfolio advice',
                ];
            }

            // Invitations
            $invitations = JobInvitation::where('candidate_id', $user->id)
                ->where('status', 'pending')
                ->with('job')
                ->latest()
                ->get();

            foreach ($invitations as $inv) {
                if ($inv->job) {
                    $actions[] = [
                        'id' => 'job_invitation_'.$inv->id,
                        'module' => 'recruitment',
                        'title' => 'New Job Invitation',
                        'description' => "You've been invited to apply for '{$inv->job->title}'",
                        'action_label' => 'View Invitation',
                        'link' => '/dashboard/recruitment/invitations',
                        'priority' => 'high',
                        'icon' => 'briefcase',
                        'color' => 'indigo',
                    ];
                }
            }
        }



        // 10. Account Security
        if (! $user->email_verified_at) {
            $actions[] = [
                'id' => 'verify_email',
                'module' => 'account',
                'title' => 'Verify Your Email',
                'description' => 'Please verify your email address to access all features and receive notifications.',
                'action_label' => 'Resend Link',
                'link' => '/dashboard/settings',
                'priority' => 'critical',
                'icon' => 'alert-triangle',
                'color' => 'orange',
                'created_at' => 'Urgent',
            ];
        }

        // 11. Employer Low Performance
        if ($isCompany && $featureService->isEnabled('enable_recruitment')) {
            $underperformingJobs = JobListing::where('employer_id', $user->id)
                ->where('status', 'active')
                ->where('published_at', '<', now()->subDays(7))
                ->where('applications_count', '<', 3)
                ->get();

            foreach ($underperformingJobs as $job) {
                $actions[] = [
                    'id' => 'low_apps_'.$job->id,
                    'module' => 'recruitment',
                    'title' => 'Increase Reach',
                    'description' => "Your post '{$job->title}' has low applications. Consider optimizing content or boosting.",
                    'action_label' => 'Edit Post',
                    'link' => '/dashboard/recruitment/employer/manage',
                    'priority' => 'medium',
                    'icon' => 'sparkles',
                    'color' => 'blue',
                    'created_at' => 'Suggestion',
                ];
            }
        }

        return response()->json($actions);
    }

    /**
     * Get recent activities
     */
    public function activities(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->role === 'admin' || $user->role === 'staff') {
            return $this->adminActivities($request);
        }

        // Get from notifications as activity source
        $activities = Notification::where('notifiable_id', $user->id)
            ->where('notifiable_type', 'App\Models\User')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($notification) {
                return [
                    'id' => $notification->id,
                    'type' => $notification->type,
                    'title' => $notification->title,
                    'description' => $notification->message,
                    'is_read' => $notification->is_read,
                    'time' => $notification->created_at->diffForHumans(),
                    'data' => $notification->data,
                ];
            });

        return response()->json($activities);
    }

    /**
     * Get quick actions based on role
     */
    public function quickActions(Request $request): JsonResponse
    {
        $user = $request->user();
        $isCompany = $user->account_type === 'company';

        $featureService = app(FeatureService::class);
        $actions = [];

        if ($isCompany) {
            if ($featureService->isEnabled('enable_recruitment')) {
                $actions[] = [
                    'id' => 'post_job',
                    'label' => 'Post a Job',
                    'description' => 'Find the right candidates',
                    'icon' => 'plus-circle',
                    'link' => '/dashboard/recruitment/jobs/new',
                    'color' => 'primary',
                ];
            }

            if ($featureService->isEnabled('enable_cleaning')) {
                $actions[] = [
                    'id' => 'book_cleaning',
                    'label' => 'Book Office Cleaning',
                    'description' => 'Keep your workspace clean',
                    'icon' => 'sparkles',
                    'link' => '/dashboard/cleaning',
                ];
            }

            if ($featureService->isEnabled('enable_interior_design')) {
                $actions[] = [
                    'id' => 'design_consult',
                    'label' => 'Interior Design',
                    'description' => 'Transform your office space',
                    'icon' => 'palette',
                    'link' => '/dashboard/design',
                ];
            }
        } else {
            if ($featureService->isEnabled('enable_recruitment')) {
                $actions[] = [
                    'id' => 'find_jobs',
                    'label' => 'Find Jobs',
                    'description' => 'Browse available positions',
                    'icon' => 'search',
                    'link' => '/dashboard/recruitment',
                    'color' => 'primary',
                ];
            }


        }

        return response()->json($actions);
    }

    /**
     * Get service summary
     */
    public function serviceSummary(Request $request): JsonResponse
    {
        $user = $request->user();

        $featureService = app(FeatureService::class);
        $summary = [];

        if ($featureService->isEnabled('enable_recruitment')) {
            $summary['jobs'] = [
                'label' => 'Recruitment',
                'active' => JobApplication::where('applicant_id', $user->id)
                    ->whereNotIn('status', ['rejected', 'withdrawn'])
                    ->count(),
                'icon' => 'briefcase',
            ];
        }



        return response()->json($summary);
    }

    /**
     * Admin stats (simplified)
     */
    private function adminStats(): JsonResponse
    {
        return response()->json([
            'stats' => [
                ['label' => 'Total Users', 'value' => User::count(), 'icon' => 'users', 'color' => 'blue'],
                ['label' => 'Active Jobs', 'value' => JobListing::where('status', 'active')->count(), 'icon' => 'briefcase', 'color' => 'green'],
                ['label' => 'New Today', 'value' => User::whereDate('created_at', today())->count(), 'icon' => 'trending-up', 'color' => 'purple'],
                ['label' => 'Revenue (30d)', 'value' => Transaction::where('type', 'credit')->where('created_at', '>=', now()->subDays(30))->sum('amount'), 'icon' => 'dollar-sign', 'color' => 'gold', 'format' => 'currency'],
            ],
            'is_admin' => true,
            'notification_count' => 0,
        ]);
    }

    /**
     * Staff stats (simplified)
     */
    private function staffStats(): JsonResponse
    {
        $pendingJobs = JobListing::where('status', 'pending')->count();
        return response()->json([
            'stats' => [
                ['label' => 'Pending Jobs', 'value' => $pendingJobs, 'icon' => 'clock', 'color' => 'yellow'],
                ['label' => 'Today\'s Reviews', 'value' => 0, 'icon' => 'check-square', 'color' => 'green'],
                ['label' => 'Queue Total', 'value' => $pendingJobs, 'icon' => 'layers', 'color' => 'blue'],
            ],
            'is_staff' => true,
            'notification_count' => 0,
        ]);
    }

    /**
     * Get pending actions for Admin dashboard
     */
    public function adminPendingActions(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->role !== 'admin' && $user->role !== 'staff') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $pending = [];

        // 1. Pending Jobs
        $jobResult = JobListing::selectRaw("count(*) as aggregate, max(created_at) as latest")
            ->where('status', 'pending')
            ->first();
        $jobCount = $jobResult->aggregate ?? 0;
        if ($jobCount > 0) {
            $pending[] = [
                'id' => 'pending_jobs',
                'module' => 'recruitment',
                'type' => 'approval',
                'title' => 'Jobs Awaiting Approval',
                'description' => "{$jobCount} job listings require your approval.",
                'count' => $jobCount,
                'icon' => 'briefcase',
                'color' => 'blue',
                'link' => '/dashboard/admin/recruitment?tab=jobs&job_status=pending',
                'priority' => 'critical',
                'action_label' => 'Review Queue',
                'created_at' => $jobResult->latest ? \Carbon\Carbon::parse($jobResult->latest)->diffForHumans() : 'Now',
            ];
        }



        // 5. Job Reports (Safety - High Priority)
        $reportResult = \App\Models\JobReport::selectRaw("count(*) as aggregate, max(created_at) as latest")
            ->where('status', 'pending')
            ->first();
        $reportCount = $reportResult->aggregate ?? 0;
        if ($reportCount > 0) {
            $pending[] = [
                'id' => 'pending_job_reports',
                'module' => 'recruitment',
                'type' => 'safety',
                'title' => 'Job Reports',
                'description' => "{$reportCount} jobs have been flagged by users.",
                'count' => $reportCount,
                'icon' => 'alert-triangle',
                'color' => 'red',
                'link' => '/dashboard/admin/recruitment?tab=safety&status=pending',
                'priority' => 'critical',
                'action_label' => 'Review Flags',
                'created_at' => $reportResult->latest ? \Carbon\Carbon::parse($reportResult->latest)->diffForHumans() : 'Now',
            ];
        }

        // 5.1 Internal Job Management (Specific to Staff/Admin Managed Jobs)
        $internalPendingApps = JobApplication::whereHas('job', function ($q) {
            $q->management(); // Using the new scope
        })->where('status', 'pending')->count();

        if ($internalPendingApps > 0) {
            $pending[] = [
                'id' => 'internal_job_review',
                'module' => 'recruitment',
                'type' => 'review',
                'title' => 'Internal Management Jobs',
                'description' => "You have {$internalPendingApps} new applications for platform-managed jobs.",
                'count' => $internalPendingApps,
                'icon' => 'briefcase',
                'color' => 'emerald',
                'link' => '/dashboard/admin/recruitment?tab=applications&scope=managed&app_status=pending',
                'priority' => 'high',
                'action_label' => 'Review Applications',
                'created_at' => 'Managed Queue',
            ];
        }

        // 6. General Inquiries (Support - High Priority)
        $inquiryResult = \App\Models\Inquiry::selectRaw("count(*) as aggregate, max(created_at) as latest")
            ->where('status', 'pending')
            ->first();
        $inquiryCount = $inquiryResult->aggregate ?? 0;
        if ($inquiryCount > 0) {
            $pending[] = [
                'id' => 'pending_inquiries',
                'module' => 'admin',
                'type' => 'support',
                'title' => 'General Inquiries',
                'description' => "{$inquiryCount} support requests are awaiting response.",
                'count' => $inquiryCount,
                'icon' => 'alert-triangle',
                'color' => 'amber',
                'link' => '/dashboard/admin/inquiries',
                'priority' => 'high',
                'action_label' => 'Respond',
                'created_at' => $inquiryResult->latest ? \Carbon\Carbon::parse($inquiryResult->latest)->diffForHumans() : 'Now',
            ];
        }

        // 7. Application Volume Oversight (Administrative - Medium Priority)
        $unreviewedAppsCount = \App\Models\JobApplication::where('status', 'pending')->count();
        if ($unreviewedAppsCount > 0) { // Threshold removed to ensure visibility
            $pending[] = [
                'id' => 'application_backlog',
                'module' => 'recruitment',
                'type' => 'oversight',
                'title' => 'Platform Application Backlog',
                'description' => "There are {$unreviewedAppsCount} unreviewed applications platform-wide.",
                'count' => $unreviewedAppsCount,
                'icon' => 'users',
                'color' => 'blue',
                'link' => '/dashboard/admin/recruitment?tab=applications&app_status=pending',
                'priority' => $unreviewedAppsCount > 50 ? 'high' : 'medium',
                'action_label' => 'View All',
                'created_at' => 'Volume Alert',
            ];
        }

        // 8. Upgrade Requests
        $upgradeResult = User::selectRaw("count(*) as aggregate, max(created_at) as latest")
            ->where('verification_status', 'pending')
            ->first();
        $upgradeCount = $upgradeResult->aggregate ?? 0;
        if ($upgradeCount > 0) {
            $pending[] = [
                'id' => 'pending_upgrades',
                'module' => 'admin',
                'type' => 'verification',
                'title' => 'Account Upgrade Requests',
                'description' => "{$upgradeCount} users have requested upgrade to Company status.",
                'count' => $upgradeCount,
                'icon' => 'user-plus',
                'color' => 'indigo',
                'link' => '/dashboard/admin/users?verification_status=pending',
                'priority' => 'medium',
                'action_label' => 'Review Requests',
                'created_at' => $upgradeResult->latest ? \Carbon\Carbon::parse($upgradeResult->latest)->diffForHumans() : 'Now',
            ];
        }

        // 9. Overdue Invoices (Admin Oversight)
        $overdueCount = Invoice::where('status', 'pending')
            ->where('due_date', '<', now())
            ->count();
        if ($overdueCount > 0) {
            $pending[] = [
                'id' => 'overdue_invoices_admin',
                'module' => 'finance',
                'type' => 'oversight',
                'title' => 'Overdue Invoices',
                'description' => "{$overdueCount} invoices are currently past their due date.",
                'count' => $overdueCount,
                'icon' => 'alert-triangle',
                'color' => 'red',
                'link' => '/dashboard/admin/finance',
                'priority' => 'high',
                'action_label' => 'Manage Billing',
                'created_at' => 'Summary',
            ];
        }
        // 5. Admin: Pending Employer Verifications
        $pendingVerifications = User::where('role', 'employer')
            ->where('verification_status', 'pending')
            ->count();

        if ($pendingVerifications > 0) {
            $pending[] = [
                'id' => 'employer_verification_pending',
                'module' => 'admin',
                'type' => 'verification',
                'title' => 'Account Verifications',
                'count' => $pendingVerifications,
                'description' => "{$pendingVerifications} employers are waiting for business verification.",
                'action_label' => 'Verify Now',
                'link' => '/dashboard/admin/users',
                'priority' => 'high',
                'icon' => 'users',
                'color' => 'blue',
                'created_at' => 'Urgent',
            ];
        }

        return response()->json($pending);
    }

    /**
     * Get cross-module activity feed for Admin dashboard
     */
    public function adminActivities(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->role !== 'admin' && $user->role !== 'staff') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $activities = collect();

        // Recent Job Applications
        $jobApps = JobApplication::with('applicant', 'job')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($app) {
                return [
                    'id' => 'job_app_'.$app->id,
                    'type' => 'recruitment',
                    'icon' => 'briefcase',
                    'title' => 'New Job Application',
                    'description' => ($app->applicant->name ?? 'Someone').' applied for "'.($app->job->title ?? 'a job').'"',
                    'time' => $app->created_at->diffForHumans(),
                    'is_read' => false,
                    'created_at' => $app->created_at,
                ];
            });
        $activities = $activities->merge($jobApps);



        // Sort by created_at and take top 15
        $sorted = $activities->sortByDesc('created_at')->take(15)->values();

        return response()->json($sorted);
    }
}
