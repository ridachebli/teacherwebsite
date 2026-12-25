<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * A student asking for a time, given in the tutor's timezone.
 */
class BookingRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            ...self::lessonRules(),
            'date' => ['required', 'date_format:Y-m-d'],
            'time' => ['required', 'date_format:H:i'],
            'duration' => ['required', 'integer', Rule::in([60, 90, 120])],
            'subjects' => ['required', 'array', 'max:3'],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function lessonRules(): array
    {
        return [
            // whole areas (math, physics, cs), in any combination
            'subjects' => ['sometimes', 'array', 'max:3'],
            'subjects.*' => ['string', 'distinct', Rule::exists('subjects', 'category')],
            'level' => ['nullable', 'string', 'max:40'],
            'format' => ['nullable', Rule::in(['online', 'in-person'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['required' => 'required'];
    }
}
