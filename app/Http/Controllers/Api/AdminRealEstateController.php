<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\PropertyInquiry;
use App\Models\PropertyViewing;
use App\Notifications\PropertyStatusUpdate;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminRealEstateController extends Controller
{
    /**
     * Get real estate dashboard stats
     */
    public function stats(Request $request): JsonResponse
    {
        \Illuminate\Support\Facades\Log::info("AdminRealEstateController@stats called by user: " . ($request->user() ? $request->user()->email : 'Guest'));
        
        if (!$request->user() || !($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $total = Property::count();
        $active = Property::where('status', 'available')->count();
        \Illuminate\Support\Facades\Log::info("AdminRealEstate Stats Debug - Total: {$total}, Active: {$active}");

        $stats = [
            'total_properties' => Property::count(),
            'active_listings' => Property::where('status', 'available')->count(),
            'draft_listings' => Property::where('status', 'draft')->count(),
            'upcoming_viewings' => PropertyViewing::whereIn('status', ['requested', 'confirmed'])
                ->where('preferred_date', '>=', now())
                ->count(),
            'pending_inquiries' => PropertyInquiry::where('status', 'pending')->count(),
                
            'recent_activities' => $this->getRecentActivities(),
        ];

        return response()->json($stats);
    }

    /*
    - [/] Refactor Backend Logic
        - [x] Fix Admin viewings SQL order-by error
        - [ ] Implement confirm/reschedule API endpoints in AdminRealEstateController
        - [ ] Update PropertyController@inquire to remove deprecated viewing_date
        - [ ] Add new routes in api.php
        - [ ] Update AdminRealEstateController@stats for unified data
    - [ ] Refactor Frontend Components
        - [ ] Implement confirm/reschedule functionality in AdminViewings.tsx
        - [ ] Add Reschedule dialog to AdminViewings.tsx
        - [ ] Fix profile redirection in PropertyDetails/useProperties
    - [ ] Verification & Finishing
        - [ ] Create RealEstateAdminTest.php
        - [ ] Run automated tests
        - [ ] Generate Before/After comparison report
    */
    private function getRecentActivities()
    {
        // Combine inquiries and new properties into a timeline
        $inquiries = PropertyInquiry::with(['user', 'property'])
            ->latest()
            ->limit(5)
            ->get()
            ->toBase()
            ->map(function ($item) {
                return [
                    'id' => 'inq_' . $item->id,
                    'type' => 'inquiry',
                    'title' => 'New inquiry for ' . ($item->property->title ?? 'Deleted Property'),
                    'user' => $item->user->name ?? 'Unknown User',
                    'time' => $item->created_at->diffForHumans(),
                    'created_at' => $item->created_at
                ];
            });

        $properties = Property::with(['agent'])
            ->latest()
            ->limit(5)
            ->get()
            ->toBase()
            ->map(function ($item) {
                return [
                    'id' => 'prop_' . $item->id,
                    'type' => 'listing',
                    'title' => 'New property listed: ' . $item->title,
                    'user' => $item->agent->name ?? 'System',
                    'time' => $item->created_at->diffForHumans(),
                    'created_at' => $item->created_at
                ];
            });

        return $inquiries->merge($properties)
            ->sortByDesc('created_at')
            ->take(5)
            ->values();
    }

    /**
     * Get all properties for admin
     */
    public function index(Request $request): JsonResponse
    {
        if (!$request->user() || !($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $query = Property::with(['agent:id,name']);

        if ($request->filled('search')) {
            $query->where('title', 'like', "%{$request->search}%")
                  ->orWhere('city', 'like', "%{$request->search}%");
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json(
            $query->latest()->paginate($request->get('per_page', 20))
        );
    }

    /**
     * Store a new property
     */
    public function store(Request $request): JsonResponse
    {
        $isDraft = $request->status === 'draft';

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => $isDraft ? 'nullable|string' : 'required|string',
            'property_type' => $isDraft ? 'nullable|string' : 'required|string',
            'listing_type' => $isDraft ? 'nullable|in:sale,rent,short_let' : 'required|in:sale,rent,short_let',
            'price' => $isDraft ? 'nullable|numeric' : 'required|numeric',
            'bedrooms' => $isDraft ? 'nullable|integer' : 'required|integer',
            'bathrooms' => $isDraft ? 'nullable|integer' : 'required|integer',
            'address' => $isDraft ? 'nullable|string' : 'required|string',
            'city' => $isDraft ? 'nullable|string' : 'required|string',
            'state' => $isDraft ? 'nullable|string' : 'required|string',
            'is_featured' => 'boolean',
            'status' => 'sometimes|string',
            'images' => 'nullable|array',
            'images.*' => 'string', // paths
            'featured_image' => 'nullable|string',
        ]);

        $validated['agent_id'] = $request->user()->id;
        $validated['owner_id'] = $request->user()->id; // Since admin/agent is creating it
        $validated['status'] = $request->status ?? 'available';

        if (isset($validated['description'])) {
            try {
                $validated['description'] = clean($validated['description']);
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning("Purifier failed in AdminRealEstateController@store: " . $e->getMessage());
            }
        }

        $property = Property::create($validated);

        return response()->json($property, 201);
    }

    /**
     * Show property details
     */
    public function show(Request $request, Property $property): JsonResponse
    {
        if (!$request->user() || !($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        return response()->json($property->load('agent:id,name'));
    }

    /**
     * Update property
     */
    public function update(Request $request, Property $property): JsonResponse
    {
        $isDraft = ($request->status ?? $property->status) === 'draft';

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => $isDraft ? 'nullable|string' : 'sometimes|string',
            'property_type' => $isDraft ? 'nullable|string' : 'sometimes|string',
            'listing_type' => $isDraft ? 'nullable|in:sale,rent,short_let' : 'sometimes|in:sale,rent,short_let',
            'price' => $isDraft ? 'nullable|numeric' : 'sometimes|numeric',
            'bedrooms' => $isDraft ? 'nullable|integer' : 'sometimes|integer',
            'bathrooms' => $isDraft ? 'nullable|integer' : 'sometimes|integer',
            'address' => $isDraft ? 'nullable|string' : 'sometimes|string',
            'city' => $isDraft ? 'nullable|string' : 'sometimes|string',
            'state' => $isDraft ? 'nullable|string' : 'sometimes|string',
            'is_featured' => 'boolean',
            'status' => 'sometimes|in:available,sold,rented,unavailable,draft',
            'images' => 'nullable|array',
            'images.*' => 'string',
            'featured_image' => 'nullable|string',
        ]);



        if (isset($validated['description'])) {
            try {
                $validated['description'] = clean($validated['description']);
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning("Purifier failed in AdminRealEstateController@update: " . $e->getMessage());
            }
        }

        $oldStatus = $property->status;
        $property->update($validated);
        $newStatus = $property->status;

        if ($oldStatus !== $newStatus) {
            // Notify interested users (those who inquired or saved)
            $inquirers = PropertyInquiry::where('property_id', $property->id)->pluck('user_id');
            $savers = $property->savedByUsers()->pluck('user_id');
            
            $userIds = $inquirers->merge($savers)->unique();
            
            $users = \App\Models\User::whereIn('id', $userIds)->get();
            foreach ($users as $u) {
                try {
                    $u->notify(new PropertyStatusUpdate($property, $oldStatus, $newStatus));
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("Status update notification failed for user {$u->id}: " . $e->getMessage());
                }
            }
        }

        return response()->json($property);
    }

    /**
     * Delete property
     */
    public function destroy(Property $property): JsonResponse
    {
        $property->delete();
        return response()->json(null, 204);
    }

    /**
     * Get all inquiries
     */
    public function inquiries(Request $request): JsonResponse
    {
        if (!$request->user() || !($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $query = PropertyInquiry::with(['property:id,title', 'user:id,name,email']);

        if ($request->filled('search')) {
            $search = $request->search; // Define $search variable
            $query->whereHas('property', function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%");
            })->orWhere('message', 'like', "%{$search}%")
              ->orWhereHas('user', function($uq) use ($search) {
                  $uq->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhereHas('profile', function($pq) use ($search) {
                        $pq->where('phone', 'like', "%{$search}%");
                    });
              });
        }

        return response()->json(
            $query->latest()->paginate($request->get('per_page', 20))
        );
    }

    /**
     * Get all viewings
     */
    public function viewings(Request $request): JsonResponse
    {
        if (!$request->user() || !($request->user()->isAdmin() || $request->user()->role === 'staff')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $query = PropertyViewing::with(['property:id,title,city', 'user:id,name,email', 'user.profile:user_id,phone', 'agent:id,name'])
            ->orderByRaw('CASE WHEN confirmed_date IS NOT NULL THEN confirmed_date ELSE preferred_date END');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->whereHas('property', function($pq) use ($search) {
                    $pq->where('title', 'like', "%{$search}%")
                      ->orWhere('city', 'like', "%{$search}%");
                })->orWhereHas('user', function($uq) use ($search) {
                    $uq->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhereHas('profile', function($pq) use ($search) {
                          $pq->where('phone', 'like', "%{$search}%");
                      });
                });
            });
        }

        return response()->json(
            $query->paginate($request->get('per_page', 20))
        );
    }

    /**
     * Get single viewing details for admin
     */
    public function showViewing($id): JsonResponse
    {
        $viewing = PropertyViewing::with([
            'property', 
            'user', 
            'user.profile', 
            'agent'
        ])->findOrFail($id);

        return response()->json($viewing);
    }

    /**
     * Confirm property viewing
     */
    public function confirmViewing(Request $request, $id): JsonResponse
    {
        $viewing = PropertyViewing::findOrFail($id);
        
        $validated = $request->validate([
            'confirmed_date' => 'required|date|after_or_equal:today',
            'confirmed_time' => 'required|string',
        ]);

        $viewing->update([
            'status' => 'confirmed',
            'confirmed_date' => $validated['confirmed_date'],
            'confirmed_time' => $validated['confirmed_time'],
        ]);

        return response()->json([
            'message' => 'Viewing confirmed successfully',
            'viewing' => $viewing
        ]);
    }

    /**
     * Reschedule property viewing
     */
    public function rescheduleViewing(Request $request, $id): JsonResponse
    {
        $viewing = PropertyViewing::findOrFail($id);
        
        $validated = $request->validate([
            'date' => 'required|date|after_or_equal:today',
            'time' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $viewing->update([
            'status' => 'rescheduled',
            'preferred_date' => $validated['date'],
            'preferred_time' => $validated['time'],
            'agent_notes' => $validated['notes'],
        ]);

        return response()->json([
            'message' => 'Viewing rescheduled successfully',
            'viewing' => $viewing
        ]);
    }

    /**
     * Assign agent to property viewing
     */
    public function assignAgent(Request $request, $id): JsonResponse
    {
        $viewing = PropertyViewing::findOrFail($id);
        
        $validated = $request->validate([
            'agent_id' => 'required|exists:users,id',
        ]);

        $viewing->update([
            'agent_id' => $validated['agent_id'],
        ]);

        return response()->json([
            'message' => 'Agent assigned successfully',
            'viewing' => $viewing->load('agent:id,name')
        ]);
    }

    /**
     * Delete/Cancel inquiry or viewing
     */
    public function destroyInquiry($id): JsonResponse
    {
        $inquiry = PropertyInquiry::findOrFail($id);
        $inquiry->delete();
        return response()->json(null, 204);
    }
}
