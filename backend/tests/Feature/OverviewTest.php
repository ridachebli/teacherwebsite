<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Review;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class OverviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_sums_up_the_week_on_the_tutors_clock(): void
    {
        $this->seed(ContentSeeder::class);
        // Sunday 23:30 UTC is already Monday 11 January, 01:30, in Beirut
        Carbon::setTestNow('2027-01-10 23:30:00');
        $session = fn (string $start, int $minutes = 60) => Booking::factory()->confirmed()->create([
            'starts_at' => $start,
            'ends_at' => Carbon::parse($start)->addMinutes($minutes),
        ]);
        $session('2027-01-10 15:00:00'); // last week
        $today = $session('2027-01-11 14:00:00', 90);
        $session('2027-01-17 21:30:00'); // Sunday 23:30, still this week
        $session('2027-01-17 22:30:00'); // Monday 00:30, next week
        Booking::factory()->create(['starts_at' => '2027-01-11 10:00:00', 'ends_at' => '2027-01-11 11:00:00']);
        Review::factory()->create();

        $this->actingAs(User::factory()->admin()->create(), 'api')->getJson('/api/v1/admin/overview')
            ->assertOk()
            ->assertJsonCount(1, 'today')
            ->assertJsonPath('today.0.id', $today->id)
            ->assertJsonPath('next.id', $today->id)
            ->assertJsonPath('counts.pending', 1)
            ->assertJsonPath('counts.reviews', 1)
            ->assertJsonPath('counts.week_sessions', 2)
            ->assertJsonPath('counts.week_minutes', 150)
            ->assertJsonCount(8, 'weeks')
            ->assertJsonPath('weeks.4.sessions', 1)
            ->assertJsonPath('weeks.5', ['monday' => '2027-01-11', 'sessions' => 2])
            ->assertJsonPath('weeks.6.sessions', 1);
    }

    public function test_it_works_with_nothing_booked(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'api')->getJson('/api/v1/admin/overview')
            ->assertOk()
            ->assertJsonPath('next', null)
            ->assertJsonPath('today', []);
    }
}
