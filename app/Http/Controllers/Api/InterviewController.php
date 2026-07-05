<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Interview;
use App\Models\JobApplication;
use App\Notifications\InterviewScheduled;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class InterviewController extends Controller
{
    /**
     * Display a listing of upcoming interviews.
     */
    public function index(Request $request)
    {
        $user = Auth::user();

        $query = Interview::with([
            'application.job:id,title,slug,job_type,location,employer_id', 
            'application.job.employer:id,name,company_name,avatar',
            'application.applicant:id,name,email,avatar', 
            'scheduler:id,name,avatar', 
            'feedback'
        ]);

        if ($user->isAdmin() || $user->isStaff()) {
            // Admin/Staff can switch between global, personal, and internal view
            if ($request->get('scope') === 'internal') {
                $query->whereHas('application.job', function ($q) {
                    $q->management();
                });
            } elseif ($request->get('scope') === 'mine') {
                $query->where('scheduler_id', $user->id);
            }
        } elseif ($user->isCompany()) {
            // Employer sees interviews they scheduled or for their jobs
            $query->whereHas('application.job', function ($q) use ($user) {
                $q->where('employer_id', $user->id);
            });
        } else {
            // Candidate sees their own interviews
            $query->whereHas('application', function ($q) use ($user) {
                $q->where('applicant_id', $user->id);
            });
        }

        $interviews = $query->orderBy('scheduled_at')->paginate($request->get('per_page', 20));

        return response()->json($interviews);
    }

    /**
     * Schedule a new interview (Employer only).
     */
    public function store(Request $request)
    {
        $user = Auth::user();

        if (! $user->isCompany() && ! $user->isAdmin() && ! $user->isStaff()) {
            return response()->json(['message' => 'Only employers can schedule interviews'], 403);
        }

        $validated = $request->validate([
            'job_application_id' => 'required|exists:job_applications,id',
            'scheduled_at' => 'required|date|after:now',
            'duration_minutes' => 'integer|min:15|max:120',
            'type' => ['required', Rule::in(['phone', 'video', 'in-person'])],
            'location' => 'nullable|string',
            'meeting_link' => 'nullable|url',
            'notes' => 'nullable|string',
        ]);

        $application = JobApplication::with(['job', 'job.employer'])->findOrFail($validated['job_application_id']);

        // Authorization:
        // 1. Owner can always schedule.
        // 2. Admin/Staff can schedule IF the job is also owned by an Admin/Staff (Internal Job).
        $isOwner = $application->job->employer_id === $user->id;
        $isInternalUser = $user->isAdmin() || $user->isStaff();
        $isInternalJob = $application->job->employer && ($application->job->employer->isAdmin() || $application->job->employer->isStaff());

        if (! $isOwner && ! ($isInternalUser && $isInternalJob)) {
            return response()->json(['message' => 'Unauthorized: You can only schedule interviews for jobs you own or internal company jobs.'], 403);
        }

        // Enforce Logic: In-person needs location, Video needs link (encouraged)
        if ($validated['type'] === 'in-person' && empty($validated['location'])) {
            return response()->json(['message' => 'Physical location address is required for in-person interviews.'], 422);
        }

        $interview = Interview::create([
            'job_application_id' => $application->id,
            'scheduler_id' => $user->id,
            'scheduled_at' => $validated['scheduled_at'],
            'duration_minutes' => $validated['duration_minutes'] ?? 30,
            'type' => $validated['type'],
            'location' => $validated['location'],
            'meeting_link' => $validated['meeting_link'] ?? null,
            'notes' => $validated['notes'],
            'status' => 'scheduled',
        ]);

        // Update application status
        if ($application->status !== 'interviewed' && $application->status !== 'hired') {
            $application->update(['status' => 'interviewed', 'interview_date' => $validated['scheduled_at']]);
        }

        // Notify Candidate
        $application->applicant->notify(new InterviewScheduled($interview, 'scheduled'));

        return response()->json($interview, 201);
    }

    /**
     * Display the specified interview.
     */
    public function show(Interview $interview)
    {
        $this->authorizeAccess($interview);

        return response()->json($interview->load(['application.job', 'application.applicant', 'feedback']));
    }

    /**
     * Update the specified interview.
     */
    public function update(Request $request, Interview $interview)
    {
        $this->authorizeAccess($interview);

        // Only scheduler can update (Admins can't manage other employers' interviews)
        if (Auth::id() !== $interview->scheduler_id) {
            return response()->json(['message' => 'Unauthorized to edit this interview'], 403);
        }

        $validated = $request->validate([
            'scheduled_at' => 'sometimes|date|after:now',
            'duration_minutes' => 'sometimes|integer',
            'type' => ['sometimes', Rule::in(['phone', 'video', 'in-person'])],
            'location' => 'sometimes|string',
            'notes' => 'nullable|string',
            'status' => ['sometimes', Rule::in(['scheduled', 'completed', 'cancelled', 'no_show'])],
        ]);

        $interview->update($validated);

        // Notify participants of update
        $application = $interview->application;
        $user = Auth::user();
        $notifyUser = $user->id === $interview->scheduler_id ? $application->applicant : $interview->scheduler;

        $notifyUser->notify(new InterviewScheduled($interview, 'updated'));

        return response()->json($interview);
    }

    /**
     * Store post-interview feedback.
     */
    public function storeFeedback(Request $request, Interview $interview)
    {
        $this->authorizeAccess($interview);
        $user = Auth::user();

        // Only scheduler can leave feedback
        if ($interview->scheduler_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized to leave feedback'], 403);
        }

        // Additional check for Admin/Staff: Ensure it's a management job
        if (($user->isAdmin() || $user->isStaff()) && ! $interview->application->job->isManagementJob()) {
            return response()->json(['message' => 'Admins and Staff can only manage feedback for company-owned jobs'], 403);
        }

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'technical_rating' => 'nullable|integer|min:1|max:5',
            'cultural_rating' => 'nullable|integer|min:1|max:5',
            'feedback' => 'nullable|string',
            'decision' => ['required', Rule::in(['shortlist', 'hire', 'reject', 'next_round'])],
        ]);

        $feedback = $interview->feedback()->updateOrCreate(
            ['interview_id' => $interview->id],
            $validated
        );

        // Update interview status to completed if it was scheduled
        if ($interview->status === 'scheduled') {
            $interview->update(['status' => 'completed']);
        }

        // Handle decision-based status updates for the application
        $application = $interview->application;
        $statusMap = [
            'shortlist' => 'shortlisted',
            'hire' => 'hired',
            'reject' => 'rejected',
            'next_round' => 'interviewed', // Keep it as interviewed
        ];

        if (isset($statusMap[$validated['decision']])) {
            $application->update(['status' => $statusMap[$validated['decision']]]);
        }

        return response()->json([
            'message' => 'Feedback submitted successfully',
            'feedback' => $feedback,
            'interview' => $interview->load('feedback'),
        ]);
    }

    private function authorizeAccess(Interview $interview)
    {
        $user = Auth::user();
        $isScheduler = $interview->scheduler_id === $user->id;
        $isEmployer = $interview->application->job->employer_id === $user->id;
        $isApplicant = $interview->application->applicant_id === $user->id;

        if (! $isScheduler && ! $isEmployer && ! $isApplicant && ! $user->isAdmin() && ! $user->isStaff()) {
            abort(403, 'Unauthorized');
        }
    }
}
