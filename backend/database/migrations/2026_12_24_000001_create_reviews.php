<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Reviews written by students replace the sample testimonials. */
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            // One per account. Null when the tutor typed in a review she received elsewhere
            $table->foreignId('user_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->string('author_name', 80);
            $table->string('author_detail', 80)->nullable();
            $table->text('quote');
            $table->unsignedTinyInteger('rating');
            $table->string('status', 16)->index();
            $table->timestamps();
        });

        Schema::dropIfExists('testimonials');
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('author_name');
            $table->json('author_role');
            $table->json('quote');
            $table->unsignedTinyInteger('rating')->default(5);
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }
};
