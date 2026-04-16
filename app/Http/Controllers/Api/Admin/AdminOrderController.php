<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminOrderController extends Controller
{
    /**
     * List all orders for admin with status, payment, and search filters.
     */
    public function index(Request $request): \Illuminate\Http\JsonResponse
    {
        $query = Order::with(['user:id,name,email', 'items.product:id,name,images']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        if ($request->filled('search')) {
            $query->where('order_number', 'like', "%{$request->search}%")
                ->orWhereHas('user', fn ($q) => $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('email', 'like', "%{$request->search}%"));
        }

        $orders = $query->latest()->paginate($request->get('per_page', 20));

        return response()->json($orders);
    }

    /**
     * Get single order details for admin.
     */
    public function show(Order $order): \Illuminate\Http\JsonResponse
    {
        return response()->json($order->load(['user', 'items.product']));
    }

    /**
     * Update order status or payment status.
     */
    public function updateStatus(Request $request, Order $order): \Illuminate\Http\JsonResponse
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'in:pending,processing,shipped,delivered,cancelled'],
            'payment_status' => ['sometimes', 'in:pending,paid,failed'],
        ]);

        $order->update($validated);

        // Notify customer of status change
        if (isset($validated['status'])) {
            try {
                $order->user->notify(new \App\Notifications\SystemNotification(
                    "Order #{$order->order_number} Updated",
                    'Your order is now: '.ucfirst($validated['status']),
                    'info',
                    "/dashboard/ecommerce/orders/{$order->id}",
                    'package',
                    'ecommerce'
                ));
            } catch (\Exception $e) {
                // Don't fail the request if notification fails
            }
        }

        return response()->json([
            'message' => 'Order updated successfully',
            'order' => $order->fresh(['user', 'items.product']),
        ]);
    }

    /**
     * Admin ecommerce dashboard statistics.
     */
    public function stats(): \Illuminate\Http\JsonResponse
    {
        $totalRevenue = Order::where('payment_status', 'paid')->sum('total_amount');
        $totalOrders = Order::count();
        $pendingOrders = Order::whereIn('status', ['pending', 'processing'])->count();
        $totalProducts = Product::where('status', 'active')->count();

        $recentOrders = Order::with(['user:id,name,email', 'items.product:id,name'])
            ->latest()
            ->limit(5)
            ->get();

        $ordersByStatus = Order::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();

        $topProducts = DB::table('order_items')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->select('products.id', 'products.name', 'products.images',
                DB::raw('SUM(order_items.quantity) as total_sold'),
                DB::raw('SUM(order_items.subtotal) as total_revenue'))
            ->groupBy('products.id', 'products.name', 'products.images')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        // Sales trend — last 7 days
        $salesTrend = Order::where('payment_status', 'paid')
            ->where('created_at', '>=', now()->subDays(7))
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('SUM(total_amount) as revenue'), DB::raw('COUNT(*) as orders'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json([
            'kpis' => [
                ['label' => 'Total Revenue',    'value' => $totalRevenue,  'icon' => 'DollarSign', 'trend' => null],
                ['label' => 'Total Orders',     'value' => $totalOrders,   'icon' => 'ShoppingBag', 'trend' => null],
                ['label' => 'Pending Orders',   'value' => $pendingOrders, 'icon' => 'Clock',       'trend' => null],
                ['label' => 'Active Products',  'value' => $totalProducts, 'icon' => 'Package',     'trend' => null],
            ],
            'recent_orders' => $recentOrders,
            'orders_by_status' => $ordersByStatus,
            'top_products' => $topProducts,
            'sales_trend' => $salesTrend,
        ]);
    }
}
