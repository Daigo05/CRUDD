<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('students_table')) {
            return;
        }
        Schema::create('students_table', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('course')->default('');
            $table->string('year', 50)->default('');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students_table');
    }
};
