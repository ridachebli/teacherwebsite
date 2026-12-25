<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * A review, written by a student or typed in by the tutor.
 */
class ReviewRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'author_name' => ['required', 'string', 'max:80'],
            'author_detail' => ['nullable', 'string', 'max:80'],
            'quote' => ['required', 'string', 'min:10', 'max:600'],
            'rating' => ['required', 'integer', 'between:1,5'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['required' => 'required', 'quote.min' => 'review_short'];
    }
}
