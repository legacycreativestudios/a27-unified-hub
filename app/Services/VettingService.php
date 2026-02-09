<?php

namespace App\Services;

use App\Models\JobListing;
use App\Models\Resume;
use App\Models\ExperienceLevel;
use App\Models\EducationLevel;
use Illuminate\Support\Str;

class VettingService
{
    protected static $experienceRanks = null;
    protected static $educationRanks = null;
    
    /**
     * Analyze an application and return a score + warnings
     */
    public function analyzeApplication(JobListing $job, Resume $resume): array
    {
        $flags = [];
        $score = 0;
        
        // Fetch Weights dynamically
        $wEdu = $this->getWeight('vetting_weight_education', 40);
        $wSkill = $this->getWeight('vetting_weight_skills', 30);
        $wExp = $this->getWeight('vetting_weight_experience', 20);
        $wType = $this->getWeight('vetting_weight_job_type', 5);
        $wLoc = $this->getWeight('vetting_weight_location', 5);

        // 1. Education Check
        $eduResult = $this->checkEducation($job, $resume);
        if ($eduResult['passed']) {
            $score += $wEdu;
        } else {
            $flags[] = $eduResult['message'];
        }

        // 2. Skills Check
        $skillResult = $this->checkSkills($job, $resume);
        // Scale skill percent (0-100) to Weight
        $skillPoints = ($skillResult['percent'] / 100) * $wSkill;
        $score += $skillPoints;
        
        if ($skillResult['score'] < 50) { 
            $missingCount = count($skillResult['missing']);
            if ($missingCount > 0) {
                $missingStr = implode(', ', array_slice($skillResult['missing'], 0, 5));
                $flags[] = "Skills Gap: Missing " . $missingStr . ($missingCount > 5 ? "..." : "");
            }
        }

        // 3. Experience Check
        $expResult = $this->checkExperience($job, $resume);
        if ($expResult['passed']) {
            $score += $wExp;
        } else {
            $flags[] = $expResult['message'];
        }

        // 4. Job Type Check
        $typeResult = $this->checkJobType($job, $resume);
        if ($typeResult['passed']) {
            $score += $wType;
        } else {
            $flags[] = $typeResult['message'];
        }

        // 5. Location Check
        $locResult = $this->checkLocation($job, $resume);
        if ($locResult['passed']) {
            $score += $wLoc;
        } else {
            $flags[] = $locResult['message'];
        }

        return [
            'score' => round($score),
            'flags' => $flags,
            'skill_match_percent' => $skillResult['percent'],
            'breakdown' => [
                'education' => [
                    'score' => $eduResult['passed'] ? $wEdu : 0,
                    'max' => $wEdu,
                    'passed' => $eduResult['passed'],
                    'message' => $eduResult['message'] ?? ''
                ],
                'skills' => [
                    'score' => round($skillPoints, 1),
                    'max' => $wSkill,
                    'percent' => $skillResult['percent'],
                    'missing' => $skillResult['missing'] ?? []
                ],
                'experience' => [
                    'score' => $expResult['passed'] ? $wExp : 0,
                    'max' => $wExp,
                    'passed' => $expResult['passed'],
                    'message' => $expResult['message'] ?? ''
                ],
                'job_type' => [
                    'score' => $typeResult['passed'] ? $wType : 0,
                    'max' => $wType,
                    'passed' => $typeResult['passed'],
                    'message' => $typeResult['message'] ?? ''
                ],
                'location' => [
                    'score' => $locResult['passed'] ? $wLoc : 0,
                    'max' => $wLoc,
                    'passed' => $locResult['passed'],
                    'message' => $locResult['message'] ?? ''
                ]
            ]
        ];
    }

    protected function getWeight(string $key, int $default): int
    {
        // Cache settings for 10 minutes (600 seconds)
        return \Illuminate\Support\Facades\Cache::remember("recruitment_setting_{$key}", 600, function () use ($key, $default) {
            try {
                $val = \App\Models\RecruitmentSetting::where('key', $key)->value('value');
                return $val !== null ? (int)$val : $default;
            } catch (\Throwable $e) {
                return $default;
            }
        });
    }
    
    protected function checkJobType(JobListing $job, Resume $resume): array
    {
        $preferred = $resume->preferred_job_type; 
        // If not set, assume flexible
        if (empty($preferred)) return ['passed' => true, 'message' => ''];

        // Normalize
        if (is_string($preferred)) $preferred = explode(',', $preferred);
        
        // If job type is in preferred list (case insensitive)
        $jobType = strtolower($job->job_type);
        $preferred = array_map('strtolower', $preferred);

        if (in_array('any', $preferred) || in_array($jobType, $preferred)) {
            return ['passed' => true, 'message' => ''];
        }

        return [
            'passed' => false,
            'message' => "Job Type Mismatch: Candidate prefers " . implode('/', array_map('ucfirst', $preferred))
        ];
    }

    protected function checkLocation(JobListing $job, Resume $resume): array
    {
        // If job is remote, location doesn't matter
        if (stripos($job->job_type, 'remote') !== false || stripos($job->location, 'remote') !== false) {
             return ['passed' => true, 'message' => ''];
        }

        // Get candidate location from profile
        $user = $resume->user ?? \App\Models\User::find($resume->user_id);
        $profile = $user?->profile;

        if (!$profile || !$profile->state) {
            // Cannot verify
            return ['passed' => true, 'message' => ''];
        }

        // Compare States (Simple check)
        // If Job State is set and different from User State
        if ($job->state && strcasecmp($job->state, $profile->state) !== 0) {
             return [
                 'passed' => false,
                 'message' => "Location Mismatch: Candidate in {$profile->state}, Job in {$job->state}"
             ];
        }

        // Optional: City check could go here but might be too strict

        return ['passed' => true, 'message' => ''];
    }

