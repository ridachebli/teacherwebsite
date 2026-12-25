<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\PricingPlan;
use App\Models\Setting;
use App\Models\Subject;
use App\Support\SiteContent;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Loads database/content/site-content.json into the database.
 *
 * Idempotent: rows are matched by key/slug, so running it again updates
 * them; rows whose slug was removed from the JSON are deleted.
 *
 *   php artisan db:seed --class=ContentSeeder --force
 */
class ContentSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('content/site-content.json');
        $data = json_decode((string) file_get_contents($path), true);

        if (! is_array($data)) {
            throw new RuntimeException("Invalid JSON in {$path}: ".json_last_error_msg());
        }

        DB::transaction(function () use ($data) {
            $this->settings($data['settings'] ?? []);

            $this->sync(Subject::class, $data['subjects'] ?? [], fn (array $row, int $i) => [
                'category' => $row['category'],
                'icon' => $row['icon'] ?? null,
                'name' => $row['name'],
                'description' => $row['description'],
                'topics' => $row['topics'],
                'sort_order' => $i,
            ]);

            $this->sync(PricingPlan::class, $data['pricing'] ?? [], fn (array $row, int $i) => [
                'name' => $row['name'],
                'price' => $row['price'],
                'currency' => $row['currency'] ?? 'USD',
                'sessions' => $row['sessions'] ?? 1,
                'duration_minutes' => $row['duration_minutes'] ?? 60,
                'features' => $row['features'],
                'highlighted' => $row['highlighted'] ?? false,
                'sort_order' => $i,
            ]);

            $this->sync(Faq::class, $data['faqs'] ?? [], fn (array $row, int $i) => [
                'question' => $row['question'],
                'answer' => $row['answer'],
                'sort_order' => $i,
            ]);
        });

        SiteContent::forget();
    }

    private function settings(array $settings): void
    {
        foreach ($settings as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        Setting::whereNotIn('key', array_keys($settings))->delete();
    }

    /**
     * @param  class-string<Model>  $model
     */
    private function sync(string $model, array $rows, callable $map): void
    {
        $slugs = [];

        foreach (array_values($rows) as $i => $row) {
            $slugs[] = $row['slug'];
            $model::updateOrCreate(['slug' => $row['slug']], $map($row, $i));
        }

        $model::whereNotIn('slug', $slugs)->delete();
    }
}
