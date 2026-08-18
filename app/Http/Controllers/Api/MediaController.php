<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\File;

class MediaController extends Controller
{
    /**
     * List media files with filtering.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $isStaff = $user->role === 'staff';

        $query = Media::with('user:id,name,avatar')
            ->orderBy('created_at', 'desc');

        // Non-admin users can only see their own files
        // Staff can see all unless 'mine' param is present (for their personal library)
        // Regular users (Employer, Candidate, etc.) are ALWAYS restricted to their own files
        if (! $isAdmin) {
            if (! $isStaff || $request->boolean('mine')) {
                $query->where('user_id', $user->id);
                \Illuminate\Support\Facades\Log::info("MediaController: Filtering by user_id: {$user->id} (Role: {$user->role})");
            }
        } else {
            // Admin can see everything unless they explicitly want their own files
            if ($request->boolean('mine')) {
                $query->where('user_id', $user->id);
            }
            \Illuminate\Support\Facades\Log::info('MediaController: Admin view'.($request->boolean('mine') ? ' (Filtered to Mine)' : ' (All Media)'));
        }

        // Filter by type
        if ($request->has('type')) {
            match ($request->type) {
                'images' => $query->images(),
                'documents' => $query->documents(),
                'external' => $query->external(),
                default => null,
            };
        }

        // Filter by collection
        if ($request->has('collection')) {
            $collection = $request->collection;
            if ($collection === 'avatars' || $collection === 'avatar') {
                $query->where(function ($q) {
                    $q->whereIn('collection', ['avatars', 'avatar'])
                        ->orWhere('path', 'like', 'avatars/%');
                });
            } elseif ($collection === 'default') {
                $query->where('collection', 'default')
                    ->whereNotIn('collection', ['avatars', 'avatar'])
                    ->where(function ($q) {
                        $q->whereNull('path')
                            ->orWhere('path', 'not like', 'avatars/%');
                    });
            } else {
                $query->byCollection($collection);
            }
        }

        // Search by filename
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('filename', 'like', "%{$search}%")
                    ->orWhere('original_name', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('no_pagination') || $request->has('all')) {
            $media = $query->get();
            return response()->json([
                'data' => $media,
                'current_page' => 1,
                'last_page' => 1,
                'total' => $media->count(),
                'per_page' => $media->count(),
            ]);
        }

        $media = $query->paginate($request->per_page ?? 24);

        return response()->json($media);
    }

    /**
     * Upload a new file.
     */
    public function store(Request $request): JsonResponse
    {
        $maxSize = Setting::getValue('max_file_size', 10240);
        $allowedTypes = Setting::getValue('allowed_file_types', 'image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        $allowedTypesArray = array_map('trim', explode(',', $allowedTypes));

        $file = $request->file('file');

        if (! $file || ! $file->isValid()) {
            $error = $file ? $file->getErrorMessage() : 'No file uploaded';
            \Illuminate\Support\Facades\Log::error('Media Upload Failed at PHP Level: '.$error, [
                'has_file' => (bool) $file,
                'error_code' => $file ? $file->getError() : 'N/A',
                'post_size' => $_SERVER['CONTENT_LENGTH'] ?? 'unknown',
            ]);

            return response()->json([
                'error' => 'Upload Failed',
                'message' => $error.'. Please check your server file size limits (upload_max_filesize/post_max_size).',
            ], 400);
        }

        \Illuminate\Support\Facades\Log::info('Media Upload Started', [
            'filename' => $file->getClientOriginalName(),
            'mime' => $file->getMimeType(),
            'size' => $file->getSize(),
            'allowed_types' => $allowedTypesArray,
            'max_size' => $maxSize,
        ]);

        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'file' => [
                'required',
                File::default()
                    ->max($maxSize)
                    ->types($allowedTypesArray),
            ],
            'collection' => 'nullable|string|max:50',
            'title' => 'nullable|string|max:255',
            'alt_text' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            \Illuminate\Support\Facades\Log::error('Media Upload Validation Failed', $validator->errors()->toArray());

            return response()->json([
                'error' => 'Validation Failed',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $file = $request->file('file');
            $user = $request->user();

            // Generate unique filename
            $extension = $file->getClientOriginalExtension();
            if (empty($extension)) {
                $extension = 'bin'; // Fallback
            }
            $filename = Str::uuid().'.'.$extension;
            $year = now()->format('Y');
            $month = now()->format('m');
            $path = "media/{$year}/{$month}/{$filename}";

            \Illuminate\Support\Facades\Log::info("MediaController: Storing file at path: {$path}");

            // Store the file
            $stored = Storage::disk('public')->put($path, $file->getContent());

            if (! $stored) {
                throw new \Exception('Failed to store file on disk. Check permissions for storage/app/public/media');
            }

            // Get image dimensions if applicable
            $metadata = [];
            if (str_starts_with($file->getMimeType(), 'image/')) {
                try {
                    $imageInfo = @getimagesize($file->getRealPath());
                    if ($imageInfo) {
                        $metadata['width'] = $imageInfo[0];
                        $metadata['height'] = $imageInfo[1];
                    }
                } catch (\Exception $e) {
                    \Illuminate\Support\Facades\Log::warning('Failed to get image dimensions: '.$e->getMessage());
                }
            }

            // Create media record
            $media = Media::create([
                'user_id' => $user->id,
                'filename' => $filename,
                'original_name' => $file->getClientOriginalName(),
                'path' => $path,
                'disk' => 'public',
                'mime_type' => $file->getMimeType(),
                'size' => $file->getSize(),
                'alt_text' => $request->alt_text,
                'title' => $request->title ?? pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                'description' => $request->description,
                'metadata' => $metadata,
                'collection' => $request->collection ?? 'default',
                'is_external' => false,
            ]);

            return response()->json([
                'message' => 'File uploaded successfully',
                'media' => $media,
            ], 201);

        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Media Upload 500 Error: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'error' => 'Internal Server Error during upload',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Link an external URL as media.
     */
    public function storeExternal(Request $request): JsonResponse
    {
        $request->validate([
            'url' => 'required|url|max:2048',
            'collection' => 'nullable|string|max:50',
            'title' => 'nullable|string|max:255',
            'alt_text' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        $user = $request->user();
        $url = $request->url;

        // Try to get file info from URL
        $headers = @get_headers($url, 1);
        $mimeType = $headers['Content-Type'] ?? 'image/jpeg';
        if (is_array($mimeType)) {
            $mimeType = $mimeType[0];
        }
        $size = $headers['Content-Length'] ?? 0;

        // Extract filename from URL
        $urlPath = parse_url($url, PHP_URL_PATH);
        $originalName = basename($urlPath) ?: 'external-image';
        $filename = Str::slug(pathinfo($originalName, PATHINFO_FILENAME)).'.'.(pathinfo($originalName, PATHINFO_EXTENSION) ?: 'jpg');

        // Try to get image dimensions
        $metadata = [];
        if (str_starts_with($mimeType, 'image/')) {
            $imageInfo = @getimagesize($url);
            if ($imageInfo) {
                $metadata['width'] = $imageInfo[0];
                $metadata['height'] = $imageInfo[1];
            }
        }

        $media = Media::create([
            'user_id' => $user->id,
            'filename' => $filename,
            'original_name' => $originalName,
            'path' => null,
            'disk' => 'public',
            'mime_type' => $mimeType,
            'size' => (int) $size,
            'alt_text' => $request->alt_text,
            'title' => $request->title ?? pathinfo($originalName, PATHINFO_FILENAME),
            'description' => $request->description,
            'metadata' => $metadata,
            'collection' => $request->collection ?? 'default',
            'external_url' => $url,
            'is_external' => true,
        ]);

        return response()->json([
            'message' => 'External media linked successfully',
            'media' => $media,
        ], 201);
    }

    /**
     * Get a single media item.
     */
    public function show(Request $request, Media $media): JsonResponse
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $isStaff = $user->role === 'staff';

        // Check ownership for non-admin/staff
        if (! $isAdmin && ! $isStaff && $media->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $media->load('user:id,name,avatar');

        return response()->json($media);
    }

    /**
     * Update media metadata.
     */
    public function update(Request $request, Media $media): JsonResponse
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $isStaff = $user->role === 'staff';

        // Check ownership for non-admin/staff
        if (! $isAdmin && ! $isStaff && $media->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $request->validate([
            'title' => 'nullable|string|max:255',
            'alt_text' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
            'collection' => 'nullable|string|max:50',
        ]);

        $media->update($request->only(['title', 'alt_text', 'description', 'collection']));

        return response()->json([
            'message' => 'Media updated successfully',
            'media' => $media,
        ]);
    }

    /**
     * Get a media thumbnail.
     */
    public function thumbnail(Request $request, Media $media)
    {
        if (!$media->is_image || $media->is_external) {
            return redirect($media->url);
        }

        $path = Storage::disk($media->disk)->path($media->path);
        
        if (!file_exists($path)) {
            return redirect($media->url);
        }

        $thumbDir = storage_path('app/public/thumbnails');
        if (!is_dir($thumbDir)) {
            mkdir($thumbDir, 0755, true);
        }

        $thumbPath = $thumbDir . '/' . $media->id . '.jpg';

        if (file_exists($thumbPath)) {
            return response()->file($thumbPath);
        }

        // Generate thumbnail
        try {
            $imageInfo = @getimagesize($path);
            if (!$imageInfo) {
                return redirect($media->url);
            }

            list($origWidth, $origHeight, $type) = $imageInfo;
            
            $targetWidth = 300;
            $targetHeight = (int) ($origHeight * ($targetWidth / $origWidth));

            $source = match ($type) {
                IMAGETYPE_JPEG => @imagecreatefromjpeg($path),
                IMAGETYPE_PNG => @imagecreatefrompng($path),
                IMAGETYPE_WEBP => @imagecreatefromwebp($path),
                IMAGETYPE_GIF => @imagecreatefromgif($path),
                default => false,
            };

            if (!$source) {
                return redirect($media->url);
            }

            $thumb = imagecreatetruecolor($targetWidth, $targetHeight);
            
            // Handle transparency for PNG/WEBP
            if ($type === IMAGETYPE_PNG || $type === IMAGETYPE_WEBP) {
                imagealphablending($thumb, false);
                imagesavealpha($thumb, true);
                $transparent = imagecolorallocatealpha($thumb, 255, 255, 255, 127);
                imagefilledrectangle($thumb, 0, 0, $targetWidth, $targetHeight, $transparent);
            }

            imagecopyresampled($thumb, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $origWidth, $origHeight);
            
            if ($type === IMAGETYPE_PNG || $type === IMAGETYPE_WEBP) {
                $thumbPath = $thumbDir . '/' . $media->id . '.png';
                imagepng($thumb, $thumbPath, 6);
            } else {
                imagejpeg($thumb, $thumbPath, 80);
            }
            
            imagedestroy($thumb);
            imagedestroy($source);

            return response()->file($thumbPath);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Thumbnail generation failed: ' . $e->getMessage());
            return redirect($media->url);
        }
    }

    /**
     * Delete a media item.
     */
    public function destroy(Request $request, Media $media): JsonResponse
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $isStaff = $user->role === 'staff';

        // Check ownership for non-admin/staff
        if (! $isAdmin && ! $isStaff && $media->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Delete the actual file if it's local
        if (! $media->is_external && $media->path) {
            Storage::disk($media->disk)->delete($media->path);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media deleted successfully',
        ]);
    }
}
