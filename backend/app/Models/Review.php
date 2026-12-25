<?php

namespace App\Models;

use App\Enums\ReviewStatus;
use App\Support\SiteContent;
use Database\Factories\ReviewFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    /** @use HasFactory<ReviewFactory> */
    use HasFactory;

    protected $fillable = ['user_id', 'author_name', 'author_detail', 'quote', 'rating', 'status'];

    /** The public page is cached, so every change to a review refreshes it. */
    protected static function booted(): void
    {
        static::saved(fn () => SiteContent::forget());
        static::deleted(fn () => SiteContent::forget());
    }

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'is_sample' => 'boolean',
            'status' => ReviewStatus::class,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
