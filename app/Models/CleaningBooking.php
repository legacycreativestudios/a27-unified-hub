<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CleaningBooking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'assigned_staff_id',
        'service_type',
        'address',
        'city',
        'state',
        'date',
        'time_slot',
        'duration_hours',
        'special_instructions',
        'price',
        'total_amount',
        'status',
        'payment_reference',
        'rating',
        'review',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'price' => 'decimal:2',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function assignedStaff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_staff_id');
    }

    // Service type prices (can be moved to config)
    public static function getServicePrices(): array
    {
        return [
            'regular' => 15000,
            'deep' => 35000,
            'move_in' => 45000,
            'move_out' => 45000,
            'office' => 50000,
        ];
    }

    public static function getServiceLabels(): array
    {
        return [
            'regular' => 'Regular Cleaning',
            'deep' => 'Deep Cleaning',
            'move_in' => 'Move-in Cleaning',
            'move_out' => 'Move-out Cleaning',
            'office' => 'Office Cleaning',
        ];
    }

    public function getServiceLabelAttribute(): string
    {
        return self::getServiceLabels()[$this->service_type] ?? $this->service_type;
    }

    // Scopes
    public function scopeConfirmed($query)
    {
        return $query->where('status', 'confirmed');
    }

    public function scopeUpcoming($query)
    {
        return $query->where('date', '>=', now()->toDateString())
                     ->whereIn('status', ['confirmed', 'assigned']);
    }

    public function scopeNeedsAssignment($query)
    {
        return $query->whereIn('status', ['confirmed'])
                     ->whereNull('assigned_staff_id');
    }

    // Actions
    public function confirm(): void
    {
        $this->update(['status' => 'confirmed']);
    }

    public function assignStaff(User $staff): void
    {
        $this->update([
            'assigned_staff_id' => $staff->id,
            'status' => 'assigned',
        ]);
    }

    public function startService(): void
    {
        $this->update(['status' => 'in_progress']);
    }

    public function complete(): void
    {
        $this->update([
            'status' => 'completed',
            'completed_at' => now(),
        ]);
    }

    public function cancel(): void
    {
        $this->update(['status' => 'cancelled']);
    }

    public function rate(int $rating, ?string $review = null): void
    {
        $this->update([
            'rating' => $rating,
            'review' => $review,
        ]);
    }
}
