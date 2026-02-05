<?php

namespace App\Policies;

use App\Models\JobListing;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class JobListingPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(?User $user, JobListing $jobListing): bool
    {
        // Active non-expired jobs are public
        if ($jobListing->status === 'active' && (!$jobListing->expires_at || $jobListing->expires_at->isFuture())) {
            return true;
        }

        // Otherwise only owner or admin can view
        if (!$user) {
            return false;
        }

        return $user->isAdmin() || $user->role === 'staff' || $user->id === $jobListing->employer_id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->isCompany() || $user->isAdmin();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, JobListing $jobListing): bool
    {
        if ($user->isAdmin() || $user->role === 'staff') {
            return true;
        }
        
        // Cannot edit closed jobs
        if ($jobListing->status === 'closed') {
            return false;
        }

        return $user->id === $jobListing->employer_id;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, JobListing $jobListing): bool
    {
        return $user->isAdmin() || $user->role === 'staff' || $user->id === $jobListing->employer_id;
    }

    /**
     * Determine whether the user can apply to the job.
     */
    public function apply(User $user, JobListing $jobListing): bool
    {
        return !$user->isCompany() && $jobListing->status === 'active' && (!$jobListing->expires_at || $jobListing->expires_at->isFuture());
    }

    /**
     * Determine whether the user can view applications for the job.
     */
    public function viewApplications(User $user, JobListing $jobListing): bool
    {
        return $user->isAdmin() || $user->role === 'staff' || $user->id === $jobListing->employer_id;
    }

    /**
     * Determine whether the user can update internal notes.
     */
    public function updateInternalNotes(User $user, JobListing $jobListing): bool
    {
        return $user->isAdmin() || $user->role === 'staff';
    }
}
