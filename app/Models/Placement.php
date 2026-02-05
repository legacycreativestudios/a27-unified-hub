<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Placement extends Model
{
    use HasFactory;

    protected $fillable = [
        'job_id',
        'employer_id',
        'candidate_id',
        'application_id',
        'placement_fee',
        'salary_agreed',
        'start_date',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'placement_fee' => 'decimal:2',
            'salary_agreed' => 'decimal:2',
            'start_date' => 'date',
        ];
    }

    public function job(): BelongsTo
    {
        return $this->belongsTo(JobListing::class, 'job_id');
    }

    public function employer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'employer_id');
    }

    public function candidate(): BelongsTo
    {
        return $this->belongsTo(User::class, 'candidate_id');
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(JobApplication::class, 'application_id');
    }

    public function confirm(): void
    {
        $this->update(['status' => 'confirmed']);
    }

    public function start(): void
    {
        $this->update(['status' => 'started']);
    }

    public function complete(): void
    {
        $this->update(['status' => 'completed']);
    }

    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }
}
