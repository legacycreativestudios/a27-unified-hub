<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\CleaningBooking;
use App\Models\DesignProject;
use App\Models\Inquiry;
use App\Models\Interview;
use App\Models\Invoice;
use App\Models\JobApplication;
use App\Models\JobInvitation;
use App\Models\JobListing;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Property;
use App\Models\PropertyInquiry;
use App\Models\PropertyViewing;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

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

            // 1. RECRUITMENT MODULE
            if ($isAdmin) {
                $modules['recruitment'] = [
                    'type' => 'admin',
                    'stats' => [
                        'active_jobs' => JobListing::where('status', 'active')->count(),
                        'pending_reviews' => JobListing::where('status', 'pending')->count(),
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

            // ... (rest of the stats logic)
            // 2. CLEANING MODULE
            if ($isAdmin) {
                $modules['cleaning'] = [
                    'type' => 'admin',
                    'stats' => [
                        'active_bookings' => CleaningBooking::whereIn('status', ['confirmed', 'in_progress'])->count(),
                        'pending_requests' => CleaningBooking::where('status', 'pending')->count(),
                    ],
                ];
            } else {
                $nextCleaning = CleaningBooking::where('user_id', $user->id)
                    ->whereIn('status', ['pending', 'confirmed'])
                    ->where('date', '>=', now())
                    ->orderBy('date', 'asc')
                    ->first();

                $modules['cleaning'] = [
                    'type' => $isCompany ? 'corporate' : 'standard',
                    'upcoming' => $nextCleaning ? [
                        'date' => $nextCleaning->date->format('M d, Y'),
                        'time' => $nextCleaning->time_slot,
                    ] : null,
                    'active_contract' => false,
                ];
            }

            // 3. REAL ESTATE MODULE
            if ($isAdmin) {
                $modules['real_estate'] = [
                    'type' => 'admin',
                    'stats' => [
                        'total_listings' => Property::count(),
                        'pending_approvals' => Property::where('status', 'pending')->count(),
                    ],
                ];
            } else {
                $savedCount = $user->savedProperties()->count();
                $activeViewings = PropertyViewing::where('user_id', $user->id)
                    ->whereIn('status', ['pending', 'confirmed'])
                    ->count();

                $modules['real_estate'] = [
                    'type' => $isCompany ? 'commercial' : 'residential',
                    'stats' => [
                        'saved' => $savedCount,
                        'viewings' => $activeViewings,
                    ],
                ];
            }

            // 4. DESIGN MODULE
            if ($isAdmin) {
                $modules['design'] = [
                    'type' => 'admin',
                    'stats' => [
                        'active_projects' => DesignProject::where('status', 'active')->count(),
                        'new_inquiries' => DesignProject::where('status', 'pending')->count(),
                    ],
                ];
            } else {
                $activeProject = DesignProject::where('user_id', $user->id)
                    ->whereNotIn('status', ['completed', 'cancelled'])
                    ->orderBy('created_at', 'desc')
                    ->first();

                $modules['design'] = [
                    'active_project' => $activeProject ? [
                        'title' => ucfirst($activeProject->project_type).' Project',
                        'status' => ucfirst($activeProject->status),
                    ] : null,
                ];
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

                $adminStats = [
                    ['label' => 'Active Jobs', 'value' => JobListing::where('status', 'active')->count(), 'icon' => 'briefcase', 'color' => 'green'],
                    ['label' => 'Cleanings', 'value' => CleaningBooking::whereIn('status', ['pending', 'confirmed', 'in_progress'])->count(), 'icon' => 'sparkles', 'color' => 'cyan'],
                    ['label' => 'Properties', 'value' => Property::where('status', 'available')->count(), 'icon' => 'home', 'color' => 'emerald'],
                    ['label' => 'Projects', 'value' => DesignProject::whereNotIn('status', ['completed', 'cancelled'])->count(), 'icon' => 'palette', 'color' => 'pink'],
                    ['label' => 'Total Users', 'value' => User::count(), 'icon' => 'users', 'color' => 'blue'],
                    ['label' => 'New Today', 'value' => User::whereDate('created_at', today())->count(), 'icon' => 'trending-up', 'color' => 'purple'],
                    ['label' => 'Revenue (30d)', 'value' => $revenue30d, 'icon' => 'dollar-sign', 'color' => 'gold', 'format' => 'currency'],
                ];

                $adminModuleStats = [
                    'recruitment' => [
                        'label' => 'Recruitment', 'icon' => 'briefcase', 'color' => 'blue',
                        'stats' => [
                            ['label' => 'Active Jobs', 'value' => JobListing::where('status', 'active')->count()],
                            ['label' => 'Pending Approval', 'value' => JobListing::where('status', 'pending')->count()],
                            ['label' => 'Applications', 'value' => JobApplication::count()],
                        ],
                    ],
                    'cleaning' => [
                        'label' => 'Cleaning', 'icon' => 'sparkles', 'color' => 'cyan',
                        'stats' => [
                            ['label' => 'Active Bookings', 'value' => CleaningBooking::whereIn('status', ['confirmed', 'in_progress'])->count()],
                            ['label' => 'Pending', 'value' => CleaningBooking::where('status', 'pending')->count()],
                            ['label' => 'Completed', 'value' => CleaningBooking::where('status', 'completed')->count()],
                        ],
                    ],
                    'real_estate' => [
                        'label' => 'Real Estate', 'icon' => 'home', 'color' => 'emerald',
                        'stats' => [
                            ['label' => 'Listings', 'value' => Property::count()],
                            ['label' => 'Pending', 'value' => Property::where('status', 'pending')->count()],
                            ['label' => 'Viewings', 'value' => PropertyViewing::count()],
                        ],
                    ],
                    'interiors' => [
                        'label' => 'Interiors', 'icon' => 'palette', 'color' => 'purple',
                        'stats' => [
                            ['label' => 'Active Projects', 'value' => DesignProject::whereNotIn('status', ['completed', 'cancelled'])->count()],
                            ['label' => 'Pending', 'value' => DesignProject::where('status', 'pending')->count()],
                            ['label' => 'Completed', 'value' => DesignProject::where('status', 'completed')->count()],
                        ],
                    ],
                ];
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

        // 1. RECRUITMENT
        if ($isCompany) {
            // Employer Actions - Batch load for count and latest
            $pendingAppsSub = JobApplication::whereHas('job', function ($q) use ($user) {
                $q->where('employer_id', $user->id);
            })->where('status', 'pending')->latest();

            $count = $pendingAppsSub->count();
            $latest = $pendingAppsSub->first();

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
                    'created_at' => $latest ? $latest->created_at->diffForHumans() : 'Now',
                    'timestamp' => $latest ? $latest->created_at->timestamp : time(),
                ];
            }

            // Employer: Interview Feedback Required (Interviews in the past without status update)
            $pastInterviews = Interview::whereHas('application', function ($q) use ($user) {
                $q->whereIn('status', ['shortlisted', 'interviewed', 'offered'])
                    ->whereHas('job', fn ($jq) => $jq->where('employer_id', $user->id));
            })
                ->where('scheduled_at', '<', now())
                ->where('status', 'scheduled') // Still scheduled but in the past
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

            // Employer: Job Deadlines Passed
            $expiredJobs = JobListing::where('employer_id', $user->id)
                ->where('status', 'active')
                ->whereNotNull('expires_at')
                ->where('expires_at', '<', now())
                ->count();

            if ($expiredJobs > 0) {
                $actions[] = [
                    'id' => 'job_deadline_passed',
                    'module' => 'recruitment',
                    'type' => 'alert',
                    'title' => 'Job Deadline Passed',
                    'description' => "{$expiredJobs} active jobs have passed their application deadline.",
                    'action_label' => 'Manage Jobs',
                    'link' => '/dashboard/recruitment/employer/manage',
                    'priority' => 'medium',
                    'icon' => 'alert-triangle',
                    'color' => 'amber',
                    'created_at' => 'Check deadlines',
                ];
            }
        } else {
            // Candidate Actions: Upcoming Interviews & Job Offers
            $recruitmentActions = JobApplication::with('job', 'interview')
                ->where('applicant_id', $user->id)
                ->whereIn('status', ['interviewed', 'offered'])
                ->get();

            foreach ($recruitmentActions as $app) {
                if (! $app->job) {
                    continue;
                }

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

        // 1.5 INVOICES (For both Employers and Candidates)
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

        // 2. CLEANING (Both user types can book cleaning)
        $cleanings = CleaningBooking::where('user_id', $user->id)
            ->where('status', 'confirmed')
            ->where('date', '>=', now())
            ->orderBy('date', 'asc')
            ->take(3)
            ->get();

        foreach ($cleanings as $booking) {
            $actions[] = [
                'id' => 'cleaning_'.$booking->id,
                'module' => 'cleaning',
                'type' => 'service',
                'title' => 'Upcoming Cleaning',
                'description' => 'Scheduled for '.$booking->date->format('M d')." at {$booking->time_slot}",
                'action_label' => 'View Booking',
                'link' => '/dashboard/cleaning',
                'priority' => 'medium',
                'icon' => 'sparkles',
                'color' => 'cyan',
                'created_at' => $booking->created_at->diffForHumans(),
            ];
        }

        // 3. REAL ESTATE
        $viewings = PropertyViewing::with('property')
            ->where('user_id', $user->id)
            ->where('status', 'confirmed')
            ->where('confirmed_date', '>=', now()->toDateString())
            ->orderBy('confirmed_date', 'asc')
            ->get();

        foreach ($viewings as $viewing) {
            if (! $viewing->property) {
                continue;
            }

            $actions[] = [
                'id' => 'viewing_'.$viewing->id,
                'module' => 'real_estate',
                'type' => 'viewing',
                'title' => 'Property Viewing',
                'description' => "Visit to {$viewing->property->title} on ".$viewing->confirmed_date->format('M d').($viewing->confirmed_time ? " at {$viewing->confirmed_time}" : ''),
                'action_label' => 'Details',
                'link' => '/dashboard/real-estate/viewings',
                'priority' => 'medium',
                'icon' => 'home',
                'color' => 'emerald',
                'created_at' => $viewing->created_at->diffForHumans(),
            ];
        }

        // 4. DESIGN (Awaiting Feedback)
        $projects = DesignProject::where('user_id', $user->id)
            ->where('status', 'awaiting_feedback')
            ->get();

        foreach ($projects as $project) {
            $actions[] = [
                'id' => 'design_'.$project->id,
                'module' => 'design',
                'type' => 'action_required',
                'title' => 'Design Feedback Needed',
                'description' => 'Please review the latest designs for '.ucfirst($project->project_type),
                'action_label' => 'Review',
                'link' => '/dashboard/interior-design',
                'priority' => 'high',
                'icon' => 'palette',
                'color' => 'purple',
                'created_at' => $project->updated_at->diffForHumans(),
            ];
        }

        // Candidate: Profile Completeness Alert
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

        // 7. Recruitment: Pending Job Invitations (Candidate)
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
                    'created_at' => $inv->created_at->diffForHumans(),
                ];
            }
        }

        // 8. Real Estate: Inquiry Responses (Candidate)
        $respondedInquiries = PropertyInquiry::where('user_id', $user->id)
            ->where('status', 'responded')
            ->where('responded_at', '>', now()->subDays(3))
            ->with('property')
            ->get();

        foreach ($respondedInquiries as $inquiry) {
            $actions[] = [
                'id' => 'property_response_'.$inquiry->id,
                'module' => 'real_estate',
                'title' => 'Property Response',
                'description' => "An agent has responded to your inquiry for '{$inquiry->property->title}'",
                'action_label' => 'Read Response',
                'link' => '/dashboard/real-estate/inquiries',
                'priority' => 'medium',
                'icon' => 'home',
                'color' => 'emerald',
                'created_at' => $inquiry->responded_at->diffForHumans(),
            ];
        }

        // 9. Ecommerce: Order Tracking (Candidate/Shopper)
        $activeOrders = Order::where('user_id', $user->id)
            ->whereIn('status', ['pending_payment', 'shipped'])
            ->latest()
            ->get();

        foreach ($activeOrders as $order) {
            $isShipped = $order->status === 'shipped';
            $actions[] = [
                'id' => 'order_status_'.$order->id,
                'module' => 'ecommerce',
                'title' => $isShipped ? 'Order Shipped' : 'Payment Required',
                'description' => $isShipped
                    ? "Your order #{$order->order_number} is on the way!"
                    : "Complete payment for order #{$order->order_number} to avoid cancellation.",
                'action_label' => $isShipped ? 'Track Order' : 'Pay Now',
                'link' => '/dashboard/ecommerce/orders',
                'priority' => $isShipped ? 'high' : 'critical',
                'icon' => $isShipped ? 'sparkles' : 'credit-card',
                'color' => $isShipped ? 'blue' : 'amber',
                'created_at' => $order->updated_at->diffForHumans(),
            ];
        }

        // 10. Account Security (Generic)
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

        // 11. Recruitment: Low Performance Alert (Employer)
        if ($isCompany) {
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

        if ($isCompany) {
            $actions = [
                [
                    'id' => 'post_job',
                    'label' => 'Post a Job',
                    'description' => 'Find the right candidates',
                    'icon' => 'plus-circle',
                    'link' => '/dashboard/recruitment/jobs/new',
                    'color' => 'primary',
                ],
                [
                    'id' => 'book_cleaning',
                    'label' => 'Book Office Cleaning',
                    'description' => 'Keep your workspace clean',
                    'icon' => 'sparkles',
                    'link' => '/dashboard/cleaning',
                ],
                [
                    'id' => 'design_consult',
                    'label' => 'Interior Design',
                    'description' => 'Transform your office space',
                    'icon' => 'palette',
                    'link' => '/dashboard/design',
                ],

            ];
        } else {
            $actions = [
                [
                    'id' => 'find_jobs',
                    'label' => 'Find Jobs',
                    'description' => 'Browse available positions',
                    'icon' => 'search',
                    'link' => '/dashboard/recruitment',
                    'color' => 'primary',
                ],
                [
                    'id' => 'book_cleaning',
                    'label' => 'Book Cleaning',
                    'description' => 'Schedule home cleaning',
                    'icon' => 'sparkles',
                    'link' => '/dashboard/cleaning',
                ],
                [
                    'id' => 'find_property',
                    'label' => 'Find Property',
                    'description' => 'Rent or buy a home',
                    'icon' => 'home',
                    'link' => '/dashboard/real-estate',
                ],
                [
                    'id' => 'design_consult',
                    'label' => 'Interior Design',
                    'description' => 'Transform your space',
                    'icon' => 'palette',
                    'link' => '/dashboard/design',
                ],
            ];
        }

        return response()->json($actions);
    }

    /**
     * Get service summary
     */
    public function serviceSummary(Request $request): JsonResponse
    {
        $user = $request->user();

        $summary = [
            'jobs' => [
                'label' => 'Recruitment',
                'active' => JobApplication::where('applicant_id', $user->id)
                    ->whereNotIn('status', ['rejected', 'withdrawn'])
                    ->count(),
                'icon' => 'briefcase',
            ],
            'cleaning' => [
                'label' => 'Cleaning',
                'active' => CleaningBooking::where('user_id', $user->id)
                    ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
                    ->count(),
                'icon' => 'sparkles',
            ],
            'properties' => [
                'label' => 'Real Estate',
                'active' => PropertyInquiry::where('user_id', $user->id)
                    ->whereIn('status', ['pending', 'responded', 'scheduled'])
                    ->count(),
                'icon' => 'home',
            ],
            'design' => [
                'label' => 'Interior Design',
                'active' => DesignProject::where('user_id', $user->id)
                    ->whereNotIn('status', ['completed', 'cancelled'])
                    ->count(),
                'icon' => 'palette',
            ],
        ];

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
        $pendingProperties = Property::where('status', 'pending')->count();

        return response()->json([
            'stats' => [
                ['label' => 'Pending Jobs', 'value' => $pendingJobs, 'icon' => 'clock', 'color' => 'yellow'],
                ['label' => 'Pending Properties', 'value' => $pendingProperties, 'icon' => 'home', 'color' => 'orange'],
                ['label' => 'Today\'s Reviews', 'value' => 0, 'icon' => 'check-square', 'color' => 'green'],
                ['label' => 'Queue Total', 'value' => $pendingJobs + $pendingProperties, 'icon' => 'layers', 'color' => 'blue'],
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
        $jobCount = JobListing::where('status', 'pending')->count();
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
                'link' => '/dashboard/admin/jobs?status=pending',
                'priority' => 'critical',
                'action_label' => 'Review Queue',
                'created_at' => JobListing::where('status', 'pending')->latest()->first()?->created_at?->diffForHumans() ?? 'Now',
            ];
        }

        // 2. Pending Properties
        $propCount = Property::where('status', 'pending')->count();
        if ($propCount > 0) {
            $pending[] = [
                'id' => 'pending_properties',
                'module' => 'real_estate',
                'type' => 'verification',
                'title' => 'Properties Verification',
                'description' => "{$propCount} new properties waiting for verification.",
                'count' => $propCount,
                'icon' => 'home',
                'color' => 'emerald',
                'link' => '/dashboard/admin/real-estate/properties?status=pending',
                'priority' => 'critical',
                'action_label' => 'Verify',
                'created_at' => Property::where('status', 'pending')->latest()->first()?->created_at?->diffForHumans() ?? 'Now',
            ];
        }

        // 3. Pending Cleaning
        $cleanCount = CleaningBooking::where('status', 'pending')->count();
        if ($cleanCount > 0) {
            $pending[] = [
                'id' => 'pending_bookings',
                'module' => 'cleaning',
                'type' => 'assignment',
                'title' => 'New Cleaning Bookings',
                'description' => "{$cleanCount} bookings need staff assignment.",
                'count' => $cleanCount,
                'icon' => 'sparkles',
                'color' => 'cyan',
                'link' => '/dashboard/admin/cleaning?status=pending',
                'priority' => 'high',
                'action_label' => 'Assign Staff',
                'created_at' => CleaningBooking::where('status', 'pending')->latest()->first()?->created_at?->diffForHumans() ?? 'Now',
            ];
        }

        // 4. Pending Design
        $designCount = DesignProject::where('status', 'pending')->count();
        if ($designCount > 0) {
            $pending[] = [
                'id' => 'pending_design',
                'module' => 'design',
                'type' => 'assignment',
                'title' => 'New Design Projects',
                'description' => "{$designCount} requests awaiting designer assignment.",
                'count' => $designCount,
                'icon' => 'palette',
                'color' => 'purple',
                'link' => '/dashboard/admin/design?status=pending',
                'priority' => 'high',
                'action_label' => 'Assign Designer',
                'created_at' => DesignProject::where('status', 'pending')->latest()->first()?->created_at?->diffForHumans() ?? 'Now',
            ];
        }

        // 5. Job Reports (Safety - High Priority)
        $reportCount = \App\Models\JobReport::where('status', 'pending')->count();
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
                'link' => '/dashboard/admin/jobs',
                'priority' => 'critical',
                'action_label' => 'Review Flags',
                'created_at' => \App\Models\JobReport::where('status', 'pending')->latest()->first()?->created_at?->diffForHumans() ?? 'Now',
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
                'link' => '/dashboard/admin/jobs/applications?owned_by_me=true&status=pending',
                'priority' => 'high',
                'action_label' => 'Review Applications',
                'created_at' => 'Managed Queue',
            ];
        }

        // 6. General Inquiries (Support - High Priority)
        $inquiryCount = \App\Models\Inquiry::where('status', 'pending')->count();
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
                'created_at' => \App\Models\Inquiry::where('status', 'pending')->latest()->first()?->created_at?->diffForHumans() ?? 'Now',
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
                'link' => '/dashboard/admin/jobs/applications?status=pending',
                'priority' => $unreviewedAppsCount > 50 ? 'high' : 'medium',
                'action_label' => 'View All',
                'created_at' => 'Volume Alert',
            ];
        }

        // 8. Upgrade Requests
        $upgradeCount = User::where('verification_status', 'pending')->count();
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
                'created_at' => User::where('verification_status', 'pending')->latest()->first()?->created_at?->diffForHumans() ?? 'Now',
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
            $actions[] = [
                'id' => 'employer_verification_pending',
                'module' => 'admin',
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

        // Recent Cleaning Bookings
        $bookings = CleaningBooking::with('user')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($booking) {
                return [
                    'id' => 'booking_'.$booking->id,
                    'type' => 'cleaning',
                    'icon' => 'sparkles',
                    'title' => 'New Cleaning Booking',
                    'description' => ($booking->user->name ?? 'A user').' booked a '.($booking->service_type ?? 'cleaning').' service',
                    'time' => $booking->created_at->diffForHumans(),
                    'is_read' => false,
                    'created_at' => $booking->created_at,
                ];
            });
        $activities = $activities->merge($bookings);

        // Recent Property Viewings
        $viewings = PropertyViewing::with('user', 'property')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($viewing) {
                return [
                    'id' => 'viewing_'.$viewing->id,
                    'type' => 'real_estate',
                    'icon' => 'home',
                    'title' => 'New Property Viewing',
                    'description' => ($viewing->user->name ?? 'Someone').' scheduled a viewing for "'.($viewing->property->title ?? 'a property').'"',
                    'time' => $viewing->created_at->diffForHumans(),
                    'is_read' => false,
                    'created_at' => $viewing->created_at,
                ];
            });
        $activities = $activities->merge($viewings);

        // Recent Design Project Requests
        $designs = DesignProject::with('user')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($project) {
                return [
                    'id' => 'design_'.$project->id,
                    'type' => 'design',
                    'icon' => 'palette',
                    'title' => 'New Design Project',
                    'description' => ($project->user->name ?? 'A user').' requested a '.($project->project_type ?? 'design').' project',
                    'time' => $project->created_at->diffForHumans(),
                    'is_read' => false,
                    'created_at' => $project->created_at,
                ];
            });
        $activities = $activities->merge($designs);

        // Sort by created_at and take top 15
        $sorted = $activities->sortByDesc('created_at')->take(15)->values();

        return response()->json($sorted);
    }
}
