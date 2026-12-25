<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\SiteUrl;
use Illuminate\Http\JsonResponse;

class ResetLinkController extends Controller
{
    /** A link the tutor can hand to a student herself, for example on WhatsApp. */
    public function __invoke(User $user): JsonResponse
    {
        abort_if($user->is_admin, 403);

        return response()->json(['url' => SiteUrl::passwordReset($user)]);
    }
}
