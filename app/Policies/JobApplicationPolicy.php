<?php

namespace App\Policies;

use App\Models\JobApplication;
use App\Models\User;

class JobApplicationPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user, ?\App\Models\JobListing $job = null): bool
    {
        // Admins CAN view active applications
        if ($user->isAdmin() || $user->role === 'staff') { return true; }

        if ($job) {
            return $job->employer_id === $user->id;
        }

        // Generic permission for company to view their own apps
        return $user->isCompany();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, JobApplication $jobApplication): bool
    {
        // Admin CAN view details
        if ($user->isAdmin() || $user->role === 'staff') { return true; }

        // Applicant can view
        if ($user->id === $jobApplication->applicant_id) {
            return true;
        }

        // Employer of the job can view (if job exists)
        \Illuminate\Support\Facades\Log::info("POLICY VIEW: User={$user->id}, JobExists=" . ($jobApplication->job ? 'YES' : 'NO') . ", Employer=" . ($jobApplication->job->employer_id ?? 'NULL'));
        return $jobApplication->job && $user->id === $jobApplication->job->employer_id;
    }

    /**
     * Determine whether the user can update the model (Status change).
     */
    public function update(User $user, JobApplication $jobApplication): bool
    {
        // 1. If user is the direct employer (Owner), they can always update
        if ($jobApplication->job && $user->id === $jobApplication->job->employer_id) {
            return true;
        }

        // 2. If user is Admin or Staff, they can ONLY update if the Job Owner is an Admin (Platform/Company Job)
        // This prevents Admins/Staff from managing applications for 3rd-party Employers
        if ($user->isAdmin() || $user->role === 'staff') {
            return $jobApplication->job && $jobApplication->job->employer && $jobApplication->job->employer->isAdmin();
        }

        return false;
    }

    /**
     * Determine whether the user can withdraw the application.
     */
    public function withdraw(User $user, JobApplication $jobApplication): bool
    {
        return $user->id === $jobApplication->applicant_id && 
               in_array($jobApplication->status, ['pending', 'reviewed']);
    }

    /**
     * Determine whether the user can download the CV.
     */
    public function downloadCv(User $user, JobApplication $jobApplication): bool
    {
        return $this->view($user, $jobApplication);
    }
}
