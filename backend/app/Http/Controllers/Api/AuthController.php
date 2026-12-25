<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        return $this->signedIn(User::create($request->validated()), 201);
    }

    public function login(Request $request): JsonResponse
    {
        $request->validate(['email' => ['required', 'string'], 'password' => ['required', 'string']], ['required' => 'required']);

        $user = User::query()->where('email', Str::lower((string) $request->string('email')->trim()))->first();

        // Hash something either way, so response time does not reveal which emails exist
        $matches = $user
            ? Hash::check((string) $request->input('password'), $user->password)
            : Hash::make((string) $request->input('password')) === '';

        if (! $matches) {
            throw ValidationException::withMessages(['email' => 'credentials']);
        }

        return $this->signedIn($user);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    public function logout(Request $request): Response
    {
        ApiToken::findValid($request->bearerToken())?->delete();

        return response()->noContent();
    }

    private function signedIn(User $user, int $status = 200): JsonResponse
    {
        return response()->json(['token' => ApiToken::issueFor($user), 'user' => new UserResource($user)], $status);
    }
}
