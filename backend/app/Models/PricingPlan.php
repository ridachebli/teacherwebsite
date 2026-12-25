<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PricingPlan extends Model
{
    protected $fillable = [
        'slug', 'name', 'price', 'currency', 'sessions',
        'duration_minutes', 'features', 'highlighted', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'features' => 'array',
            'price' => 'float',
            'sessions' => 'integer',
            'duration_minutes' => 'integer',
            'highlighted' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
