<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\User;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    private const SLOT = ['date' => '2027-01-11', 'time' => '16:00', 'duration' => 60, 'subjects' => ['math', 'physics'], 'format' => 'online'];

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2027-01-04 10:00:00');
        $this->seed(ContentSeeder::class);
    }

    public function test_a_request_names_one_or_more_known_subjects(): void
    {
        $this->actingAs(User::factory()->create(), 'api');

        $this->postJson('/api/v1/bookings', self::SLOT)->assertCreated()->assertJsonPath('data.subjects', ['math', 'physics']);
        $this->postJson('/api/v1/bookings', [...self::SLOT, 'subjects' => []])->assertUnprocessable()->assertJsonPath('errors.subjects.0', 'required');
        $this->postJson('/api/v1/bookings', [...self::SLOT, 'subjects' => ['cooking']])->assertUnprocessable();
        $this->postJson('/api/v1/bookings', [...self::SLOT, 'subjects' => ['math', 'math']])->assertUnprocessable();
    }

    public function test_a_request_is_stored_in_utc_and_waits_for_an_answer(): void
    {
        $this->actingAs(User::factory()->create(['name' => 'Lina']), 'api')
            ->postJson('/api/v1/bookings', [...self::SLOT, 'note' => 'Exam soon'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.time', '16:00')
            ->assertJsonMissingPath('data.admin_note');

        // Beirut is UTC+2 in January
        $this->assertSame('2027-01-11 14:00:00', Booking::sole()->starts_at->toDateTimeString());
        $this->assertSame('Lina', Booking::sole()->student_name);
    }

    public function test_students_cannot_request_the_past_or_a_taken_time(): void
    {
        Booking::factory()->confirmed()->create(['starts_at' => '2027-01-11 13:30:00', 'ends_at' => '2027-01-11 14:30:00']);
        $this->actingAs(User::factory()->create(), 'api');

        $this->postJson('/api/v1/bookings', self::SLOT)->assertUnprocessable()->assertJsonPath('errors.time.0', 'slot_taken');
        $this->postJson('/api/v1/bookings', [...self::SLOT, 'date' => '2027-01-01'])->assertUnprocessable()->assertJsonPath('errors.date.0', 'in_past');
        // back to back is fine
        $this->postJson('/api/v1/bookings', [...self::SLOT, 'time' => '16:30'])->assertCreated();
    }

    public function test_students_only_see_and_withdraw_their_own_requests(): void
    {
        $mine = Booking::factory()->create();
        $other = Booking::factory()->create();
        $confirmed = Booking::factory()->confirmed()->for($mine->user)->create();
        $this->actingAs($mine->user, 'api');

        $this->getJson('/api/v1/bookings')->assertOk()->assertJsonCount(2, 'data');
        $this->postJson("/api/v1/bookings/{$other->id}/cancel")->assertNotFound();
        $this->postJson("/api/v1/bookings/{$confirmed->id}/cancel")->assertConflict();
        $this->postJson("/api/v1/bookings/{$mine->id}/cancel")->assertOk()->assertJsonPath('data.status', 'cancelled');
    }

    public function test_the_admin_area_is_closed_to_everyone_else(): void
    {
        $booking = Booking::factory()->create();
        $calls = [['GET', 'users'], ['GET', 'requests'], ['GET', 'bookings'], ['POST', 'bookings'], ['PATCH', "bookings/{$booking->id}"]];

        foreach ($calls as [$method, $path]) {
            $this->json($method, "/api/v1/admin/{$path}")->assertUnauthorized();
        }
        $this->actingAs($booking->user, 'api');
        foreach ($calls as [$method, $path]) {
            $this->json($method, "/api/v1/admin/{$path}", ['status' => 'confirmed'])->assertForbidden();
        }
        $this->assertSame(BookingStatus::Pending, $booking->refresh()->status);
    }

    public function test_accepting_a_request_puts_it_on_the_calendar(): void
    {
        $booking = Booking::factory()->create(['starts_at' => '2027-01-11 14:00:00', 'ends_at' => '2027-01-11 15:00:00']);
        $this->actingAs(User::factory()->admin()->create(), 'api');

        $this->getJson('/api/v1/admin/requests')->assertJsonCount(1, 'data');
        $this->patchJson("/api/v1/admin/bookings/{$booking->id}", ['status' => 'confirmed'])->assertOk();
        $this->getJson('/api/v1/admin/requests')->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/admin/bookings?from=2027-01-11&to=2027-01-17')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'confirmed')
            ->assertJsonPath('data.0.time', '16:00');
    }

    public function test_the_admin_adds_a_whatsapp_student_by_hand(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'api');
        $session = [...self::SLOT, 'student_name' => 'Karim', 'student_phone' => '+961 71 000 000', 'admin_note' => 'Paid cash'];

        $this->postJson('/api/v1/admin/bookings', $session)
            ->assertCreated()
            ->assertJsonPath('data.status', 'confirmed')
            ->assertJsonPath('data.source', 'manual')
            ->assertJsonPath('data.admin_note', 'Paid cash');

        // the same hour cannot be filled twice
        $this->postJson('/api/v1/admin/bookings', [...$session, 'student_name' => 'Nour'])
            ->assertUnprocessable()->assertJsonPath('errors.time.0', 'slot_taken');
    }

    public function test_the_admin_can_move_a_session_without_clashing_with_itself(): void
    {
        $booking = Booking::factory()->confirmed()->create(['starts_at' => '2027-01-11 14:00:00', 'ends_at' => '2027-01-11 15:00:00']);
        $this->actingAs(User::factory()->admin()->create(), 'api');

        $this->patchJson("/api/v1/admin/bookings/{$booking->id}", ['date' => '2027-01-11', 'time' => '16:30'])
            ->assertOk()->assertJsonPath('data.time', '16:30')->assertJsonPath('data.duration', 60);
    }

    public function test_the_admin_sees_who_signed_up_with_their_sessions(): void
    {
        $student = User::factory()->create();
        Booking::factory()->count(2)->confirmed()->for($student)->create();
        Booking::factory()->for($student)->create();

        $this->actingAs(User::factory()->admin()->create(), 'api')
            ->getJson('/api/v1/admin/users')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.sessions_count', 2)
            ->assertJsonPath('data.0.pending_count', 1);
    }
}
