<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DesignProject extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'assigned_designer_id',
        'project_type',
        'property_type',
        'rooms',
        'budget_range',
        'style_preferences',
        'description',
        'address',
        'city',
        'inspiration_images',
        'status',
        'quoted_amount',
        'paid_amount',
        'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'rooms' => 'array',
            'style_preferences' => 'array',
            'inspiration_images' => 'array',
            'quoted_amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function assignedDesigner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_designer_id');
    }

    public function consultations(): HasMany
    {
        return $this->hasMany(DesignConsultation::class, 'project_id');
    }

    // Project type labels
    public static function getProjectTypeLabels(): array
    {
        return [
            'full_design' => 'Full Interior Design',
            'consultation' => 'Design Consultation',
            'renovation' => 'Renovation',
            'styling' => 'Home Styling',
        ];
    }

    public function getProjectTypeLabelAttribute(): string
    {
        return self::getProjectTypeLabels()[$this->project_type] ?? $this->project_type;
    }

    // Scopes
    public function scopeInquiries($query)
    {
        return $query->where('status', 'inquiry');
    }

    public function scopeActive($query)
    {
        return $query->whereIn('status', ['consultation_booked', 'in_progress']);
    }

    public function scopeNeedsAttention($query)
    {
        return $query->whereIn('status', ['inquiry', 'consultation_pending']);
    }

    // Status workflow
    public function bookConsultation(): void
    {
        $this->update(['status' => 'consultation_pending']);
    }

    public function confirmConsultation(): void
    {
        $this->update(['status' => 'consultation_booked']);
    }

    public function completeConsultation(): void
    {
        $this->update(['status' => 'consultation_completed']);
    }

    public function sendProposal(float $amount): void
    {
        $this->update([
            'status' => 'proposal_sent',
            'quoted_amount' => $amount,
        ]);
    }

    public function acceptProposal(): void
    {
        $this->update(['status' => 'proposal_accepted']);
    }

    public function startProject(): void
    {
        $this->update(['status' => 'in_progress']);
    }

    public function complete(): void
    {
        $this->update(['status' => 'completed']);
    }

    public function cancel(): void
    {
        $this->update(['status' => 'cancelled']);
    }

    public function assignDesigner(User $designer): void
    {
        $this->update(['assigned_designer_id' => $designer->id]);
    }
}
