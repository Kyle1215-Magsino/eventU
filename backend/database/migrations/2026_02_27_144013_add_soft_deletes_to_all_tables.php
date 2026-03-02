<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->softDeletes();
        });
        Schema::table('students', function (Blueprint $table) {
            $table->softDeletes();
        });
        Schema::table('events', function (Blueprint $table) {
            $table->softDeletes();
        });
        Schema::table('attendances', function (Blueprint $table) {
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('users',       fn (Blueprint $t) => $t->dropSoftDeletes());
        Schema::table('students',    fn (Blueprint $t) => $t->dropSoftDeletes());
        Schema::table('events',      fn (Blueprint $t) => $t->dropSoftDeletes());
        Schema::table('attendances', fn (Blueprint $t) => $t->dropSoftDeletes());
    }
};
