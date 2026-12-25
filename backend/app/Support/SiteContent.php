<?php

namespace App\Support;

use App\Enums\ReviewStatus;
use App\Models\Faq;
use App\Models\PricingPlan;
use App\Models\Review;
use App\Models\Setting;
use App\Models\Subject;
use Illuminate\Support\Facades\Cache;

/**
 * Builds the full public content payload (all languages) and caches it.
 */
class SiteContent
{
    public const CACHE_KEY = 'site-content.v2';

    public static function get(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, fn () => self::build());
    }

    public static function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    public static function build(): array
    {
        return [
            'settings' => Setting::query()->orderBy('key')->pluck('value', 'key')->all(),
            'subjects' => Subject::query()->orderBy('sort_order')->get()
                ->map(fn (Subject $s) => [
                    'slug' => $s->slug,
                    'category' => $s->category,
                    'icon' => $s->icon,
                    'name' => $s->name,
                    'description' => $s->description,
                    'topics' => $s->topics,
                ])->all(),
            'pricing' => PricingPlan::query()->orderBy('sort_order')->get()
                ->map(fn (PricingPlan $p) => [
                    'slug' => $p->slug,
                    'name' => $p->name,
                    'price' => $p->price,
                    'currency' => $p->currency,
                    'sessions' => $p->sessions,
                    'duration_minutes' => $p->duration_minutes,
                    'features' => $p->features,
                    'highlighted' => $p->highlighted,
                ])->all(),
            'reviews' => Review::query()->where('status', ReviewStatus::Published)
                ->when(app()->isProduction(), fn ($query) => $query->where('is_sample', false))
                ->latest('id')->limit(24)->get()
                ->map(fn (Review $r) => [
                    'id' => $r->id,
                    'author_name' => $r->author_name,
                    'author_detail' => $r->author_detail,
                    'quote' => $r->quote,
                    'rating' => $r->rating,
                ])->all(),
            'faqs' => Faq::query()->orderBy('sort_order')->get()
                ->map(fn (Faq $f) => [
                    'slug' => $f->slug,
                    'question' => $f->question,
                    'answer' => $f->answer,
                ])->all(),
        ];
    }
}
