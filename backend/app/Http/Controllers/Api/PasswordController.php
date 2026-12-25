<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PasswordController extends Controller
{
    /** The link comes from the tutor: see Admin\ResetLinkController. */
    public function reset(Request $request): Response
    {
        $data = $request->validate([
            'email' => ['required', 'string'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'max:72'],
        ], ['required' => 'required', 'password.min' => 'password_short']);

        $status = Password::broker()->reset([...$data, 'email' => Str::lower($data['email'])], function (User $user, string $password): void {
            $user->update(['password' => $password]);
            $user->apiTokens()->delete(); // signs out every browser, a stranger's included
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['token' => 'reset_invalid']);
        }

        return response()->noContent();
    }
}
