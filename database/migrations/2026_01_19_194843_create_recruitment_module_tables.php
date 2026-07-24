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
        // 1. Create Resumes Table
        Schema::create('resumes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('title')->default('My Resume'); // e.g. "Frontend Dev Resume"
            $table->text('bio')->nullable(); // Professional summary
            $table->string('phone')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->json('preferred_locations')->nullable();
            $table->boolean('willing_to_relocate')->default(false);

            // JSON fields for structured data
            $table->json('skills')->nullable(); // ["React", "Laravel"]
            $table->json('experience')->nullable(); // [{company, role, start, end, description}]
            $table->json('education')->nullable(); // [{school, degree, year}]
            $table->json('social_links')->nullable(); // {linkedin, github}

            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });

        // 2. Create Interviews Table
        Schema::create('interviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_application_id')->constrained('job_applications')->onDelete('cascade');
            $table->foreignId('scheduler_id')->constrained('users'); // Who scheduled it (Recruiter)

            $table->dateTime('scheduled_at');
            $table->integer('duration_minutes')->default(30);
            $table->enum('type', ['phone', 'video', 'in-person'])->default('video');
            $table->string('location')->nullable(); // URL or physical address
            $table->text('notes')->nullable();
            $table->enum('status', ['scheduled', 'completed', 'cancelled', 'no_show'])->default('scheduled');

            $table->timestamps();
        });

        // 3. Update Job Listings (Add Screening Criteria)
        Schema::table('job_listings', function (Blueprint $table) {
            $table->json('screening_criteria')->nullable()->after('requirements');
            // Example: {"years_experience": 3, "required_skills": ["React"], "education": "Bachelors"}
        });

        // 4. Update Job Applications (Add Snapshot & Score)
        Schema::table('job_applications', function (Blueprint $table) {
            $table->foreignId('resume_id')->nullable()->after('applicant_id')->constrained('resumes')->nullOnDelete();
            $table->json('resume_snapshot')->nullable()->after('resume_id'); // Frozen copy of CV at time of application
            $table->integer('screening_score')->default(0)->after('status'); // 0-100 match score
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_applications', function (Blueprint $table) {
            $table->dropForeign(['resume_id']);
            $table->dropColumn(['resume_id', 'resume_snapshot', 'screening_score']);
        });

        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropColumn(['screening_criteria']);
        });

        Schema::dropIfExists('interviews');
        Schema::dropIfExists('resumes');
    }
};
