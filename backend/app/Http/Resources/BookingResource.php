<?php

namespace App\Http\Resources;

use App\Models\Booking;
use App\Support\TutorClock;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Booking */
class BookingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $local = TutorClock::toLocal($this->starts_at);

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'student_name' => $this->student_name,
            'student_phone' => $this->student_phone,
            'subjects' => $this->subjects ?? [],
            'level' => $this->level,
            'format' => $this->format,
            // date and time as read on the tutor's clock
            'date' => $local->format('Y-m-d'),
            'time' => $local->format('H:i'),
            'starts_at' => $this->starts_at->toIso8601String(),
            'duration' => $this->durationMinutes(),
            'status' => $this->status->value,
            'source' => $this->source->value,
            'note' => $this->student_note,
            'admin_note' => $this->when($request->user()?->is_admin === true, $this->admin_note),
        ];
    }
}
