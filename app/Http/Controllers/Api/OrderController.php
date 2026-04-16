<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * List user's orders
     */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $orders = $request->user()->ecommerceOrders()
            ->with('items.product:id,name,slug,price,images')
            ->latest()
            ->paginate($request->get('per_page', 10));

        return response()->json($orders);
    }

    /**
     * Checkout: Create order from cart
     */
    public function store(Request $request): \Illuminate\Http\JsonResponse
    {
        $request->validate([
            'shipping_address' => ['required', 'string'],
            'billing_address' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $user = $request->user();
        $cartItems = $user->cartItems()->with('product')->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Your cart is empty'], 400);
        }

        // Calculate total and check stock
        $totalAmount = 0;
        foreach ($cartItems as $item) {
            if ($item->product->stock_quantity < $item->quantity) {
                return response()->json([
                    'message' => "Product '{$item->product->name}' is out of stock.",
                    'product_id' => $item->product_id,
                ], 422);
            }
            $totalAmount += $item->product->price * $item->quantity;
        }

        \Illuminate\Support\Facades\DB::beginTransaction();
        try {
            $order = \App\Models\Order::create([
                'user_id' => $user->id,
                'order_number' => \App\Models\Order::generateOrderNumber(),
                'status' => 'pending',
                'total_amount' => $totalAmount,
                'payment_status' => 'pending',
                'shipping_address' => $request->shipping_address,
                'billing_address' => $request->billing_address ?? $request->shipping_address,
                'notes' => $request->notes,
            ]);

            foreach ($cartItems as $item) {
                $order->items()->create([
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->product->price,
                    'subtotal' => $item->product->price * $item->quantity,
                ]);

                // Decrement stock
                $item->product->decrement('stock_quantity', $item->quantity);
            }

            // Clear cart
            $user->cartItems()->delete();

            \Illuminate\Support\Facades\DB::commit();

            return response()->json([
                'message' => 'Order created successfully',
                'order' => $order->load('items.product'),
            ], 201);

        } catch (\Exception $e) {
            \Illuminate\Support\Facades\DB::rollBack();

            return response()->json(['message' => 'Checkout failed', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Get single order details
     */
    public function show(\App\Models\Order $order): \Illuminate\Http\JsonResponse
    {
        if ($order->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($order->load('items.product'));
    }
}
