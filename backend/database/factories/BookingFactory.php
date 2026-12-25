<?php

namespace Database\Factories;

use App\Enums\BookingSource;
use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = now()->addDays(3)->setTime(13, 0);

        return [
            'user_id' => User::factory(),
            'student_name' => fake()->name(),
            'student_phone' => '+961 70 000 000',
            'subjects' => ['math'],
            'format' => 'online',
            'starts_at' => $start,
            'ends_at' => $start->copy()->addHour(),
            'status' => BookingStatus::Pending,
            'source' => BookingSource::Website,
        ];
    }

    public function confirmed(): static
    {
        return $this->state(['status' => BookingStatus::Confirmed]);
    }
}
