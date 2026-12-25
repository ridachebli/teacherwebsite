<?php

use App\Http\Controllers\Api\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Api\Admin\OverviewController;
use App\Http\Controllers\Api\Admin\ResetLinkController;
use App\Http\Controllers\Api\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\ReviewController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.')->group(function () {
    Route::get('/content', ContentController::class)->name('content');

    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:signup')->name('auth.register');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login')->name('auth.login');
    Route::post('/auth/reset', [PasswordController::class, 'reset'])->middleware('throttle:password')->name('auth.reset');

    Route::middleware('auth:api')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me'])->name('auth.me');
        Route::post('/auth/logout', [AuthController::class, 'logout'])->name('auth.logout');

        Route::get('/bookings', [BookingController::class, 'index'])->name('bookings.index');
        Route::post('/bookings', [BookingController::class, 'store'])->middleware('throttle:booking')->name('bookings.store');
        Route::post('/bookings/{booking}/cancel', [BookingController::class, 'cancel'])->whereNumber('booking')->name('bookings.cancel');

        Route::get('/review', [ReviewController::class, 'show'])->name('review.show');
        Route::post('/review', [ReviewController::class, 'store'])->middleware('throttle:booking')->name('review.store');

        Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
            Route::get('/overview', OverviewController::class)->name('overview');
            Route::get('/users', AdminUserController::class)->name('users');
            Route::post('/users/{user}/reset-link', ResetLinkController::class)->name('users.reset-link');
            Route::get('/requests', [AdminBookingController::class, 'requests'])->name('requests');
            Route::get('/bookings', [AdminBookingController::class, 'index'])->name('bookings.index');
            Route::post('/bookings', [AdminBookingController::class, 'store'])->name('bookings.store');
            Route::patch('/bookings/{booking}', [AdminBookingController::class, 'update'])->name('bookings.update');
            Route::get('/reviews', [AdminReviewController::class, 'index'])->name('reviews.index');
            Route::post('/reviews', [AdminReviewController::class, 'store'])->name('reviews.store');
            Route::patch('/reviews/{review}', [AdminReviewController::class, 'update'])->name('reviews.update');
            Route::delete('/reviews/{review}', [AdminReviewController::class, 'destroy'])->name('reviews.destroy');
        });
    });
});
