<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\User;
use App\Mail\AnnouncementMailable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Carbon;

class AdminAnnouncementController extends Controller
{
    public function index(Request $request)
    {
        return Announcement::orderBy('created_at', 'desc')->paginate($request->get('per_page', 20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'type' => 'required|in:dashboard,email,both',
            'target_audience' => 'nullable|array',
            'status' => 'required|in:draft,published',
            'published_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:published_at',
        ]);

        if ($validated['status'] === 'published' && empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        try {
            $validated['content'] = clean($validated['content']);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning("Purifier failed in AdminAnnouncementController@store: " . $e->getMessage());
        }

        $announcement = Announcement::create($validated);

        return response()->json($announcement, 201);
    }

    public function show(Announcement $announcement)
    {
        return $announcement;
    }

    public function update(Request $request, Announcement $announcement)
    {
        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'content' => 'sometimes|required|string',
            'type' => 'sometimes|required|in:dashboard,email,both',
            'target_audience' => 'nullable|array',
            'status' => 'sometimes|required|in:draft,published',
            'published_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:published_at',
        ]);

        if ($validated['status'] === 'published' && empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        if (isset($validated['content'])) {
            try {
                $validated['content'] = clean($validated['content']);
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning("Purifier failed in AdminAnnouncementController@update: " . $e->getMessage());
            }
        }

        $announcement->update($validated);

        return response()->json($announcement);
    }

    public function destroy(Announcement $announcement)
    {
        $announcement->delete();
        return response()->json(['message' => 'Announcement deleted']);
    }

    /**
     * Manually broadcast the announcement as a newsletter.
     */
    public function broadcast(Announcement $announcement)
    {
        if ($announcement->status !== 'published') {
            return response()->json(['message' => 'Only published announcements can be broadcasted'], 400);
        }

        $audience = $announcement->target_audience;
        
        $query = User::active();

        if (!empty($audience) && !in_array('all', $audience)) {
            $query->where(function ($q) use ($audience) {
                if (in_array('individual', $audience)) {
                    $q->orWhere('account_type', 'individual');
                }
                if (in_array('company', $audience)) {
                    $q->orWhere('account_type', 'company');
                }
                if (in_array('staff', $audience)) {
                    $q->orWhere('role', 'staff');
                }
                if (in_array('admin', $audience)) {
                    $q->orWhere('role', 'admin');
                }
            });
        }

        $users = $query->get();

        foreach ($users as $user) {
            Mail::to($user->email)->queue(new AnnouncementMailable($announcement, $user));
        }

        return response()->json([
            'message' => 'Newsletter broadcast queued for ' . $users->count() . ' users.'
        ]);
    }
}
