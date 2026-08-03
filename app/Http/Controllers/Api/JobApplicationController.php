<?php

namespace App\Http\Controllers\Api;

use App\Events\JobApplicationStatusChanged;
use App\Http\Controllers\Controller;
use App\Models\Interview;
use App\Models\JobApplication;
use App\Models\JobListing;
use App\Notifications\ApplicationStatusChanged;
use App\Notifications\JobApplicationSubmitted;
use App\Notifications\SystemNotification;
use App\Services\VettingService;
use App\Traits\LogsRecruitmentActivity;
use App\Jobs\NotifyModerators;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;

class JobApplicationController extends Controller
{
    use AuthorizesRequests, LogsRecruitmentActivity;

    protected $vettingService;

    public function __construct(VettingService $vettingService)
    {
        $this->vettingService = $vettingService;
    }

    public function show(Request $request, JobApplication $application): JsonResponse
    {
        try {
            $this->authorize('view', $application);

            $application->load(['job.employer', 'applicant.profile', 'interview.feedback', 'resume']);

            // Match Breakdown Logic
            $matchBreakdown = null;
            $resume = $application->resume;
            
            // Fallback to snapshot if primary resume is missing (deleted user profile etc)
            if (!$resume && $application->resume_snapshot) {
                $resume = new \App\Models\Resume();
                $resume->forceFill($application->resume_snapshot);
            }

            if ($application->job && $resume) {
                try {
                    $vettingService = app(\App\Services\VettingService::class);
                    $analysis = $vettingService->analyzeApplication($application->job, $resume, [
                        'expected_salary' => $application->expected_salary,
                        'available_from' => $application->available_from,
                    ]);
                    $matchBreakdown = $analysis['breakdown'] ?? null;
                    if ($matchBreakdown) {
                        $matchBreakdown['reasoning'] = $analysis['reasoning'] ?? null;
                        $matchBreakdown['confidence_details'] = $analysis['confidence_details'] ?? null;
                        $application->setAttribute('confidence', $analysis['confidence'] ?? 0);
                        $application->match_breakdown = $matchBreakdown;
                    }
                } catch (\Throwable $ve) {
                    \Illuminate\Support\Facades\Log::warning("On-the-fly vetting failed for App {$application->id}: " . $ve->getMessage());
                }
            }

            $user = $request->user();

            // ROLE-BASED READ RECEIPTS: Track views independently
            // 1. Platform Admin/Staff Read Receipt
            if (($user->isAdmin() || $user->role === 'staff') && !$application->admin_viewed_at) {
                $application->update(['admin_viewed_at' => now()]);
                $application->refresh(); // Refresh to ensure returned data has the timestamp
            }

            // 2. Job Owner (Employer) Read Receipt
            if ($application->job && $user->id === $application->job->employer_id && !$application->employer_viewed_at) {
                $application->update(['employer_viewed_at' => now()]);
                $application->refresh(); 
            }

            // PRIVACY: Redact Candidate Contact Info for Employers until Unlocked (Shortlisted/Interviewed)
            $privacyRestricted = ! $user->isAdmin() && $user->role !== 'staff' &&
                                 $user->id !== $application->applicant_id &&
                                 in_array($application->status, ['pending', 'reviewed', 'withdrawn']);

            if ($privacyRestricted) {
                if ($application->applicant) {
                    $application->applicant->email = '[Hidden until Shortlist]';
                    $application->applicant->phone = '[Hidden until Shortlist]';
                    if ($application->applicant->profile) {
                        $application->applicant->profile->phone = '[Hidden until Shortlist]';
                        $application->applicant->profile->contact_phone = '[Hidden until Shortlist]';
                    }
                }
                $application->cv_file = null;
                $application->resume = null;
                $application->cover_letter = $this->redactContent($application->cover_letter);
                $application->setAttribute('is_redacted', true);
            }

            return response()->json([
                'application' => $application, 
                'is_redacted' => $privacyRestricted, 
                'match_breakdown' => $matchBreakdown
            ]);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Application Load Error: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'application_id' => $application->id,
            ]);

