<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'job_id',
        'applicant_id',
        'cover_letter',
        'cv_file',
        'status',
        'employer_notes',
        'admin_notes',
        'reviewed_at',
        'interview_date',
        'resume_id',
        'resume_snapshot',
        'screening_score',
        'admin_viewed_at',
        'employer_viewed_at',
        'screening_answers',
        'match_score',
        'expected_salary',
        'available_from',
        'vetting_notes',
        'accepted_at',
        'signature_name',
        'contract_terms',
        'offered_salary',
        'commission_amount',
        'confidence',
        'match_breakdown',
    ];

    protected function casts(): array
    {
        return [
            'reviewed_at' => 'datetime',
            'interview_date' => 'datetime',
            'accepted_at' => 'datetime',
            'resume_snapshot' => 'array',
            'screening_score' => 'integer',
            'admin_viewed_at' => 'datetime',
            'employer_viewed_at' => 'datetime',
            'screening_answers' => 'array',
            'vetting_notes' => 'array',
            'match_breakdown' => 'array',
        ];
    }

    public function job(): BelongsTo
    {
        return $this->belongsTo(JobListing::class, 'job_id');
    }

    public function applicant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'applicant_id');
    }

    /**
     * Relationship alias for user (maps to applicant).
     * This is useful for eager loading in export/import scenarios.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'applicant_id');
    }

    public function resume(): BelongsTo
    {
        return $this->belongsTo(Resume::class);
    }

    public function interview()
    {
        return $this->hasOne(Interview::class)->latestOfMany();
    }

    // Status workflow constants
    const STATUS_PENDING = 'pending';

    const STATUS_REVIEWED = 'reviewed';

    const STATUS_SHORTLISTED = 'shortlisted';

    const STATUS_INTERVIEWED = 'interviewed';

    const STATUS_OFFERED = 'offered';

    const STATUS_HIRED = 'hired';

    const STATUS_REJECTED = 'rejected';

    const STATUS_WITHDRAWN = 'withdrawn';

    public static function getStatuses(): array
    {
        return [
            self::STATUS_PENDING,
            self::STATUS_REVIEWED,
            self::STATUS_SHORTLISTED,
            self::STATUS_INTERVIEWED,
            self::STATUS_OFFERED,
            self::STATUS_HIRED,
            self::STATUS_REJECTED,
            self::STATUS_WITHDRAWN,
        ];
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopeShortlisted($query)
    {
        return $query->where('status', self::STATUS_SHORTLISTED);
    }

    public function scopeHired($query)
    {
        return $query->where('status', self::STATUS_HIRED);
    }

    public function scopeStale($query)
    {
        return $query->where('status', self::STATUS_PENDING)
            ->where('created_at', '<', now()->subDays(7));
    }

    // Helpers
    public function markAsReviewed(): void
    {
        $this->update([
            'status' => self::STATUS_REVIEWED,
            'reviewed_at' => now(),
        ]);
    }

    public function shortlist(): void
    {
        $this->update(['status' => self::STATUS_SHORTLISTED]);
    }

    public function reject(): void
    {
        $this->update(['status' => self::STATUS_REJECTED]);
    }

    public function hire(): void
    {
        $this->update(['status' => self::STATUS_HIRED]);
    }

    public function withdraw(): void
    {
        $this->update(['status' => self::STATUS_WITHDRAWN]);
    }

    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public function isHired(): bool
    {
        return $this->status === self::STATUS_HIRED;
    }

    public function canBeWithdrawn(): bool
    {
        return ! in_array($this->status, [self::STATUS_HIRED, self::STATUS_REJECTED, self::STATUS_WITHDRAWN]);
    }
}
