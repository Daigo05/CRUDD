<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('students_table')) {
            return;
        }
        Schema::table('students_table', function (Blueprint $table) {
            if (!Schema::hasColumn('students_table', 'created_at')) {
                $table->timestamp('created_at')->nullable()->after('year');
            }
            if (!Schema::hasColumn('students_table', 'updated_at')) {
                $table->timestamp('updated_at')->nullable()->after('created_at');
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('students_table')) {
            return;
        }
        Schema::table('students_table', function (Blueprint $table) {
            if (Schema::hasColumn('students_table', 'updated_at')) {
                $table->dropColumn('updated_at');
            }
            // We won't drop created_at to avoid data loss if it existed before
        });
    }
};
