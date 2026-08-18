<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Media extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'filename',
        'original_name',
        'path',
        'disk',
        'mime_type',
        'size',
        'alt_text',
        'title',
        'description',
        'metadata',
        'collection',
        'external_url',
        'is_external',
    ];

    protected $casts = [
        'metadata' => 'array',
        'is_external' => 'boolean',
        'size' => 'integer',
    ];

    protected $appends = ['url', 'thumbnail_url', 'is_image'];

    /**
     * Get the user who uploaded this media.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the URL for this media file.
     */
    public function getUrlAttribute(): string
    {
        if ($this->is_external) {
            return $this->external_url;
        }

        $url = Storage::disk($this->disk)->url($this->path);

        // Make URL relative to handle proxying and port differences
        // Cache the app URL to avoid repeated config calls
        static $appUrl = null;
        if ($appUrl === null) {
            $appUrl = config('app.url');
        }

        if (! empty($appUrl) && str_starts_with($url, $appUrl)) {
            return str_replace($appUrl, '', $url);
        }

        return $url;
    }

    /**
     * Get thumbnail URL.
     */
    public function getThumbnailUrlAttribute(): string
    {
        if ($this->is_external || !$this->is_image) {
            return $this->url;
        }

        // Make URL relative to handle proxying and port differences
        static $appUrl = null;
        if ($appUrl === null) {
            $appUrl = config('app.url');
        }
        
        $thumbUrl = url("/media/{$this->id}/thumbnail");
        if (! empty($appUrl) && str_starts_with($thumbUrl, $appUrl)) {
            return str_replace($appUrl, '', $thumbUrl);
        }
        
        return $thumbUrl;
    }

    /**
     * Check if this media is an image.
     */
    public function getIsImageAttribute(): bool
    {
        return str_starts_with($this->mime_type ?? '', 'image/');
    }

    /**
     * Scope: Only images.
     */
    public function scopeImages($query)
    {
        return $query->where('mime_type', 'like', 'image/%');
    }

    /**
     * Scope: Only documents (PDF, Word, etc.).
     */
    public function scopeDocuments($query)
    {
        return $query->where(function ($q) {
            $q->where('mime_type', 'like', 'application/pdf')
                ->orWhere('mime_type', 'like', 'application/msword%')
                ->orWhere('mime_type', 'like', 'application/vnd.openxmlformats%');
        });
    }

    /**
     * Scope: Filter by user.
     */
    public function scopeByUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    /**
     * Scope: Filter by collection.
     */
    public function scopeByCollection($query, string $collection)
    {
        return $query->where('collection', $collection);
    }

    /**
     * Scope: Only local files.
     */
    public function scopeLocal($query)
    {
        return $query->where('is_external', false);
    }

    /**
     * Scope: Only external URLs.
     */
    public function scopeExternal($query)
    {
        return $query->where('is_external', true);
    }

    /**
     * Get human-readable file size.
     */
    public function getHumanSizeAttribute(): string
    {
        $bytes = $this->size;
        $units = ['B', 'KB', 'MB', 'GB'];

        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }

        return round($bytes, 2).' '.$units[$i];
    }
}
