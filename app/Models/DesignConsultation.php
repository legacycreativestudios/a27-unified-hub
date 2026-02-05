<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DesignConsultation extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'user_id',
        'designer_id',
        'date',
        'time',
        'type',
        'meeting_link',
        'location',
        'price',
        'payment_reference',
        'status',
        'notes',
        'outcome',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'price' => 'decimal:2',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(DesignProject::class, 'project_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function designer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'designer_id');
    }

    // Consultation pricing (can be moved to config)
    public static function getPricing(): array
    {
        return [
            'virtual' => 15000,
            'in_person' => 35000,
        ];
    }

    // Scopes
    public function scopeUpcoming($query)
    {
        return $query->where('status', 'confirmed')
                     ->where('date', '>=', now()->toDateString());
    }

    public function scopePendingPayment($query)
    {
        return $query->where('status', 'pending_payment');
    }

    // Actions
    public function confirm(): void
    {
        $this->update(['status' => 'confirmed']);

        // Also update the project status
        $this->project->confirmConsultation();
    }

    public function complete(?string $outcome = null): void
    {
        $this->update([
            'status' => 'completed',
            'outcome' => $outcome,
        ]);

        // Also update the project status
        $this->project->completeConsultation();
    }

    public function cancel(): void
    {
        $this->update(['status' => 'cancelled']);
    }

    public function markNoShow(): void
    {
        $this->update(['status' => 'no_show']);
    }
}
