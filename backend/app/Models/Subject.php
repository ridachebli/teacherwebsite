<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Subject extends Model
{
    protected $fillable = ['slug', 'category', 'icon', 'name', 'description', 'topics', 'sort_order'];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'description' => 'array',
            'topics' => 'array',
            'sort_order' => 'integer',
        ];
    }
}
