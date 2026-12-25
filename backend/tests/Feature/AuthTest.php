<?php

namespace Tests\Feature;

use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private const SIGNUP = ['name' => 'Lina', 'email' => 'Lina@Example.com', 'phone' => '+961 70 123 456', 'password' => 'longenough'];

    public function test_a_customer_can_sign_up_and_use_the_token(): void
    {
        $token = $this->postJson('/api/v1/auth/register', self::SIGNUP)
            ->assertCreated()
            ->assertJsonPath('user.email', 'lina@example.com')
            ->json('token');

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.name', 'Lina');
        $this->assertDatabaseMissing('api_tokens', ['token_hash' => $token]);
    }

    public function test_sign_up_can_never_create_an_admin(): void
    {
        $this->postJson('/api/v1/auth/register', [...self::SIGNUP, 'is_admin' => true])
            ->assertCreated()
            ->assertJsonPath('user.is_admin', false);
        $this->assertFalse(User::sole()->is_admin);
    }

    public function test_sign_up_errors_are_codes_the_site_can_translate(): void
    {
        User::factory()->create(['email' => 'lina@example.com']);

        $this->postJson('/api/v1/auth/register', [...self::SIGNUP, 'phone' => 'abc', 'password' => 'short'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'email_taken')
            ->assertJsonPath('errors.phone.0', 'phone_invalid')
            ->assertJsonPath('errors.password.0', 'password_short');
    }

    public function test_login_checks_the_password_and_slows_down_guessing(): void
    {
        User::factory()->create(['email' => 'lina@example.com']);

        $this->postJson('/api/v1/auth/login', ['email' => 'LINA@example.com', 'password' => 'password'])->assertOk();
        foreach (range(1, 4) as $_) {
            $this->postJson('/api/v1/auth/login', ['email' => 'lina@example.com', 'password' => 'wrong'])
                ->assertUnprocessable()->assertJsonPath('errors.email.0', 'credentials');
        }
        $this->postJson('/api/v1/auth/login', ['email' => 'lina@example.com', 'password' => 'password'])->assertTooManyRequests();
    }

    public function test_logged_out_and_expired_tokens_stop_working(): void
    {
        $user = User::factory()->create();
        $token = ApiToken::issueFor($user);
        $old = ApiToken::issueFor($user);
        ApiToken::query()->where('token_hash', hash('sha256', $old))->update(['expires_at' => now()->subMinute()]);

        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertNoContent();

        foreach ([$token, $old] as $dead) {
            $this->app['auth']->forgetGuards();
            $this->withToken($dead)->getJson('/api/v1/auth/me')->assertUnauthorized();
        }
    }

    public function test_the_admin_command_creates_the_tutor_and_takes_over_a_squatted_email(): void
    {
        config(['auth.admin' => ['name' => 'Teacher Mariam', 'email' => 'tutor@example.com', 'password' => 'a-strong-password']]);
        $squatter = User::factory()->create(['email' => 'tutor@example.com']);
        $token = ApiToken::issueFor($squatter);

        $this->artisan('app:create-admin')->assertSuccessful();

        $this->assertTrue($squatter->refresh()->is_admin);
        $this->withToken($token)->getJson('/api/v1/auth/me')->assertUnauthorized();
        $this->postJson('/api/v1/auth/login', ['email' => 'tutor@example.com', 'password' => 'a-strong-password'])
            ->assertOk()->assertJsonPath('user.is_admin', true);
    }

    public function test_the_site_may_send_tokens_from_its_own_origin(): void
    {
        config(['cors.allowed_origins' => ['https://tutor.example.com']]);

        $response = $this->call('OPTIONS', '/api/v1/admin/bookings/1', server: [
            'HTTP_ORIGIN' => 'https://tutor.example.com',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'PATCH',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'authorization',
        ]);

        $this->assertStringContainsString('PATCH', $response->headers->get('Access-Control-Allow-Methods'));
        $this->assertStringContainsStringIgnoringCase('authorization', $response->headers->get('Access-Control-Allow-Headers'));
    }
}
