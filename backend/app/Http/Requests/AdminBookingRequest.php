<?php

namespace App\Http\Requests;

use App\Enums\BookingStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * The tutor adding a session by hand (POST) or changing one (PATCH, any subset of fields).
 */
class AdminBookingRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $need = $this->isMethod('PATCH') ? 'sometimes' : 'required';

        return [
            ...BookingRequest::lessonRules(),
            'user_id' => ['nullable', 'integer', Rule::exists('users', 'id')],
            'student_name' => [$need, 'filled', 'string', 'max:80'],
            'student_phone' => ['nullable', 'string', 'max:32'],
            // a new slot always needs both date and time
            'date' => [$need, 'required_with:time', 'date_format:Y-m-d'],
            'time' => [$need, 'required_with:date', 'date_format:H:i'],
            'duration' => [$need, 'integer', 'between:15,300'],
            'status' => ['sometimes', Rule::enum(BookingStatus::class)],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * With "sometimes", a missing half of the slot would skip its own rule, so check it here.
     */
    public function after(): array
    {
        return [function ($validator): void {
            if ($this->filled('date') !== $this->filled('time')) {
                $validator->errors()->add($this->filled('date') ? 'time' : 'date', 'required');
            }
        }];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['required' => 'required', 'filled' => 'required', 'required_with' => 'required'];
    }
}
