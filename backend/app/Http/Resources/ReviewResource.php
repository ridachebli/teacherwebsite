<?php

namespace App\Http\Resources;

use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Review */
class ReviewResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'author_name' => $this->author_name,
            'author_detail' => $this->author_detail,
            'quote' => $this->quote,
            'rating' => $this->rating,
            'status' => $this->status->value,
            'is_sample' => $this->is_sample ?? false,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
