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

        if ($user->isCompany()) {
            $query->where('employer_id', $user->id);
            $query->with('candidate:id,name,email,avatar');
        } else {
            $query->where('candidate_id', $user->id);
        }

        $invitations = $query->orderByDesc('created_at')->paginate(20);

        return response()->json($invitations);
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
