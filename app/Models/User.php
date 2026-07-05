<?php

namespace App\Models;

use App\Traits\HasMedia;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, HasMedia, Notifiable;

    protected $fillable = [
        'name',
        'company_name',
        'email',
        'password',
        'account_type',
        'role',
        'staff_role',
        'avatar',
        'is_active',
        'last_login_at',
        'verification_status',
        'upgrade_requested_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'is_active' => 'boolean',
            'last_login_at' => 'datetime',
            'upgrade_requested_at' => 'datetime',
        ];
    }

    // Profile
    public function profile(): HasOne
    {
        return $this->hasOne(UserProfile::class);
    }

    // Settings
    public function settings(): HasMany
    {
        return $this->hasMany(UserSetting::class);
    }

    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class);
    }

    public function announcements(): BelongsToMany
    {
        return $this->belongsToMany(Announcement::class, 'announcement_user')
            ->withPivot('read_at')
            ->withTimestamps();
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function ecommerceOrders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    // Recruitment - Employer relationships
    public function postedJobs(): HasMany
    {
        return $this->hasMany(JobListing::class, 'employer_id');
    }

    public function placementsAsEmployer(): HasMany
    {
        return $this->hasMany(Placement::class, 'employer_id');
    }

    // Recruitment - Job Seeker relationships
    public function resumes(): HasMany
    {
        return $this->hasMany(Resume::class);
    }

    public function jobApplications(): HasMany
    {
        return $this->hasMany(JobApplication::class, 'applicant_id');
    }

    public function placementsAsCandidate(): HasMany
    {
        return $this->hasMany(Placement::class, 'candidate_id');
    }

    // Cleaning
    public function cleaningBookings(): HasMany
    {
        return $this->hasMany(CleaningBooking::class);
    }

    public function assignedCleanings(): HasMany
    {
        return $this->hasMany(CleaningBooking::class, 'assigned_staff_id');
    }

    // Real Estate
    public function propertyListings(): HasMany
    {
        return $this->hasMany(Property::class, 'agent_id');
    }

    public function propertyViewings(): HasMany
    {
        return $this->hasMany(PropertyViewing::class);
    }

    public function savedProperties(): BelongsToMany
    {
        return $this->belongsToMany(Property::class, 'saved_properties')
            ->withTimestamps();
    }

    public function savedJobs(): BelongsToMany
    {
        return $this->belongsToMany(JobListing::class, 'saved_jobs')
            ->withTimestamps();
    }

    // Interior Design
    public function designProjects(): HasMany
    {
        return $this->hasMany(DesignProject::class);
    }

    public function assignedDesignProjects(): HasMany
    {
        return $this->hasMany(DesignProject::class, 'assigned_designer_id');
    }

    public function designConsultations(): HasMany
    {
        return $this->hasMany(DesignConsultation::class);
    }

    // Role checks
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isStaff(): bool
    {
        return $this->role === 'staff';
    }

    public function isUser(): bool
    {
        return $this->role === 'user';
    }

    public function hasStaffRole(string $role): bool
    {
        return $this->isStaff() && $this->staff_role === $role;
    }

    // Account type checks
    public function isIndividual(): bool
    {
        return $this->account_type === 'individual';
    }

    public function isCompany(): bool
    {
        return $this->account_type === 'company';
    }

    public function isEmployer(): bool
    {
        return $this->isCompany();
    }

    // Verification checks
    public function isVerified(): bool
    {
        return $this->verification_status === 'verified';
    }

    public function isPendingVerification(): bool
    {
        return $this->verification_status === 'pending';
    }

    public function isUnverified(): bool
    {
        return $this->verification_status === 'unverified';
    }

    // Helpers
    public function getDisplayNameAttribute(): string
    {
        return $this->company_name ?? $this->name;
    }

    public function recordLogin(): void
    {
        $this->update(['last_login_at' => now()]);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeAdmins($query)
    {
        return $query->where('role', 'admin');
    }

    public function scopeStaff($query)
    {
        return $query->where('role', 'staff');
    }

    public function scopeUsers($query)
    {
        return $query->where('role', 'user');
    }

    public function hasAppliedFor(JobListing $job): bool
    {
        return $this->jobApplications()->where('job_id', $job->id)->exists();
    }

    public function hasActiveApplicationFor(JobListing $job): bool
    {
        return $this->jobApplications()
            ->where('job_id', $job->id)
            ->whereNotIn('status', ['rejected', 'withdrawn'])
            ->exists();
    }
}
