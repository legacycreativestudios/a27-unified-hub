<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use App\Models\User;
use App\Notifications\NewInquiryNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InquiryController extends Controller
{
    /**
     * Display a listing of inquiries for admin.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Inquiry::with('user:id,name,email')->orderByDesc('created_at');

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->paginate($request->get('per_page', 20)));
    }

    /**
     * Store a newly created inquiry in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => 'required|string',
            'name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'subject' => 'nullable|string|max:255',
            'message' => 'nullable|string',
            'data' => 'nullable|array',
        ]);

        $user = $request->user() ?? auth('sanctum')->user();

        $inquiry = Inquiry::create([
            'type' => $validated['type'],
            'user_id' => $user?->id,
            'name' => $validated['name'] ?? $user?->name,
            'email' => $validated['email'] ?? $user?->email,
            'phone' => $validated['phone'] ?? null,
            'subject' => $validated['subject'] ?? null,
            'message' => $validated['message'] ?? null,
            'data' => $validated['data'] ?? null,
            'status' => 'new',
        ]);

        // Notify management (admins and staff) - wrapped in try-catch to prevent 500 error if mail/broadcast fails
        try {
            $management = User::whereIn('role', ['admin', 'staff'])->get();
            foreach ($management as $member) {
                $member->notify(new NewInquiryNotification($inquiry));
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Inquiry Notification Failed: '.$e->getMessage());
        }

        return response()->json([
            'message' => 'Inquiry submitted successfully',
            'inquiry' => $inquiry,
        ], 201);
    }

    /**
     * Display the specified inquiry.
     */
    public function show(Inquiry $inquiry): JsonResponse
    {
        $inquiry->load('user:id,name,email');

        return response()->json($inquiry);
    }

    public function update(Request $request, Inquiry $inquiry): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'nullable|string',
            'admin_notes' => 'nullable|string',
        ]);

        $inquiry->update($validated);

        return response()->json([
            'message' => 'Inquiry updated successfully',
            'inquiry' => $inquiry,
        ]);
    }

    /**
     * Remove the specified inquiry from storage.
     */
    public function destroy(Inquiry $inquiry): JsonResponse
    {
        $inquiry->delete();

        return response()->json(['message' => 'Inquiry deleted successfully']);
    }
}