    protected function checkExperience(JobListing $job, Resume $resume): array
    {
        // If job has no requirement, pass
        if (!$job->experience_level) {
            return ['passed' => true, 'message' => ''];
        }

        // Load cache if needed
        if (self::$experienceRanks === null) {
            try {
                self::$experienceRanks = ExperienceLevel::pluck('rank', 'slug')->toArray();
            } catch (\Throwable $e) {
                self::$experienceRanks = [];
            }
        }

        // Fetch ranks from cache (default to 0 to prevent crash)
        $jobRank = self::$experienceRanks[$job->experience_level] ?? 0;
        $userRank = self::$experienceRanks[$resume->experience_level] ?? 0;

        if ($userRank < $jobRank) {
            return [
                'passed' => false, 
                'message' => "Experience Mismatch: Job requires {$job->experience_level}"
            ];
        }

        return ['passed' => true, 'message' => ''];
    }

    protected function checkEducation(JobListing $job, Resume $resume): array
    {
        // Safely access education levels relation
        $requiredLevels = $job->educationLevels ?? collect([]);
        if ($requiredLevels->count() == 0) {
            return ['passed' => true, 'message' => ''];
        }

        // Find minimum required rank
        $minReqRank = $requiredLevels->min('rank');
        $reqName = $requiredLevels->where('rank', $minReqRank)->first()->name ?? 'Required Level';

        // Get User Max Rank
        $userEdus = is_array($resume->education_level) ? $resume->education_level : [$resume->education_level];
        $userMaxRank = 0;

        if (self::$educationRanks === null) {
            try {
                self::$educationRanks = EducationLevel::pluck('rank', 'slug')->toArray();
            } catch (\Throwable $e) {
                self::$educationRanks = [];
            }
        }

        foreach ($userEdus as $slug) {
            $rank = self::$educationRanks[$slug] ?? 0;
            if ($rank > $userMaxRank) $userMaxRank = $rank;
        }

        if ($userMaxRank < $minReqRank) {
            return [
                'passed' => false,
                'message' => "Education Mismatch: Job requires at least {$reqName}"
            ];
        }

        return ['passed' => true, 'message' => ''];
    }
    protected function checkSkills(JobListing $job, Resume $resume): array
    {
        $criteria = $job->screening_criteria ?? [];
        
        // 1. Extract Lists
        $mustHave = $criteria['must_have_skills'] ?? [];
        $niceHave = $criteria['nice_to_have_skills'] ?? [];
        
        // Legacy fallback: If detailed lists empty, use legacy 'skills' as Must Have (or generic)
        if (empty($mustHave) && empty($niceHave)) {
            $mustHave = $criteria['skills'] ?? [];
        }

        // Normalize lists
        $mustHave = $this->normalizeList($mustHave);
        $niceHave = $this->normalizeList($niceHave);
        
        $totalSkills = count($mustHave) + count($niceHave);
        
        if ($totalSkills === 0) {
            return ['score' => 50, 'percent' => 100, 'missing' => []]; // No requirements
        }

        // User Skills
        $userSkills = $resume->skills ?? [];
        if (is_string($userSkills)) {
            $userSkills = array_map('trim', explode(',', $userSkills));
        }
        $userSkillsNorm = array_map(fn($s) => strtolower(trim($s)), $userSkills);

        // 2. Check Matches
        // Helper to check match
        $checkMatch = function($skill) use ($userSkillsNorm) {
            $s = strtolower(trim($skill));
            if (in_array($s, $userSkillsNorm)) return true;
            foreach ($userSkillsNorm as $u) {
                if (Str::contains($u, $s) || Str::contains($s, $u)) return true;
            }
            return false;
        };

        $matchesMust = 0;
        $missingMust = [];
        foreach ($mustHave as $skill) {
            if ($checkMatch($skill)) $matchesMust++;
            else $missingMust[] = ucfirst($skill);
        }

        $matchesNice = 0;
        foreach ($niceHave as $skill) {
            if ($checkMatch($skill)) $matchesNice++;
            // We don't track missing nice-to-have as critical flags
        }

        // 3. Scoring & Enforcement
        $totalMatches = $matchesMust + $matchesNice;
        $percent = ($totalMatches / $totalSkills) * 100;
        
        // Check Strict Mode
        $strictMode = (bool)$this->getWeight('vetting_skills_strict_mode', 0);
        
        if ($strictMode && count($missingMust) > 0) {
            return [
                'score' => 0, 
                'percent' => $percent, // Keep tracking percent for display
                'missing' => $missingMust,
                'failed_strict' => true // Internal flag
            ];
        }

        // Score Calculation (Scale 0-50 based on logic, or just return percent and let main loop weight it)
        // Main loop uses 'percent' to calculate points.
        // We return score 0-50 for legacy callers or use percent.
        $score = ($percent / 100) * 50;

        return ['score' => $score, 'percent' => $percent, 'missing' => $missingMust];
    }

    protected function normalizeList($list): array
    {
        if (is_string($list)) return array_map('trim', explode(',', $list));
        if (is_array($list)) return array_unique(array_filter(array_map('trim', $list)));
        return [];
    }
}
