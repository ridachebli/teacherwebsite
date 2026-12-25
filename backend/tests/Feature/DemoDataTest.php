<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoDataTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_can_run_twice_and_removes_only_its_own_data(): void
    {
        $real = Booking::factory()->create();

        $this->artisan('app:demo-data')->assertSuccessful();
        $this->artisan('app:demo-data')->assertSuccessful();
        $this->assertSame([4, 10, 1], [User::count(), Booking::count(), Review::count()]);
        $this->postJson('/api/v1/auth/login', ['email' => 'maya@demo.test', 'password' => 'demo-student'])->assertOk();

        $this->artisan('app:demo-data', ['--remove' => true])->assertSuccessful();
        $this->assertSame([$real->user_id], User::query()->pluck('id')->all());
        $this->assertSame([$real->id], Booking::query()->pluck('id')->all());
        $this->assertSame(0, Review::count());
    }

    public function test_the_live_site_refuses_it(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        $this->artisan('app:demo-data')->assertFailed();
        $this->assertSame(0, User::count());
    }
}
