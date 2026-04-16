<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class EcommerceSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Enable Ecommerce Feature
        \App\Models\Setting::updateOrCreate(
            ['key' => 'enable_ecommerce'],
            [
                'value' => '1',
                'type' => 'boolean',
                'group' => 'general',
                'label' => 'Enable Ecommerce',
                'description' => 'Toggle the ecommerce module on/off',
            ]
        );

        // 2. Create Categories
        $fashion = \App\Models\ProductCategory::updateOrCreate(
            ['slug' => 'fashion'],
            ['name' => 'Fashion', 'description' => 'Premium apparel and accessories', 'icon' => 'shirt']
        );

        $electronics = \App\Models\ProductCategory::updateOrCreate(
            ['slug' => 'electronics'],
            ['name' => 'Electronics', 'description' => 'Cutting-edge gadgets and devices', 'icon' => 'cpu']
        );

        $homeDecor = \App\Models\ProductCategory::updateOrCreate(
            ['slug' => 'home-decor'],
            ['name' => 'Home & Decor', 'description' => 'Stylish pieces for every room', 'icon' => 'home']
        );

        $beauty = \App\Models\ProductCategory::updateOrCreate(
            ['slug' => 'beauty'],
            ['name' => 'Beauty & Wellness', 'description' => 'Premium skincare and wellness products', 'icon' => 'sparkles']
        );

        $office = \App\Models\ProductCategory::updateOrCreate(
            ['slug' => 'office'],
            ['name' => 'Office & Workspace', 'description' => 'Tools to optimise your productivity', 'icon' => 'briefcase']
        );

        // 3. Sample Products
        $products = [
            // Fashion
            [
                'category_id' => $fashion->id,
                'name' => 'A27 Premium T-Shirt',
                'slug' => 'a27-premium-t-shirt',
                'description' => 'Heavyweight 100% organic cotton tee with a clean, minimalist silhouette. Pre-shrunk and garment washed for a lived-in feel from day one.',
                'price' => 15000,
                'stock_quantity' => 100,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'],
            ],
            [
                'category_id' => $fashion->id,
                'name' => 'A27 Structured Cap',
                'slug' => 'a27-structured-cap',
                'description' => 'Six-panel structured cap in premium twill. Features an embroidered A27 wordmark and adjustable strap closure.',
                'price' => 12000,
                'stock_quantity' => 75,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80'],
            ],
            [
                'category_id' => $fashion->id,
                'name' => 'A27 Utility Tote Bag',
                'slug' => 'a27-utility-tote-bag',
                'description' => 'Heavy duck canvas tote with reinforced handles and an interior zip pocket. Carries everything you need, effortlessly.',
                'price' => 18000,
                'stock_quantity' => 60,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'],
            ],

            // Electronics
            [
                'category_id' => $electronics->id,
                'name' => 'A27 Wireless Headphones',
                'slug' => 'a27-wireless-headphones',
                'description' => 'Active noise-cancelling over-ear headphones with 40-hour battery life and premium audio drivers for studio-quality sound.',
                'price' => 85000,
                'stock_quantity' => 50,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'],
            ],
            [
                'category_id' => $electronics->id,
                'name' => 'A27 Wireless Charging Pad',
                'slug' => 'a27-wireless-charging-pad',
                'description' => 'Fast 15W Qi-certified wireless charging pad in aircraft-grade aluminium. Compatible with all Qi-enabled devices.',
                'price' => 22000,
                'stock_quantity' => 80,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80'],
            ],
            [
                'category_id' => $electronics->id,
                'name' => 'A27 Mechanical Keyboard',
                'slug' => 'a27-mechanical-keyboard',
                'description' => 'Compact 75% TKL mechanical keyboard with hot-swap switches, per-key RGB lighting, and a machined aluminium chassis.',
                'price' => 95000,
                'stock_quantity' => 30,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80'],
            ],

            // Home & Decor
            [
                'category_id' => $homeDecor->id,
                'name' => 'A27 Desk Lamp',
                'slug' => 'a27-desk-lamp',
                'description' => 'Minimalist LED desk lamp with adjustable colour temperature (2700K–6500K) and a slim, weighted base that stays put.',
                'price' => 35000,
                'stock_quantity' => 45,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80'],
            ],
            [
                'category_id' => $homeDecor->id,
                'name' => 'A27 Ceramic Mug Set',
                'slug' => 'a27-ceramic-mug-set',
                'description' => 'Set of 2 hand-thrown stoneware mugs. Dishwasher safe, with a matte glaze finish and subtle debossed A27 mark.',
                'price' => 14000,
                'stock_quantity' => 90,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80'],
            ],

            // Beauty
            [
                'category_id' => $beauty->id,
                'name' => 'A27 Botanical Face Serum',
                'slug' => 'a27-botanical-face-serum',
                'description' => 'Lightweight vitamin C serum with hyaluronic acid and niacinamide. Brightens, firms, and hydrates in a single step.',
                'price' => 28000,
                'stock_quantity' => 120,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80'],
            ],

            // Office
            [
                'category_id' => $office->id,
                'name' => 'A27 Leather Desk Pad',
                'slug' => 'a27-leather-desk-pad',
                'description' => 'Full-grain vegan leather desk pad (90×45cm) with a non-slip base and stitched edge. Protects your desk and elevates your workspace.',
                'price' => 32000,
                'stock_quantity' => 55,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80'],
            ],
            [
                'category_id' => $office->id,
                'name' => 'A27 Notebook — Premium',
                'slug' => 'a27-notebook-premium',
                'description' => 'A5 hardcover notebook with 192 pages of 100gsm ivory paper. Lay-flat binding, ribbon bookmark, and debossed A27 cover.',
                'price' => 8500,
                'stock_quantity' => 200,
                'status' => 'active',
                'images' => ['https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80'],
            ],
        ];

        foreach ($products as $productData) {
            \App\Models\Product::updateOrCreate(
                ['slug' => $productData['slug']],
                $productData
            );
        }
    }
}
