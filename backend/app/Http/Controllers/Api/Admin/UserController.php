<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    /** Everyone who signed up, newest first. */
    public function __invoke(): AnonymousResourceCollection
    {
        return UserResource::collection(
            User::query()
                ->where('is_admin', false)
                ->withCount([
                    'bookings as sessions_count' => fn ($query) => $query->where('status', BookingStatus::Confirmed),
                    'bookings as pending_count' => fn ($query) => $query->where('status', BookingStatus::Pending),
                ])
                ->latest('id')
                ->get()
        );
    }
}