            return response()->json([
                'message' => 'An error occurred while loading the application. Please try again.',
            ], 500);
        }
    }


    protected function redactContent($text)
    {
        if (! $text) return $text;
        $text = preg_replace('/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/', '[EMAIL REDACTED]', $text);
        $text = preg_replace('/(\+|0)\d{3,} ?\d{3,} ?\d{3,}/', '[PHONE REDACTED]', $text);
        return $text;
    }

    public function jobApplications(Request $request, JobListing $job): JsonResponse
    {
        $this->authorize('viewAny', [JobApplication::class, $job]);

        $query = $job->applications()->with(['applicant.profile', 'resume', 'interview'])->latest();

        if ($request->has('status') && $request->query('status') !== 'all') {
            $query->where('status', $request->query('status'));
        }

        $applications = $query->paginate(20);

        $user = $request->user();
        if (! $user->isAdmin() && $user->role !== 'staff') {
            $applications->getCollection()->transform(function ($app) {
                if (in_array($app->status, ['pending', 'reviewed', 'withdrawn'])) {
                    if ($app->applicant) {
                        $app->applicant->email = '[Hidden until Shortlist]';
                        $app->applicant->phone = '[Hidden until Shortlist]';
                        if ($app->applicant->profile) {
                            $app->applicant->profile->phone = '[Hidden until Shortlist]';
                            $app->applicant->profile->contact_phone = '[Hidden until Shortlist]';
                        }
                    }
                    $app->cv_file = null;
                    $app->resume = null;
                    $app->cover_letter = $this->redactContent($app->cover_letter);
                    $app->is_redacted = true;
                }
                return $app;
            });
        }

        return response()->json($applications);
    }

    public function myApplications(Request $request): JsonResponse
    {
        $applications = $request->user()->jobApplications()
            ->with(['job.employer', 'interview.feedback'])
            ->latest()
            ->paginate(20);

        return response()->json($applications);
    }

    public function apply(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();

        if ($user->isAdmin() || $user->isStaff() || $user->isCompany()) {
            return response()->json(['message' => 'This account type cannot apply for jobs'], 403);
        }

        if ($job->status !== 'active') {
            return response()->json(['message' => 'This job listing is closed or unavailable for applications'], 400);
        }

        if ($job->employer_id === $user->id) {
            return response()->json(['message' => 'You cannot apply to your own job'], 403);
        }

        if ($user->hasActiveApplicationFor($job)) {
            return response()->json(['message' => 'You have already applied for this job'], 400);
        }

        $validated = $request->validate([
            'cover_letter' => ['nullable', 'string', 'max:5000'],
            'resume_id' => ['nullable', 'exists:resumes,id'],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        // If candidate submitted phone number, update candidate profile
        if (!empty($validated['phone'])) {
            $profile = $user->profile ?? new \App\Models\UserProfile(['user_id' => $user->id]);
            $profile->phone = $validated['phone'];
            $profile->save();
        }

        $profile = $user->profile;
        $resumeId = $validated['resume_id'] ?? $user->resumes()->where('is_primary', true)->value('id');
        $resume = $resumeId ? \App\Models\Resume::find($resumeId) : ($user->resumes()->first());

        // Validate complete profile & CV fields
        $missingFields = [];

        $candPhone = $validated['phone'] ?? ($profile?->phone ?: $resume?->phone);
        if (empty($candPhone)) {
            $missingFields[] = 'Contact Phone Number';
        }

        $candCity = $profile?->city ?: $resume?->city;
        $candState = $profile?->state ?: $resume?->state;
        if (empty($candCity) || empty($candState)) {
            $missingFields[] = 'City & State Location';
        }

        if (empty($profile?->bio) && empty($resume?->bio)) {
            $missingFields[] = 'Professional Summary';
        }

        if (empty($resume?->title)) {
            $missingFields[] = 'CV Professional Headline';
        }

        if (! $resume || ! is_array($resume->skills) || count($resume->skills) === 0) {
            $missingFields[] = 'Key Skills (at least 1 skill)';
        }

        if (! $resume || ! is_array($resume->experience) || count($resume->experience) === 0) {
            $missingFields[] = 'Work Experience (at least 1 entry)';
        }

        if (! $resume || ! is_array($resume->education) || count($resume->education) === 0) {
            $missingFields[] = 'Education Background (at least 1 entry)';
        }

        if (! empty($missingFields)) {
            $missingStr = implode(', ', $missingFields);
            return response()->json([
                'message' => "To apply for this position, please complete your profile and digital CV first. Missing: {$missingStr}.",
                'code' => 'INCOMPLETE_CANDIDATE_PROFILE',
                'missing_fields' => $missingFields,
                'action' => 'complete_profile',
            ], 422);
        }

        if ($resume && !empty($validated['phone'])) {
            $resume->update(['phone' => $validated['phone']]);
        }

        $resumeArray = $resume ? $resume->toArray() : [];
        if (!empty($validated['phone'])) {
            $resumeArray['phone'] = $validated['phone'];
        }

        $application = $job->applications()->updateOrCreate(
            ['applicant_id' => $user->id],
            [
                'resume_id' => $resumeId,
                'resume_snapshot' => $resumeArray,
                'cover_letter' => $validated['cover_letter'] ?? null,
                'status' => 'pending',
                'screening_answers' => $request->input('screening_answers'),
            ]
        );

        // Automatically accept any pending invitation for this candidate and job
        \App\Models\JobInvitation::where('candidate_id', $user->id)
            ->where('job_id', $job->id)
            ->where('status', \App\Models\JobInvitation::STATUS_PENDING)
            ->update(['status' => \App\Models\JobInvitation::STATUS_ACCEPTED]);

        $job->incrementApplications();

        if ($resumeId) {
            try {
                $analysis = $this->vettingService->analyzeApplication($job, $resume, [
                    'expected_salary' => $application->expected_salary,
                    'available_from' => $application->available_from,
                ]);
                $application->update([
                    'match_score' => $analysis['score'],
                    'vetting_notes' => $analysis['flags'],
                    'confidence' => $analysis['confidence'],
                    'match_breakdown' => $analysis['breakdown']
                ]);
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Vetting failed for App {$application->id}: ".$e->getMessage());
            }
        }

        $job->load('employer');
        if ($job->employer) {
            $job->employer->notify(new JobApplicationSubmitted($job, $application, 'employer'));
        }

        $user->notify(new JobApplicationSubmitted($job, $application, 'candidate'));

        NotifyModerators::dispatch(
            'New Application Received',
            "A new candidate has applied for '{$job->title}' posted by " . ($job->employer->company_name ?? $job->employer->name),
            'info',
            "/dashboard/admin/jobs/applications/{$application->id}",
            'briefcase',
            'recruitment'
        );

        return response()->json(['message' => 'Application submitted successfully', 'application' => $application], 201);
    }

    public function updateStatus(Request $request, JobApplication $application): JsonResponse
    {
        $user = $request->user();
        $this->authorize('update', $application);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'reviewed', 'shortlisted', 'interviewed', 'offered', 'hired', 'rejected'])],
            'notes' => ['nullable', 'string', 'max:500'],
            'type' => [Rule::requiredIf($request->status === 'interviewed'), 'nullable', Rule::in(['phone', 'video', 'in-person'])],
            'scheduled_at' => [Rule::requiredIf($request->status === 'interviewed'), 'nullable', 'date'],
            'location' => ['nullable', 'string', 'max:255'],
            'meeting_link' => ['nullable', 'url'],
            'offered_salary' => [Rule::requiredIf($request->status === 'offered'), 'nullable', 'numeric', 'min:0'],
        ]);

        return \Illuminate\Support\Facades\DB::transaction(function () use ($application, $validated, $user) {
            $oldStatus = $application->status;
            $commissionRate = (int) \App\Models\RecruitmentSetting::where('key', 'recruitment.commission_rate')->value('value') ?: 50;

            $application->update([
                'status' => $validated['status'],
                'employer_notes' => $validated['notes'] ?? $application->employer_notes,
                'offered_salary' => $validated['offered_salary'] ?? $application->offered_salary,
                'commission_amount' => isset($validated['offered_salary']) ? ($validated['offered_salary'] * ($commissionRate / 100)) : $application->commission_amount,
            ]);

            if ($validated['status'] === 'interviewed' && isset($validated['scheduled_at'])) {
                Interview::updateOrCreate(
                    ['job_application_id' => $application->id],
                    [
                        'scheduler_id' => $user->id,
                        'scheduled_at' => $validated['scheduled_at'],
                        'type' => $validated['type'] ?? 'video',
                        'location' => $validated['location'] ?? null,
                        'meeting_link' => $validated['meeting_link'] ?? null,
                        'notes' => $validated['notes'] ?? null,
                        'status' => 'scheduled',
                    ]
                );
            }

            $statusMessages = [
                'reviewed' => 'Your application is being reviewed',
                'shortlisted' => 'Congratulations! You have been shortlisted',
                'interviewed' => 'You have been scheduled for an interview',
                'offered' => 'Congratulations! You have received a job offer',
                'hired' => 'Congratulations! You have been hired',
                'rejected' => 'Your application was not successful this time',
            ];

            if (isset($statusMessages[$validated['status']])) {
                try {
                    $application->applicant->notify(new ApplicationStatusChanged($application->job, $application, $validated['status']));
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::error("Notification failed for App {$application->id}: ".$e->getMessage());
                }
            }

            $this->logActivity('application_status_updated', $application, [
                'old_status' => $oldStatus,
                'new_status' => $validated['status'],
            ]);

            return response()->json(['message' => 'Application status updated successfully', 'application' => $application->fresh()]);
        });
    }

    public function withdraw(Request $request, JobApplication $application): JsonResponse
    {
        $this->authorize('withdraw', $application);
        if (! in_array($application->status, ['pending', 'reviewed'])) {
            return response()->json(['message' => 'Cannot withdraw application at this stage'], 400);
        }
        $application->update(['status' => 'withdrawn']);
        return response()->json(['message' => 'Application withdrawn successfully']);
    }

    public function destroy(JobApplication $application): JsonResponse
    {
        $this->authorize('delete', $application);
        return $application->delete()
            ? response()->json(['message' => 'Application removed successfully'])
            : response()->json(['message' => 'Failed to remove application'], 500);
    }

    public function recentApplications(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->isCompany()) return response()->json(['message' => 'Only employers can view applications'], 403);
        $jobIds = JobListing::where('employer_id', $user->id)->pluck('id');
        $applications = JobApplication::with(['job:id,title', 'applicant:id,name,email,avatar'])
            ->whereIn('job_id', $jobIds)
            ->orderByDesc('created_at')
            ->take(5)
            ->get();
        return response()->json($applications);
    }

    public function downloadCv(Request $request, JobApplication $application)
    {
        $this->authorize('downloadCv', $application);
        if (! $application->cv_file || ! Storage::disk('private')->exists($application->cv_file)) {
            if ($application->cv_file && Storage::disk('public')->exists($application->cv_file)) {
                return $request->query('preview') ? Storage::disk('public')->response($application->cv_file) : Storage::disk('public')->download($application->cv_file);
            }
            abort(404, 'CV file not found');
        }
        return $request->query('preview') ? Storage::disk('private')->response($application->cv_file) : Storage::disk('private')->download($application->cv_file);
    }

    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->isCompany()) return response()->json(['message' => 'Only employers can view stats'], 403);
        $jobIds = JobListing::where('employer_id', $user->id)->pluck('id');
        return response()->json([
            'total_applications' => JobApplication::whereIn('job_id', $jobIds)->count(),
            'pending' => JobApplication::whereIn('job_id', $jobIds)->where('status', 'pending')->count(),
            'shortlisted' => JobApplication::whereIn('job_id', $jobIds)->where('status', 'shortlisted')->count(),
            'hired' => JobApplication::whereIn('job_id', $jobIds)->where('status', 'hired')->count(),
            'active_jobs' => JobListing::where('employer_id', $user->id)->where('status', 'active')->count(),
        ]);
    }

    public function candidateProfile(Request $request, \App\Models\User $user)
    {
        $employer = $request->user();
        $jobId = $request->query('job_id');
        $job = $jobId ? \App\Models\JobListing::with('employer')->find($jobId) : null;
        $applied = JobApplication::where('applicant_id', $user->id)->whereHas('job', fn ($q) => $q->where('employer_id', $employer->id))->exists();
        $isJobOwner = $job && $job->employer_id === $employer->id;
        $isDiscoveryMode = $isJobOwner && ! $applied;
        $canInvite = false;

        if ($job) {
            $canInvite = $employer->isAdmin() || $isJobOwner || ($employer->isStaff() && $job->employer && ($job->employer->isAdmin() || $job->employer->isStaff()));
        }

        if (! $applied && ! $isJobOwner && ! $employer->isAdmin() && ! $employer->isStaff()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $user->load(['profile', 'resumes' => fn ($q) => $q->where('is_primary', true)]);

        if ($isDiscoveryMode && ! $employer->isAdmin() && ! $employer->isStaff()) {
            $user->email = '[Hidden until Application]';
            if ($user->profile) $user->profile->phone = '[Hidden until Application]';
            $user->setAttribute('is_redacted', true);
        }

        $matchBreakdown = null;
        if ($jobId) {
            $job = \App\Models\JobListing::find($jobId);
            if ($job) {
                $primaryResume = $user->resumes->first();
                if ($primaryResume) {
                    $analysis = $this->vettingService->analyzeApplication($job, $primaryResume, ['expected_salary' => $request->query('expected_salary')]);
                    $matchBreakdown = $analysis['breakdown'] ?? null;
                    $score = $analysis['score'] ?? 0;
                    $confidence = $analysis['confidence'] ?? 0;
                    $reasoning = $analysis['reasoning'] ?? null;
                }
            }
        }

        return response()->json([
            'user' => $user,
            'applications' => JobApplication::with('job:id,title')->where('applicant_id', $user->id)->whereHas('job', fn ($q) => $q->where('employer_id', $employer->id))->latest()->get(),
            'match_breakdown' => $matchBreakdown,
            'score' => $score ?? 0,
            'confidence' => $confidence ?? 0,
            'reasoning' => $reasoning ?? null,
            'has_invited' => $jobId ? \App\Models\JobInvitation::where('candidate_id', $user->id)->where('job_id', $jobId)->exists() : false,
            'invitation_status' => $jobId ? \App\Models\JobInvitation::where('candidate_id', $user->id)->where('job_id', $jobId)->value('status') : null,
            'is_job_owner' => $isJobOwner,
            'can_invite' => $canInvite,
        ]);
    }

    public function acceptOffer(Request $request, JobApplication $application): JsonResponse
    {
        $user = $request->user();
        if ($application->applicant_id !== $user->id) return response()->json(['message' => 'Unauthorized'], 403);
        if ($application->status !== 'offered') return response()->json(['message' => 'No active offer found for this application'], 400);

        $validated = $request->validate(['signature_name' => ['required', 'string', 'max:255'], 'contract_terms' => ['required', 'string']]);
        $application->update(['status' => 'hired', 'accepted_at' => now(), 'signature_name' => $validated['signature_name'], 'contract_terms' => $validated['contract_terms']]);

        try {
            $application->job->employer->notify(new SystemNotification('Offer Accepted!', "{$user->name} has accepted the offer for {$application->job->title}.", 'success', '/dashboard/recruitment/employer/applications/'.$application->id, 'contract', 'recruitment'));
        } catch (\Throwable $e) {}

        $this->logActivity('offer_accepted', $application, ['signature' => $validated['signature_name']]);
        return response()->json(['message' => 'Offer accepted successfully!', 'application' => $application->fresh(['interview.feedback'])]);
    }

    public function bulkUpdateStatus(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate(['application_ids' => ['required', 'array'], 'application_ids.*' => ['exists:job_applications,id'], 'status' => ['required', Rule::in(['pending', 'reviewed', 'shortlisted', 'rejected', 'delete'])], 'notes' => ['nullable', 'string', 'max:500']]);
        $ids = $validated['application_ids'];
        $status = $validated['status'];

        if ($user->isAdmin() || $user->role === 'staff') {
            $applications = JobApplication::whereIn('id', $ids)->whereHas('job.employer', fn ($q) => $q->whereIn('role', ['admin', 'staff']));
        } else {
            $applications = JobApplication::whereIn('id', $ids)->whereHas('job', fn ($q) => $q->where('employer_id', $user->id));
        }

        if ($applications->count() !== count($ids)) return response()->json(['message' => 'Unauthorized access to some applications'], 403);

        if ($status === 'delete') {
            $count = $applications->delete();
            return response()->json(['message' => "Successfully deleted {$count} applications", 'count' => $count]);
        }

        $count = $applications->update(['status' => $status]);
        foreach ($ids as $id) {
            $app = JobApplication::find($id);
            if ($app) {
                $this->logActivity('application_status_updated_bulk', $app, ['new_status' => $status]);
                try { $app->applicant->notify(new ApplicationStatusChanged($app->job, $app, $status)); } catch (\Throwable $e) {}
            }
        }
        return response()->json(['message' => "Successfully updated {$count} applications to '{$status}'", 'count' => $count]);
    }

    public function allApplications(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->isCompany() && ! $user->isAdmin()) return response()->json(['message' => 'Only employers can view applications'], 403);
        $query = JobApplication::with(['applicant.profile', 'resume', 'interview', 'job', 'job.employer'])->latest();
        if (! $user->isAdmin()) {
            $jobIds = JobListing::where('employer_id', $user->id)->pluck('id');
            $query->whereIn('job_id', $jobIds);
        }
        if ($request->query('status') && $request->query('status') !== 'all') $query->where('status', $request->query('status'));
        if ($request->query('job_id')) $query->where('job_id', $request->query('job_id'));

        $applications = $query->paginate(20);
        if (! $user->isAdmin() && $user->role !== 'staff') {
            $applications->getCollection()->transform(function ($app) {
                if (in_array($app->status, ['pending', 'reviewed', 'withdrawn'])) {
                    if ($app->applicant) {
                        $app->applicant->email = '[Hidden until Shortlist]';
                        $app->applicant->phone = '[Hidden until Shortlist]';
                        if ($app->applicant->profile) {
                            $app->applicant->profile->phone = '[Hidden until Shortlist]';
                            $app->applicant->profile->contact_phone = '[Hidden until Shortlist]';
                        }
                    }
                    $app->cv_file = null;
                    $app->resume = null;
                    $app->cover_letter = $this->redactContent($app->cover_letter);
                    $app->is_redacted = true;
                }
                return $app;
            });
        }
        return response()->json($applications);
    }
}
