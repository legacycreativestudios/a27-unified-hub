<?php

namespace App\Models;

use App\Traits\HasMedia;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class JobListing extends Model
{
    use HasFactory, HasMedia;

    protected $fillable = [
        'employer_id',
        'job_category_id', // legacy support
        'job_industry_id',
        'work_mode_id',
        'title',
        'slug',
        'excerpt',
        'description',
        'requirements',
        'responsibilities',
        'salary_min',
        'salary_max',
        'salary_negotiable',
        'location',
        'city',
        'state',
        'job_type',
        'experience_level',
        // 'education_level', // pivot
        'status',
        'featured_image',
        'is_featured',
        'views_count',
        'applications_count',
        'published_at',
        'expires_at',
        'screening_criteria',
        'screening_questions',
        'internal_notes',
        'rejection_reason',
    ];

    protected $appends = ['featured_image_url', 'salary_range', 'is_management_job'];

    protected function casts(): array
    {
        return [
            'salary_negotiable' => 'boolean',
            'is_featured' => 'boolean',
            'published_at' => 'datetime',
            'expires_at' => 'datetime',
            'screening_criteria' => 'array',
            'screening_questions' => 'array',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($job) {
            if (empty($job->slug)) {
                $job->slug = static::generateUniqueSlug($job->title);
            }
        });
    }

    protected static function generateUniqueSlug($title)
    {
        $slug = Str::slug($title);
        $originalSlug = $slug;
        $count = 1;

        while (static::where('slug', $slug)->exists()) {
            $slug = $originalSlug.'-'.$count++;
        }

        return $slug;
    }

    public function employer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'employer_id');
    }

    public function industry(): BelongsTo
    {
        return $this->belongsTo(JobIndustry::class, 'job_industry_id');
    }

    public function workMode(): BelongsTo
    {
        return $this->belongsTo(WorkMode::class, 'work_mode_id');
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(JobCategory::class, 'job_listing_categories');
    }

    /**
     * Relationship alias for singular category (returns one from the many-to-many).
     * This is useful for eager loading in export/import scenarios.
     */
    public function category()
    {
        return $this->belongsToMany(JobCategory::class, 'job_listing_categories')
            ->using(\Illuminate\Database\Eloquent\Relations\Pivot::class)
            ->latest()
            ->limit(1);
    }

    public function educationLevels(): BelongsToMany
    {
        return $this->belongsToMany(EducationLevel::class, 'job_listing_education_levels');
    }

    public function benefits(): BelongsToMany
    {
        return $this->belongsToMany(JobBenefit::class, 'job_listing_benefits');
    }

    // Deprecated but kept for compatibility logic (returns first category)
    public function getCategoryAttribute()
    {
        return $this->categories()->first();
    }

    public function applications(): HasMany
    {
        return $this->hasMany(JobApplication::class, 'job_id');
    }

    public function placements(): HasMany
    {
        return $this->hasMany(Placement::class, 'job_id');
    }

    public function savedByUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'saved_jobs');
    }

    /**
     * Get the full URL for the featured image.
     */
    public function getFeaturedImageUrlAttribute(): ?string
    {
        if (! $this->featured_image) {
            return null;
        }

        // If it's already a full URL (external), return it
        if (filter_var($this->featured_image, FILTER_VALIDATE_URL)) {
            return $this->featured_image;
        }

        // Otherwise generate storage URL
        $url = \Illuminate\Support\Facades\Storage::disk('public')->url($this->featured_image);

        // Make URL relative to handle proxying and port differences
        $appUrl = config('app.url');
        if (! empty($appUrl) && str_starts_with($url, $appUrl)) {
            return str_replace($appUrl, '', $url);
        }

        return $url;
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeNotExpired($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('expires_at')
                ->orWhere('expires_at', '>', now());
        });
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('job_type', $type);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(JobReport::class, 'job_id');
    }

    public function scopeSuspended($query)
    {
        return $query->where('status', 'suspended');
    }

    // Helpers
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function scopeManagement($query)
    {
        return $query->whereHas('employer', function ($q) {
            $q->whereIn('role', ['admin', 'staff']);
        });
    }

    public function scopeExternal($query)
    {
        return $query->whereDoesntHave('employer', function ($q) {
            $q->whereIn('role', ['admin', 'staff']);
        });
    }

    public function isSuspended(): bool
    {
        return $this->status === 'suspended';
    }

    public function isExpired(): bool
    {
        return $this->expires_at !== null && $this->expires_at->isPast();
    }

    public function canReceiveApplications(): bool
    {
        return $this->isActive() && ! $this->isExpired() && ! $this->isSuspended();
    }

    public function incrementViews(): void
    {
        $this->increment('views_count');
    }

    public function incrementApplications(): void
    {
        $this->increment('applications_count');
    }

    public function getSalaryRangeAttribute(): ?string
    {
        if ($this->salary_min && $this->salary_max) {
            return '₦'.number_format($this->salary_min).' - ₦'.number_format($this->salary_max);
        } elseif ($this->salary_min) {
            return 'From ₦'.number_format($this->salary_min);
        } elseif ($this->salary_max) {
            return 'Up to ₦'.number_format($this->salary_max);
        }

        return $this->salary_negotiable ? 'Negotiable' : null;
    }

    public function isManagementJob(): bool
    {
        $this->loadMissing('employer');

        return $this->employer && in_array($this->employer->role, ['admin', 'staff']);
    }

    public function getIsManagementJobAttribute(): bool
    {
        return $this->isManagementJob();
    }
}
