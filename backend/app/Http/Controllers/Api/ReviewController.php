<?php

namespace App\Http\Controllers\Api;

use App\Enums\ReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The signed-in student's own review.
 */
class ReviewController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $review = $request->user()->review;

        return response()->json(['data' => $review ? new ReviewResource($review) : null]);
    }

    /** Writing and rewriting: either way the tutor reads it before it is public. */
    public function store(ReviewRequest $request): ReviewResource
    {
        abort_if($request->user()->is_admin, 403);

        return new ReviewResource(Review::updateOrCreate(
            ['user_id' => $request->user()->id],
            [
                'author_detail' => null,
                ...$request->validated(),
                'status' => ReviewStatus::Pending,
            ],
        ));
    }
}
