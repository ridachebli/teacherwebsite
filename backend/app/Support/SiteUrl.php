<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\Password;

/**
 * Links into the public website (the frontend).
 */
class SiteUrl
{
    public static function to(string $path): string
    {
        return rtrim((string) config('app.frontend_url'), '/').$path;
    }

    /**
     * A one-time link to choose a new password. The secret sits after the "#",
     * so browsers never send it to a server log.
     */
    public static function passwordReset(User $user): string
    {
        return self::to('/reset#'.http_build_query([
            'email' => $user->email,
            'token' => Password::broker()->createToken($user),
        ]));
    }
}
