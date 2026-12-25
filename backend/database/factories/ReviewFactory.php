<?php

namespace Database\Factories;

use App\Enums\ReviewStatus;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Review>
 */
class ReviewFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'author_name' => fake()->firstName(),
            'author_detail' => 'Grade 11',
            'quote' => fake()->sentence(12),
            'rating' => 5,
            'status' => ReviewStatus::Pending,
        ];
    }

    public function published(): static
    {
        return $this->state(['status' => ReviewStatus::Published]);
    }
}
