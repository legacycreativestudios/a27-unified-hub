<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * List all notifications for the authenticated user.
     */
    public function index(Request $request)
    {
        $notifications = Notification::where('notifiable_id', $request->user()->id)
            ->where('notifiable_type', 'App\Models\User')
            ->latest()
            ->get()
            ->map(function ($notification) {
                // Map database technical type to human-friendly icon/module
                $typeMapping = [
                    'cleaning_booking' => 'cleaning',
                    'cleaning_cancelled' => 'cleaning',
                    'cleaning_rescheduled' => 'cleaning',
                    'design_booked' => 'design',
                    'design_update' => 'design',
                    'design_cancelled' => 'design',
                    'property_inquiry' => 'properties',
                    'new_application' => 'recruitment',
                    'application_status_updated' => 'recruitment',
                ];

                // If type is a class name (from notify()), extract basename or map it
                $dbType = $notification->type;
                if (str_contains($dbType, '\\')) {
                    $parts = explode('\\', $dbType);
                    $dbType = end($parts);
                }

                $module = $notification->data['module'] ?? ($typeMapping[$notification->type] ?? 'general');
                
                return [
                    'id' => $notification->id,
                    'type' => $notification->data['type'] ?? 'info',
                    'title' => $notification->title ?? ($notification->data['title'] ?? $dbType),
                    'message' => $notification->message ?? ($notification->data['message'] ?? ''),
                    'link' => $notification->link ?? ($notification->data['link'] ?? null),
                    'icon' => $notification->icon ?? ($notification->data['icon'] ?? null),
                    'module' => $module,
                    'is_read' => $notification->is_read, // Uses accessor
                    'created_at' => $notification->created_at->diffForHumans(),
                    'timestamp' => $notification->created_at->toISOString(),
                ];
            });

        return response()->json($notifications);
    }

    /**
     * Mark a notification as read.
     */
    public function markAsRead(Request $request, Notification $notification)
    {
        // Ensure the notification belongs to the authenticated user
        if ($notification->notifiable_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $notification->update([
            'read_at' => now(),
        ]);

        return response()->json(['message' => 'Notification marked as read']);
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllAsRead(Request $request)
    {
        Notification::where('notifiable_id', $request->user()->id)
            ->where('notifiable_type', 'App\Models\User')
            ->whereNull('read_at')
            ->update([
                'read_at' => now(),
            ]);

        return response()->json(['message' => 'All notifications marked as read']);
    }

    /**
     * Delete all notifications for the authenticated user.
     */
    public function deleteAll(Request $request)
    {
        Notification::where('notifiable_id', $request->user()->id)
            ->where('notifiable_type', 'App\Models\User')
            ->delete();

        return response()->json(['message' => 'All notifications deleted']);
    }
}
