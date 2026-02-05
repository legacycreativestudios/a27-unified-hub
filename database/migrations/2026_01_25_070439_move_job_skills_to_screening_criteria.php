<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\JobListing;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Use DB Facade to avoid Model side effects
        $jobs = \Illuminate\Support\Facades\DB::table('job_listings')->get();

        foreach ($jobs as $job) {
            $save = false;
            // Decode JSON manually
            $criteria = json_decode($job->screening_criteria ?? '{}', true) ?: [];
            $currentCriteriaSkills = $criteria['skills'] ?? [];
            
            // Normalize current criteria skills
            if (is_string($currentCriteriaSkills)) {
                $currentCriteriaSkills = explode(',', $currentCriteriaSkills);
            }

            // Get legacy skills
            $legacySkills = $job->skills; 
            
            if (!empty($legacySkills)) {
                $legacySkillsArray = is_string($legacySkills) ? explode(',', $legacySkills) : (array)$legacySkills;
                
                // Merge
                $merged = array_unique(array_merge($currentCriteriaSkills, $legacySkillsArray));
                $merged = array_filter(array_map('trim', $merged)); // Clean

                // Update criteria
                $criteria['skills'] = array_values($merged);
                
                \Illuminate\Support\Facades\DB::table('job_listings')
                    ->where('id', $job->id)
                    ->update(['screening_criteria' => json_encode($criteria)]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No reverse needed as we are merging into a better structure.
        // Reversing would imply splitting them back which is impossible to know source.
    }
};
