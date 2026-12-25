<?php

namespace App\Console\Commands;

use App\Enums\BookingSource;
use App\Enums\BookingStatus;
use App\Enums\ReviewStatus;
use App\Models\Booking;
use App\Models\Review;
use App\Models\User;
use App\Support\TutorClock;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class DemoData extends Command
{
    protected $signature = 'app:demo-data {--remove : Delete the demo students and add nothing}';

    protected $description = 'Add invented students with sessions, for testing on this computer only';

    private const DOMAIN = '@demo.test';

    private const PASSWORD = 'demo-student';

    /** @var array<string, string> */
    private const STUDENTS = ['maya' => 'Maya Demo', 'omar' => 'Omar Demo', 'sara' => 'Sara Demo'];

    /** @var array<int, array{0: string, 1: int, 2: string, 3: int, 4: array<int, string>, 5: BookingStatus, 6: ?string}> student, days from today, time, minutes, subjects, status, note */
    private const SESSIONS = [
        ['maya', -21, '16:00', 60, ['math'], BookingStatus::Confirmed, null],
        ['maya', -14, '16:00', 60, ['math'], BookingStatus::Confirmed, null],
        ['omar', -13, '17:30', 90, ['physics'], BookingStatus::Confirmed, null],
        ['maya', -7, '16:00', 60, ['math'], BookingStatus::Confirmed, null],
        ['maya', 1, '16:00', 60, ['math'], BookingStatus::Confirmed, 'Limits, then exercise 12'],
        ['omar', 2, '17:30', 90, ['physics'], BookingStatus::Confirmed, null],
        ['maya', 8, '16:00', 60, ['math', 'physics'], BookingStatus::Pending, 'I have an exam the week after'],
        // same time as Omar's confirmed session, to see the warning about clashes
        ['omar', 2, '18:00', 60, ['cs'], BookingStatus::Pending, null],
        ['omar', 4, '10:00', 60, ['cs'], BookingStatus::Declined, null],
    ];

    public function handle(): int
    {
        if (! $this->option('remove') && app()->isProduction()) {
            $this->error('Demo data is not allowed on the live site.');

            return self::FAILURE;
        }

        DB::transaction(function (): void {
            $this->clear();
            if (! $this->option('remove')) {
                $this->fill();
            }
        });

        if ($this->option('remove')) {
            $this->info('Demo data removed.');

            return self::SUCCESS;
        }
        $this->info('Demo students added. Password for all of them: '.self::PASSWORD);
        foreach (array_keys(self::STUDENTS) as $key) {
            $this->line('  '.$key.self::DOMAIN);
        }

        return self::SUCCESS;
    }

    private function clear(): void
    {
        $ids = User::query()->whereIn('email', array_map(fn (string $key) => $key.self::DOMAIN, array_keys(self::STUDENTS)))->pluck('id');

        Booking::query()->whereIn('user_id', $ids)->delete();
        // Model by model, so that the cached public page is refreshed
        Review::query()->whereIn('user_id', $ids)->get()->each->delete();
        User::query()->whereIn('id', $ids)->delete();
    }

    private function fill(): void
    {
        $students = [];
        foreach (self::STUDENTS as $key => $name) {
            // No phone: a made-up number could belong to a real person
            $students[$key] = User::query()->create(['name' => $name, 'email' => $key.self::DOMAIN, 'password' => self::PASSWORD]);
        }

        $today = TutorClock::toLocal(now());
        foreach (self::SESSIONS as [$key, $days, $time, $minutes, $subjects, $status, $note]) {
            $booking = new Booking([
                'user_id' => $students[$key]->id,
                'student_name' => $students[$key]->name,
                'subjects' => $subjects,
                'level' => 'high',
                'format' => 'online',
                'status' => $status,
                'source' => BookingSource::Website,
                'student_note' => $note,
            ]);
            $booking->schedule($today->copy()->addDays($days)->format('Y-m-d'), $time, $minutes);
            $booking->save();
        }

        (new Review)->forceFill([
            'user_id' => $students['maya']->id,
            'author_name' => 'Maya',
            'author_detail' => 'Demo student',
            'rating' => 5,
            'quote' => 'A demo review that waits for approval in the dashboard.',
            'status' => ReviewStatus::Pending,
            'is_sample' => true,
        ])->save();
    }
}
