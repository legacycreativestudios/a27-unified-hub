<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Traits\HasMedia;

class Property extends Model
{
    use HasFactory, HasMedia;

    protected $fillable = [
        'agent_id',
        'owner_id',
        'title',
        'slug',
        'description',
        'property_type',
        'listing_type',
        'price',
        'price_period',
        'bedrooms',
        'bathrooms',
        'toilets',
        'area_sqm',
        'address',
        'city',
        'state',
        'country',
        'latitude',
        'longitude',
        'images',
        'featured_image',
        'features',
        'is_furnished',
        'is_serviced',
        'is_featured',
        'status',
        'title_type',
        'survey_plan_number',
        'legal_status',
        'valuation_report_path',
        'views_count',
        'rejection_reason',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'area_sqm' => 'decimal:2',
            'latitude' => 'decimal:8',
            'longitude' => 'decimal:8',
            'images' => 'array',
            'features' => 'array',
            'is_furnished' => 'boolean',
            'is_serviced' => 'boolean',
            'is_featured' => 'boolean',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($property) {
            if (empty($property->slug)) {
                $property->slug = static::generateUniqueSlug($property->title);
            }
        });

        static::updating(function ($property) {
            if ($property->isDirty('title') && !$property->isDirty('slug')) {
                $property->slug = static::generateUniqueSlug($property->title);
            }
        });
    }

    protected static function generateUniqueSlug($title)
    {
        $slug = \Illuminate\Support\Str::slug($title);
        $originalSlug = $slug;
        $count = 1;

        while (static::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $count++;
        }

        return $slug;
    }

    /**
     * Get the route key for the model.
     *
     * @return string
     */
    public function getRouteKeyName()
    {
        return 'slug';
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agent_id');
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function viewings(): HasMany
    {
        return $this->hasMany(PropertyViewing::class);
    }

    public function savedByUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'saved_properties')
                    ->withTimestamps();
    }

    // Scopes
    public function scopeAvailable($query)
    {
        return $query->where('status', 'available');
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeForSale($query)
    {
        return $query->where('listing_type', 'sale');
    }

    public function scopeForRent($query)
    {
        return $query->where('listing_type', 'rent');
    }

    public function scopeInCity($query, string $city)
    {
        return $query->where('city', $city);
    }

    public function scopePriceRange($query, ?float $min, ?float $max)
    {
        if ($min) {
            $query->where('price', '>=', $min);
        }
        if ($max) {
            $query->where('price', '<=', $max);
        }
        return $query;
    }

    // Helpers
    public function incrementViews(): void
    {
        $this->increment('views_count');
    }

    public function getFormattedPriceAttribute(): string
    {
        $formatted = '₦' . number_format($this->price);
        if ($this->listing_type === 'rent' && $this->price_period) {
            $formatted .= '/' . str_replace('per_', '', $this->price_period);
        }
        return $formatted;
    }

    public function getMainImageAttribute(): ?string
    {
        return $this->images[0] ?? null;
    }

    public function isSavedBy(User $user): bool
    {
        return $this->savedByUsers()->where('user_id', $user->id)->exists();
    }
}
