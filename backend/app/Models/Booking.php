<?php

namespace App\Models;

use App\Enums\BookingSource;
use App\Enums\BookingStatus;
use App\Support\TutorClock;
use Database\Factories\BookingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

class Booking extends Model
{
    /** @use HasFactory<BookingFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id', 'student_name', 'student_phone', 'subjects', 'level', 'format',
        'starts_at', 'ends_at', 'status', 'source', 'student_note', 'admin_note',
    ];

    protected function casts(): array
    {
        return [
            'subjects' => 'array',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'status' => BookingStatus::class,
            'source' => BookingSource::class,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function durationMinutes(): int
    {
        return (int) $this->starts_at->diffInMinutes($this->ends_at);
    }

    /** Sets the time slot from a date and time in the tutor's timezone. */
    public function schedule(string $date, string $time, int $minutes): void
    {
        $this->starts_at = TutorClock::toUtc($date, $time);
        $this->ends_at = $this->starts_at->copy()->addMinutes($minutes);
    }

    /** Is there already a confirmed session during this slot? */
    public function clashes(): bool
    {
        return self::query()
            ->where('status', BookingStatus::Confirmed)
            ->when($this->exists, fn ($query) => $query->whereKeyNot($this->getKey()))
            ->where('starts_at', '<', Carbon::parse($this->ends_at))
            ->where('ends_at', '>', Carbon::parse($this->starts_at))
            ->exists();
    }
}
