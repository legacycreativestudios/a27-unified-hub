<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Notifications\InvoiceGenerated;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    /**
     * List user invoices
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $invoices = Invoice::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json($invoices);
    }

    /**
     * Get single invoice
     */
    public function show(Request $request, Invoice $invoice): JsonResponse
    {
        // Ensure user owns the invoice
        if ($invoice->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json([
            'invoice' => $invoice,
        ]);
    }

    /**
     * Create invoice (for admin/staff or system)
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string'],
            'items.*.amount' => ['required', 'numeric', 'min:0'],
            'items.*.quantity' => ['nullable', 'integer', 'min:1'],
            'due_date' => ['nullable', 'date', 'after:today'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        // Calculate totals
        $items = collect($request->items)->map(function ($item) {
            $quantity = $item['quantity'] ?? 1;
            return [
                'description' => $item['description'],
                'amount' => $item['amount'],
                'quantity' => $quantity,
                'total' => $item['amount'] * $quantity,
            ];
        });

        $subtotal = $items->sum('total');
        $tax = 0; // Can add VAT calculation here
        $discount = $request->discount ?? 0;
        $total = $subtotal + $tax - $discount;

        $invoice = Invoice::create([
            'user_id' => $request->user_id,
            'invoice_number' => Invoice::generateInvoiceNumber(),
            'subtotal' => $subtotal,
            'tax' => $tax,
            'discount' => $discount,
            'total' => $total,
            'status' => 'pending',
            'due_date' => $request->due_date ?? now()->addDays(7),
            'items' => $items->toArray(),
            'notes' => $request->notes,
        ]);

        // Notify user
        try {
            $invoice->user->notify(new InvoiceGenerated($invoice));
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Invoice notification failed for user {$invoice->user_id}: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Invoice created',
            'invoice' => $invoice,
        ], 201);
    }



    /**
     * Get invoice summary for user
     */
    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();

        $pending = Invoice::where('user_id', $user->id)
            ->where('status', 'pending')
            ->sum('total');

        $overdue = Invoice::where('user_id', $user->id)
            ->where('status', 'pending')
            ->where('due_date', '<', now())
            ->sum('total');

        $paid = Invoice::where('user_id', $user->id)
            ->where('status', 'paid')
            ->sum('total');

        $pendingCount = Invoice::where('user_id', $user->id)
            ->where('status', 'pending')
            ->count();

        return response()->json([
            'pending_amount' => $pending,
            'overdue_amount' => $overdue,
            'paid_amount' => $paid,
            'pending_count' => $pendingCount,
        ]);
    }
}
