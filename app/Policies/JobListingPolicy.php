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
        return $user->isCompany() || $user->isAdmin() || $user->role === 'staff';
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, JobListing $jobListing): bool
    {
        // 1. Owner can update (unless closed)
        if ($user->id === $jobListing->employer_id) {
             return $jobListing->status !== 'closed';
        }

        // 2. Internal Shared Access: Admin/Staff can update jobs owned by other Admin/Staff
        if ($user->isAdmin() || $user->role === 'staff') {
            // Check if job owner is internal
            // Note: We avoid heavy loading if possible, but policy requires it.
            $employer = $jobListing->employer; 
            if ($employer && ($employer->isAdmin() || $employer->isStaff())) {
                return true;
            }
        }

        return false;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, JobListing $jobListing): bool
    {
        // 1. Admin can delete any job
        if ($user->isAdmin()) {
            return true;
        }

        // 2. Owner can delete
        if ($user->id === $jobListing->employer_id) {
            return true;
        }

        // 3. Staff Internal Shared Access (Staff can delete jobs owned by other Admin/Staff)
        if ($user->role === 'staff') {
            $employer = $jobListing->employer;
            if ($employer && ($employer->isAdmin() || $employer->isStaff())) {
                return true;
            }
        }

        return false;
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
