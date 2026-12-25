<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\BookingStatus;
use App\Enums\ReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Review;
use App\Models\User;
use App\Support\TutorClock;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;

/**
 * What the tutor needs to know when she opens the dashboard.
 */
class OverviewController extends Controller
{
    private const WEEKS_BACK = 5;

    private const WEEKS_AHEAD = 2;

    public function __invoke(): JsonResponse
    {
        $now = TutorClock::toLocal(now());
        $monday = $now->copy()->startOfWeek();

        $sessions = Booking::query()
            ->where('status', BookingStatus::Confirmed)
            ->where('starts_at', '>=', $monday->copy()->subWeeks(self::WEEKS_BACK)->utc())
            ->where('starts_at', '<', $monday->copy()->addWeeks(self::WEEKS_AHEAD + 1)->utc())
            ->orderBy('starts_at')
            ->get();
        $byWeek = $sessions->groupBy(fn (Booking $b) => TutorClock::toLocal($b->starts_at)->startOfWeek()->format('Y-m-d'));
        $thisWeek = $byWeek->get($monday->format('Y-m-d'), new Collection);

        $next = Booking::query()
            ->where('status', BookingStatus::Confirmed)
            ->where('ends_at', '>', now())
            ->orderBy('starts_at')
            ->first();

        return response()->json([
            'today' => BookingResource::collection(
                $sessions->filter(fn (Booking $b) => TutorClock::toLocal($b->starts_at)->isSameDay($now))->values()
            ),
            'next' => $next ? new BookingResource($next) : null,
            'counts' => [
                'pending' => Booking::query()->where('status', BookingStatus::Pending)->count(),
                'reviews' => Review::query()->where('status', ReviewStatus::Pending)->count(),
                'students' => User::query()->where('is_admin', false)->count(),
                'week_sessions' => $thisWeek->count(),
                'week_minutes' => $thisWeek->sum(fn (Booking $b) => $b->durationMinutes()),
            ],
            'weeks' => collect(range(-self::WEEKS_BACK, self::WEEKS_AHEAD))->map(function (int $offset) use ($monday, $byWeek): array {
                $day = $monday->copy()->addWeeks($offset)->format('Y-m-d');

                return ['monday' => $day, 'sessions' => $byWeek->get($day, new Collection)->count()];
            }),
        ]);
    }
}
