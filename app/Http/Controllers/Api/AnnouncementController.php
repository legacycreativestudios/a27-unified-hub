<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    /**
     * List announcements for the authenticated user.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        $announcements = Announcement::published()
            ->where(function ($query) use ($user) {
                $query->whereNull('target_audience')
                    ->orWhereJsonContains('target_audience', 'all')
                    ->orWhereJsonContains('target_audience', $user->role)
                    ->orWhereJsonContains('target_audience', $user->account_type);
            })
            ->orderBy('published_at', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        // Load read status
        $readAnnouncements = $user->announcements()->pluck('announcement_id')->toArray();

        $announcements->getCollection()->transform(function ($announcement) use ($readAnnouncements) {
            $announcement->is_read = in_array($announcement->id, $readAnnouncements);
            return $announcement;
        });

        return $announcements;
    }

    /**
     * Show a specific announcement and mark it as read.
     */
    public function show(Request $request, Announcement $announcement)
    {
        $user = $request->user();

        // Security check
        $audience = $announcement->target_audience;
        $isAuthorized = empty($audience) || 
                        in_array('all', $audience) || 
                        in_array($user->role, $audience) || 
                        in_array($user->account_type, $audience);

        if (!$isAuthorized || $announcement->status !== 'published') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Mark as read
        if (!$user->announcements()->where('announcement_id', $announcement->id)->exists()) {
            $user->announcements()->attach($announcement->id, ['read_at' => now()]);
        }

        return $announcement;
    }

    /**
     * Get unread count for the widget.
     */
    public function unreadCount(Request $request)
    {
        $user = $request->user();
        
        $totalAnnouncements = Announcement::published()
            ->where(function ($query) use ($user) {
                $query->whereNull('target_audience')
                    ->orWhereJsonContains('target_audience', 'all')
                    ->orWhereJsonContains('target_audience', $user->role)
                    ->orWhereJsonContains('target_audience', $user->account_type);
            })
            ->count();

        $readCount = $user->announcements()->count();

        return response()->json([
            'unread_count' => max(0, $totalAnnouncements - $readCount)
        ]);
    }

    /**
     * Mark a specific announcement as read.
     */
    public function markAsRead(Request $request, Announcement $announcement)
    {
        $user = $request->user();

        if (!$user->announcements()->where('announcement_id', $announcement->id)->exists()) {
            $user->announcements()->attach($announcement->id, ['read_at' => now()]);
        }

        return response()->json(['message' => 'Marked as read']);
    }
}
