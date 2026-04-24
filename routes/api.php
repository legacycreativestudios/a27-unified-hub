<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CleaningController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DesignController;
use App\Http\Controllers\Api\InterviewController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\JobApplicationController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\JobInvitationController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\RecruitmentDashboardController;
use App\Http\Controllers\Api\ResumeController;
use App\Http\Controllers\Api\StaffController;
use App\Http\Controllers\Api\UserSettingsController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application.
|
*/

// Public routes
// Public routes
Route::get('/public/settings', [App\Http\Controllers\Api\PublicSettingController::class, 'index']);
Route::get('/public/config', [App\Http\Controllers\Api\PublicSettingController::class, 'getPublicConfig']);
Route::get('/public/maintenance-status', [App\Http\Controllers\Api\PublicSettingController::class, 'maintenanceStatus']);
Route::get('/public/seo-settings', [App\Http\Controllers\Api\PublicSettingController::class, 'seoSettings']);

Route::middleware(['throttle:6,1', 'honeypot'])->group(function () {
    Route::post('/register/send-otp', [AuthController::class, 'sendOTP']);
    Route::post('/register/verify-otp', [AuthController::class, 'verifyOTP']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/password/forgot', [AuthController::class, 'forgotPassword']);
    Route::post('/password/reset', [AuthController::class, 'resetPassword']);
});

// Public options for forms
Route::get('/options/profile', [ProfileController::class, 'options']);
Route::get('/attributes/{type}', [App\Http\Controllers\Api\AttributeController::class, 'index']);

// Public job routes
Route::prefix('jobs')->middleware('feature:enable_recruitment')->group(function () {
    Route::get('/', [JobController::class, 'index']);
    Route::get('/categories', [JobController::class, 'categories']);
    Route::get('/industries', [JobController::class, 'industries']);

    Route::get('/my-jobs', [JobController::class, 'myJobs'])->middleware('auth:sanctum'); // Moved here to avoid collision with {job}
    Route::get('/recommended', [JobController::class, 'recommended'])->middleware('auth:sanctum');
    Route::get('/featured', [JobController::class, 'featured']);
    Route::get('/saved', [App\Http\Controllers\Api\SavedJobController::class, 'index'])->middleware('auth:sanctum');
    Route::get('/{job}', [JobController::class, 'show']);
});

// General Recommendations
Route::get('/recommendations', [App\Http\Controllers\Api\RecommendationController::class, 'index'])->middleware('auth:sanctum');

// Public cleaning routes
Route::prefix('cleaning')->middleware('feature:enable_cleaning')->group(function () {
    Route::get('/pricing', [CleaningController::class, 'pricing']);
    Route::post('/calculate', [CleaningController::class, 'calculatePrice']);
    Route::get('/slots', [CleaningController::class, 'availableSlots']);
});

// Public property routes
Route::prefix('properties')->middleware('feature:enable_real_estate')->group(function () {
    Route::get('/', [PropertyController::class, 'index']);
    Route::get('/types', [PropertyController::class, 'types']);
    Route::get('/featured', [PropertyController::class, 'featured']);
    // Wildcard route moved down to avoid collision
});

// Public design routes
Route::prefix('design')->middleware('feature:enable_interior_design')->group(function () {
    Route::get('/packages', [DesignController::class, 'packages']);
    Route::get('/portfolio', [DesignController::class, 'portfolio']);
});

// Fallback login route for API unauthenticated redirects
Route::get('/login', function () {
    return response()->json(['message' => 'Unauthenticated.'], 401);
})->name('login');

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Broadcaster
    Broadcast::routes(['middleware' => ['auth:sanctum']]);

    // Auth
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Profile Management
    Route::prefix('profile')->group(function () {
        Route::get('/', [ProfileController::class, 'show']);
        Route::put('/', [ProfileController::class, 'update']);
        Route::post('/avatar', [ProfileController::class, 'uploadAvatar']);
        Route::post('/avatar/media', [ProfileController::class, 'setAvatarFromMedia']);
        Route::delete('/avatar', [ProfileController::class, 'removeAvatar']);
        Route::post('/cv', [ProfileController::class, 'uploadCV']);
        Route::delete('/cv', [ProfileController::class, 'removeCV']);
        Route::post('/logo', [ProfileController::class, 'uploadLogo']);
        Route::post('/logo/media', [ProfileController::class, 'setLogoFromMedia']);
        Route::post('/upgrade', [ProfileController::class, 'upgradeToCompany']);
        Route::get('/requirements', [ProfileController::class, 'requirements']);
    });

    // User Settings & Security
    Route::prefix('user/settings')->group(function () {
        Route::get('/', [UserSettingsController::class, 'index']);
        Route::post('/', [UserSettingsController::class, 'update']);
        Route::put('/profile', [UserSettingsController::class, 'updateProfile']);
        Route::put('/password', [UserSettingsController::class, 'updatePassword']);
    });

    // Media Library
    Route::prefix('media')->group(function () {
        Route::get('/', [MediaController::class, 'index']);
        Route::post('/', [MediaController::class, 'store']);
        Route::post('/external', [MediaController::class, 'storeExternal']);
        Route::get('/{media}', [MediaController::class, 'show']);
        Route::put('/{media}', [MediaController::class, 'update']);
        Route::delete('/{media}', [MediaController::class, 'destroy']);
    });

    // Resumes (CV Builder)
    Route::apiResource('resumes', ResumeController::class);

    // Interviews
    Route::apiResource('interviews', InterviewController::class)->middleware('feature:enable_recruitment');
    Route::post('interviews/{interview}/feedback', [InterviewController::class, 'storeFeedback'])->middleware('feature:enable_recruitment');

    // Commissions
    Route::get('/commissions', [App\Http\Controllers\Api\EmployerCommissionController::class, 'index']);
    Route::get('/candidate/commissions', [App\Http\Controllers\Api\CandidateCommissionController::class, 'index']);

    // Invoices
    Route::prefix('invoices')->group(function () {
        Route::get('/', [InvoiceController::class, 'index']);
        Route::get('/summary', [InvoiceController::class, 'summary']);
        Route::get('/{invoice}', [InvoiceController::class, 'show']);
        Route::post('/{invoice}/pay', [InvoiceController::class, 'pay']);
    });

    // Jobs - Protected routes
    Route::prefix('jobs')->middleware('feature:enable_recruitment')->group(function () {
        // my-jobs moved to public block due to routing order
        Route::get('/{job}/insights', [JobController::class, 'insights']); // Stats & Recent Apps
        Route::get('/{job}/matches', [JobController::class, 'matches']); // Suggested candidates
        Route::post('/', [JobController::class, 'store']); // Create job
        // Route::get('/my-jobs', [JobController::class, 'myJobs']); // Employer's jobs (deprecated here, moved to public but kept for safety if needed, check earlier move)
        /* Note: my-jobs actually moved to public block line 44, removing duplicate if present or ignoring if already removed */

        Route::post('/bulk', [JobController::class, 'bulkAction']); // Employer bulk actions
        Route::put('/{job}', [JobController::class, 'update']); // Update job
        Route::put('/{job}/status', [JobController::class, 'updateStatus']); // Update status
        Route::delete('/{job}', [JobController::class, 'destroy']); // Delete job
        Route::post('/{job}/close', [JobController::class, 'close']); // Close job
        Route::post('/{job}/apply', [JobApplicationController::class, 'apply'])->middleware('throttle:3,1'); // Apply (Strict 3 per min)
        Route::get('/{job}/applications', [JobApplicationController::class, 'jobApplications']); // Employer view
        // Route::post('/subscribe', [App\Http\Controllers\Api\SubscriptionController::class, 'subscribe']); // Buy plan
        // Route::get('/subscription', [App\Http\Controllers\Api\SubscriptionController::class, 'current']); // Get Status
        Route::get('/candidates/{user}', [JobApplicationController::class, 'candidateProfile']); // View candidate profile
        Route::post('/candidates/{user}/invite', [JobController::class, 'inviteCandidate']); // Invite candidate to apply

        // Saved Jobs
        // Saved Jobs (Index moved to public block to avoid collision)
        Route::post('/{job}/save', [App\Http\Controllers\Api\SavedJobController::class, 'toggle']);
        Route::get('/{job}/check-saved', [App\Http\Controllers\Api\SavedJobController::class, 'check']);

        // Moderation
        Route::post('/{job}/report', [JobController::class, 'report']);
        Route::post('/{job}/suspend', [JobController::class, 'suspend']); // Admin check inside controller or middleware
        Route::put('/{job}/internal-notes', [JobController::class, 'updateInternalNotes']);
    });

    // Invitations
    Route::prefix('invitations')->middleware('feature:enable_recruitment')->group(function () {
        Route::get('/', [JobInvitationController::class, 'index']);
        Route::post('/', [JobInvitationController::class, 'store']); // New standard route
        Route::get('/{invitation}', [JobInvitationController::class, 'show']);
        Route::post('/{invitation}/accept', [JobInvitationController::class, 'accept']);
        Route::post('/{invitation}/reject', [JobInvitationController::class, 'reject']);
    });

    // Applications
    Route::prefix('applications')->middleware('feature:enable_recruitment')->group(function () {
        Route::get('/my-applications', [JobApplicationController::class, 'myApplications']); // My applications
        Route::get('/stats', [JobApplicationController::class, 'stats']); // Employer stats
        Route::get('/recent', [JobApplicationController::class, 'recentApplications']); // Recent applications
        Route::get('/all', [JobApplicationController::class, 'allApplications']);
        Route::post('/bulk', [JobApplicationController::class, 'bulkUpdateStatus']); // Bulk update
        Route::get('/{application}', [JobApplicationController::class, 'show']); // View application
        Route::get('/{application}/cv', [JobApplicationController::class, 'downloadCv'])->name('api.applications.download-cv');
        Route::put('/{application}/status', [JobApplicationController::class, 'updateStatus']); // Update status
        Route::post('/{application}/accept-offer', [JobApplicationController::class, 'acceptOffer']); // Accept offer
        Route::post('/{application}/withdraw', [JobApplicationController::class, 'withdraw']); // Withdraw
    });

    // Cleaning Bookings
    Route::prefix('cleaning')->middleware('feature:enable_cleaning')->group(function () {
        Route::post('/book', [CleaningController::class, 'book']);
        Route::get('/my-bookings', [CleaningController::class, 'myBookings']);
        Route::get('/{booking}', [CleaningController::class, 'show']);
        Route::post('/{booking}/cancel', [CleaningController::class, 'cancel']);
        Route::put('/{booking}/reschedule', [CleaningController::class, 'reschedule']);
    });

    // Property Inquiries
    Route::prefix('properties')->middleware('feature:enable_real_estate')->group(function () {
        Route::get('/my-inquiries', [PropertyController::class, 'myInquiries']);
        Route::get('/my-viewings', [PropertyController::class, 'myViewings']);
        Route::get('/viewings/{id}', [PropertyController::class, 'showViewing']);
        Route::get('/my-saved-properties', [PropertyController::class, 'saved']);
        Route::get('/agent-inquiries', [PropertyController::class, 'agentInquiries']);
        Route::post('/inquiries/{inquiry}/respond', [PropertyController::class, 'respondToInquiry']);

        Route::post('/{property:id}/inquire', [PropertyController::class, 'inquire']);
        Route::post('/{property:id}/schedule-viewing', [PropertyController::class, 'scheduleViewing']);
        Route::post('/{property:id}/toggle-save', [PropertyController::class, 'toggleSave']);

        // Public wildcard moved here or just below
        Route::get('/{property}', [PropertyController::class, 'show'])->withoutMiddleware(['auth:sanctum', 'feature:enable_real_estate']);
    });

    // Design Projects
    Route::prefix('design')->middleware('feature:enable_interior_design')->group(function () {
        Route::post('/book', [DesignController::class, 'book']);
        Route::get('/my-projects', [DesignController::class, 'myProjects']);
        Route::get('/{project}', [DesignController::class, 'show']);
        Route::post('/{project}/feedback', [DesignController::class, 'addFeedback']);
        Route::post('/{project}/cancel', [DesignController::class, 'cancel']);
        Route::put('/{project}/status', [DesignController::class, 'updateStatus']);
    });

    // Dashboard
    Route::prefix('dashboard')->group(function () {
        Route::get('/init', [DashboardController::class, 'init']); // Optimized single-request endpoint
        Route::get('/stats', [DashboardController::class, 'stats']);
        Route::get('/activities', [DashboardController::class, 'activities']);
        Route::get('/quick-actions', [DashboardController::class, 'quickActions']);
        Route::get('/service-summary', [DashboardController::class, 'serviceSummary']);
        Route::get('/candidate', [RecruitmentDashboardController::class, 'candidateStats']);
        Route::get('/employer', [RecruitmentDashboardController::class, 'employerStats']);
        Route::get('/highlights', [App\Http\Controllers\Api\DashboardHighlightController::class, 'index']);
        Route::get('/pending-actions', [DashboardController::class, 'userPendingActions']);

        // Admin-only Dashboard Endpoints
        Route::get('/admin/pending-actions', [DashboardController::class, 'adminPendingActions']);
        Route::get('/admin/activities', [DashboardController::class, 'adminActivities']);
        Route::get('/admin/recruitment/stats', [App\Http\Controllers\Api\AdminRecruitmentController::class, 'stats']);
        Route::get('/admin/recruitment/export', [App\Http\Controllers\Api\AdminRecruitmentController::class, 'export']);

        // Real Estate Dashboard
        Route::get('/real-estate/stats', [App\Http\Controllers\Api\RealEstateDashboardController::class, 'userStats']);
    });

    // Shared Admin/Staff Job Management (Controller checks permissions)
    Route::prefix('admin')->middleware(['auth:sanctum'])->group(function () {
        Route::put('/jobs/bulk-status', [AdminController::class, 'bulkUpdateJobStatus']);
        Route::post('/jobs/bulk-delete', [AdminController::class, 'bulkDeleteJobs']);
        Route::get('/jobs', [AdminController::class, 'jobs']);
        Route::get('/applications', [AdminController::class, 'jobApplications']);
        Route::put('/jobs/{job}/status', [AdminController::class, 'updateJobStatus']);
        Route::put('/jobs/reports/{id}/resolve', [App\Http\Controllers\Api\AdminRecruitmentController::class, 'resolveReport']);
        Route::post('/jobs/{job}/toggle-featured', [AdminController::class, 'toggleFeatured']);
        Route::delete('/jobs/{job}', [AdminController::class, 'destroyJob']);
        Route::get('/jobs/categories', [AdminController::class, 'categories']);
    });

    // Staff Routes
    Route::prefix('staff')->group(function () {
        Route::get('/stats', [StaffController::class, 'stats']);
        Route::get('/queue', [StaffController::class, 'queue']);
        Route::get('/item/{type}/{id}', [StaffController::class, 'getItem']);
        Route::post('/approve/{type}/{id}', [StaffController::class, 'approve']);
        Route::post('/reject/{type}/{id}', [StaffController::class, 'reject']);
        Route::get('/activity', [StaffController::class, 'activity']);
    });

    // Admin Routes
    Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);
        Route::get('/revenue', [AdminController::class, 'revenue']);
        Route::get('/activity', [AdminController::class, 'activity']);
        Route::get('/settings', [AdminController::class, 'settings']);
        Route::get('/health', [\App\Http\Controllers\Api\SystemHealthController::class, 'index']);
        Route::post('/health/queue/retry', [\App\Http\Controllers\Api\SystemHealthController::class, 'retryFailedJobs']);
        Route::post('/health/queue/restart', [\App\Http\Controllers\Api\SystemHealthController::class, 'restartQueue']);
        Route::post('/health/queue/clear', [\App\Http\Controllers\Api\SystemHealthController::class, 'clearQueue']);
        Route::post('/health/queue/flush', [\App\Http\Controllers\Api\SystemHealthController::class, 'flushFailedJobs']);
        Route::get('/health/email-logs', [\App\Http\Controllers\Api\SystemHealthController::class, 'getEmailLogs']);

        // Access Control
        Route::get('/access/stats', [\App\Http\Controllers\Api\AdminAccessController::class, 'stats']);
        Route::get('/access/settings', [\App\Http\Controllers\Api\AdminAccessController::class, 'getSettings']);
        Route::post('/access/settings', [\App\Http\Controllers\Api\AdminAccessController::class, 'updateSetting']);

        // Visual Design Hub (CMS)
        Route::get('/design/config', [\App\Http\Controllers\Api\AdminDesignController::class, 'index']);
        Route::post('/design/config', [\App\Http\Controllers\Api\AdminDesignController::class, 'update']);

        // Job management (Admin Only Operations) - MOVED TO SHARED
        // Route::put('/jobs/bulk-status', [AdminController::class, 'bulkUpdateJobStatus']);
        // Route::post('/jobs/bulk-delete', [AdminController::class, 'bulkDeleteJobs']);
        Route::post('/jobs/categories', [AdminController::class, 'storeCategory']);

        // User management
        Route::put('/users/bulk-status', [AdminController::class, 'bulkToggleUserStatus']); // PUT is better for status update
        Route::post('/users/bulk-delete', [AdminController::class, 'bulkDeleteUsers']);
        Route::post('/users/invite', [AdminController::class, 'inviteUser']);
        Route::post('/users/send-email', [AdminController::class, 'sendUserEmail']);

        Route::get('/users', [AdminController::class, 'users']);
        Route::post('/users', [AdminController::class, 'createUser']);
        Route::get('/users/{user}', [AdminController::class, 'showUser']);
        Route::put('/users/{user}', [AdminController::class, 'updateUser']);
        Route::post('/users/{user}/toggle-status', [AdminController::class, 'toggleUserStatus']);
        Route::post('/users/{user}/upgrade/approve', [AdminController::class, 'approveUpgrade']);
        Route::post('/users/{user}/upgrade/reject', [AdminController::class, 'rejectUpgrade']);
        Route::get('/users/{user}/cv', [AdminController::class, 'downloadUserCv']);
        Route::post('/users/{user}/resend-invite', [AdminController::class, 'resendInvite']);
        Route::delete('/users/{user}', [AdminController::class, 'destroy']);

        // Master Data Management
        Route::get('/attributes/{type}', [App\Http\Controllers\Api\AdminAttributeController::class, 'index']);
        Route::post('/attributes/{type}', [App\Http\Controllers\Api\AdminAttributeController::class, 'store']);
        Route::put('/attributes/{type}/{id}', [App\Http\Controllers\Api\AdminAttributeController::class, 'update']);
        Route::delete('/attributes/{type}/{id}', [App\Http\Controllers\Api\AdminAttributeController::class, 'destroy']);
        Route::post('/attributes/{type}/bulk-delete', [App\Http\Controllers\Api\AdminAttributeController::class, 'bulkDestroy']);

        // Data Management Hub
        Route::prefix('data')->group(function () {
            Route::get('/modules', [App\Http\Controllers\Api\DataManagementController::class, 'index']);
            Route::get('/export/{module}', [App\Http\Controllers\Api\DataManagementController::class, 'export']);
            Route::post('/import/{module}', [App\Http\Controllers\Api\DataManagementController::class, 'import']);
        });

        // Plan Management
        // Route::get('/plans', [App\Http\Controllers\Api\AdminPlanController::class, 'index']);
        // Route::post('/plans', [App\Http\Controllers\Api\AdminPlanController::class, 'store']);
        // Route::put('/plans/{plan}', [App\Http\Controllers\Api\AdminPlanController::class, 'update']);
        // Route::delete('/plans/{plan}', [App\Http\Controllers\Api\AdminPlanController::class, 'destroy']);
        // Route::post('/plans/{plan}/toggle', [App\Http\Controllers\Api\AdminPlanController::class, 'toggleStatus']);

        // Platform Settings (Unified)
        Route::get('/settings/all', [App\Http\Controllers\Api\SettingController::class, 'index']);
        Route::put('/settings/all', [App\Http\Controllers\Api\SettingController::class, 'update']);
        Route::post('/settings/upload', [App\Http\Controllers\Api\SettingController::class, 'uploadAsset']);
        Route::post('/settings/seo', [App\Http\Controllers\Api\SettingController::class, 'storeSeoEntry']);
        Route::delete('/settings/seo/{key}', [App\Http\Controllers\Api\SettingController::class, 'deleteSeoEntry']);

        // Analytics
        Route::get('/analytics/overview', [App\Http\Controllers\Api\AnalyticsController::class, 'overview']);

        // Cache Management
        Route::post('/cache/clear', [AdminController::class, 'clearCache']);
        Route::get('/cache/settings', [AdminController::class, 'getCacheSettings']);
        Route::put('/cache/settings', [AdminController::class, 'updateCacheSettings']);

        // Deploy Management (for shared hosting without terminal access)
        Route::prefix('design')->middleware('feature:enable_interior_design')->group(function () {
            Route::post('consultations', [\App\Http\Controllers\Api\DesignController::class, 'storeConsultation']);
            Route::get('projects', [\App\Http\Controllers\Api\DesignController::class, 'index']);
            Route::post('projects', [\App\Http\Controllers\Api\DesignController::class, 'storeProject']);
        });

        Route::prefix('deploy')->group(function () {
            Route::post('/extract-files', [\App\Http\Controllers\Api\DeployController::class, 'unzip']);
            Route::get('/status', [\App\Http\Controllers\Api\DeployController::class, 'status']);
            Route::post('/migrate', [\App\Http\Controllers\Api\DeployController::class, 'migrate']);
            Route::post('/seed', [\App\Http\Controllers\Api\DeployController::class, 'seed']);
            Route::post('/cache', [\App\Http\Controllers\Api\DeployController::class, 'clearCache']);
            Route::post('/optimize', [\App\Http\Controllers\Api\DeployController::class, 'optimize']);
            Route::post('/link-storage', [\App\Http\Controllers\Api\DeployController::class, 'linkStorage']);
            Route::get('/logs', [\App\Http\Controllers\Api\DeployController::class, 'logs']);
        });

        // Recruitment Settings (Legacy support or redirected)
        Route::get('/recruitment/settings', [App\Http\Controllers\Api\SettingController::class, 'index']); // Can filter by ?group=vetting etc
        Route::put('/recruitment/settings', [App\Http\Controllers\Api\SettingController::class, 'update']);
        Route::get('/recruitment/commissions', [App\Http\Controllers\Api\AdminCommissionController::class, 'index']);

        // Announcements (Admin)
        Route::get('/announcements', [App\Http\Controllers\Api\AdminAnnouncementController::class, 'index']);
        Route::post('/announcements', [App\Http\Controllers\Api\AdminAnnouncementController::class, 'store']);
        Route::get('/announcements/{announcement}', [App\Http\Controllers\Api\AdminAnnouncementController::class, 'show']);
        Route::put('/announcements/{announcement}', [App\Http\Controllers\Api\AdminAnnouncementController::class, 'update']);
        Route::delete('/announcements/{announcement}', [App\Http\Controllers\Api\AdminAnnouncementController::class, 'destroy']);
        Route::post('/announcements/{announcement}/broadcast', [App\Http\Controllers\Api\AdminAnnouncementController::class, 'broadcast']);

        // Email System
        Route::get('/emails/logs', [App\Http\Controllers\Api\AdminEmailController::class, 'index']);
        Route::post('/emails/logs/reset-stuck', [App\Http\Controllers\Api\AdminEmailController::class, 'resetStuckLogs']);
        Route::get('/emails/logs/{id}', [App\Http\Controllers\Api\AdminEmailController::class, 'show']);
        Route::post('/emails/send-test', [App\Http\Controllers\Api\AdminEmailController::class, 'sendTest']);

        // Email Templates
        Route::get('/email-templates', [App\Http\Controllers\Api\EmailTemplateController::class, 'index']);
        Route::get('/email-templates/{id}', [App\Http\Controllers\Api\EmailTemplateController::class, 'show']);
        Route::get('/email-templates/{id}', [App\Http\Controllers\Api\EmailTemplateController::class, 'show']);
        Route::put('/email-templates/{id}', [App\Http\Controllers\Api\EmailTemplateController::class, 'update']);

        // Real Estate Management
        Route::prefix('real-estate')->group(function () {
            Route::get('/stats', [App\Http\Controllers\Api\AdminRealEstateController::class, 'stats']);
            Route::get('/properties', [App\Http\Controllers\Api\AdminRealEstateController::class, 'index']);
            Route::post('/properties', [App\Http\Controllers\Api\AdminRealEstateController::class, 'store']);
            Route::get('/properties/{property:id}', [App\Http\Controllers\Api\AdminRealEstateController::class, 'show']);
            Route::put('/properties/{property:id}', [App\Http\Controllers\Api\AdminRealEstateController::class, 'update']);
            Route::delete('/properties/{property:id}', [App\Http\Controllers\Api\AdminRealEstateController::class, 'destroy']);

            Route::get('/inquiries', [App\Http\Controllers\Api\AdminRealEstateController::class, 'inquiries']);
            Route::delete('/inquiries/{id}', [App\Http\Controllers\Api\AdminRealEstateController::class, 'destroyInquiry']);

            Route::get('/viewings', [App\Http\Controllers\Api\AdminRealEstateController::class, 'viewings']);
            Route::get('/viewings/{id}', [App\Http\Controllers\Api\AdminRealEstateController::class, 'showViewing']);
            Route::put('/viewings/{id}/confirm', [App\Http\Controllers\Api\AdminRealEstateController::class, 'confirmViewing']);
            Route::put('/viewings/{id}/reschedule', [App\Http\Controllers\Api\AdminRealEstateController::class, 'rescheduleViewing']);
            Route::put('/viewings/{id}/assign-agent', [App\Http\Controllers\Api\AdminRealEstateController::class, 'assignAgent']);
            Route::delete('/viewings/{id}', [App\Http\Controllers\Api\AdminRealEstateController::class, 'destroyInquiry']); // Reuse destroy for now
        });
    });

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::delete('/notifications', [NotificationController::class, 'deleteAll']);

    // Announcements (User)
    Route::get('/announcements', [App\Http\Controllers\Api\AnnouncementController::class, 'index']);
    Route::get('/announcements/unread-count', [App\Http\Controllers\Api\AnnouncementController::class, 'unreadCount']);
    Route::get('/announcements/{announcement}', [App\Http\Controllers\Api\AnnouncementController::class, 'show']);
    Route::put('/announcements/{announcement}/read', [App\Http\Controllers\Api\AnnouncementController::class, 'markAsRead']);
    // Inquiries
    Route::prefix('inquiries')->group(function () {
        Route::post('/', [App\Http\Controllers\Api\InquiryController::class, 'store'])->withoutMiddleware('auth:sanctum')->middleware('honeypot');
        Route::middleware('can:manage-system')->group(function () {
            Route::get('/', [App\Http\Controllers\Api\InquiryController::class, 'index']);
            Route::get('/{inquiry}', [App\Http\Controllers\Api\InquiryController::class, 'show']);
            Route::put('/{inquiry}', [App\Http\Controllers\Api\InquiryController::class, 'update']);
            Route::delete('/{inquiry}', [App\Http\Controllers\Api\InquiryController::class, 'destroy']);
        });
    });
});

