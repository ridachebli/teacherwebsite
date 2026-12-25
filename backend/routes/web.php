<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => config('app.name'),
    'content' => url('/api/v1/content'),
    'health' => url('/up'),
]));
