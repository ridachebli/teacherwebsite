<?php

namespace Tests\Feature;

use App\Models\Review;
use App\Models\User;
use App\Support\SiteContent;
use Database\Seeders\ContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private const REVIEW = ['author_name' => 'Rana', 'author_detail' => 'Grade 12', 'quote' => 'Derivatives finally make sense to me.', 'rating' => 5];

    public function test_a_review_is_public_only_after_the_tutor_approves_it(): void
    {
        $this->actingAs(User::factory()->create(), 'api');
        $this->getJson('/api/v1/review')->assertOk()->assertJsonPath('data', null);
        $id = $this->postJson('/api/v1/review', self::REVIEW)->assertCreated()->assertJsonPath('data.status', 'pending')->json('data.id');
        $this->getJson('/api/v1/content')->assertJsonCount(0, 'reviews');

        $this->actingAs(User::factory()->admin()->create(), 'api');
        $this->patchJson("/api/v1/admin/reviews/{$id}", ['status' => 'published'])->assertOk();
        $this->getJson('/api/v1/content')->assertJsonPath('reviews.0.author_name', 'Rana')->assertJsonMissingPath('reviews.0.user_id');

        $this->patchJson("/api/v1/admin/reviews/{$id}", ['status' => 'hidden'])->assertOk();
        $this->getJson('/api/v1/content')->assertJsonCount(0, 'reviews');
    }

    public function test_rewriting_a_review_replaces_it_and_needs_approval_again(): void
    {
        $review = Review::factory()->published()->create();
        $this->actingAs($review->user, 'api')
            ->postJson('/api/v1/review', [...self::REVIEW, 'quote' => 'A completely new opinion.'])
            ->assertOk()
            ->assertJsonPath('data.status', 'pending');

        $this->assertSame('A completely new opinion.', Review::sole()->quote);
        $this->getJson('/api/v1/content')->assertJsonCount(0, 'reviews');
    }

    public function test_a_student_cannot_publish_their_own_review(): void
    {
        $this->actingAs(User::factory()->create(), 'api')
            ->postJson('/api/v1/review', [...self::REVIEW, 'status' => 'published'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');
    }

    public function test_reviews_are_checked(): void
    {
        $this->actingAs(User::factory()->create(), 'api')
            ->postJson('/api/v1/review', ['author_name' => '', 'quote' => 'Good', 'rating' => 6])
            ->assertUnprocessable()
            ->assertJsonPath('errors.author_name.0', 'required')
            ->assertJsonPath('errors.quote.0', 'review_short')
            ->assertJsonValidationErrors('rating');
    }

    public function test_the_tutor_can_add_and_delete_reviews(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'api');
        $this->postJson('/api/v1/review', self::REVIEW)->assertForbidden();
        $id = $this->postJson('/api/v1/admin/reviews', self::REVIEW)->assertCreated()->assertJsonPath('data.status', 'published')->json('data.id');
        $this->getJson('/api/v1/content')->assertJsonCount(1, 'reviews');
        $this->deleteJson("/api/v1/admin/reviews/{$id}")->assertNoContent();
        $this->getJson('/api/v1/content')->assertJsonCount(0, 'reviews');
    }

    public function test_updating_the_site_content_keeps_the_reviews(): void
    {
        Review::factory()->published()->create();
        $this->seed(ContentSeeder::class);
        $this->getJson('/api/v1/content')->assertJsonCount(1, 'reviews');
    }

    public function test_students_and_visitors_cannot_reach_the_admin_side(): void
    {
        $review = Review::factory()->create();
        $calls = [['GET', 'overview'], ['GET', 'reviews'], ['POST', 'reviews'], ['PATCH', "reviews/{$review->id}"], ['DELETE', "reviews/{$review->id}"]];

        foreach ($calls as [$method, $path]) {
            $this->json($method, "/api/v1/admin/{$path}")->assertUnauthorized();
        }
        $this->actingAs($review->user, 'api');
        foreach ($calls as [$method, $path]) {
            $this->json($method, "/api/v1/admin/{$path}")->assertForbidden();
        }
        $this->assertModelExists($review);
    }

    public function test_sample_reviews_are_for_testing_only(): void
    {
        $real = Review::factory()->published()->create();
        $this->artisan('app:sample-reviews')->assertSuccessful();
        $this->artisan('app:sample-reviews')->assertSuccessful();
        $this->getJson('/api/v1/content')->assertJsonCount(7, 'reviews');

        // even if the samples reached the live database, nobody would see them
        $this->app['env'] = 'production';
        SiteContent::forget();
        $this->getJson('/api/v1/content')->assertJsonCount(1, 'reviews')->assertJsonPath('reviews.0.id', $real->id);
        $this->artisan('app:sample-reviews')->assertFailed();
        $this->app['env'] = 'testing';

        $this->artisan('app:sample-reviews')->assertSuccessful();
        $this->artisan('app:sample-reviews --remove')->assertSuccessful();
        $this->assertSame([$real->id], Review::pluck('id')->all());
    }
}
