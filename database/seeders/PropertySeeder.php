<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Property;
use App\Models\User;

class PropertySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Ensure we have an admin or agent user to assign these to
        $agent = User::where('role', 'admin')->first() ?? User::first();

        if (!$agent) {
            $this->command->info('No user found to assign properties to. Skipping PropertySeeder.');
            return;
        }

        $properties = [
            [
                'title' => 'Luxury Waterfront Villa',
                'description' => 'Experience the epitome of luxury living in this stunning waterfront villa in Ikoyi. Featuring state-of-the-art amenities, a private dock, and breathtaking views of the lagoon. This property includes 5 spacious bedrooms, a home cinema, and an infinity pool.',
                'property_type' => 'house',
                'listing_type' => 'sale',
                'price' => 2500000.00, // $2.5M approx converted or kept as is depending on currency logic. Assuming base currency.
                'bedrooms' => 5,
                'bathrooms' => 6,
                'toilets' => 7,
                'area_sqm' => 850.00,
                'address' => '12 Alexander Road',
                'city' => 'Ikoyi',
                'state' => 'Lagos',
                'country' => 'Nigeria',
                'images' => [
                    'properties/seed/villa-main.jpg',
                    'properties/seed/villa-pool.jpg',
                    'properties/seed/villa-living.jpg'
                ],
                'features' => ['Waterfront', 'Swimming Pool', 'Home Cinema', 'Private Dock', 'Smart Home'],
                'is_featured' => true,
                'is_furnished' => true,
                'is_serviced' => true,
                'status' => 'available',
            ],
            [
                'title' => 'Grade A Office Space',
                'description' => 'Premium open-plan office space located in the heart of Victoria Island\'s business district. Fully serviced with 24/7 power, high-speed internet, and multi-level parking. Ideal for multinational corporations.',
                'property_type' => 'Office',
                'listing_type' => 'rent',
                'price' => 150000.00, // $150k per year
                'price_period' => 'per_year',
                'bedrooms' => 0,
                'bathrooms' => 4,
                'toilets' => 4,
                'area_sqm' => 400.00,
                'address' => '101 Ajose Adeogun Street',
                'city' => 'Victoria Island',
                'state' => 'Lagos',
                'country' => 'Nigeria',
                'images' => [
                    'properties/seed/office-main.jpg',
                    'properties/seed/office-interior.jpg'
                ],
                'features' => ['24/7 Power', 'High Speed Internet', 'Elevator', 'Parking', 'Security'],
                'is_featured' => true,
                'is_furnished' => true,
                'is_serviced' => true,
                'status' => 'available',
            ],
            [
                'title' => 'Industrial Development Land',
                'description' => 'Prime industrial land located within the Lekki Free Trade Zone. Perfect for manufacturing or logistics hub. C of O title available. Flat topography and ready for immediate development.',
                'property_type' => 'Land',
                'listing_type' => 'sale',
                'price' => 850000.00, // $850k
                'bedrooms' => 0,
                'bathrooms' => 0,
                'toilets' => 0,
                'area_sqm' => 5000.00,
                'address' => 'Zone B, Lekki Free Trade Zone',
                'city' => 'Ibeju Lekki',
                'state' => 'Lagos',
                'country' => 'Nigeria',
                'images' => [
                    'properties/seed/land-main.jpg'
                ],
                'features' => ['C of O', 'Free Trade Zone', 'Road Access', 'Industrial'],
                'is_featured' => true,
                'is_furnished' => false,
                'is_serviced' => false,
                'status' => 'available',
            ]
        ];

        foreach ($properties as $prop) {
            Property::firstOrCreate(
                ['title' => $prop['title']],
                array_merge($prop, [
                    'agent_id' => $agent->id,
                    'owner_id' => $agent->id,
                ])
            );
        }

        $this->command->info('Seeded ' . count($properties) . ' properties.');
    }
}
