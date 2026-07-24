<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Resume extends Model
{
    use HasFactory;

    protected $fillable = [
        'job_category_ids',
        'title',
        'bio',
        'phone',
        'city',
        'state',
        'preferred_locations',
        'willing_to_relocate',
        'skills',
        'experience',
        'education',
        'social_links',
        'is_primary',
        'preferred_job_type',
        'experience_level',
        'education_level',
    ];

    protected $casts = [
        'skills' => 'array',
        'experience' => 'array',
        'education' => 'array',
        'social_links' => 'array',
        'is_primary' => 'boolean',
        'preferred_job_type' => 'array',
        'education_level' => 'array',
        'job_category_ids' => 'array',
        'preferred_locations' => 'array',
        'willing_to_relocate' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
