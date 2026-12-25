<?php

namespace App\Http\Controllers\Api;

use App\Enums\BookingSource;
use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\BookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

/**
 * The signed-in student's own sessions and requests.
 */
class BookingController extends Controller
{
    private const MAX_PENDING = 5;

    public function index(Request $request): AnonymousResourceCollection
    {
        return BookingResource::collection($request->user()->bookings()->latest('starts_at')->limit(100)->get());
    }

    public function store(BookingRequest $request): BookingResource
    {
        $user = $request->user();

        if ($user->bookings()->where('status', BookingStatus::Pending)->count() >= self::MAX_PENDING) {
            throw ValidationException::withMessages(['date' => 'too_many_pending']);
        }

        $booking = new Booking([
            'user_id' => $user->id,
            'student_name' => $user->name,
            'student_phone' => $user->phone,
            'status' => BookingStatus::Pending,
            'source' => BookingSource::Website,
            'student_note' => $request->validated('note'),
            ...$request->safe()->only(['subjects', 'level', 'format']),
        ]);
        $booking->schedule($request->validated('date'), $request->validated('time'), (int) $request->validated('duration'));

        if ($booking->starts_at->isPast()) {
            throw ValidationException::withMessages(['date' => 'in_past']);
        }
        if ($booking->clashes()) {
            throw ValidationException::withMessages(['time' => 'slot_taken']);
        }

        $booking->save();

        return new BookingResource($booking);
    }

    /** Students can withdraw a request until it is answered. */
    public function cancel(Request $request, int $booking): BookingResource
    {
        $own = $request->user()->bookings()->findOrFail($booking);
        abort_unless($own->status === BookingStatus::Pending, 409);
        $own->update(['status' => BookingStatus::Cancelled]);

        return new BookingResource($own);
    }
}
