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
    public function analyzeApplication(JobListing $job, Resume $resume, array $params = []): array
    {
        $flags = [];
        $score = 0;

        // Metadata from specific application (if available)
        $expectedSalary = $params['expected_salary'] ?? null;
        $availableFrom = $params['available_from'] ?? null;

        // Fetch Weights dynamically
        $wInd = $this->getWeight('vetting_weight_industry', 15); // New: Industry/Category
        $wEdu = $this->getWeight('vetting_weight_education', 20);
        $wSkill = $this->getWeight('vetting_weight_skills', 25);
        $wExp = $this->getWeight('vetting_weight_experience', 20);
        $wType = $this->getWeight('vetting_weight_job_type', 5);
        $wLoc = $this->getWeight('vetting_weight_location', 5);
        $wBudget = $this->getWeight('vetting_weight_budget', 10); // NEW: Binary/Warning based weight

        // 0. Industry & Category Check
        $indResult = $this->checkIndustryAndCategory($job, $resume);
        if ($indResult['passed']) {
            $score += $wInd;
        } else {
            $flags[] = $indResult['message'];
        }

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

        // 3. Experience & Tenure Check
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

        // 6. NEW: Salary/Budget Check
        $salaryResult = $this->checkSalaryAlignment($job, $expectedSalary);
        if ($salaryResult['passed']) {
            $score += $wBudget;
        } elseif ($salaryResult['status'] === 'warning') {
            $score += ($wBudget * 0.5); // Half points for warnings
            $flags[] = $salaryResult['message'];
        } else {
            // No score for critical mismatch
            $flags[] = $salaryResult['message'];
        }

        // 7. NEW: Availability Check
        $avaResult = $this->checkAvailability($job, $availableFrom);
        if (!$avaResult['passed']) {
            $flags[] = $avaResult['message'];
        }

        // 8. Generate Narrative Reasoning
        $reasoningData = $this->generateReasoning($score, $skillResult, $eduResult, $expResult, $typeResult, $locResult, $salaryResult, $avaResult, $indResult);

        // 9. Calculate Confidence Score (Data completeness)
        $confData = $this->calculateConfidence($resume);
        $confidence = $confData['score'];

        // Normalize Score to 100%
        $totalPossible = $wInd + $wEdu + $wSkill + $wExp + $wType + $wLoc + $wBudget;
        $finalScore = ($totalPossible > 0) ? ($score / $totalPossible) * 100 : 0;

        return [
            'score' => min(100, round($finalScore)),
            'flags' => $flags,
            'reasoning' => $reasoningData,
            'confidence' => $confidence,
            'skill_match_percent' => $skillResult['percent'],
            'confidence_details' => [
                'score' => $confidence,
                'missing' => $confData['missing'] ?? [],
            ],
            'breakdown' => [
                'education' => [
                    'score' => $eduResult['passed'] ? $wEdu : 0,
                    'max' => $wEdu,
                    'passed' => $eduResult['passed'],
                    'status' => $eduResult['status'] ?? ($eduResult['passed'] ? 'match' : 'gap'),
                    'message' => $eduResult['message'] ?? '',
                    'required' => $eduResult['required'] ?? 'N/A',
                    'provided' => $eduResult['provided'] ?? 'N/A',
                    'summary' => $eduResult['status'] === 'skipped'
                        ? 'No specific education requirement set for this role.'
                        : ($eduResult['passed']
                            ? 'Candidate meets or exceeds the education requirements ('.($eduResult['provided'] ?? 'Verified').').'
                            : ($eduResult['message'] ?? 'The candidate’s education level doesn’t match the job needs.')),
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
                        ? 'They have a great technical background with '.count($skillResult['matches_must'] ?? []).' of the required skills verified.'
                        : (count($skillResult['missing_must'] ?? []) > 0
                            ? 'We noticed a few gaps in key skills: '.implode(', ', array_slice($skillResult['missing_must'], 0, 2))
                            : 'They match some of the requirements, but not all.'),
                ],
                'experience' => [
                    'score' => $expResult['passed'] ? $wExp : 0,
                    'max' => $wExp,
                    'passed' => $expResult['passed'],
                    'status' => $expResult['status'] ?? ($expResult['passed'] ? 'match' : 'gap'),
                    'message' => $expResult['message'] ?? '',
                    'required' => $expResult['required'] ?? 'N/A',
                    'provided' => $expResult['provided'] ?? 'N/A',
                    'tenure' => $expResult['tenure_years'] ?? 0,
                    'summary' => $expResult['status'] === 'skipped'
                        ? 'No minimum experience level required for this role.'
                        : ($expResult['passed']
                            ? 'Their work history fits the target level ('.($expResult['tenure_years'] ?? '?').' years total tenure).'
                            : ($expResult['message'] ?? 'Their experience level is a bit different from what was requested.')),
                ],
                'budget' => [
                    'score' => $salaryResult['score_val'] ?? 0,
                    'max' => $wBudget,
                    'passed' => $salaryResult['passed'],
                    'status' => $salaryResult['status'],
                    'message' => $salaryResult['message'],
                    'required' => "Budget capped at ₦" . number_format($job->salary_max ?? 0),
                    'provided' => $expectedSalary ? "₦" . number_format($expectedSalary) : 'Not Provided',
                    'summary' => $salaryResult['message']
                ],
                'job_type' => [
                    'score' => $typeResult['passed'] ? $wType : 0,
                    'max' => $wType,
                    'passed' => $typeResult['passed'],
                    'status' => $typeResult['status'] ?? ($typeResult['passed'] ? 'match' : 'gap'),
                    'message' => $typeResult['message'] ?? '',
                    'summary' => $typeResult['passed']
                        ? 'Their preferred working style is a perfect fit for this job.'
                        : "There might be a conflict with their preferred way of working.",
                    'required' => $job->job_type,
                    'provided' => $typeResult['status'] === 'skipped' ? 'Not Specified' : implode('/', array_map('ucfirst', array_map('trim', is_array($resume->preferred_job_type) ? $resume->preferred_job_type : explode(',', $resume->preferred_job_type)))),
                ],
                'location' => [
                    'score' => $locResult['passed'] ? $wLoc : 0,
                    'max' => $wLoc,
                    'passed' => $locResult['passed'],
                    'status' => $locResult['status'] ?? ($locResult['passed'] ? 'match' : 'gap'),
                    'message' => $locResult['message'] ?? '',
                    'summary' => $locResult['status'] === 'skipped'
                        ? 'No specific location requirement defined.'
                        : ($locResult['passed']
                            ? 'The location works well for this role.'
                            : 'The candidate’s location is a bit far or doesn’t match the requirements.'),
                    'required' => $job->state ?: ($job->location ?: 'Any'),
                    'provided' => $locResult['provided'] ?? 'Not Verified',
                ],
                'availability' => [
                    'score' => $avaResult['passed'] ? (int)($wBudget * 0.2) : 0, // Minor weight if we had one
                    'max' => 0, 
                    'passed' => $avaResult['passed'],
                    'status' => $avaResult['status'],
                    'message' => $avaResult['message'],
                    'provided' => $availableFrom ? \Carbon\Carbon::parse($availableFrom)->format('M d, Y') : 'Immediate',
                    'summary' => $avaResult['message'] ?: 'Candidate is available for immediate hire or within 30 days.'
                ],
                'industry' => [
                    'score' => $indResult['passed'] ? $wInd : 0,
                    'max' => $wInd,
                    'passed' => $indResult['passed'],
                    'status' => $indResult['status'] ?? ($indResult['passed'] ? 'match' : 'gap'),
                    'message' => $indResult['message'] ?? '',
                    'summary' => $indResult['status'] === 'skipped'
                        ? 'No specific industry background required for this role.'
                        : ($indResult['passed']
                            ? 'Their industry background is a great fit for this sector.'
                            : ($indResult['message'] ?? 'Their industry background doesn’t quite match.')),
                    'required' => $indResult['required'] ?? 'N/A',
                    'provided' => $indResult['provided'] ?? 'N/A',
                ],
                'reasoning' => $reasoningData,
            ],
        ];
    }

    protected function generateReasoning($score, $skills, $edu, $exp, $type, $loc, $salary, $ava, $ind = null): array
    {
        $narrativeGroup = [];
        $strength = $score >= 80 ? 'Exceptional' : ($score >= 60 ? 'Strong' : (($score >= 40) ? 'Moderate' : 'Limited'));

        // 1. Narrative Synthesis (The "Why")
        if ($score >= 80) {
            $narrativeGroup[] = "### Narrative Synthesis\nThis candidate represents an {$strength} match. Their profile demonstrates a high degree of alignment with the technical requirements and cultural expectations of the role. The breadth of their background suggests they could transition into the position with minimal friction.";
        } elseif ($score >= 60) {
            $narrativeGroup[] = "### Narrative Synthesis\nThis is a {$strength} match with a solid foundation. While the candidate possesses the core competencies required, there are specific areas where their experience or skills deviate slightly from the ideal profile. However, their overall trajectory indicates strong potential for the role.";
        } else {
            $narrativeGroup[] = "### Narrative Synthesis\nThe candidate's profile currently shows several fundamental alignment gaps. While they may possess valuable individual traits, the combination of missing technical skills and experience levels suggests a significant learning curve would be required to meet the role's immediate demands.";
        }

        // 2. Tiered Breakdown
        $strengths = [];
        $gaps = [];
        $fit = [];

        // Analysis: Industry
        if ($ind && ($ind['status'] ?? '') === 'match') {
            $strengths[] = "Relevant Industry Background: Strong tenure within the " . ($ind['provided'] ?? 'target') . " sector.";
        } elseif ($ind && ($ind['status'] ?? '') === 'gap') {
            $gaps[] = "Industry Pivot: Transitioning from " . ($ind['provided'] ?? 'a different sector') . " to " . ($ind['required'] ?? 'this industry') . ".";
        }

        // Analysis: Skills
        if (($skills['status'] ?? '') === 'match') {
            $strengths[] = "Technical Velocity: Matches " . ($skills['percent'] ?? 0) . "% of the required technical stack.";
        } else {
            $missingCount = count($skills['missing_must'] ?? []);
            if ($missingCount > 0) {
                $gaps[] = "Technical Gaps: Missing critical competencies in " . implode(', ', array_slice($skills['missing_must'], 0, 2)) . ".";
            }
        }

        // Analysis: Education & Experience
        if (($edu['status'] ?? '') === 'match') {
            $strengths[] = "Educational Alignment: Meets the minimum requirement of " . ($edu['required'] ?? 'Degree') . ".";
        } elseif (($edu['status'] ?? '') === 'gap') {
            $gaps[] = "Academic Variance: Candidate holds a " . ($edu['provided'] ?? 'different level') . " vs requested " . ($edu['required'] ?? 'level') . ".";
        }

        if (($exp['status'] ?? '') === 'match') {
            $strengths[] = "Experience Grade: Verified at the " . ($exp['provided'] ?? 'target') . " professional level (" . ($exp['tenure_years'] ?? '?') . " years total tenure).";
        } elseif (($exp['status'] ?? '') === 'warning') {
            $fit[] = "Tenure Anomaly: Operates as a " . ($exp['provided'] ?? 'Senior') . " but works history shows limited total duration (" . ($exp['tenure_years'] ?? '?') . "yr). Needs verification.";
        } elseif (($exp['status'] ?? '') === 'gap') {
            $gaps[] = "Seniority Gap: Operating at " . ($exp['provided'] ?? 'a different') . " level than the requested " . ($exp['required'] ?? 'seniority') . ".";
        }

        // Analysis: Strategic Fit (Salary/Location/Type/Availability)
        if (($salary['status'] ?? '') === 'match') {
            $fit[] = "Budget Alignment: Personal salary expectations fall within the established budget range.";
        } elseif (($salary['status'] ?? '') === 'warning' || ($salary['status'] ?? '') === 'gap') {
            $fit[] = "Remuneration Gap: " . ($salary['message'] ?? 'Salary expectations exceed budget.');
        }

        if (($ava['status'] ?? '') === 'warning') {
            $fit[] = "Availability Timeline: " . ($ava['message'] ?? 'Delayed start date.');
        }

        if (($type['status'] ?? '') === 'match' && ($loc['status'] ?? '') === 'match') {
            $fit[] = "Operational Harmony: Preferred working style and location are perfectly aligned with job logistics.";
        } else {
            if (($type['status'] ?? '') === 'gap') $fit[] = "Logistics Note: Candidate prefers " . ($type['provided'] ?? 'different') . " arrangements.";
            if (($loc['status'] ?? '') === 'gap') $fit[] = "Location Note: Potential relocation or remote verification required (currently in " . ($loc['provided'] ?? 'different area') . ").";
        }

        // Construct Tiered Markdown
        $tiered = [];
        if (!empty($strengths)) {
            $tiered[] = "**[STRENGTHS]**\n- " . implode("\n- ", $strengths);
        }
        if (!empty($gaps)) {
            $tiered[] = "\n**[CRITICAL GAPS]**\n- " . implode("\n- ", $gaps);
        }
        if (!empty($fit)) {
            $tiered[] = "\n**[STRATEGIC FIT]**\n- " . implode("\n- ", $fit);
        }

        return [
            'narrative' => implode("\n", $narrativeGroup),
            'tiered' => implode("\n", $tiered)
        ];
    }

    protected function calculateConfidence($resume): array
    {
        $points = 0;
        $missing = [];

        if (! empty($resume->bio)) {
            $points += 25;
        } else {
            $missing[] = 'bio';
        }

        if (! empty($resume->skills) && (is_array($resume->skills) ? count($resume->skills) > 0 : strlen($resume->skills) > 5)) {
            $points += 25;
        } else {
            $missing[] = 'skills';
        }

        if ($resume->experience && count($resume->experience) > 0) {
            $points += 25;
        } else {
            $missing[] = 'experience';
        }

        if ($resume->education && count($resume->education) > 0) {
            $points += 25;
        } else {
            $missing[] = 'education';
        }

        return [
            'score' => $points,
            'missing' => $missing,
        ];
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
            return ['passed' => true, 'status' => 'match', 'provided' => 'Remote Flexible', 'message' => ''];
        }

        // Get candidate location from profile
        $user = $resume->user ?? \App\Models\User::find($resume->user_id);
        $profile = $user?->profile;

        if (! $profile || ! $profile->state) {
            // Cannot verify
            return ['passed' => true, 'status' => 'skipped', 'message' => 'Candidate location not verified'];
        }

        // Compare States (Simple check)
        // If Job State is set and different from User State
        if ($job->state && strcasecmp($job->state, $profile->state) !== 0) {
            return [
                'passed' => false,
                'status' => 'gap',
                'provided' => $profile->state,
                'message' => "Location Mismatch: Candidate in {$profile->state}, Job in {$job->state}",
            ];
        }

        // Optional: City check could go here but might be too strict

        return ['passed' => true, 'status' => 'match', 'provided' => $profile->state, 'message' => ''];
    }

    protected function checkExperience(JobListing $job, Resume $resume): array
    {
        $jobLevel = $job->experience_level; // Slugs: junior, mid, senior, etc.
        $resumeLevel = $resume->experience_level;

        // 1. Tenure Calculation (Deep Analysis)
        $tenureYears = 0;
        if (is_array($resume->experience)) {
            $tenureYears = $this->calculateTotalExperience($resume->experience);
        }

        if (! $jobLevel || ! $resumeLevel) {
            return [
                'passed' => true,
                'status' => 'skipped',
                'tenure_years' => $tenureYears,
                'message' => 'Experience level not set for comparison.',
            ];
        }

        // Target Tenure Benchmark (Based on User Recommendation/Approval)
        $targetTenure = match ($jobLevel) {
            'senior-level', '10-years', '5-10-years' => 5.0,
            'mid-level', '3-5-years' => 2.5,
            'junior-level', '1-2-years' => 1.0,
            default => 0.0,
        };

        // Get sort orders from DB
        $levels = \App\Models\ExperienceLevel::pluck('sort_order', 'slug')->toArray();
        $jobSort = $levels[$jobLevel] ?? 0;
        $resSort = $levels[$resumeLevel] ?? 0;

        $passed = $resSort >= $jobSort;

        // Check for "Tenure Anomaly" (Level claimed doesn't match history duration)
        if ($passed && $targetTenure > 0 && $tenureYears < ($targetTenure * 0.7)) {
            return [
                'passed' => false,
                'status' => 'warning',
                'tenure_years' => $tenureYears,
                'provided' => $resume->experience_level,
                'required' => $job->experience_level,
                'message' => "Experience Anomaly: Claimed level is {$resumeLevel}, but work history shows only {$tenureYears} years total tenure.",
            ];
        }

        return [
            'passed' => $passed,
            'status' => $passed ? 'match' : 'gap',
            'tenure_years' => $tenureYears,
            'provided' => $resume->experience_level,
            'required' => $job->experience_level,
            'message' => $passed ? '' : "Seniority Mismatch: Job requires {$jobLevel}, candidate is at {$resumeLevel}.",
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

    protected function checkSalaryAlignment(JobListing $job, $expectedSalary): array
    {
        if (! $job->salary_max || ! $expectedSalary) {
            return [
                'passed' => true,
                'status' => 'skipped',
                'message' => 'No salary data for automated verification.',
            ];
        }

        $expected = (int) $expectedSalary;
        $budget = (int) $job->salary_max;

        if ($expected <= $budget) {
            return [
                'passed' => true,
                'status' => 'match',
                'message' => 'Candidate expectations align with the job budget.',
            ];
        }

        // Calculate variance
        $percOver = (($expected - $budget) / $budget) * 100;

        if ($percOver <= 20) {
            return [
                'passed' => false,
                'status' => 'warning',
                'message' => "Salary expectation is slightly over budget (+".round($percOver)."%).",
            ];
        }

        return [
            'passed' => false,
            'status' => 'gap',
            'message' => 'Salary expectation is significantly above the defined budget.',
        ];
    }

    protected function checkAvailability(JobListing $job, $availableFrom): array
    {
        if (! $availableFrom) {
            return ['passed' => true, 'status' => 'skipped', 'message' => ''];
        }

        try {
            $avail = \Carbon\Carbon::parse($availableFrom);
            $now = \Carbon\Carbon::now();

            if ($avail->isPast() || $avail->diffInDays($now) <= 30) {
                return ['passed' => true, 'status' => 'match', 'message' => ''];
            }

            return [
                'passed' => false,
                'status' => 'warning',
                'message' => 'Candidate available from '. $avail->format('M d, Y') . '.',
            ];
        } catch (\Exception $e) {
            return ['passed' => true, 'status' => 'skipped', 'message' => ''];
        }
    }

    protected function calculateTotalExperience(array $experience): float
    {
        $totalMonths = 0;
        foreach ($experience as $role) {
            try {
                $start = \Carbon\Carbon::parse($role['start_date'] ?? null);
                $end = ($role['current'] ?? false) ? \Carbon\Carbon::now() : \Carbon\Carbon::parse($role['end_date'] ?? null);

                if ($start && $end) {
                    $totalMonths += $start->diffInMonths($end);
                }
            } catch (\Exception $e) {
                continue;
            }
        }

        return round($totalMonths / 12, 1);
    }

    protected function checkIndustryAndCategory(JobListing $job, Resume $resume): array
    {
        $jobIndustryId = $job->job_industry_id;
        $resumeIndustryId = $resume->job_industry_id;

        // 1. Industry Check
        if ($jobIndustryId && $resumeIndustryId && $jobIndustryId != $resumeIndustryId) {
            $jobInd = \App\Models\JobIndustry::find($jobIndustryId)?->name ?? 'Target Industry';
            $resInd = \App\Models\JobIndustry::find($resumeIndustryId)?->name ?? 'Another Industry';

            return [
                'passed' => false,
                'status' => 'gap',
                'provided' => $resInd,
                'required' => $jobInd,
                'message' => "Industry Mismatch: Job is in {$jobInd}, candidate is from {$resInd}.",
            ];
        }

        // 2. Category Check (Optional/Bonus)
        // If industry matches (or both empty), check categories
        $jobCategories = $job->categories->pluck('id')->toArray();
        $resumeCategories = $resume->job_category_ids ?? [];

        if (! empty($jobCategories) && ! empty($resumeCategories)) {
            $overlap = array_intersect($jobCategories, $resumeCategories);
            if (empty($overlap)) {
                return [
                    'passed' => false,
                    'status' => 'gap',
                    'message' => 'Category Mismatch: Candidate background does not align with the job categories.',
                ];
            }
        }

        if (! $jobIndustryId && ! $resumeIndustryId) {
            return [
                'passed' => true,
                'status' => 'skipped',
                'message' => 'No industry specified',
            ];
        }

        return [
            'passed' => true,
            'status' => 'match',
            'message' => '',
        ];
    }
}
