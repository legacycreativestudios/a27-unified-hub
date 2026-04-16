<?php

namespace App\Services;

use App\Models\EducationLevel;
use App\Models\ExperienceLevel;
use App\Models\JobListing;
use App\Models\Resume;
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
            $missingCount = count($skillResult['missing_must'] ?? []);
            if ($missingCount > 0) {
                $missingStr = implode(', ', array_slice($skillResult['missing_must'], 0, 5));
                $flags[] = 'Skills Gap: Missing '.$missingStr.($missingCount > 5 ? '...' : '');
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

        // 6. Generate Narrative Reasoning
        $reasoning = $this->generateReasoning($score, $skillResult, $eduResult, $expResult, $typeResult, $locResult);

        // 7. Calculate Confidence Score (Data completeness)
        $confidence = $this->calculateConfidence($resume);

        return [
            'score' => round($score),
            'flags' => $flags,
            'reasoning' => $reasoning,
            'confidence' => $confidence,
            'skill_match_percent' => $skillResult['percent'],
            'breakdown' => [
                'education' => [
                    'score' => $eduResult['passed'] ? $wEdu : 0,
                    'max' => $wEdu,
                    'passed' => $eduResult['passed'],
                    'status' => $eduResult['status'] ?? ($eduResult['passed'] ? 'match' : 'gap'),
                    'message' => $eduResult['message'] ?? '',
                    'required' => $eduResult['required'] ?? 'N/A',
                    'provided' => $eduResult['provided'] ?? 'N/A',
                    'summary' => $eduResult['passed']
                        ? 'Candidate meets or exceeds the education requirements ('.($eduResult['provided'] ?? 'Verified').').'
                        : ($eduResult['message'] ?? 'Education level mismatch.'),
                ],
                'skills' => [
                    'score' => round($skillPoints, 1),
                    'max' => $wSkill,
                    'percent' => $skillResult['percent'],
                    'status' => $skillResult['status'] ?? ($skillResult['percent'] >= 80 ? 'match' : ($skillResult['percent'] >= 50 ? 'gap' : 'gap')),
                    'must_have' => [
                        'matched' => $skillResult['matches_must'] ?? [],
                        'missing' => $skillResult['missing_must'] ?? [],
                    ],
                    'nice_to_have' => [
                        'matched' => $skillResult['matches_nice'] ?? [],
                        'missing' => $skillResult['missing_nice'] ?? [],
                    ],
                    'summary' => $skillResult['percent'] >= 80
                        ? 'Strong technical alignment with '.count($skillResult['matches_must'] ?? []).' critical skills verified.'
                        : (count($skillResult['missing_must'] ?? []) > 0
                            ? 'Gap detected in critical skills: '.implode(', ', array_slice($skillResult['missing_must'], 0, 2))
                            : 'Partial match with secondary requirements.'),
                ],
                'experience' => [
                    'score' => $expResult['passed'] ? $wExp : 0,
                    'max' => $wExp,
                    'passed' => $expResult['passed'],
                    'status' => $expResult['status'] ?? ($expResult['passed'] ? 'match' : 'gap'),
                    'message' => $expResult['message'] ?? '',
                    'required' => $expResult['required'] ?? 'N/A',
                    'provided' => $expResult['provided'] ?? 'N/A',
                    'summary' => $expResult['passed']
                        ? 'Tenure follows the target profile for this level ('.($expResult['provided'] ?? 'Verified').').'
                        : ($expResult['message'] ?? 'Experience level mismatch.'),
                ],
                'job_type' => [
                    'score' => $typeResult['passed'] ? $wType : 0,
                    'max' => $wType,
                    'passed' => $typeResult['passed'],
                    'status' => $typeResult['status'] ?? ($typeResult['passed'] ? 'match' : 'gap'),
                    'message' => $typeResult['message'] ?? '',
                    'summary' => $typeResult['passed']
                        ? 'Working arrangement preferences are fully compatible.'
                        : "Candidate's preferences may conflict with this role.",
                ],
                'location' => [
                    'score' => $locResult['passed'] ? $wLoc : 0,
                    'max' => $wLoc,
                    'passed' => $locResult['passed'],
                    'status' => $locResult['status'] ?? ($locResult['passed'] ? 'match' : 'gap'),
                    'message' => $locResult['message'] ?? '',
                    'summary' => $locResult['passed']
                        ? 'Logistical alignment verified (Location/Remote accessibility).'
                        : 'Geographic location mismatch identified.',
                ],
            ],
        ];
    }

    protected function generateReasoning($score, $skills, $edu, $exp, $type, $loc): string
    {
        // 1. Determine Strength Label
        $strength = $score >= 80 ? 'EXCEPTIONAL' : ($score >= 60 ? 'STRONG' : (($score >= 40) ? 'MODERATE' : 'WEAK'));

        $narrative = [];

        // 2. Main Statement
        if ($score >= 80) {
            $narrative[] = "Candidate presents as an {$strength} match, aligning closely with the ideal profile.";
        } elseif ($score >= 60) {
            $narrative[] = "Candidate is a {$strength} match with a solid foundation, though some specific requirements may be partial.";
        } else {
            $narrative[] = 'Candidate profile shows significant gaps against the core requirements.';
        }

        // 3. Highlight Blockers (Gaps) first
        $gaps = [];
        if (($skills['status'] ?? '') === 'gap') {
            $missingCount = count($skills['missing_must'] ?? []);
            if ($missingCount > 0) {
                $topMissing = implode(', ', array_slice($skills['missing_must'], 0, 2));
                $gaps[] = "missing {$missingCount} critical skill(s) ({$topMissing})";
            } else {
                $gaps[] = 'skill alignment is below 50%';
            }
        }

        if (($edu['status'] ?? '') === 'gap') {
            $gaps[] = "education level ({$edu['provided']}) falls short of {$edu['required']}";
        }

        if (($exp['status'] ?? '') === 'gap') {
            $gaps[] = "experience level is {$exp['provided']} vs {$exp['required']}";
        }

        if (($loc['status'] ?? '') === 'gap') {
            $gaps[] = 'location does not match';
        }

        if (count($gaps) > 0) {
            $narrative[] = 'Primary concerns include: '.implode('; ', $gaps).'.';
        } else {
            // 4. Highlight Strengths if no major gaps
            $strengths = [];
            if (($skills['status'] ?? '') === 'match') {
                $strengths[] = 'strong technical proficiency';
            }
            if (($edu['status'] ?? '') === 'match') {
                $strengths[] = 'verified educational background';
            }
            if (($exp['status'] ?? '') === 'match') {
                $strengths[] = 'tenure at the desired level';
            }

            if (count($strengths) > 0) {
                $narrative[] = 'Key assets: '.implode(', ', $strengths).'.';
            }
        }

        return implode(' ', $narrative);
    }

    protected function calculateConfidence($resume): int
    {
        $points = 0;
        if (! empty($resume->bio)) {
            $points += 25;
        }
        if (! empty($resume->skills)) {
            $points += 25;
        }
        if ($resume->experience && count($resume->experience) > 0) {
            $points += 25;
        }
        if ($resume->education && count($resume->education) > 0) {
            $points += 25;
        }

        return $points;
    }

    protected function getWeight(string $key, int $default): int
    {
        // Cache settings for 10 minutes (600 seconds)
        return \Illuminate\Support\Facades\Cache::remember("recruitment_setting_{$key}", 600, function () use ($key, $default) {
            try {
                $val = \App\Models\RecruitmentSetting::where('key', $key)->value('value');

                return $val !== null ? (int) $val : $default;
            } catch (\Throwable $e) {
                return $default;
            }
        });
    }

    protected function checkJobType(JobListing $job, Resume $resume): array
    {
        $preferred = $resume->preferred_job_type;
        // If not set, assume flexible
        if (empty($preferred)) {
            return ['passed' => true, 'message' => ''];
        }

        // Normalize
        if (is_string($preferred)) {
            $preferred = explode(',', $preferred);
        }

        // If job type is in preferred list (case insensitive)
        $jobType = strtolower($job->job_type);
        $preferred = array_map('strtolower', $preferred);

        if (in_array('any', $preferred) || in_array($jobType, $preferred)) {
            return ['passed' => true, 'status' => 'match', 'message' => ''];
        }

        return [
            'passed' => false,
            'status' => 'gap',
            'message' => 'Job Type Mismatch: Candidate prefers '.implode('/', array_map('ucfirst', $preferred)),
        ];
    }

    protected function checkLocation(JobListing $job, Resume $resume): array
    {
        // If job is remote, location doesn't matter
        if (stripos($job->job_type, 'remote') !== false || stripos($job->location, 'remote') !== false) {
            return ['passed' => true, 'status' => 'match', 'message' => ''];
        }

        // Get candidate location from profile
        $user = $resume->user ?? \App\Models\User::find($resume->user_id);
        $profile = $user?->profile;

        if (! $profile || ! $profile->state) {
            // Cannot verify
            return ['passed' => true, 'status' => 'skipped', 'message' => 'Profile location not set'];
        }

        // Compare States (Simple check)
        // If Job State is set and different from User State
        if ($job->state && strcasecmp($job->state, $profile->state) !== 0) {
            return [
                'passed' => false,
                'message' => "Location Mismatch: Candidate in {$profile->state}, Job in {$job->state}",
            ];
        }

        // Optional: City check could go here but might be too strict

        return ['passed' => true, 'message' => ''];
    }

    protected function checkExperience(JobListing $job, Resume $resume): array
    {
        // If job has no requirement, pass
        if (! $job->experience_level) {
            return ['passed' => true, 'status' => 'skipped', 'message' => 'No experience requirement set'];
        }

        // Load cache if needed
        if (self::$experienceRanks === null) {
            try {
                self::$experienceRanks = ExperienceLevel::pluck('sort_order', 'slug')->toArray();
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
                'status' => 'gap',
                'required' => ucfirst($job->experience_level),
                'provided' => ucfirst($resume->experience_level),
                'message' => "Experience Mismatch: Job requires {$job->experience_level}, Candidate is at {$resume->experience_level} level.",
            ];
        }

        return [
            'passed' => true,
            'status' => 'match',
            'required' => ucfirst($job->experience_level),
            'provided' => ucfirst($resume->experience_level),
        ];
    }

    protected function checkEducation(JobListing $job, Resume $resume): array
    {
        // Safely access education levels relation
        $requiredLevels = $job->educationLevels ?? collect([]);
        if ($requiredLevels->count() == 0) {
            return ['passed' => true, 'status' => 'skipped', 'message' => 'No education requirement set'];
        }

        // Find minimum required rank
        $minReqRank = $requiredLevels->min('sort_order');
        $reqName = $requiredLevels->where('sort_order', $minReqRank)->first()->name ?? 'Required Level';

        // Get User Max Rank
        $userEdus = is_array($resume->education_level) ? $resume->education_level : [$resume->education_level];
        $userMaxRank = 0;

        if (self::$educationRanks === null) {
            try {
                self::$educationRanks = EducationLevel::pluck('sort_order', 'slug')->toArray();
            } catch (\Throwable $e) {
                self::$educationRanks = [];
            }
        }

        foreach ($userEdus as $slug) {
            $rank = self::$educationRanks[$slug] ?? 0;
            if ($rank > $userMaxRank) {
                $userMaxRank = $rank;
            }
        }

        if ($userMaxRank < $minReqRank) {
            $userSlug = array_search($userMaxRank, self::$educationRanks) ?: 'N/A';

            return [
                'passed' => false,
                'status' => 'gap',
                'required' => $reqName,
                'provided' => ucfirst(str_replace('-', ' ', $userSlug)),
                'message' => "Education Mismatch: Job requires at least {$reqName}",
            ];
        }

        $userSlug = array_search($userMaxRank, self::$educationRanks) ?: 'Verified';

        return [
            'passed' => true,
            'status' => 'match',
            'required' => $reqName,
            'provided' => ucfirst(str_replace('-', ' ', $userSlug)),
        ];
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
            return ['score' => 50, 'percent' => 100, 'status' => 'skipped', 'missing' => []]; // No requirements
        }

        // User Skills
        $userSkills = $resume->skills ?? [];
        if (is_string($userSkills)) {
            $userSkills = array_map('trim', explode(',', $userSkills));
        }
        $userSkillsNorm = array_map(fn ($s) => strtolower(trim($s)), $userSkills);

        // 2. Check Matches
        // Helper to check match
        $checkMatch = function ($skill) use ($userSkillsNorm) {
            $s = strtolower(trim($skill));
            if (in_array($s, $userSkillsNorm)) {
                return true;
            }
            foreach ($userSkillsNorm as $u) {
                if (Str::contains($u, $s) || Str::contains($s, $u)) {
                    return true;
                }
            }

            return false;
        };

        $matchesMust = 0;
        $matchesMustList = [];
        $missingMust = [];
        foreach ($mustHave as $skill) {
            if ($checkMatch($skill)) {
                $matchesMust++;
                $matchesMustList[] = ucfirst($skill);
            } else {
                $missingMust[] = ucfirst($skill);
            }
        }

        $matchesNice = 0;
        $matchesNiceList = [];
        $missingNiceList = [];
        foreach ($niceHave as $skill) {
            if ($checkMatch($skill)) {
                $matchesNice++;
                $matchesNiceList[] = ucfirst($skill);
            } else {
                $missingNiceList[] = ucfirst($skill);
            }
        }

        // 3. Scoring & Enforcement
        $totalMatches = $matchesMust + $matchesNice;
        $percent = ($totalMatches / $totalSkills) * 100;

        // Score Calculation
        $score = ($percent / 100) * 50;

        return [
            'score' => $score,
            'percent' => $percent,
            'status' => $percent >= 80 ? 'match' : ($percent >= 50 ? 'gap' : 'gap'), // Simple threshold for status
            'matches_must' => $matchesMustList,
            'missing_must' => $missingMust,
            'matches_nice' => $matchesNiceList,
            'missing_nice' => $missingNiceList,
        ];
    }

    protected function normalizeList($list): array
    {
        if (is_string($list)) {
            return array_map('trim', explode(',', $list));
        }
        if (is_array($list)) {
            return array_unique(array_filter(array_map('trim', $list)));
        }

        return [];
    }
}
