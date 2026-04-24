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
        // Active jobs are public
        if ($jobListing->status === 'active') {
            return true;
        }

        // Otherwise only owner or admin can view
        if (! $user) {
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
    public function update(User $user, JobListing $jobListing): Response
    {
        // 1. Admin can update any job
        if ($user->isAdmin()) {
            return Response::allow();
        }

        // 2. Owner can update (unless closed)
        if ($user->id === $jobListing->employer_id) {
            return $jobListing->status !== 'closed'
                ? Response::allow()
                : Response::deny('This job is already closed and cannot be modified.');
        }

        // 3. Staff Internal Shared Access (Staff can update jobs owned by other Admin/Staff)
        if ($user->role === 'staff') {
            $employer = $jobListing->employer;
            if ($employer && ($employer->isAdmin() || $employer->isStaff())) {
                return Response::allow();
            }
        }

        return Response::deny('You do not have permission to manage this job listing.');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, JobListing $jobListing): Response
    {
        // 1. Admin can delete any job
        if ($user->isAdmin()) {
            return Response::allow();
        }

        // 2. Owner can delete
        if ($user->id === $jobListing->employer_id) {
            return Response::allow();
        }

        // 3. Staff Internal Shared Access (Staff can delete jobs owned by other Admin/Staff)
        if ($user->role === 'staff') {
            $employer = $jobListing->employer;
            if ($employer && ($employer->isAdmin() || $employer->isStaff())) {
                return Response::allow();
            }
        }

        return Response::deny('You do not have permission to delete this job listing.');
    }

    /**
     * Determine whether the user can apply to the job.
     */
    public function apply(User $user, JobListing $jobListing): bool
    {
        return ! $user->isCompany() && $jobListing->status === 'active' && (! $jobListing->expires_at || $jobListing->expires_at->isFuture());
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
