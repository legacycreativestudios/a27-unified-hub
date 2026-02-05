<?php

namespace App\Traits;

use App\Models\Media;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

trait HasMedia
{
    /**
     * Get all media attached to this model.
     */
    public function media(): MorphToMany
    {
        return $this->morphToMany(Media::class, 'mediable')
            ->withPivot(['collection', 'order'])
            ->orderBy('order');
    }

    /**
     * Get media for a specific collection.
     */
    public function getMedia(string $collection = 'default'): \Illuminate\Database\Eloquent\Collection
    {
        return $this->media()->wherePivot('collection', $collection)->get();
    }

    /**
     * Get the first media item for a collection.
     */
    public function getFirstMedia(string $collection = 'default'): ?Media
    {
        return $this->media()->wherePivot('collection', $collection)->first();
    }

    /**
     * Get the URL of the first media item in a collection.
     */
    public function getFirstMediaUrl(string $collection = 'default', ?string $fallback = null): ?string
    {
        $media = $this->getFirstMedia($collection);
        return $media?->url ?? $fallback;
    }

    /**
     * Attach media to this model.
     */
    public function attachMedia(int|Media $media, string $collection = 'default', ?int $order = null): void
    {
        $mediaId = $media instanceof Media ? $media->id : $media;
        $order = $order ?? $this->getNextMediaOrder($collection);

        $this->media()->attach($mediaId, [
            'collection' => $collection,
            'order' => $order,
        ]);
    }

    /**
     * Sync media for a collection (replaces existing).
     */
    public function syncMedia(array $mediaIds, string $collection = 'default'): void
    {
        // Detach all existing media in this collection
        $this->media()->wherePivot('collection', $collection)->detach();

        // Attach new media with order
        foreach ($mediaIds as $order => $mediaId) {
            $this->attachMedia($mediaId, $collection, $order);
        }
    }

    /**
     * Detach media from this model.
     */
    public function detachMedia(int|Media $media, ?string $collection = null): void
    {
        $mediaId = $media instanceof Media ? $media->id : $media;
        
        $query = $this->media()->where('media.id', $mediaId);
        
        if ($collection) {
            $query->wherePivot('collection', $collection);
        }
        
        $query->detach();
    }

    /**
     * Get the next order number for a collection.
     */
    protected function getNextMediaOrder(string $collection): int
    {
        $maxOrder = $this->media()
            ->wherePivot('collection', $collection)
            ->max('order');

        return ($maxOrder ?? -1) + 1;
    }

    /**
     * Check if model has any media in a collection.
     */
    public function hasMedia(string $collection = 'default'): bool
    {
        return $this->media()->wherePivot('collection', $collection)->exists();
    }
}
