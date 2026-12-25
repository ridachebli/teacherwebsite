<?php

namespace Tests\Feature;

use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['app.frontend_url' => 'https://site.example']);
    }

    /**
     * @return array<string, string>
     */
    private function parts(string $url): array
    {
        $this->assertStringStartsWith('https://site.example/reset#', $url);
        parse_str((string) parse_url($url, PHP_URL_FRAGMENT), $parts);

        return $parts;
    }

    public function test_the_link_sets_a_new_password_once_and_signs_out_other_browsers(): void
    {
        $user = User::factory()->create(['email' => 'lina@example.com']);
        ApiToken::issueFor($user);
        $url = $this->actingAs(User::factory()->admin()->create(), 'api')->postJson("/api/v1/admin/users/{$user->id}/reset-link")->assertOk()->json('url');
        $body = [...$this->parts($url), 'password' => 'a-brand-new-one'];

        $this->postJson('/api/v1/auth/reset', [...$body, 'password' => 'short'])->assertJsonPath('errors.password.0', 'password_short');
        $this->postJson('/api/v1/auth/reset', $body)->assertNoContent();
        $this->assertSame(0, $user->apiTokens()->count());
        $this->postJson('/api/v1/auth/login', ['email' => 'lina@example.com', 'password' => 'a-brand-new-one'])->assertOk();
        $this->postJson('/api/v1/auth/reset', $body)->assertUnprocessable()->assertJsonPath('errors.token.0', 'reset_invalid');
    }

    public function test_links_expire_and_only_work_for_their_own_account(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $this->actingAs(User::factory()->admin()->create(), 'api');
        $body = [...$this->parts($this->postJson("/api/v1/admin/users/{$user->id}/reset-link")->assertOk()->json('url')), 'password' => 'a-brand-new-one'];

        $this->postJson('/api/v1/auth/reset', [...$body, 'email' => $other->email])->assertUnprocessable();
        $this->travel(61)->minutes();
        $this->postJson('/api/v1/auth/reset', $body)->assertUnprocessable()->assertJsonPath('errors.token.0', 'reset_invalid');
    }

    public function test_only_the_tutor_can_make_links_and_never_for_an_admin(): void
    {
        $student = User::factory()->create();
        $admin = User::factory()->admin()->create();
        $this->postJson("/api/v1/admin/users/{$student->id}/reset-link")->assertUnauthorized();
        $this->actingAs($student, 'api')->postJson("/api/v1/admin/users/{$student->id}/reset-link")->assertForbidden();
        $this->actingAs($admin, 'api')->postJson("/api/v1/admin/users/{$admin->id}/reset-link")->assertForbidden();
    }
}
