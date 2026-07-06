<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobListing;
use App\Notifications\SystemNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StaffController extends Controller
{
    /**
     * Check if user is staff or admin, return error response if not
     */
    private function checkStaff(Request $request): ?JsonResponse
    {
        $user = $request->user();
        if (! $user || (! $user->isStaff() && ! $user->isAdmin())) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return null;
    }

    /**
     * Get staff dashboard statistics
     */
    public function stats(Request $request): JsonResponse
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }
        $pendingJobs = JobListing::where('status', 'pending')->count();

        $todayApproved = JobListing::where('status', 'active')
            ->whereDate('updated_at', today())
            ->count();

        $todayRejected = JobListing::where('status', 'rejected')
            ->whereDate('updated_at', today())
            ->count();

        return response()->json([
            'queue' => [
                'jobs' => $pendingJobs,
                'properties' => 0,
                'bookings' => 0,
                'design' => 0,
                'total' => $pendingJobs,
            ],
            'today' => [
                'approved' => $todayApproved,
                'rejected' => $todayRejected,
                'total' => $todayApproved + $todayRejected,
            ],
        ]);
    }

    /**
     * Get moderation queue
     */
    public function queue(Request $request): JsonResponse
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }
        $type = $request->get('type', 'all');
        $items = [];

        // Jobs queue
        if ($type === 'all' || $type === 'jobs') {
            $jobs = JobListing::with(['employer:id,name,company_name'])
                ->where('status', 'pending')
                ->orderBy('created_at', 'asc')
                ->limit(20)
                ->get()
                ->map(function ($job) {
                    return [
                        'id' => $job->id,
                        'type' => 'job',
                        'title' => $job->title,
                        'subtitle' => $job->employer?->company_name ?? $job->employer?->name,
                        'details' => [
                            'location' => $job->location,
                            'salary' => $job->salary_min && $job->salary_max
                                ? '₦'.number_format($job->salary_min).' - ₦'.number_format($job->salary_max)
                                : 'Not specified',
                            'type' => $job->job_type,
                        ],
                        'created_at' => $job->created_at->diffForHumans(),
                        'raw_date' => $job->created_at,
                    ];
                });

            $items = array_merge($items, $jobs->toArray());
        }

        // Sort by date (oldest first for FIFO processing)
        usort($items, fn ($a, $b) => strtotime($a['raw_date']) - strtotime($b['raw_date']));

        return response()->json([
            'items' => $items,
            'counts' => [
                'jobs' => JobListing::where('status', 'pending')->count(),
                'properties' => 0,
                'bookings' => 0,
                'design' => 0,
            ],
        ]);
    }

    /**
     * Approve an item
     */
    public function approve(Request $request, string $type, int $id): JsonResponse
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }
        $user = $request->user();
        $item = null;
        $ownerId = null;
        $notificationTitle = '';
        $notificationMessage = '';

        switch ($type) {
            case 'job':
                $item = JobListing::findOrFail($id);
                $item->update(['status' => 'active']);
                $ownerId = $item->employer_id;
                $notificationTitle = 'Job Listing Approved';
                $notificationMessage = "Your job listing '{$item->title}' has been approved and is now live.";
                break;

            default:
                return response()->json(['message' => 'Invalid type'], 400);
        }

        // Notify the owner
        if ($ownerId) {
            $owner = \App\Models\User::find($ownerId);
            if ($owner) {
                $owner->notify(new SystemNotification(
                    $notificationTitle,
                    $notificationMessage,
                    'success',
                    '/dashboard', // Could be more specific based on type
                    'check-circle',
                    $type // 'job', 'property', etc maps to module
                ));
            }
        }

        return response()->json([
            'message' => ucfirst($type).' approved successfully',
            'item' => $item->fresh(),
        ]);
    }

    /**
     * Reject an item
     */
    public function reject(Request $request, string $type, int $id): JsonResponse
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:10', 'max:500'],
        ]);

        $user = $request->user();
        $item = null;
        $ownerId = null;
        $notificationTitle = '';

        switch ($type) {
            case 'job':
                $item = JobListing::findOrFail($id);
                $item->update([
                    'status' => 'rejected',
                    'rejection_reason' => $validated['reason'],
                ]);
                $ownerId = $item->employer_id;
                $notificationTitle = 'Job Listing Rejected';
                break;

            default:
                return response()->json(['message' => 'Invalid type'], 400);
        }

        // Notify the owner
        if ($ownerId) {
            $owner = \App\Models\User::find($ownerId);
            if ($owner) {
                $owner->notify(new SystemNotification(
                    $notificationTitle,
                    "Reason: {$validated['reason']}",
                    'error',
                    '/dashboard',
                    'x-circle',
                    $type
                ));
            }
        }

        return response()->json([
            'message' => ucfirst($type).' rejected',
            'item' => $item->fresh(),
        ]);
    }

    /**
     * Get item details for review
     */
    public function getItem(Request $request, string $type, int $id): JsonResponse
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }
        $item = null;

        switch ($type) {
            case 'job':
                $item = JobListing::with(['employer', 'employer.profile', 'category'])->findOrFail($id);
                break;
            default:
                return response()->json(['message' => 'Invalid type'], 400);
        }

        return response()->json(['item' => $item]);
    }

    /**
     * Get staff activity log
     */
    public function activity(Request $request): JsonResponse
    {
        if ($error = $this->checkStaff($request)) {
            return $error;
        }
        // Get recent approvals/rejections processed by this staff
        $userId = $request->user()->id;

        // This would typically use an ActivityLog model, but for now we'll return notifications created by this staff
        $recentActions = [];

        // Get jobs this staff reviewed
        $jobs = JobListing::whereIn('status', ['active', 'rejected'])
            ->whereDate('updated_at', '>=', now()->subDays(7))
            ->orderByDesc('updated_at')
            ->limit(20)
            ->get()
            ->map(fn ($j) => [
                'type' => 'job',
                'action' => $j->status === 'active' ? 'approved' : 'rejected',
                'title' => $j->title,
                'time' => $j->updated_at->diffForHumans(),
            ]);

        return response()->json([
            'activities' => $jobs,
        ]);
    }
}
