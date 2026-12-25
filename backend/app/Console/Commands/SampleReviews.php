<?php

namespace App\Console\Commands;

use App\Enums\ReviewStatus;
use App\Models\Review;
use Illuminate\Console\Command;

class SampleReviews extends Command
{
    protected $signature = 'app:sample-reviews {--remove : Delete the samples and add nothing}';

    protected $description = 'Fill the review section with invented reviews, for testing on this computer only';

    /** @var array<int, array{0: string, 1: string, 2: int, 3: string}> */
    private const SAMPLES = [
        ['Karim', 'Grade 11, Physics', 5, 'I used to learn formulas by heart and forget them after the exam. Now I draw the problem first and the formula makes sense.'],
        ['Lea', 'Première, maths', 5, 'Les cours sont calmes et très clairs. J\'ai enfin compris les dérivées, et je n\'ai plus peur de poser des questions.'],
        ['نور', 'الصف التاسع، رياضيات', 5, 'كنت أخاف من الهندسة، والآن أصبحت المادة المفضلة لدي. الشرح بسيط وخطوة بخطوة.'],
        ['Hadi', 'First-year university', 4, 'Good explanations and useful notes after every lesson. Calculus is still hard work, but now I know where to start.'],
        ['Rana', 'Parent of a Grade 8 student', 5, 'Patient and always on time. My daughter now does her homework alone and explains it to me.'],
        ['Jad', 'Algorithms', 5, 'We ran sorting algorithms on paper cards before writing any code. After that, the code was the easy part.'],
    ];

    public function handle(): int
    {
        // Model by model, so that the cached public page is refreshed
        Review::query()->where('is_sample', true)->get()->each->delete();

        if ($this->option('remove')) {
            $this->info('Sample reviews removed.');

            return self::SUCCESS;
        }

        if (app()->isProduction()) {
            $this->error('Sample reviews are not allowed on the live site.');

            return self::FAILURE;
        }

        foreach (array_reverse(self::SAMPLES) as [$name, $detail, $rating, $quote]) {
            (new Review)->forceFill([
                'author_name' => $name,
                'author_detail' => $detail,
                'rating' => $rating,
                'quote' => $quote,
                'status' => ReviewStatus::Published,
                'is_sample' => true,
            ])->save();
        }
        $this->info(count(self::SAMPLES).' sample reviews added. Remove them with: php artisan app:sample-reviews --remove');

        return self::SUCCESS;
    }
}
