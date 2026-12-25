<?php

namespace App\Providers;

use App\Models\ApiToken;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Auth::viaRequest('api-token', fn (Request $request) => ApiToken::findValid($request->bearerToken())?->user);

        RateLimiter::for('login', fn (Request $request) => [
            Limit::perMinute(5)->by(Str::lower((string) $request->string('email')).'|'.$request->ip()),
            Limit::perMinute(30)->by((string) $request->ip()),
        ]);
        RateLimiter::for('password', fn (Request $request) => Limit::perMinute(6)->by((string) $request->ip()));
        RateLimiter::for('signup', fn (Request $request) => Limit::perHour(20)->by((string) $request->ip()));
        RateLimiter::for('booking', fn (Request $request) => Limit::perMinute(10)->by((string) $request->user()?->id));
    }
}
