<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\ReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class ReviewController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ReviewResource::collection(Review::query()->latest('id')->get());
    }

    /** A review the tutor received outside the website, for example on WhatsApp. */
    public function store(ReviewRequest $request): ReviewResource
    {
        return new ReviewResource(Review::create([...$request->validated(), 'status' => ReviewStatus::Published]));
    }

    /** Publish or hide. The words stay the student's own. */
    public function update(Request $request, Review $review): ReviewResource
    {
        $review->update($request->validate(['status' => ['required', Rule::enum(ReviewStatus::class)]]));

        return new ReviewResource($review);
    }

    public function destroy(Review $review): Response
    {
        $review->delete();

        return response()->noContent();
    }
}
