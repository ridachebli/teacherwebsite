<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** One detailed topic becomes a list of whole subjects: "algebra-calculus" turns into ["math"]. */
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->json('subjects')->nullable();
        });

        foreach (DB::table('subjects')->pluck('category', 'slug') as $slug => $category) {
            DB::table('bookings')->where('subject', $slug)->update(['subjects' => json_encode([$category])]);
        }

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('subject');
        });
    }

    /** The detailed topic is not known any more, so it comes back empty. */
    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('subjects');
            $table->string('subject')->nullable();
        });
    }
};
