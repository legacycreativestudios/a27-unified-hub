<?php

namespace Database\Factories;

use App\Models\JobListing;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class JobListingFactory extends Factory
{
    protected $model = JobListing::class;

    public function definition(): array
    {
        return [
            'employer_id' => User::factory(),
            'title' => fake()->jobTitle(),
            'slug' => fn (array $attributes) => Str::slug($attributes['title'] . '-' . Str::random(5)),
            'description' => fake()->paragraphs(3, true),
            'status' => 'active',
            'job_type' => 'full-time',
            'experience_level' => 'mid-level',
            'location' => fake()->city() . ', ' . fake()->state(),
            'salary_min' => fake()->numberBetween(50000, 100000),
            'salary_max' => fake()->numberBetween(110000, 250000),
            'published_at' => now(),
            'expires_at' => now()->addDays(30),
        ];
    }
}
