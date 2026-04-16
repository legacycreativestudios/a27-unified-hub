<?php

namespace App\Handlers\Data;

use App\Contracts\DataHandlerInterface;
use App\Models\Property;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class PropertyHandler implements DataHandlerInterface
{
    public function getName(): string
    {
        return 'Properties';
    }

    public function getDescription(): string
    {
        return 'Export and import real estate listings, pricing, and features.';
    }

    public function getHeaders(): array
    {
        return [
            'id' => 'Property ID (Leave empty for new)',
            'title' => 'Title',
            'type' => 'Type (sale, rent)',
            'price' => 'Price',
            'address' => 'Full Address',
            'city' => 'City',
            'state' => 'State',
            'bedrooms' => 'Bedrooms',
            'bathrooms' => 'Bathrooms',
            'sqft' => 'Square Feet',
            'status' => 'Status (available, sold, rented)',
            'is_featured' => 'Featured (0/1)',
        ];
    }

    public function validate(array $row): ?array
    {
        $errors = [];
        if (empty($row['title'])) {
            $errors[] = 'Title is required.';
        }
        if (empty($row['address'])) {
            $errors[] = 'Address is required.';
        }
        if (empty($row['price']) || ! is_numeric($row['price'])) {
            $errors[] = 'Valid numeric price is required.';
        }

        return empty($errors) ? null : $errors;
    }

    public function export(Collection $data): array
    {
        return $data->map(function ($property) {
            return [
                'id' => $property->id,
                'title' => $property->title,
                'type' => $property->type,
                'price' => $property->price,
                'address' => $property->address,
                'city' => $property->city,
                'state' => $property->state,
                'bedrooms' => $property->bedrooms,
                'bathrooms' => $property->bathrooms,
                'sqft' => $property->sqft,
                'status' => $property->status,
                'is_featured' => $property->is_featured ? 1 : 0,
            ];
        })->toArray();
    }

    public function import(array $row, bool $isDryRun = false): void
    {
        $data = [
            'title' => $row['title'],
            'type' => $row['type'] ?? 'sale',
            'price' => $row['price'],
            'address' => $row['address'],
            'city' => $row['city'],
            'state' => $row['state'],
            'bedrooms' => $row['bedrooms'] ?? 0,
            'bathrooms' => $row['bathrooms'] ?? 0,
            'sqft' => $row['sqft'] ?? 0,
            'status' => $row['status'] ?? 'available',
            'is_featured' => (bool) $row['is_featured'],
            'slug' => Str::slug($row['title']).'-'.rand(1000, 9999),
        ];

        if (! empty($row['id'])) {
            Property::updateOrCreate(['id' => $row['id']], $data);
        } else {
            Property::create($data);
        }
    }
}