// =============================================================================
// ECOMMERCE MODULE
// Placed outside all auth groups so public browsing works without authentication.
// Internal sub-groups handle their own auth requirements.
// =============================================================================
Route::prefix('ecommerce')->middleware('feature:enable_ecommerce')->group(function () {

    // --- Public: Product Catalogue & Categories ---
    Route::get('products', [\App\Http\Controllers\Api\ProductController::class, 'index']);
    Route::get('products/{product:slug}', [\App\Http\Controllers\Api\ProductController::class, 'show']);
    Route::get('categories', [\App\Http\Controllers\Api\ProductController::class, 'categories']);

    // --- Authenticated Users: Cart & Orders ---
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('cart', [\App\Http\Controllers\Api\CartController::class, 'index']);
        Route::post('cart', [\App\Http\Controllers\Api\CartController::class, 'store']);
        Route::patch('cart/{cartItem}', [\App\Http\Controllers\Api\CartController::class, 'update']);
        Route::delete('cart/{cartItem}', [\App\Http\Controllers\Api\CartController::class, 'destroy']);

        Route::get('orders', [\App\Http\Controllers\Api\OrderController::class, 'index']);
        Route::post('checkout', [\App\Http\Controllers\Api\OrderController::class, 'store']);
        Route::get('orders/{order}', [\App\Http\Controllers\Api\OrderController::class, 'show']);
    });

    // --- Admin: Product & Order Management ---
    Route::middleware(['auth:sanctum', 'can:manage-system'])->prefix('admin')->group(function () {
        // Products CRUD
        Route::get('products', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'index']);
        Route::post('products', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'store']);
        Route::get('products/{product}', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'show']);
        Route::patch('products/{product}', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'update']);
        Route::delete('products/{product}', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'destroy']);

        // Categories CRUD
        Route::get('categories', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'indexCategories']);
        Route::post('categories', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'storeCategory']);
        Route::patch('categories/{category}', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'updateCategory']);
        Route::delete('categories/{category}', [\App\Http\Controllers\Api\Admin\AdminProductController::class, 'destroyCategory']);

        // Orders management
        Route::get('orders', [\App\Http\Controllers\Api\Admin\AdminOrderController::class, 'index']);
        Route::get('orders/{order}', [\App\Http\Controllers\Api\Admin\AdminOrderController::class, 'show']);
        Route::patch('orders/{order}/status', [\App\Http\Controllers\Api\Admin\AdminOrderController::class, 'updateStatus']);

        // Dashboard stats
        Route::get('stats', [\App\Http\Controllers\Api\Admin\AdminOrderController::class, 'stats']);
    });
});
