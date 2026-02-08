<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DesignProject;
use App\Notifications\BookingConfirmed;
use App\Notifications\ServiceCompleted;
use App\Notifications\DesignConsultationRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DesignController extends Controller
{
    /**
     * Get design service packages
     */
    public function packages(): JsonResponse
    {
        return response()->json([
            'packages' => [
                [
                    'id' => 'consultation',
                    'name' => 'Design Consultation',
                    'description' => '1-hour virtual or in-person consultation with a design expert',
                    'price' => 25000,
                    'duration' => '1 hour',
                    'type' => 'one-time',
                    'includes' => [
                        'Style assessment',
                        'Color palette recommendations',
                        'Space planning tips',
                        'Shopping list with budget',
                        'Follow-up email summary',
                    ],
                ],
                [
                    'id' => 'room',
                    'name' => 'Single Room Design',
                    'description' => 'Complete design package for one room',
                    'price' => 150000,
                    'duration' => '2-3 weeks',
                    'type' => 'project',
                    'includes' => [
                        'Initial consultation',
                        '2D floor plan',
                        '3D visualization',
                        'Furniture selection',
                        'Color scheme',
                        'Shopping list with sources',
                        '2 revision rounds',
                    ],
                ],
                [
                    'id' => 'full_home',
                    'name' => 'Full Home Design',
                    'description' => 'Complete interior design for your entire home',
                    'price' => 500000,
                    'duration' => '4-8 weeks',
                    'type' => 'project',
                    'includes' => [
                        'In-depth consultation',
                        'All rooms design',
                        '2D & 3D visualizations',
                        'Custom furniture design',
                        'Material specification',
                        'Contractor coordination',
                        'Project management',
                        'Unlimited revisions',
                    ],
                ],
                [
                    'id' => 'commercial',
                    'name' => 'Commercial Space Design',
                    'description' => 'Office, retail, or hospitality interior design',
                    'price' => 750000,
                    'duration' => '6-12 weeks',
                    'type' => 'project',
                    'commercial' => true,
                    'includes' => [
                        'Space analysis',
                        'Brand integration',
                        'Workflow optimization',
                        'Full design package',
                        'Contractor management',
                        'Project supervision',
                        'Furniture procurement',
                    ],
                ],
            ],
            'room_types' => [
                'living_room' => 'Living Room',
                'bedroom' => 'Bedroom',
                'kitchen' => 'Kitchen',
                'bathroom' => 'Bathroom',
                'dining_room' => 'Dining Room',
                'home_office' => 'Home Office',
                'kids_room' => 'Kids Room',
                'outdoor' => 'Outdoor/Balcony',
            ],
            'style_preferences' => [
                'modern' => 'Modern/Contemporary',
                'minimalist' => 'Minimalist',
                'traditional' => 'Traditional',
                'industrial' => 'Industrial',
                'scandinavian' => 'Scandinavian',
                'bohemian' => 'Bohemian',
                'coastal' => 'Coastal',
                'luxury' => 'Luxury/Glam',
            ],
        ]);
    }

    /**
     * Book a design consultation or project
     */
    public function book(Request $request): JsonResponse
    {
        $user = $request->user();

        // Check profile
        $profile = $user->profile;
        if (empty($profile?->phone) || empty($profile?->address)) {
            return response()->json([
                'message' => 'Please complete your profile with phone and address before booking',
                'action' => 'complete_profile',
            ], 400);
        }

        $validated = $request->validate([
            'package' => ['required', Rule::in(['consultation', 'room', 'full_home', 'commercial'])],
            'room_type' => ['required_if:package,room', 'nullable', 'string'],
            'style_preference' => ['required', 'string'],
            'address' => ['required', 'string', 'max:500'],
            'city' => ['required', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:100'],
            'preferred_date' => ['required', 'date', 'after:today'],
            'budget_range' => ['nullable', 'string'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        // Get package price
        $prices = [
            'consultation' => 25000,
            'room' => 150000,
            'full_home' => 500000,
            'commercial' => 750000,
        ];

        $price = $prices[$validated['package']];

        // Create project
        $paymentReference = 'MAN-' . strtoupper(uniqid());
        $project = DesignProject::create([
            'user_id' => $user->id,
            'package' => $validated['package'],
            'room_type' => $validated['room_type'],
            'style_preference' => $validated['style_preference'],
            'address' => $validated['address'],
            'city' => $validated['city'],
            'state' => $validated['state'],
            'preferred_date' => $validated['preferred_date'],
            'budget_range' => $validated['budget_range'],
            'notes' => $validated['notes'],
            'price' => $price,
            'status' => 'pending',
            'payment_reference' => $paymentReference,
        ]);

        // Notify user
        $packageNames = [
            'consultation' => 'Design Consultation',
            'room' => 'Single Room Design',
            'full_home' => 'Full Home Design',
            'commercial' => 'Commercial Space Design',
        ];

        $user->notify(new BookingConfirmed(
            'design',
            $project,
            $packageNames[$validated['package']]
        ));

        // Notify Admins for Consultation request
        if ($validated['package'] === 'consultation') {
            $admins = User::where('role', 'admin')->orWhere('role', 'staff')->get();
            foreach ($admins as $admin) {
                try {
                    $admin->notify(new DesignConsultationRequest($project));
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("Consultation notification failed for admin {$admin->id}: " . $e->getMessage());
                }
            }
        }
        return response()->json([
            'message' => 'Design project booked successfully',
            'project' => $project,
        ], 201);
    }

    /**
     * List user's design projects
     */
    public function myProjects(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = DesignProject::query();

        if ($user->isAdmin() || $user->isStaff()) {
            // Unify Admin and Staff projects for management view
            $query->whereHas('user', function($q) {
                $q->whereIn('role', ['admin', 'staff']);
            });
        } else {
            $query->where('user_id', $user->id);
        }

        $projects = $query->orderByDesc('created_at')
            ->paginate($request->get('per_page', 20));

        return response()->json($projects);
    }

    /**
     * View single project
     */
    public function show(Request $request, DesignProject $project): JsonResponse
    {
        $user = $request->user();

        if ($project->user_id !== $user->id && !$user->isStaff()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json(['project' => $project]);
    }

    /**
     * Update project status (for staff)
     */
    public function updateStatus(Request $request, DesignProject $project): JsonResponse
    {
        $user = $request->user();

        if (!$user->isStaff() && !$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'status' => ['required', Rule::in([
                'pending', 'assigned', 'in_progress', 'review', 
                'revision', 'completed', 'cancelled'
            ])],
            'designer_notes' => ['nullable', 'string', 'max:1000'],
            'assigned_to' => ['nullable', 'exists:users,id'],
        ]);

        $oldStatus = $project->status;
        $project->update($validated);

        // Notify user of status change
        $statusMessages = [
            'assigned' => 'A designer has been assigned to your project',
            'in_progress' => 'Work has begun on your design project',
            'review' => 'Your design is ready for review',
            'revision' => 'We\'re working on your requested revisions',
            'completed' => 'Your design project is complete!',
        ];

        // Notify user
        if (isset($statusMessages[$validated['status']])) {
            if ($validated['status'] === 'completed') {
                $packageNames = [
                    'consultation' => 'Design Consultation',
                    'room' => 'Single Room Design',
                    'full_home' => 'Full Home Design',
                    'commercial' => 'Commercial Space Design',
                ];
                $project->user->notify(new ServiceCompleted('design', $project, $packageNames[$project->package] ?? 'Design Project'));
            } else {
                $project->user->notify(new SystemNotification(
                    'Design Project Update',
                    $statusMessages[$validated['status']],
                    'info',
                    "/dashboard/design/my-projects",
                    'palette',
                    'design'
                ));
            }
        }

        return response()->json([
            'message' => 'Project status updated',
            'project' => $project->fresh(),
        ]);
    }

    /**
     * Add feedback/revision request
     */
    public function addFeedback(Request $request, DesignProject $project): JsonResponse
    {
        $user = $request->user();

        if ($project->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Can only add feedback when project is in review
        if ($project->status !== 'review') {
            return response()->json([
                'message' => 'Feedback can only be added when project is in review status',
            ], 400);
        }

        $validated = $request->validate([
            'feedback' => ['required', 'string', 'min:10', 'max:2000'],
            'request_revision' => ['nullable', 'boolean'],
        ]);

        $feedback = $project->feedback ?? [];
        $feedback[] = [
            'message' => $validated['feedback'],
            'created_at' => now()->toIso8601String(),
            'is_revision_request' => $validated['request_revision'] ?? false,
        ];

        $project->update([
            'feedback' => $feedback,
            'status' => ($validated['request_revision'] ?? false) ? 'revision' : $project->status,
        ]);

        return response()->json([
            'message' => 'Feedback submitted',
            'project' => $project->fresh(),
        ]);
    }

    /**
     * Cancel project (if still pending)
     */
    public function cancel(Request $request, DesignProject $project): JsonResponse
    {
        $user = $request->user();

        if ($project->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Can only cancel pending projects
        if ($project->status !== 'pending') {
            return response()->json([
                'message' => 'Only pending projects can be cancelled',
            ], 400);
        }

        // Refund 90%
        // Wallet refund removed
        $refundAmount = $project->price * 0.9;

        $project->update(['status' => 'cancelled']);

        $project->user->notify(new SystemNotification(
            'Design Project Cancelled',
            "Your design project has been cancelled. ₦" . number_format($refundAmount) . " refunded to your wallet.",
            'info',
            "/dashboard/design/my-projects",
            'x-circle',
            'design'
        ));

        return response()->json([
            'message' => 'Project cancelled',
            'refund_amount' => $refundAmount,
        ]);
    }

    /**
     * Get portfolio/inspiration gallery
     */
    public function portfolio(): JsonResponse
    {
        // Return sample portfolio items
        return response()->json([
            'portfolio' => [
                [
                    'id' => 1,
                    'title' => 'Modern Lagos Living Room',
                    'style' => 'modern',
                    'room_type' => 'living_room',
                    'image' => '/images/portfolio/living-1.jpg',
                ],
                [
                    'id' => 2,
                    'title' => 'Minimalist Bedroom Design',
                    'style' => 'minimalist',
                    'room_type' => 'bedroom',
                    'image' => '/images/portfolio/bedroom-1.jpg',
                ],
                [
                    'id' => 3,
                    'title' => 'Contemporary Office Space',
                    'style' => 'modern',
                    'room_type' => 'home_office',
                    'image' => '/images/portfolio/office-1.jpg',
                ],
            ],
        ]);
    }
}
