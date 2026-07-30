<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use App\Models\JobListing;
use App\Models\User;
use App\Notifications\SystemNotification;
use App\Notifications\UpgradeApproved;
use App\Notifications\UpgradeRejected;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    /**
     * Approve user upgrade request
     */
    public function approveUpgrade(Request $request, User $user): JsonResponse
    {

        if ($user->verification_status !== 'pending') {
            return response()->json(['message' => 'User does not have a pending upgrade request'], 400);
        }

        $user->update([
            'verification_status' => 'verified',
            'account_type' => 'company',
            // 'verification_approved_at' => now(), // Add this column later if needed, or track via updated_at
        ]);

        $user->notify(new UpgradeApproved);

        return response()->json([
            'message' => 'Upgrade request approved successfully',
            'user' => $user->fresh(['profile']),
        ]);
    }

    /**
     * Reject user upgrade request
     */
    public function rejectUpgrade(Request $request, User $user): JsonResponse
    {

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:500'],
        ]);

        if ($user->verification_status !== 'pending') {
            return response()->json(['message' => 'User does not have a pending upgrade request'], 400);
        }

        $user->update([
            'verification_status' => 'rejected',
            // 'account_type' => 'individual', // Optional: Revert? Or keep as individual since it wasn't changed
        ]);

        $user->notify(new UpgradeRejected($validated['reason']));

        return response()->json([
            'message' => 'Upgrade request rejected successfully',
            'user' => $user->fresh(['profile']),
        ]);
    }

    /**
     * Get admin dashboard statistics
     */
    public function stats(Request $request): JsonResponse
    {

        // Users
        $totalUsers = User::count();
        $newUsersToday = User::whereDate('created_at', today())->count();
        $newUsersWeek = User::where('created_at', '>=', now()->subWeek())->count();
        $activeUsers = User::where('last_login_at', '>=', now()->subDays(30))->count();

        // Jobs
        $activeJobs = JobListing::where('status', 'active')->count();
        $totalApplications = JobApplication::count();

        // Other services
        $activeProperties = Property::where('status', 'active')->count();
        $pendingBookings = CleaningBooking::where('status', 'pending')->count();
        $pendingDesign = DesignProject::where('status', 'pending')->count();

        return response()->json([
            'overview' => [
                ['label' => 'Total Users', 'value' => $totalUsers, 'change' => "+{$newUsersToday} today", 'color' => 'blue'],
                ['label' => 'Active Jobs', 'value' => $activeJobs, 'color' => 'amber'],
            ],
            'users' => [
                'total' => $totalUsers,
                'active_30d' => $activeUsers,
                'new_today' => $newUsersToday,
                'new_week' => $newUsersWeek,
            ],
            'services' => [
                'jobs' => ['active' => $activeJobs, 'applications' => $totalApplications],
                'properties' => ['active' => $activeProperties],
                'cleaning' => ['pending' => $pendingBookings],
                'design' => ['pending' => $pendingDesign],
            ],
        ]);
    }

    /**
     * List all users
     */
    public function users(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $query = User::with(['profile:user_id,phone,city']);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Filter by role
        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        // Filter by account type
        if ($request->filled('account_type')) {
            $query->where('account_type', $request->account_type);
        }

        // Filter by status
        if ($request->filled('status')) {
            if ($request->status === 'active') {
                $query->where('is_active', true);
            } else {
                $query->where('is_active', false);
            }
        }

        // Filter by verification status
        if ($request->filled('verification_status')) {
            $query->where('verification_status', $request->verification_status);
        }

        // Sorting
        $sortBy = $request->get('sort', 'latest');
        match ($sortBy) {
            'oldest' => $query->orderBy('created_at', 'asc'),
            'name' => $query->orderBy('name', 'asc'),
            default => $query->orderByDesc('created_at'),
        };

        $users = $query->paginate($request->get('per_page', 20));

        return response()->json($users);
    }

    /**
     * List all jobs (Admin)
     */
    public function jobs(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $query = JobListing::with(['employer:id,name,email,company_name,avatar', 'categories:id,name'])
            ->where(function ($q) {
                $q->where('status', '!=', 'draft')
                    ->orWhereHas('employer', function ($sq) {
                        $sq->whereIn('role', ['admin', 'staff']);
                    });
            });

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhereHas('employer', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%")
                            ->orWhere('company_name', 'like', "%{$search}%");
                    });
            });
        }

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter by type
        if ($request->filled('job_type')) {
            $query->where('job_type', $request->job_type);
        }

        // Filter by ownership (Company Jobs)
        if ($request->filled('owned_by_me') && $request->boolean('owned_by_me')) {
            $query->management();
        }

        $jobs = $query->orderByDesc('created_at')
            ->paginate($request->get('per_page', 20));

        return response()->json($jobs);
    }

    /**
     * List all job applications (Admin)
     */
    public function jobApplications(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $query = JobApplication::with([
            'job:id,title,employer_id',
            'job.employer:id,name,company_name,role',
            'applicant:id,name,email,avatar',
        ]);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereHas('applicant', function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                })->orWhereHas('job', function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%");
                });
            });
        }

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Filter by ownership (My Jobs' Applications)
        if ($request->filled('owned_by_me') && $request->boolean('owned_by_me')) {
            $query->where('employer_id', $user->id);
        }

        $applications = $query->orderByDesc('created_at')
            ->paginate($request->get('per_page', 20));

        return response()->json($applications);
    }

    /**
     * Get single user details
     */
    public function showUser(Request $request, User $user): JsonResponse
    {
        $requestUser = $request->user();
        if (! $requestUser || ! ($requestUser->isAdmin() || $requestUser->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $jobId = $request->query('job_id');
        $user->load(['profile', 'resumes']);

        // Match Breakdown Logic
        $matchBreakdown = null;
        if ($jobId) {
            $job = \App\Models\JobListing::find($jobId);
            if ($job) {
                // For admin, use primary or first resume
                $resume = $user->resumes->where('is_primary', true)->first() ?? $user->resumes->first();
                if ($resume) {
                    $vettingService = app(\App\Services\VettingService::class);
                    $analysis = $vettingService->analyzeApplication($job, $resume);
                    $matchBreakdown = $analysis['breakdown'] ?? null;
                    if ($matchBreakdown) {
                        $matchBreakdown['reasoning'] = $analysis['reasoning'] ?? null;
                        $matchBreakdown['confidence'] = $analysis['confidence'] ?? 0;
                        $matchBreakdown['confidence_details'] = $analysis['confidence_details'] ?? null;
                    }
                }
            }
        }

        // Get user activity summary
        $summary = [
            'jobs_applied' => JobApplication::where('applicant_id', $user->id)->count(),
            'jobs_posted' => JobListing::where('employer_id', $user->id)->count(),
        ];

        return response()->json([
            'user' => $user,
            'summary' => $summary,
            'match_breakdown' => $matchBreakdown,
        ]);
    }

    /**
     * Create a new user
     */
    public function createUser(Request $request): JsonResponse
    {

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(['user', 'staff', 'admin'])],
            'account_type' => ['required', Rule::in(['individual', 'company'])],
        ]);

        // Security check: staff cannot create admins
        if ($validated['role'] === 'admin' && ! $request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized. Only admins can create admin accounts.'], 403);
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'account_type' => $validated['account_type'],
            'is_active' => true,
        ]);

        // Profile created by UserObserver

        return response()->json([
            'message' => 'User created successfully',
            'user' => $user->fresh(['profile']),
        ], 201);
    }

    /**
     * Update user
     */
    public function updateUser(Request $request, User $user): JsonResponse
    {

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', Rule::unique('users')->ignore($user->id)],
            'role' => ['sometimes', Rule::in(['user', 'staff', 'admin'])],
            'account_type' => ['sometimes', Rule::in(['individual', 'company'])],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        // Security check: staff cannot modify admins or promote to admin
        if (! $request->user()->isAdmin()) {
            if ($user->isAdmin()) {
                return response()->json(['message' => 'Unauthorized. Staff cannot modify admin accounts.'], 403);
            }
            if (isset($validated['role']) && $validated['role'] === 'admin') {
                return response()->json(['message' => 'Unauthorized. Staff cannot promote users to admin.'], 403);
            }
        }

        $oldRole = $user->role;
        $user->update($validated);

        // Notify if role changed
        if ($user->wasChanged('role')) {
            $user->notify(new \App\Notifications\UserRoleUpdated($user->role));
        }

        // Notify if account type changed
        if ($user->wasChanged('account_type')) {
            $user->notify(new \App\Notifications\AccountTypeSwitched($user->account_type));
        }

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $user->fresh(['profile']),
        ]);
    }

    /**
     * Suspend/activate user
     */
    public function toggleUserStatus(Request $request, User $user): JsonResponse
    {

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Cannot suspend yourself'], 400);
        }

        $isActive = ! $user->is_active;
        $user->update(['is_active' => $isActive]);

        // Revoke tokens if suspended
        if (! $isActive) {
            $user->tokens()->delete();
        }

        $status = $isActive ? 'activated' : 'suspended';

        // Notify user
        $user->notify(new SystemNotification(
            'Account '.ucfirst($status),
            "Your account has been {$status} by an administrator.",
            $user->is_active ? 'success' : 'error',
            null,
            $user->is_active ? 'check-circle' : 'alert-circle',
            'account'
        ));

        // Ensure we return the fresh state from DB
        $user->refresh();
        \Illuminate\Support\Facades\Log::info("Admin toggled user {$user->id} status. New Status: ".($user->is_active ? 'Active' : 'Suspended'));

        return response()->json([
            'message' => "User {$status} successfully",
            'user' => $user,
        ]);
    }

    /**
     * Get recent platform activity
     */
    public function activity(Request $request): JsonResponse
    {

        $activities = collect();

        // Recent users
        $recentUsers = User::orderByDesc('created_at')->limit(5)->get()
            ->map(fn ($u) => [
                'type' => 'user_registered',
                'title' => 'New User Registered',
                'description' => $u->name." ({$u->email})",
                'time' => $u->created_at->diffForHumans(),
                'timestamp' => $u->created_at,
            ]);

        // Recent job postings
        $recentJobs = JobListing::with('employer:id,name')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn ($j) => [
                'type' => 'job_posted',
                'title' => 'Job Posted',
                'description' => $j->title.' by '.($j->employer?->name ?? 'Unknown'),
                'time' => $j->created_at->diffForHumans(),
                'timestamp' => $j->created_at,
            ]);

        // Merge and sort by timestamp
        $activities = $recentUsers->merge($recentJobs)
            ->sortByDesc('timestamp')
            ->take(15)
            ->values();

        return response()->json($activities);
    }

    /**
     * Get platform settings
     */
    public function settings(Request $request): JsonResponse
    {
        // This would typically come from a Settings model
        // For now, return static configuration
        return response()->json([
            'cleaning_services' => [
                ['id' => 'regular', 'base_price' => 8000, 'hourly' => 2000],
                ['id' => 'deep', 'base_price' => 15000, 'hourly' => 3500],
                ['id' => 'move', 'base_price' => 25000, 'hourly' => 4000],
                ['id' => 'office', 'base_price' => 20000, 'hourly' => 5000],
                ['id' => 'post_construction', 'base_price' => 40000, 'hourly' => 6000],
            ],
            'design_packages' => [
                ['id' => 'consultation', 'price' => 25000],
                ['id' => 'room', 'price' => 150000],
                ['id' => 'full_home', 'price' => 500000],
                ['id' => 'commercial', 'price' => 750000],
            ],
        ]);
    }

    /**
     * Update job status (Moderate)
     */
    public function updateJobStatus(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $validated = $request->validate([
            'status' => ['required', 'in:active,closed,draft,pending'],
        ]);

        $job->update(['status' => $validated['status']]);

        // Notify employer about status change
        $status = ucfirst($validated['status']);
        // Notify employer about status change
        $statusLabel = ucfirst($validated['status']);
        $job->employer->notify(new SystemNotification(
            "Job Listing {$statusLabel}",
            "Your job listing '{$job->title}' has been marked as {$validated['status']} by an administrator.",
            $validated['status'] === 'active' ? 'success' : 'info',
            '/dashboard/recruitment/employer/jobs',
            'briefcase',
            'recruitment'
        ));

        return response()->json([
            'message' => "Job status updated to {$validated['status']}",
            'job' => $job->load('employer'),
        ]);
    }

    /**
     * Get all job categories (Admin)
     */
    public function categories(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        // Return all, even inactive
        $categories = \App\Models\JobCategory::ordered()->get();

        return response()->json($categories);
    }

    /**
     * Create/Update job category (Admin)
     */
    public function storeCategory(Request $request): JsonResponse
    {

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:job_categories,name'],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string'],
        ]);

        $category = \App\Models\JobCategory::create([
            'name' => $validated['name'],
            'slug' => \Illuminate\Support\Str::slug($validated['name']),
            'description' => $validated['description'] ?? null,
            'icon' => $validated['icon'] ?? null,
            'is_active' => true,
            'sort_order' => 0,
        ]);

        return response()->json([
            'message' => 'Category created successfully',
            'category' => $category,
        ], 201);
    }

    /**
     * Toggle job featured status (Admin)
     */
    public function toggleFeatured(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $job->update([
            'is_featured' => ! $job->is_featured,
        ]);

        $status = $job->is_featured ? 'featured' : 'unfeatured';

        return response()->json([
            'message' => "Job marked as {$status}",
            'job' => $job,
            'is_featured' => $job->is_featured,
        ]);
    }

    /**
     * Bulk update job status (Admin)
     */
    public function bulkUpdateJobStatus(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'job_ids' => ['required', 'array'],
            'job_ids.*' => ['exists:job_listings,id'],
            'status' => ['required', 'in:active,closed,draft,pending,rejected'],
        ]);

        $count = JobListing::whereIn('id', $validated['job_ids'])
            ->update(['status' => $validated['status']]);

        // Notify employers (Optional: queue this for performance if specific user notifications needed)
        // For now, we update quietly or could loop triggers if needed.

        return response()->json([
            'message' => "{$count} jobs updated to {$validated['status']}",
        ]);
    }

    /**
     * Download user CV
     */
    public function downloadUserCv(Request $request, User $user)
    {
        $requestUser = $request->user();
        if (! $requestUser || ! ($requestUser->isAdmin() || $requestUser->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $user->load('profile');
        $path = $user->profile?->cv_file;

        if (! $path || ! \Illuminate\Support\Facades\Storage::disk('private')->exists($path)) {
            // Check public storage for backward compatibility
            if ($path && \Illuminate\Support\Facades\Storage::disk('public')->exists($path)) {
                return $request->query('preview')
                   ? \Illuminate\Support\Facades\Storage::disk('public')->response($path)
                   : \Illuminate\Support\Facades\Storage::disk('public')->download($path);
            }
            abort(404, 'CV file not found');
        }

        return $request->query('preview')
            ? \Illuminate\Support\Facades\Storage::disk('private')->response($path)
            : \Illuminate\Support\Facades\Storage::disk('private')->download($path);
    }

    /**
     * Bulk delete jobs (Admin/Staff)
     */
    public function bulkDeleteJobs(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'job_ids' => ['required', 'array'],
            'job_ids.*' => ['exists:job_listings,id'],
        ]);

        $query = JobListing::whereIn('id', $validated['job_ids']);

        // If not admin (must be staff then), restrict to internal jobs
        if (! $user->isAdmin()) {
            $query->whereHas('employer', function ($q) {
                $q->whereIn('role', ['admin', 'staff']);
            });
        }

        $count = $query->delete();

        return response()->json([
            'message' => "{$count} jobs deleted successfully",
        ]);
    }

    /**
     * Delete single job (Admin/Staff)
     */
    public function destroyJob(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();
        if (! $user || ! ($user->isAdmin() || $user->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Check permissions: Admin can delete any, Staff only internal
        if (! $user->isAdmin()) {
            $employer = $job->employer;
            if (! $employer || ! ($employer->isAdmin() || $employer->isStaff())) {
                return response()->json([
                    'message' => 'Staff can only delete internal management jobs. This is an external job.',
                ], 403);
            }
        }

        $job->delete();

        return response()->json([
            'message' => 'Job deleted successfully',
        ]);
    }

    /**
     * Bulk toggle user status
     */
    public function bulkToggleUserStatus(Request $request): JsonResponse
    {

        $validated = $request->validate([
            'user_ids' => ['required', 'array'],
            'user_ids.*' => ['exists:users,id'],
            'status' => ['required', 'in:active,suspended'],
        ]);

        // Prevent suspending self
        if (in_array($request->user()->id, $validated['user_ids']) && $validated['status'] === 'suspended') {
            return response()->json(['message' => 'You cannot suspend yourself'], 400);
        }

        $isActive = $validated['status'] === 'active';

        User::whereIn('id', $validated['user_ids'])
            ->where('id', '!=', $request->user()->id) // Double check safety
            ->update(['is_active' => $isActive]);

        // If suspending, revoke all tokens to force logout
        if (! $isActive) {
            // Assuming Sanctum is used and the table is personal_access_tokens
            \Illuminate\Support\Facades\DB::table('personal_access_tokens')
                ->where('tokenable_type', User::class)
                ->whereIn('tokenable_id', $validated['user_ids'])
                ->delete();

            // Send suspension notification
            $suspendedUsers = User::whereIn('id', $validated['user_ids'])->get();
            foreach ($suspendedUsers as $user) {
                $user->notify(new SystemNotification(
                    'Account Suspended',
                    'Your account has been suspended due to a policy violation or administrative action. Please contact support for more information.',
                    'error', // Alert type
                    null,
                    'ban', // Icon
                    'system'
                ));
            }
        } else {
            // Reactivating: Send welcome back email
            $reactivatedUsers = User::whereIn('id', $validated['user_ids'])->get();
            foreach ($reactivatedUsers as $user) {
                $user->notify(new SystemNotification(
                    'Account Reactivated',
                    'Good news! Your account has been reactivated. You can now log in and access your dashboard.',
                    'success',
                    url('/login'),
                    'check-circle',
                    'system'
                ));
            }
        }

        return response()->json([
            'message' => "Users marked as {$validated['status']}",
        ]);
    }

    /**
     * Bulk delete users
     */
    public function bulkDeleteUsers(Request $request): JsonResponse
    {

        $validated = $request->validate([
            'user_ids' => ['required', 'array'],
            'user_ids.*' => ['exists:users,id'],
        ]);

        // Prevent deleting self
        if (in_array($request->user()->id, $validated['user_ids'])) {
            return response()->json(['message' => 'You cannot delete yourself'], 400);
        }

        $count = User::whereIn('id', $validated['user_ids'])
            ->where('id', '!=', $request->user()->id)
            ->delete();

        return response()->json([
            'message' => "{$count} users deleted successfully",
        ]);
    }

    /**
     * Delete single user
     */
    public function destroy(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized. Only admins can delete users.'], 403);
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Cannot delete yourself'], 400);
        }

        $user->delete();

        return response()->json([
            'message' => 'User deleted successfully',
        ]);
    }

    /**
     * Send email to user(s)
     */
    public function sendUserEmail(Request $request): JsonResponse
    {

        $validated = $request->validate([
            'user_ids' => ['required', 'array'],
            'user_ids.*' => ['exists:users,id'],
            'subject' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string'],
        ]);

        $users = User::whereIn('id', $validated['user_ids'])->get();
        // In a real app, queue this. For now, we'll simulate or send directly if mail configured.
        // For this task, we will just simulate success as requested in plan "notification/email"
        // But let's try to actually send a notification if possible, or just log it.

        foreach ($users as $user) {
            $user->notify(new SystemNotification(
                $validated['subject'],
                $validated['message'],
                'info',
                null, // No action URL for generic email
                'mail',
                'system'
            ));
            // meaningful logging
            \Illuminate\Support\Facades\Log::info("Admin sent email to {$user->email}: {$validated['subject']}");
        }

        return response()->json([
            'message' => 'Email sent to '.count($users).' users',
        ]);
    }

    /**
     * Invite a new user
     */
    public function inviteUser(Request $request): JsonResponse
    {

        $validated = $request->validate([
            'email' => ['required', 'email', 'unique:users,email'],
            'name' => ['nullable', 'string', 'max:255'],
            'role' => ['required', Rule::in(['user', 'staff', 'admin'])],
            'account_type' => ['required', Rule::in(['individual', 'company'])],
        ]);

        // Create user with random password
        $password = \Illuminate\Support\Str::random(12);

        $user = User::create([
            'name' => $validated['name'] ?? explode('@', $validated['email'])[0],
            'email' => $validated['email'],
            'password' => Hash::make($password),
            'role' => $validated['role'],
            'account_type' => $validated['account_type'],
            'is_active' => false,
            // 'email_verified_at' => now(), // Do not auto-verify invited users.
            'verification_status' => 'invited',
        ]);

        // Profile created by UserObserver

        // Generate password reset token
        $token = \Illuminate\Support\Facades\Password::broker()->createToken($user);
        
        $frontendUrl = config('app.frontend_url');
        if (empty($frontendUrl) || str_contains($frontendUrl, 'localhost') || str_contains($frontendUrl, '127.0.0.1')) {
            $appUrl = config('app.url');
            if ($appUrl && !str_contains($appUrl, 'localhost') && !str_contains($appUrl, '127.0.0.1')) {
                $frontendUrl = $appUrl;
            }
        }
        $frontendUrl = rtrim($frontendUrl ?: 'http://localhost:5173', '/');
        $resetUrl = $frontendUrl."/reset-password?token={$token}&email=".urlencode($user->email);

        // Send invitation email
        $user->notify(new \App\Notifications\UserInvited($resetUrl));

        return response()->json([
            'message' => 'User invited successfully',
            'user' => $user->fresh(['profile']),
            // 'debug_link' removed for security
        ], 201);
    }

    /**
     * Resend invitation email
     */
    public function resendInvite(Request $request, User $user): JsonResponse
    {

        if ($user->email_verified_at) {
            return response()->json(['message' => 'User is already verified and active.'], 400);
        }

        // Generate new password reset token
        $token = \Illuminate\Support\Facades\Password::broker()->createToken($user);
        
        $frontendUrl = config('app.frontend_url');
        if (empty($frontendUrl) || str_contains($frontendUrl, 'localhost') || str_contains($frontendUrl, '127.0.0.1')) {
            $appUrl = config('app.url');
            if ($appUrl && !str_contains($appUrl, 'localhost') && !str_contains($appUrl, '127.0.0.1')) {
                $frontendUrl = $appUrl;
            }
        }
        $frontendUrl = rtrim($frontendUrl ?: 'http://localhost:5173', '/');
        $resetUrl = $frontendUrl."/reset-password?token={$token}&email=".urlencode($user->email);

        // Resend invitation email
        $user->notify(new \App\Notifications\UserInvited($resetUrl));

        return response()->json([
            'message' => 'Invitation resent successfully',
        ]);
    }

    /**
     * Clear system cache (Admin)
     */
    public function clearCache(Request $request): JsonResponse
    {
        if (! $request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized. Only admins can clear system cache.'], 403);
        }

        try {
            try {
                \Illuminate\Support\Facades\Artisan::call('optimize:clear');
            } catch (\Throwable $artisanError) {
                // Fallback to native PHP cache/file deletion
                \Illuminate\Support\Facades\Cache::flush();
                
                // Clear view cache
                $viewPath = config('view.compiled');
                if ($viewPath && file_exists($viewPath)) {
                    foreach (glob($viewPath . '/*') as $file) {
                        if (is_file($file)) {
                            @unlink($file);
                        }
                    }
                }

                // Clear cached config, routes, events
                $cacheFiles = [
                    app()->getCachedConfigPath(),
                    app()->getCachedRoutesPath(),
                    app()->getCachedEventsPath(),
                ];
                foreach ($cacheFiles as $filePath) {
                    if (file_exists($filePath)) {
                        @unlink($filePath);
                    }
                }
            }

            return response()->json([
                'message' => 'System cache cleared successfully.',
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to clear cache: '.$e->getMessage()], 500);
        }
    }

    /**
     * Get automated cache settings
     */
    public function getCacheSettings(Request $request): JsonResponse
    {
        $frequency = \App\Models\RecruitmentSetting::where('key', 'cache_auto_clear_frequency')->value('value') ?? 'never';

        return response()->json([
            'frequency' => $frequency,
        ]);
    }

    /**
     * Update automated cache settings
     */
    public function updateCacheSettings(Request $request): JsonResponse
    {
        if (! $request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized. Only admins can update cache settings.'], 403);
        }

        $validated = $request->validate([
            'frequency' => ['required', 'in:never,hourly,daily,weekly'],
        ]);

        \App\Models\RecruitmentSetting::updateOrCreate(
            ['key' => 'cache_auto_clear_frequency'],
            ['value' => $validated['frequency'], 'type' => 'string', 'group' => 'system']
        );

        return response()->json([
            'message' => 'Cache automation settings updated.',
            'frequency' => $validated['frequency'],
        ]);
    }

    /**
     * Recalculate all vetting scores (Admin only)
     */
    public function recalculateVettingScores(Request $request): JsonResponse
    {
        if (! $request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized. Only admins can recalculate vetting scores.'], 403);
        }

        try {
            // Queue the vetting analysis Artisan command
            \Illuminate\Support\Facades\Artisan::queue('vetting:analyze-all', ['--force' => true]);

            return response()->json([
                'message' => 'Vetting scores recalculation started in the background. Vetting metrics will update shortly.',
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to start calculation: '.$e->getMessage()], 500);
        }
    }
}
