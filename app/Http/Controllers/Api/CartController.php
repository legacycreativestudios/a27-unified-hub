<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CartController extends Controller
{
    /**
     * Get user's cart items
     */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $cartItems = $request->user()->cartItems()->with('product:id,name,slug,price,images')->get();

        return response()->json($cartItems);
    }

    /**
     * Add/Update item in cart
     */
    public function store(Request $request): \Illuminate\Http\JsonResponse
    {
        $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $user = $request->user();
        $cartItem = $user->cartItems()->where('product_id', $request->product_id)->first();

        if ($cartItem) {
            $cartItem->update(['quantity' => $request->quantity]);
        } else {
            $cartItem = $user->cartItems()->create([
                'product_id' => $request->product_id,
                'quantity' => $request->quantity,
            ]);
        }

        return response()->json([
            'message' => 'Cart updated',
            'cart_item' => $cartItem->fresh('product'),
        ]);
    }

    /**
     * Remove item from cart
     */
    public function destroy(\App\Models\CartItem $cartItem): \Illuminate\Http\JsonResponse
    {
        // Ensure user owns the cart item
        if ($cartItem->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $cartItem->delete();

        return response()->json(['message' => 'Item removed from cart']);
    }
}
