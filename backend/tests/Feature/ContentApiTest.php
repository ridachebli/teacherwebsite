<?php

namespace Tests\Feature;

use App\Models\Faq;
use App\Models\Subject;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContentApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContentSeeder::class);
    }

    public function test_content_endpoint_returns_all_sections(): void
    {
        $response = $this->getJson('/api/v1/content');

        $response->assertOk()
            ->assertJsonStructure([
                'settings' => ['tutor_name', 'headline', 'contact' => ['whatsapp', 'timezone']],
                'subjects' => [['slug', 'category', 'name', 'description', 'topics']],
                'pricing' => [['slug', 'name', 'price', 'currency', 'sessions', 'features', 'highlighted']],
                'reviews',
                'faqs' => [['slug', 'question', 'answer']],
            ]);

        $this->assertStringContainsString('public', $response->headers->get('Cache-Control'));
    }

    public function test_translatable_fields_have_all_three_languages(): void
    {
        $json = $this->getJson('/api/v1/content')->json();

        foreach (['en', 'fr', 'ar'] as $lang) {
            $this->assertNotEmpty($json['settings']['headline'][$lang]);
            foreach ($json['subjects'] as $subject) {
                $this->assertNotEmpty($subject['name'][$lang], "subject {$subject['slug']} missing {$lang}");
                $this->assertNotEmpty($subject['topics'][$lang]);
            }
            foreach ($json['pricing'] as $plan) {
                $this->assertNotEmpty($plan['name'][$lang]);
                $this->assertNotEmpty($plan['features'][$lang]);
            }
            foreach ($json['faqs'] as $faq) {
                $this->assertNotEmpty($faq['question'][$lang]);
                $this->assertNotEmpty($faq['answer'][$lang]);
            }
        }
    }

    public function test_subjects_are_returned_in_json_order(): void
    {
        $slugs = collect($this->getJson('/api/v1/content')->json('subjects'))->pluck('slug')->all();

        $this->assertSame('algebra-calculus', $slugs[0]);
        $this->assertSame('algorithms', end($slugs));
    }

    public function test_seeder_is_idempotent(): void
    {
        $subjects = Subject::count();
        $faqs = Faq::count();

        $this->seed(ContentSeeder::class);

        $this->assertSame($subjects, Subject::count());
        $this->assertSame($faqs, Faq::count());
    }

    public function test_cors_allows_configured_frontend_origin(): void
    {
        config(['cors.allowed_origins' => ['https://tutor.example.com']]);

        $this->getJson('/api/v1/content', ['Origin' => 'https://tutor.example.com'])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'https://tutor.example.com');
    }

    public function test_cors_rejects_unknown_origin(): void
    {
        config(['cors.allowed_origins' => ['https://tutor.example.com']]);

        $response = $this->getJson('/api/v1/content', ['Origin' => 'https://evil.example.com']);

        // With one allowed origin Laravel echoes that origin, never the caller's,
        // so the browser blocks the response.
        $this->assertNotSame('https://evil.example.com', $response->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_health_check_is_up(): void
    {
        $this->get('/up')->assertOk();
    }
}
