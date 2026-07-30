<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\InterviewController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\JobApplicationController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\JobInvitationController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProfileController;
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
    Route::get('/for-you', [JobController::class, 'forYou'])->middleware('auth:sanctum');
    Route::get('/featured', [JobController::class, 'featured']);
    Route::get('/saved', [App\Http\Controllers\Api\SavedJobController::class, 'index'])->middleware('auth:sanctum');
    Route::get('/{job}', [JobController::class, 'show']);
});

// General Recommendations
Route::get('/recommendations', [App\Http\Controllers\Api\RecommendationController::class, 'index'])->middleware('auth:sanctum');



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

    // PDF Exports
    Route::prefix('recruitment/pdf')->middleware('feature:enable_recruitment')->group(function () {
        Route::get('/cv', [\App\Http\Controllers\Api\Recruitment\PdfExportController::class, 'exportUserCv']);
        Route::get('/cv/{id}', [\App\Http\Controllers\Api\Recruitment\PdfExportController::class, 'exportUserCvById']);
        Route::get('/applications/{id}/export', [\App\Http\Controllers\Api\Recruitment\PdfExportController::class, 'exportApplication']);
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

    // Admin/Staff Shared Routes
    Route::prefix('admin')->middleware(['auth:sanctum', 'admin_or_staff'])->group(function () {
        Route::get('/recruitment/commissions', [App\Http\Controllers\Api\AdminCommissionController::class, 'index']);
    });

    Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
        Route::get('/design/config', [App\Http\Controllers\Api\SettingController::class, 'getDesignConfig']);
        Route::post('/design/config', [App\Http\Controllers\Api\SettingController::class, 'updateDesignConfig']);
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
        Route::post('/recruitment/recalculate-scores', [AdminController::class, 'recalculateVettingScores']);
        // Route moved to admin_or_staff group above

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
        Route::post('/emails/logs/clear', [App\Http\Controllers\Api\AdminEmailController::class, 'clear']);
        Route::get('/emails/logs/{id}', [App\Http\Controllers\Api\AdminEmailController::class, 'show']);
        Route::post('/emails/send-test', [App\Http\Controllers\Api\AdminEmailController::class, 'sendTest']);

        // Email Templates
        Route::get('/email-templates', [App\Http\Controllers\Api\EmailTemplateController::class, 'index']);
        Route::get('/email-templates/{id}', [App\Http\Controllers\Api\EmailTemplateController::class, 'show']);
        Route::get('/email-templates/{id}', [App\Http\Controllers\Api\EmailTemplateController::class, 'show']);
        Route::put('/email-templates/{id}', [App\Http\Controllers\Api\EmailTemplateController::class, 'update']);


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


