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
        Schema::create('job_listings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employer_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('category_id')->nullable()->constrained('job_categories')->nullOnDelete();
            $table->string('title');
            $table->text('description');
            $table->text('requirements')->nullable();
            $table->text('responsibilities')->nullable();
            $table->string('salary_min')->nullable();
            $table->string('salary_max')->nullable();
            $table->boolean('salary_negotiable')->default(false);
            $table->string('location');
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->enum('job_type', ['full-time', 'part-time', 'contract', 'remote', 'internship'])->default('full-time');
            $table->enum('experience_level', ['entry', 'mid', 'senior', 'executive'])->default('mid');
            $table->enum('status', ['draft', 'pending_payment', 'pending_approval', 'active', 'closed', 'filled', 'expired'])->default('draft');
            $table->enum('package', ['basic', 'featured', 'premium'])->default('basic');
            $table->decimal('amount_paid', 15, 2)->default(0);
            $table->boolean('is_featured')->default(false);
            $table->integer('views_count')->default(0);
            $table->integer('applications_count')->default(0);
            $table->timestamp('published_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index(['employer_id', 'status']);
            $table->index(['status', 'is_featured']);
            $table->index(['category_id', 'status']);
            $table->index('job_type');
            $table->index('location');
            if (config('database.default') !== 'sqlite') {
                $table->fullText(['title', 'description', 'requirements']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('job_listings');
    }
};
