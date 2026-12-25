<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * A signed-in browser. Only the SHA-256 hash of the token is stored.
 */
class ApiToken extends Model
{
    public const LIFETIME_DAYS = 30;

    protected $fillable = ['user_id', 'token_hash', 'expires_at'];

    protected function casts(): array
    {
        return ['expires_at' => 'datetime'];
    }

    public static function issueFor(User $user): string
    {
        self::query()->where('expires_at', '<', now())->delete();

        $plain = Str::random(64);
        self::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $plain),
            'expires_at' => now()->addDays(self::LIFETIME_DAYS),
        ]);

        return $plain;
    }

    public static function findValid(?string $plain): ?self
    {
        if (! $plain) {
            return null;
        }

        return self::query()
            ->with('user')
            ->where('token_hash', hash('sha256', $plain))
            ->where('expires_at', '>', now())
            ->first();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
