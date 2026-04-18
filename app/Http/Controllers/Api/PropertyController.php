<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification as OldNotification;
use App\Models\Property;
use App\Models\PropertyInquiry;
use App\Models\PropertyViewing;
use App\Notifications\PropertyInquiryReceived;
use App\Notifications\ViewingScheduled;
use App\Jobs\NotifyModerators;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PropertyController extends Controller
{
    /**
     * List all available properties
     */
    public function index(Request $request): JsonResponse
    {
        $query = Property::with(['agent:id,name,avatar']); // Simplified: removed phone which belongs to profile
        $query->where('status', 'available');

        // Filter by listing type (rent/sale)
        if ($request->filled('listing_type')) {
            $query->where('listing_type', $request->listing_type);
        }

        // Filter by property type
        if ($request->filled('property_type')) {
            $query->where('property_type', $request->property_type);
        }

        // Filter by location
        if ($request->filled('location')) {
            $query->where(function ($q) use ($request) {
                $q->where('city', 'like', "%{$request->location}%")
                    ->orWhere('state', 'like', "%{$request->location}%")
                    ->orWhere('address', 'like', "%{$request->location}%");
            });
        }

        // Filter by price range
        if ($request->filled('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        // Filter by bedrooms
        if ($request->filled('bedrooms')) {
            $query->where('bedrooms', '>=', $request->bedrooms);
        }

        // Filter by bathrooms
        if ($request->filled('bathrooms')) {
            $query->where('bathrooms', '>=', $request->bathrooms);
        }

        // Filter by features
        if ($request->filled('furnished')) {
            $query->where('is_furnished', $request->boolean('furnished'));
        }

        if ($request->filled('serviced')) {
            $query->where('is_serviced', $request->boolean('serviced'));
        }

        // Search by keyword
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sortBy = $request->get('sort', 'latest');
        match ($sortBy) {
            'price_high' => $query->orderByDesc('price'),
            'price_low' => $query->orderBy('price'),
            'popular' => $query->orderByDesc('views_count'),
            default => $query->orderByDesc('created_at'), // Removed mandatory is_featured filter
        };

        $properties = $query->paginate($request->get('per_page', 20));

        if ($request->user()) {
            $savedIds = $request->user()->savedProperties()->pluck('properties.id')->toArray();
            $properties->getCollection()->each(function ($property) use ($savedIds) {
                $property->is_saved = in_array($property->id, $savedIds);
            });
        }

        return response()->json($properties);
    }

    /**
     * Get property types for filters
     */
    public function types(): JsonResponse
    {
        return response()->json([
            'property_types' => [
                'apartment' => 'Apartment',
                'duplex' => 'Duplex',
                'bungalow' => 'Bungalow',
                'detached' => 'Detached House',
                'semi_detached' => 'Semi-Detached',
                'terrace' => 'Terrace',
                'mansion' => 'Mansion',
                'penthouse' => 'Penthouse',
                'studio' => 'Studio',
                'shop' => 'Shop/Office Space',
                'warehouse' => 'Warehouse',
                'land' => 'Land',
            ],
            'listing_types' => [
                'rent' => 'For Rent',
                'sale' => 'For Sale',
                'short_let' => 'Short Let',
            ],
        ]);
    }

    /**
     * Get single property details
     */
    public function show(Request $request, $identifier): JsonResponse
    {
        $property = Property::where('id', $identifier)
            ->orWhere('slug', $identifier)
            ->firstOrFail();

        // Increment views
        $property->increment('views_count');

        $property->load([
            'agent:id,name,avatar,email',
            'agent.profile:user_id,company_description,phone',
        ]);

        // Get similar properties
        $similar = Property::where('id', '!=', $property->id)
            ->where('status', 'available')
            ->where(function ($q) use ($property) {
                $q->where('property_type', $property->property_type)
                    ->orWhere('city', $property->city);
            })
            ->limit(4)
            ->get(['id', 'title', 'slug', 'price', 'listing_type', 'city', 'bedrooms', 'images', 'featured_image']);

        if ($request->user()) {
            $property->is_saved = $property->isSavedBy($request->user());

            $savedIds = $request->user()->savedProperties()->pluck('properties.id')->toArray();
            foreach ($similar as $s) {
                $s->is_saved = in_array($s->id, $savedIds);
            }
        }

        return response()->json([
            'property' => $property,
            'similar' => $similar,
        ]);
    }

    /**
     * Submit property inquiry
     */
    public function inquire(Request $request, Property $property): JsonResponse
    {
        // Honeypot protection
        if ($request->filled('_hp_name')) {
            return response()->json([
                'message' => 'Your inquiry has been sent successfully', // Silent block
            ]);
        }

        $user = $request->user();

        // Check if user has required profile info
        $profile = $user->profile;
        if (empty($profile?->phone)) {
            return response()->json([
                'message' => 'Please add your phone number to your profile before inquiring',
                'action' => 'complete_profile',
            ], 400);
        }

        // Check for recent inquiry (prevent spam)
        $recentInquiry = PropertyInquiry::where('user_id', $user->id)
            ->where('property_id', $property->id)
            ->where('created_at', '>=', now()->subHours(24))
            ->exists();

        if ($recentInquiry) {
            return response()->json([
                'message' => 'You have already inquired about this property recently',
            ], 400);
        }

        $validated = $request->validate([
            'message' => ['required', 'string', 'min:10', 'max:1000'],
            'preferred_contact' => ['nullable', Rule::in(['phone', 'email', 'whatsapp'])],
        ]);

        $inquiry = PropertyInquiry::create([
            'property_id' => $property->id,
            'user_id' => $user->id,
            'message' => $validated['message'],
            'preferred_contact' => $validated['preferred_contact'] ?? 'phone',
            'status' => 'pending',
        ]);

        // Increment inquiry count
        $property->increment('inquiries_count');

        // Notify property agent
        $property->load('agent');
        if ($property->agent) {
            $property->agent->notify(new PropertyInquiryReceived($property, $inquiry, 'agent'));
        }

        // Notify user
        $user->notify(new PropertyInquiryReceived($property, $inquiry, 'user'));

        // Notify Admins & Staff
        NotifyModerators::dispatch(
            'New Property Inquiry',
            "A new inquiry has been sent for '{$property->title}' by {$user->name}",
            'info',
            "/dashboard/admin/real-estate/inquiries/{$inquiry->id}",
            'message-square',
            'real-estate'
        );

        return response()->json([
            'message' => 'Inquiry sent successfully',
            'inquiry' => $inquiry,
        ], 201);
    }

    /**
     * List user's property inquiries
     */
    public function myInquiries(Request $request): JsonResponse
    {
        $user = $request->user();

        // 1. Get dedicated property inquiries
        $propertyInquiries = PropertyInquiry::with([
            'property:id,title,price,listing_type,city,images',
        ])
            ->where('user_id', $user->id)
            ->get();

        // 2. Get general inquiries that are marked as real-estate
        $generalInquiries = \App\Models\Inquiry::where('type', 'real-estate')
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhere('email', $user->email);
            })
            ->get();

        // 3. Map general inquiries to match the structure of property inquiries
        // (This allows the frontend to handle them consistently)
        $mappedGeneral = $generalInquiries->map(function ($inquiry) {
            return [
                'id' => 'gen_'.$inquiry->id, // Prefix to avoid ID collision
                'message' => $inquiry->message,
                'status' => $inquiry->status,
                'created_at' => $inquiry->created_at,
                'is_general' => true,
                'subject' => $inquiry->subject,
                'property' => null, // General inquiries aren't necessarily linked to a specific property id
            ];
        });

        // Combine and paginate manually (since they're from different sources)
        $allInquiries = $propertyInquiries->concat($mappedGeneral)
            ->sortByDesc('created_at')
            ->values();

        $page = $request->get('page', 1);
        $perPage = $request->get('per_page', 20);

        $paginated = new \Illuminate\Pagination\LengthAwarePaginator(
            $allInquiries->forPage($page, $perPage),
            $allInquiries->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );

        return response()->json($paginated);
    }

    /**
     * List inquiries for agent's properties
     */
    public function agentInquiries(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Property::query();

        if ($user->isAdmin() || $user->isStaff()) {
            // Unify Admin and Staff properties for management
            $query->whereHas('agent', function ($q) {
                $q->whereIn('role', ['admin', 'staff']);
            });
        } else {
            $query->where('agent_id', $user->id);
        }

        $propertyIds = $query->pluck('id');

        $inquiries = PropertyInquiry::with([
            'property:id,title,price,listing_type,city',
            'user:id,name,email,avatar',
            'user.profile:user_id,phone',
        ])
            ->whereIn('property_id', $propertyIds)
            ->orderByDesc('created_at')
            ->paginate($request->get('per_page', 20));

        return response()->json($inquiries);
    }

    /**
     * Respond to inquiry (for agents)
     */
    public function respondToInquiry(Request $request, PropertyInquiry $inquiry): JsonResponse
    {
        $user = $request->user();

        // Verify agent owns the property
        if ($inquiry->property->agent_id !== $user->id && ! $user->isStaff()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'response' => ['required', 'string', 'max:1000'],
            'status' => ['required', Rule::in(['responded', 'scheduled', 'closed'])],
        ]);

        $inquiry->update([
            'response' => $validated['response'],
            'status' => $validated['status'],
            'responded_at' => now(),
        ]);

        // Notify user
        OldNotification::create([
            'user_id' => $inquiry->user_id,
            'type' => 'inquiry_response',
            'title' => 'Response to Your Inquiry',
            'message' => "The agent responded to your inquiry about {$inquiry->property->title}",
            'data' => [
                'inquiry_id' => $inquiry->id,
                'property_id' => $inquiry->property_id,
            ],
        ]);

        return response()->json([
            'message' => 'Response sent',
            'inquiry' => $inquiry->fresh(),
        ]);
    }

    /**
     * Get featured properties for discovery hub
     */
    public function featured(): JsonResponse
    {
        $properties = \Illuminate\Support\Facades\Cache::remember('featured_properties', 600, function () {
            return Property::with(['agent:id,name,avatar'])
                ->where('status', 'available')
                ->where('is_featured', true)
                ->latest()
                ->take(10)
                ->get();
        });

        return response()->json($properties);
    }

    /**
     * Schedule property viewing
     */
    public function scheduleViewing(Request $request, Property $property): JsonResponse
    {
        // Honeypot protection
        if ($request->filled('_hp_name')) {
            return response()->json([
                'message' => 'Viewing request sent successfully!', // Silent block
            ]);
        }

        $user = $request->user();

        $validated = $request->validate([
            'date' => ['required', 'date', 'after:today'],
            'time' => ['required', 'string'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        // Check if user already has a pending viewing request for this property
        $existing = PropertyViewing::where('user_id', $user->id)
            ->where('property_id', $property->id)
            ->whereIn('status', ['requested', 'confirmed', 'rescheduled'])
            ->exists();

        if ($existing) {
            return response()->json([
                'message' => 'You already have an active viewing request for this property',
            ], 400);
        }

        $viewing = PropertyViewing::create([
            'property_id' => $property->id,
            'user_id' => $user->id,
            'agent_id' => $property->agent_id,
            'preferred_date' => $validated['date'],
            'preferred_time' => $validated['time'],
            'user_notes' => $validated['notes'] ?? null,
            'status' => 'requested',
        ]);

        // Notify agent
        $property->load('agent');
        if ($property->agent) {
            try {
                $property->agent->notify(new ViewingScheduled($property, $viewing, 'agent'));
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error('Failed to notify agent of viewing: '.$e->getMessage());
            }
        }

        // Notify user
        try {
            $user->notify(new ViewingScheduled($property, $viewing, 'user'));
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Failed to notify user of viewing: '.$e->getMessage());
        }

        // Notify Admins & Staff
        NotifyModerators::dispatch(
            'Property Viewing Scheduled',
            "A new viewing has been scheduled for '{$property->title}' on {$validated['date']} at {$validated['time']} by {$user->name}",
            'info',
            "/dashboard/admin/real-estate/viewings",
            'calendar',
            'real-estate'
        );

        return response()->json([
            'message' => 'Viewing request sent successfully',
            'viewing' => $viewing,
        ], 201);
    }

    /**
     * List user's viewing requests
     */
    public function myViewings(Request $request): JsonResponse
    {
        $user = $request->user();

        $viewings = PropertyViewing::with([
            'property:id,title,price,listing_type,city,images',
            'agent:id,name,avatar',
        ])
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->paginate($request->get('per_page', 20));

        return response()->json($viewings);
    }

    /**
     * Get single viewing details
     */
    public function showViewing(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        $viewing = PropertyViewing::with([
            'property:id,title,slug,price,listing_type,property_type,city,state,address,bedrooms,bathrooms,images,featured_image',
            'agent:id,name,avatar,email',
            'agent.profile:user_id,phone',
        ])
            ->where('user_id', $user->id)
            ->findOrFail($id);

        return response()->json($viewing);
    }

    /**
     * List user's saved properties
     */
    public function saved(Request $request): JsonResponse
    {
        // We use the relationship directly to avoid any default 'available' scopes
        // that might be applied if we used the Property model query.
        $properties = $request->user()->savedProperties()
            ->with(['agent:id,name,avatar'])
            ->orderByPivot('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json($properties);
    }

    /**
     * Toggle saved status of a property
     */
    public function toggleSave(Request $request, Property $property): JsonResponse
    {
        $user = $request->user();

        // This assumes a ManyToMany relationship 'savedProperties' on User model
        // matching the 'savedByUsers' on Property model
        $attached = $user->savedProperties()->toggle($property->id);

        $isSaved = count($attached['attached']) > 0;

        return response()->json([
            'message' => $isSaved ? 'Property saved' : 'Property removed from saved',
            'is_saved' => $isSaved,
        ]);
    }
}
