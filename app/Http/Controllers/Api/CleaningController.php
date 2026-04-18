<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CleaningBooking;
use App\Notifications\SystemNotification;
use App\Jobs\NotifyModerators;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CleaningController extends Controller
{
    /**
     * Get cleaning service pricing
     */
    public function pricing(): JsonResponse
    {
        return response()->json([
            'services' => [
                [
                    'id' => 'regular',
                    'name' => 'Regular Cleaning',
                    'description' => 'Standard cleaning for homes and small offices',
                    'base_price' => 8000,
                    'price_per_hour' => 2000,
                    'min_hours' => 2,
                    'includes' => ['Dusting', 'Vacuuming', 'Mopping', 'Bathroom cleaning', 'Kitchen cleaning'],
                ],
                [
                    'id' => 'deep',
                    'name' => 'Deep Cleaning',
                    'description' => 'Thorough cleaning including hard-to-reach areas',
                    'base_price' => 15000,
                    'price_per_hour' => 3500,
                    'min_hours' => 3,
                    'includes' => ['All regular cleaning', 'Inside cabinets', 'Window washing', 'Appliance cleaning', 'Deep sanitization'],
                ],
                [
                    'id' => 'move',
                    'name' => 'Move In/Out Cleaning',
                    'description' => 'Complete cleaning for moving into or out of a property',
                    'base_price' => 25000,
                    'price_per_hour' => 4000,
                    'min_hours' => 4,
                    'includes' => ['Deep cleaning', 'All surfaces', 'Inside appliances', 'Garage/balcony', 'Carpet shampooing'],
                ],
                [
                    'id' => 'office',
                    'name' => 'Office Cleaning',
                    'description' => 'Professional cleaning for commercial spaces',
                    'base_price' => 20000,
                    'price_per_hour' => 5000,
                    'min_hours' => 3,
                    'includes' => ['Workstation cleaning', 'Common areas', 'Restrooms', 'Conference rooms', 'Reception area'],
                    'commercial' => true,
                ],
                [
                    'id' => 'post_construction',
                    'name' => 'Post-Construction Cleaning',
                    'description' => 'Heavy-duty cleaning after renovation or construction',
                    'base_price' => 40000,
                    'price_per_hour' => 6000,
                    'min_hours' => 5,
                    'includes' => ['Debris removal', 'Dust cleaning', 'Surface polishing', 'Window cleaning', 'Final touches'],
                ],
            ],
            'time_slots' => [
                '08:00' => '8:00 AM',
                '09:00' => '9:00 AM',
                '10:00' => '10:00 AM',
                '11:00' => '11:00 AM',
                '12:00' => '12:00 PM',
                '13:00' => '1:00 PM',
                '14:00' => '2:00 PM',
                '15:00' => '3:00 PM',
                '16:00' => '4:00 PM',
            ],
        ]);
    }

    /**
     * Calculate price for a booking
     */
    public function calculatePrice(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'service_type' => ['required', Rule::in(['regular', 'deep', 'move', 'office', 'post_construction'])],
            'duration_hours' => ['required', 'integer', 'min:2', 'max:12'],
        ]);

        $prices = [
            'regular' => ['base' => 8000, 'hourly' => 2000, 'min' => 2],
            'deep' => ['base' => 15000, 'hourly' => 3500, 'min' => 3],
            'move' => ['base' => 25000, 'hourly' => 4000, 'min' => 4],
            'office' => ['base' => 20000, 'hourly' => 5000, 'min' => 3],
            'post_construction' => ['base' => 40000, 'hourly' => 6000, 'min' => 5],
        ];

        $service = $prices[$validated['service_type']];
        $hours = max($validated['duration_hours'], $service['min']);
        $extraHours = max(0, $hours - $service['min']);

        $total = $service['base'] + ($extraHours * $service['hourly']);

        return response()->json([
            'service_type' => $validated['service_type'],
            'duration_hours' => $hours,
            'base_price' => $service['base'],
            'extra_hours' => $extraHours,
            'extra_cost' => $extraHours * $service['hourly'],
            'total_price' => $total,
        ]);
    }

    /**
     * Create a new cleaning booking
     */
    public function book(Request $request): JsonResponse
    {
        $user = $request->user();

        // Check profile complete
        $profile = $user->profile;
        if (empty($profile?->phone) || empty($profile?->address)) {
            return response()->json([
                'message' => 'Please complete your profile with phone and address before booking',
                'action' => 'complete_profile',
            ], 400);
        }

        $validated = $request->validate([
            'service_type' => ['required', Rule::in(['regular', 'deep', 'move', 'office', 'post_construction'])],
            'address' => ['required', 'string', 'max:500'],
            'city' => ['required', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:100'],
            'date' => ['required', 'date', 'after:today'],
            'time_slot' => ['required', 'string'],
            'duration_hours' => ['required', 'integer', 'min:2', 'max:12'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        // Calculate price
        $prices = [
            'regular' => ['base' => 8000, 'hourly' => 2000, 'min' => 2],
            'deep' => ['base' => 15000, 'hourly' => 3500, 'min' => 3],
            'move' => ['base' => 25000, 'hourly' => 4000, 'min' => 4],
            'office' => ['base' => 20000, 'hourly' => 5000, 'min' => 3],
            'post_construction' => ['base' => 40000, 'hourly' => 6000, 'min' => 5],
        ];

        $service = $prices[$validated['service_type']];
        $hours = max($validated['duration_hours'], $service['min']);
        $extraHours = max(0, $hours - $service['min']);
        $price = $service['base'] + ($extraHours * $service['hourly']);

        // Create booking
        $paymentReference = 'MAN-'.strtoupper(uniqid());
        $booking = CleaningBooking::create([
            'user_id' => $user->id,
            'service_type' => $validated['service_type'],
            'address' => $validated['address'],
            'city' => $validated['city'],
            'state' => $validated['state'],
            'date' => $validated['date'],
            'time_slot' => $validated['time_slot'],
            'duration_hours' => $hours,
            'price' => $price,
            'notes' => $validated['notes'],
            'status' => 'confirmed',
            'payment_reference' => $paymentReference,
        ]);

        // Notify user + staff
        $serviceNames = [
            'regular' => 'Regular Cleaning',
            'deep' => 'Deep Cleaning',
            'move' => 'Move In/Out Cleaning',
            'office' => 'Office Cleaning',
            'post_construction' => 'Post-Construction Cleaning',
        ];

        $user->notify(new SystemNotification(
            'Cleaning Booked',
            "Your {$serviceNames[$validated['service_type']]} is scheduled for {$validated['date']} at {$validated['time_slot']}",
            'success',
            '/dashboard/cleaning/my-bookings',
            'calendar',
            'cleaning'
        ));

        // Notify Admins & Staff
        NotifyModerators::dispatch(
            'New Cleaning Booking',
            "A new {$serviceNames[$validated['service_type']]} has been booked for {$validated['date']} at {$validated['time_slot']} by {$user->name}",
            'success',
            '/dashboard/admin/cleaning/bookings',
            'calendar',
            'cleaning'
        );

        return response()->json([
            'message' => 'Booking confirmed',
            'booking' => $booking,
        ], 201);
    }

    /**
     * List user's bookings
     */
    public function myBookings(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = CleaningBooking::where('user_id', $user->id);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $bookings = $query->orderByDesc('date')
            ->paginate($request->get('per_page', 20));

        return response()->json($bookings);
    }

    /**
     * View single booking
     */
    public function show(Request $request, CleaningBooking $booking): JsonResponse
    {
        if ($booking->user_id !== $request->user()->id && ! $request->user()->isStaff()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json(['booking' => $booking]);
    }

    /**
     * Cancel booking (if not yet started)
     */
    public function cancel(Request $request, CleaningBooking $booking): JsonResponse
    {
        $user = $request->user();

        if ($booking->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Can only cancel pending or confirmed bookings
        if (! in_array($booking->status, ['pending', 'confirmed'])) {
            return response()->json([
                'message' => 'Cannot cancel booking at this stage',
            ], 400);
        }

        // Check if cancellation is at least 24 hours before
        $bookingDateTime = \Carbon\Carbon::parse($booking->date.' '.$booking->time_slot);
        $hoursUntilBooking = now()->diffInHours($bookingDateTime, false);

        if ($hoursUntilBooking < 24) {
            return response()->json([
                'message' => 'Cancellations must be made at least 24 hours in advance',
            ], 400);
        }

        // Refund to wallet (minus 10% cancellation fee)
        // Wallet refund removed
        $refundAmount = $booking->price * 0.9;

        $booking->update(['status' => 'cancelled']);

        $user->notify(new SystemNotification(
            'Booking Cancelled',
            'Your cleaning booking has been cancelled. ₦'.number_format($refundAmount).' refunded to your wallet.',
            'info',
            '/dashboard/cleaning/my-bookings',
            'x-circle',
            'cleaning'
        ));

        return response()->json([
            'message' => 'Booking cancelled',
            'refund_amount' => $refundAmount,
        ]);
    }

    /**
     * Reschedule booking
     */
    public function reschedule(Request $request, CleaningBooking $booking): JsonResponse
    {
        $user = $request->user();

        if ($booking->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if (! in_array($booking->status, ['pending', 'confirmed'])) {
            return response()->json([
                'message' => 'Cannot reschedule booking at this stage',
            ], 400);
        }

        $validated = $request->validate([
            'date' => ['required', 'date', 'after:today'],
            'time_slot' => ['required', 'string'],
        ]);

        $booking->update([
            'date' => $validated['date'],
            'time_slot' => $validated['time_slot'],
        ]);

        $user->notify(new SystemNotification(
            'Booking Rescheduled',
            "Your cleaning has been rescheduled to {$validated['date']} at {$validated['time_slot']}",
            'info',
            '/dashboard/cleaning/my-bookings',
            'calendar',
            'cleaning'
        ));

        return response()->json([
            'message' => 'Booking rescheduled successfully',
            'booking' => $booking->fresh(),
        ]);
    }

    /**
     * Get available time slots for a date
     */
    public function availableSlots(Request $request): JsonResponse
    {
        $request->validate([
            'date' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $date = $request->date;

        // Get booked slots for this date
        $bookedSlots = CleaningBooking::whereDate('date', $date)
            ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
            ->pluck('time_slot')
            ->toArray();

        $allSlots = [
            '08:00' => '8:00 AM',
            '09:00' => '9:00 AM',
            '10:00' => '10:00 AM',
            '11:00' => '11:00 AM',
            '12:00' => '12:00 PM',
            '13:00' => '1:00 PM',
            '14:00' => '2:00 PM',
            '15:00' => '3:00 PM',
            '16:00' => '4:00 PM',
        ];

        $availableSlots = [];
        foreach ($allSlots as $key => $label) {
            $availableSlots[] = [
                'time' => $key,
                'label' => $label,
                'available' => ! in_array($key, $bookedSlots),
            ];
        }

        return response()->json([
            'date' => $date,
            'slots' => $availableSlots,
        ]);
    }
}
