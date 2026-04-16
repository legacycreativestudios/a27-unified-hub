<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * List all active products
     */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $query = \App\Models\Product::with('category')->where('status', 'active');

        // Filter by category
        if ($request->filled('category_slug')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category_slug);
            });
        }

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $products = $query->latest()->paginate($request->get('per_page', 20));

        return response()->json($products);
    }

    /**
     * Get single product details
     */
    public function show(\App\Models\Product $product): \Illuminate\Http\JsonResponse
    {
        if ($product->status !== 'active') {
            return response()->json(['message' => 'Product not found'], 404);
        }

        $product->load('category');

        // Fetch similar products (same category, excluding current)
        $similar = \App\Models\Product::with('category')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('status', 'active')
            ->limit(4)
            ->get();

        return response()->json([
            'product' => $product,
            'similar' => $similar,
        ]);
    }

    /**
     * List all active categories
     */
    public function categories(): \Illuminate\Http\JsonResponse
    {
        $categories = \App\Models\ProductCategory::where('is_active', true)->get();

        return response()->json($categories);
    }
}
