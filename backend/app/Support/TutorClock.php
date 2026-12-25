<?php

namespace App\Support;

use Illuminate\Support\Carbon;

/**
 * Lesson times are entered and shown in the tutor's timezone and stored in UTC.
 */
class TutorClock
{
    public static function timezone(): string
    {
        return SiteContent::get()['settings']['contact']['timezone'] ?? 'Asia/Beirut';
    }

    public static function toUtc(string $date, string $time): Carbon
    {
        return Carbon::createFromFormat('Y-m-d H:i', "{$date} {$time}", self::timezone())->startOfMinute()->utc();
    }

    public static function toLocal(Carbon $moment): Carbon
    {
        return $moment->copy()->setTimezone(self::timezone());
    }
}
