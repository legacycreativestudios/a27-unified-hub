<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PropertyViewing extends Model
{
    use HasFactory;

    protected $fillable = [
        'property_id',
        'user_id',
        'agent_id',
        'preferred_date',
        'preferred_time',
        'confirmed_date',
        'confirmed_time',
        'status',
        'user_notes',
        'agent_notes',
        'feedback',
        'interested',
    ];

    protected function casts(): array
    {
        return [
            'preferred_date' => 'date',
            'confirmed_date' => 'date',
            'interested' => 'boolean',
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agent_id');
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'requested');
    }

    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    public function scopeUpcoming($query)
    {
        return $query->where('status', 'confirmed')
                     ->where('confirmed_date', '>=', now()->toDateString());
    }

    // Actions
    public function confirm(?string $date = null, ?string $time = null): void
    {
        $this->update([
            'status' => 'confirmed',
            'confirmed_date' => $date ?? $this->preferred_date,
            'confirmed_time' => $time ?? $this->preferred_time,
        ]);
    }

    public function reschedule(string $date, string $time): void
    {
        $this->update([
            'status' => 'rescheduled',
            'confirmed_date' => $date,
            'confirmed_time' => $time,
        ]);
    }

    public function complete(?string $feedback = null, ?bool $interested = null): void
    {
        $this->update([
            'status' => 'completed',
            'feedback' => $feedback,
            'interested' => $interested,
        ]);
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
