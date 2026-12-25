<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\BookingSource;
use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\AdminBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Support\TutorClock;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    /** Sessions and open requests between two dates (inclusive, tutor's timezone). */
    public function index(Request $request): AnonymousResourceCollection
    {
        $range = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to' => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        return BookingResource::collection(
            Booking::query()
                ->whereIn('status', [BookingStatus::Confirmed, BookingStatus::Pending])
                ->where('starts_at', '>=', TutorClock::toUtc($range['from'], '00:00'))
                ->where('starts_at', '<=', TutorClock::toUtc($range['to'], '23:59'))
                ->orderBy('starts_at')
                ->get()
        );
    }

    /** Every request still waiting for an answer, soonest first. */
    public function requests(): AnonymousResourceCollection
    {
        return BookingResource::collection(
            Booking::query()->where('status', BookingStatus::Pending)->orderBy('starts_at')->get()
        );
    }

    public function store(AdminBookingRequest $request): BookingResource
    {
        return $this->save(new Booking(['source' => BookingSource::Manual, 'status' => BookingStatus::Confirmed]), $request);
    }

    /** Accepting a request is a PATCH with status "confirmed": it is then on the calendar. */
    public function update(AdminBookingRequest $request, Booking $booking): BookingResource
    {
        return $this->save($booking, $request);
    }

    private function save(Booking $booking, AdminBookingRequest $request): BookingResource
    {
        $data = $request->validated();
        $booking->fill(collect($data)->except(['date', 'time', 'duration'])->all());

        if (isset($data['date']) || isset($data['duration'])) {
            $local = $booking->starts_at ? TutorClock::toLocal($booking->starts_at) : null;
            $booking->schedule(
                $data['date'] ?? $local->format('Y-m-d'),
                $data['time'] ?? $local->format('H:i'),
                (int) ($data['duration'] ?? $booking->durationMinutes()),
            );
        }

        if ($booking->status === BookingStatus::Confirmed && $booking->clashes()) {
            throw ValidationException::withMessages(['time' => 'slot_taken']);
        }

        $booking->save();

        return new BookingResource($booking);
    }
}
