<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\SiteContent;
use Illuminate\Http\JsonResponse;

class ContentController extends Controller
{
    /**
     * GET /api/v1/content: every public piece of site content, in all languages.
     */
    public function __invoke(): JsonResponse
    {
        return response()
            ->json(SiteContent::get(), 200, [], JSON_UNESCAPED_UNICODE)
            ->header('Cache-Control', 'public, max-age=60');
    }
}
