<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobInvitation extends Model
{
    use HasFactory;

    protected $fillable = [
        'job_id',
        'employer_id',
        'candidate_id',
        'status',
        'message',
    ];

    protected $appends = ['has_applied'];

    /**
     * Check if the candidate has applied to the job listing.
     */
    public function getHasAppliedAttribute(): bool
    {
        return \App\Models\JobApplication::where('job_id', $this->job_id)
            ->where('applicant_id', $this->candidate_id)
            ->exists();
    }

    /**
     * Statuses
     */
    const STATUS_PENDING = 'pending';

    const STATUS_ACCEPTED = 'accepted';

    const STATUS_REJECTED = 'rejected';

    const STATUS_EXPIRED = 'expired';

    /**
     * Get the job that the candidate is invited to.
     */
    public function job(): BelongsTo
    {
        return $this->belongsTo(JobListing::class, 'job_id');
    }

    /**
     * Get the employer who sent the invitation.
     */
    public function employer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'employer_id');
    }

    /**
     * Get the candidate who received the invitation.
     */
    public function candidate(): BelongsTo
    {
        return $this->belongsTo(User::class, 'candidate_id');
    }
}
