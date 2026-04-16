<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Announcement extends Model
{
    protected $fillable = [
        'title',
        'content',
        'type',
        'target_audience',
        'status',
        'published_at',
        'expires_at',
    ];

    protected $casts = [
        'target_audience' => 'array',
        'published_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    /**
     * Scope for active/published announcements.
     */
    public function scopePublished($query)
    {
        return $query->where('status', 'published')
            ->where(function ($q) {
                $q->whereNull('published_at')
                    ->orWhere('published_at', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            });
    }
}
