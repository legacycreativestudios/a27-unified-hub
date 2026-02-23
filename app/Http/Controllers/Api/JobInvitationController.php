<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobInvitation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobInvitationController extends Controller
{
    /**
     * Display a listing of invitations for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = JobInvitation::with(['job:id,title,slug,job_type,location', 'employer:id,name,company_name,avatar']);

        if ($user->isAdmin() || $user->isStaff()) {
            // Admin/Staff view all (or filter by employer if needed in future)
            $query->with('candidate:id,name,email,avatar');
        } elseif ($user->isCompany()) {
            $query->where('employer_id', $user->id);
            $query->with('candidate:id,name,email,avatar');
        } else {
            $query->where('candidate_id', $user->id);
        }

        $invitations = $query->orderByDesc('created_at')->paginate(20);

        return response()->json($invitations);
    }

    /**
     * Store a newly created invitation in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'job_id' => 'required|exists:job_listings,id',
            'candidate_id' => 'required|exists:users,id',
            'message' => 'nullable|string|max:500'
        ]);

        $employer = $request->user();
        $job = \App\Models\JobListing::with('employer')->findOrFail($validated['job_id']);

        // Authorization:
        // 1. Owner can always invite.
        // 2. Admin/Staff can invite IF the job is also owned by an Admin/Staff (Internal Job).
        $isOwner = $job->employer_id === $employer->id;
        $isInternalUser = $employer->isAdmin() || $employer->isStaff();
        $isInternalJob = $job->employer && ($job->employer->isAdmin() || $job->employer->isStaff());

        if (!$isOwner && !($isInternalUser && $isInternalJob)) {
            abort(403, 'You are not authorized to invite candidates to this job.');
        }

        // 2. Check for existing pending invitation
        $existing = JobInvitation::where('job_id', $job->id)
            ->where('candidate_id', $validated['candidate_id'])
            ->where('status', JobInvitation::STATUS_PENDING)
            ->first();

        if ($existing) {
            return response()->json(['message' => 'Candidate has already been invited to this job.'], 422);
        }

        // 3. Create Invitation
        $invitation = JobInvitation::create([
            'job_id' => $job->id,
            'employer_id' => $employer->id,
            'candidate_id' => $validated['candidate_id'],
            'status' => JobInvitation::STATUS_PENDING,
            'message' => $validated['message'] ?? null
        ]);

        // 4. Send Notification
        $candidate = \App\Models\User::find($validated['candidate_id']);
        $candidate->notify(new \App\Notifications\JobInvitationReceived($job, $employer));

        return response()->json([
            'message' => 'Invitation sent successfully',
            'invitation' => $invitation
        ], 201);
    }

    /**
     * Display the specified invitation.
     */
    public function show(JobInvitation $invitation): JsonResponse
    {
        $invitation->load(['job', 'employer:id,name,company_name,avatar', 'candidate:id,name,avatar']);
        
        $this->authorizeAccess($invitation);

        return response()->json($invitation);
    }

    /**
     * Accept the invitation.
     */
    public function accept(JobInvitation $invitation): JsonResponse
    {
        $this->authorizeAccess($invitation, 'candidate');

        if ($invitation->status !== JobInvitation::STATUS_PENDING) {
            return response()->json(['message' => 'Invitation is already ' . $invitation->status], 400);
        }

        $invitation->update(['status' => JobInvitation::STATUS_ACCEPTED]);

        return response()->json([
            'message' => 'Invitation accepted successfully',
            'invitation' => $invitation
        ]);
    }

    /**
     * Reject the invitation.
     */
    public function reject(JobInvitation $invitation): JsonResponse
    {
        $this->authorizeAccess($invitation, 'candidate');

        if ($invitation->status !== JobInvitation::STATUS_PENDING) {
            return response()->json(['message' => 'Invitation is already ' . $invitation->status], 400);
        }

        $invitation->update(['status' => JobInvitation::STATUS_REJECTED]);

        return response()->json([
            'message' => 'Invitation rejected',
            'invitation' => $invitation
        ]);
    }

    /**
     * Authorize access to the invitation.
     */
    protected function authorizeAccess(JobInvitation $invitation, ?string $role = null)
    {
        $user = auth()->user();
        
        if ($role === 'candidate' && $invitation->candidate_id !== $user->id) {
            abort(403, 'Unauthorized action.');
        }

        if (!$role && $invitation->candidate_id !== $user->id && $invitation->employer_id !== $user->id) {
            abort(403, 'Unauthorized access.');
        }
    }
}
