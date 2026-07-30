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
        $wRole   = $this->getWeight('vetting_weight_role_relevance', 30); // NEW: Core Role/Title Match
        $wSkill  = $this->getWeight('vetting_weight_skills', 20);
        $wExp    = $this->getWeight('vetting_weight_experience', 15);
        $wInd    = $this->getWeight('vetting_weight_industry', 15);
        $wEdu    = $this->getWeight('vetting_weight_education', 10);
        $wType   = $this->getWeight('vetting_weight_job_type', 5);
        $wLoc    = $this->getWeight('vetting_weight_location', 5);
        $wBudget = $this->getWeight('vetting_weight_budget', 0); // Optional / warning based weight

        // 0. Role & Work History Relevance Check (NEW!)
        $roleResult = $this->checkRoleRelevance($job, $resume);
        $rolePoints = ($roleResult['percent'] / 100) * $wRole;
        $score += $rolePoints;

        if (!$roleResult['passed'] && !empty($roleResult['message'])) {
            $flags[] = $roleResult['message'];
        }

        // 1. Industry & Category Check
        $indResult = $this->checkIndustryAndCategory($job, $resume);
        if ($indResult['status'] === 'match') {
            $score += $wInd;
        } elseif ($indResult['status'] === 'skipped') {
            // Partial neutral points (50%) for unspecified criteria instead of 100% free points
            $score += ($wInd * 0.5);
        } else {
            $flags[] = $indResult['message'];
        }

        // 2. Education Check
        $eduResult = $this->checkEducation($job, $resume);
        if ($eduResult['status'] === 'match') {
            $score += $wEdu;
        } elseif ($eduResult['status'] === 'skipped') {
            // Partial neutral points (50%) for unspecified criteria
            $score += ($wEdu * 0.5);
        } else {
            $flags[] = $eduResult['message'];
        }

        // 3. Skills Check
        $skillResult = $this->checkSkills($job, $resume);
        $skillPoints = ($skillResult['percent'] / 100) * $wSkill;
        $score += $skillPoints;

        if ($skillResult['score'] < 50) {
            $missingCount = count($skillResult['missing_must'] ?? []);
            if ($missingCount > 0) {
                $missingStr = implode(', ', array_slice($skillResult['missing_must'], 0, 5));
                $flags[] = 'Skills Gap: Missing '.$missingStr.($missingCount > 5 ? '...' : '');
            }
        }

        // 4. Experience & Tenure Check
        $expResult = $this->checkExperience($job, $resume);
        if ($expResult['status'] === 'match') {
            $score += $wExp;
        } elseif ($expResult['status'] === 'skipped') {
            $score += ($wExp * 0.5);
        } else {
            $flags[] = $expResult['message'];
        }

        // 5. Job Type Check
        $typeResult = $this->checkJobType($job, $resume);
        if ($typeResult['passed']) {
            $score += $wType;
        } else {
            $flags[] = $typeResult['message'];
        }

        // 6. Location Check
        $locResult = $this->checkLocation($job, $resume);
        if ($locResult['passed']) {
            $score += $wLoc;
        } else {
            $flags[] = $locResult['message'];
        }

        // 7. Salary/Budget Check
        $salaryResult = $this->checkSalaryAlignment($job, $expectedSalary);
        if ($salaryResult['passed'] && $salaryResult['status'] === 'match') {
            $score += $wBudget;
        } elseif ($salaryResult['status'] === 'warning') {
            $score += ($wBudget * 0.5);
            $flags[] = $salaryResult['message'];
        } elseif ($salaryResult['status'] === 'gap') {
            $flags[] = $salaryResult['message'];
        }

        // 8. Availability Check
        $avaResult = $this->checkAvailability($job, $availableFrom);
        if (!$avaResult['passed']) {
            $flags[] = $avaResult['message'];
        }

        // 9. Generate Narrative Reasoning
        $reasoningData = $this->generateReasoning($score, $skillResult, $eduResult, $expResult, $typeResult, $locResult, $salaryResult, $avaResult, $indResult, $roleResult);

        // 10. Calculate Confidence Score (Data completeness)
        $confData = $this->calculateConfidence($resume);
        $confidence = $confData['score'];

        // Normalize Score to 100%
        $totalPossible = $wRole + $wInd + $wEdu + $wSkill + $wExp + $wType + $wLoc + $wBudget;
        $finalScore = ($totalPossible > 0) ? ($score / $totalPossible) * 100 : 0;

        return [
            'score' => min(100, round($finalScore)),
            'flags' => array_values(array_unique($flags)),
            'reasoning' => $reasoningData,
            'confidence' => $confidence,
            'skill_match_percent' => $skillResult['percent'],
            'role_match_percent' => $roleResult['percent'],
            'confidence_details' => [
                'score' => $confidence,
                'missing' => $confData['missing'] ?? [],
            ],
            'breakdown' => [
                'role_relevance' => [
                    'score' => round($rolePoints, 1),
                    'max' => $wRole,
                    'percent' => $roleResult['percent'],
                    'passed' => $roleResult['passed'],
                    'status' => $roleResult['status'],
                    'message' => $roleResult['message'],
                    'required' => $roleResult['required'] ?? $job->title,
                    'provided' => $roleResult['provided'] ?? 'Not specified',
                    'summary' => $roleResult['passed']
                        ? 'Past work history aligns well with the target job role.'
                        : ($roleResult['message'] ?: 'Candidate work history is in a different field.'),
                ],
                'education' => [
                    'score' => $eduResult['status'] === 'match' ? $wEdu : ($eduResult['status'] === 'skipped' ? round($wEdu * 0.5, 1) : 0),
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
                    'score' => $expResult['status'] === 'match' ? $wExp : ($expResult['status'] === 'skipped' ? round($wExp * 0.5, 1) : 0),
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
                    'provided' => ($typeResult['status'] ?? '') === 'skipped' ? 'Not Specified' : (is_array($resume->preferred_job_type) ? implode('/', array_map('ucfirst', array_map('trim', $resume->preferred_job_type))) : ucfirst(trim($resume->preferred_job_type ?? 'Flexible'))),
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
                    'score' => $avaResult['passed'] ? 0 : 0,
                    'max' => 0, 
                    'passed' => $avaResult['passed'],
                    'status' => $avaResult['status'],
                    'message' => $avaResult['message'],
                    'provided' => $availableFrom ? \Carbon\Carbon::parse($availableFrom)->format('M d, Y') : 'Immediate',
                    'summary' => $avaResult['message'] ?: 'Candidate is available for immediate hire or within 30 days.'
                ],
                'industry' => [
                    'score' => $indResult['status'] === 'match' ? $wInd : ($indResult['status'] === 'skipped' ? round($wInd * 0.5, 1) : 0),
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

    protected function generateReasoning($score, $skills, $edu, $exp, $type, $loc, $salary, $ava, $ind = null, $role = null): array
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

        // Analysis: Role Relevance
        if ($role && ($role['status'] ?? '') === 'match') {
            $strengths[] = "Role Relevance: Work history and background align directly with " . ($role['required'] ?? 'this role') . ".";
        } elseif ($role && ($role['status'] ?? '') === 'gap') {
            $gaps[] = "Different Field: Candidate's past experience (" . ($role['provided'] ?? 'different field') . ") does not match this role (" . ($role['required'] ?? 'target role') . ").";
        }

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

    protected function checkRoleRelevance(JobListing $job, Resume $resume): array
    {
        // Target job role information
        $jobTitle = strtolower(trim($job->title ?? ''));
        $jobText = strtolower(trim(($job->title ?? '').' '.($job->description ?? '').' '.($job->requirements ?? '')));

        // Candidate information
        $resumeTitle = strtolower(trim($resume->title ?? ''));
        $bio = strtolower(trim($resume->bio ?? ''));
        $cvContent = strtolower(trim($resume->cv_content ?? ''));

        // Collect all candidate past roles
        $pastRoles = [];
        $pastDescriptions = [];
        if (is_array($resume->experience)) {
            foreach ($resume->experience as $exp) {
                $roleName = $exp['role'] ?? $exp['title'] ?? null;
                if (!empty($roleName)) {
                    $pastRoles[] = strtolower(trim($roleName));
                }
                if (!empty($exp['description'])) {
                    $pastDescriptions[] = strtolower(trim($exp['description']));
                }
            }
        }

        // Combine all candidate role/history text
        $candidateRoleText = implode(' ', array_merge([$resumeTitle], $pastRoles));
        $candidateFullText = implode(' ', array_merge([$resumeTitle, $bio], $pastRoles, $pastDescriptions, [$cvContent]));

        if (empty(trim($candidateFullText))) {
            return [
                'passed' => false,
                'status' => 'gap',
                'percent' => 0,
                'provided' => 'No experience listed',
                'required' => $job->title,
                'message' => 'Different Field: Candidate has no recorded work history or CV details.',
            ];
        }

        // Extract key domain words from target job title (excluding general stopwords)
        $stopwords = ['and', 'or', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'needed', 'wanted', 'urgent', 'urgently', 'hiring', 'looking', 'job', 'position', 'role', 'staff', 'member', 'personnel', 'officer', 'specialist', 'associate', 'junior', 'senior', 'lead', 'head', 'chief', 'manager', 'executive', 'assistant', 'female', 'male', 'man', 'woman', 'lady', 'boy', 'girl'];
        
        $jobTitleWords = array_values(array_filter(
            preg_split('/[\s,\/\-\_\(\)]+/', $jobTitle),
            fn($w) => strlen($w) >= 3 && !in_array($w, $stopwords)
        ));

        if (empty($jobTitleWords)) {
            $jobTitleWords = array_values(array_filter(
                preg_split('/[\s,\/\-\_\(\)]+/', $jobTitle),
                fn($w) => strlen($w) >= 3
            ));
        }

        // Split candidate texts into lists of words for comparisons
        $candidateRoleWords = array_filter(preg_split('/[\s,\/\-\_\(\)\.\:]+/', $candidateRoleText));

        $matchedTitleWords = [];
        foreach ($jobTitleWords as $word) {
            $foundInRole = false;
            foreach ($candidateRoleWords as $cWord) {
                if ($this->areWordsSimilar($word, $cWord)) {
                    $foundInRole = true;
                    break;
                }
            }
            
            if ($foundInRole) {
                $matchedTitleWords[] = $word;
            }
        }

        $titleMatchRatio = count($jobTitleWords) > 0 ? (count($matchedTitleWords) / count($jobTitleWords)) : 1.0;

        // Check explicit role title match
        $hasRoleTitleMatch = false;
        foreach ($pastRoles as $role) {
            if (empty($role)) continue;
            $roleWords = array_filter(preg_split('/[\s,\/\-\_\(\)\.\:]+/', $role));
            foreach ($roleWords as $rWord) {
                foreach ($jobTitleWords as $word) {
                    if ($this->areWordsSimilar($word, $rWord)) {
                        $hasRoleTitleMatch = true;
                        break 3;
                    }
                }
            }
        }

        if ($hasRoleTitleMatch && $titleMatchRatio >= 0.5) {
            $percent = 100;
        } elseif ($hasRoleTitleMatch || $titleMatchRatio >= 0.5) {
            $percent = 80;
        } elseif (count($matchedTitleWords) > 0) {
            $percent = 50;
        } else {
            $percent = 0;
        }

        $pastRolesSummary = !empty($pastRoles) ? implode(', ', array_map('ucwords', array_slice($pastRoles, 0, 3))) : ($resume->title ?: 'Not specified');

        if ($percent >= 50) {
            return [
                'passed' => true,
                'status' => 'match',
                'percent' => $percent,
                'provided' => $pastRolesSummary,
                'required' => $job->title,
                'message' => '',
            ];
        }

        $message = "Different Field: Candidate's past work history ({$pastRolesSummary}) does not match this role ({$job->title}).";

        return [
            'passed' => false,
            'status' => 'gap',
            'percent' => $percent,
            'provided' => $pastRolesSummary,
            'required' => $job->title,
            'message' => $message,
        ];
    }

    /**
     * Check if two words are phonetically or root-stem similar (e.g. "marketer" vs "marketing")
     */
    protected function areWordsSimilar(string $word1, string $word2): bool
    {
        $word1 = strtolower(trim($word1));
        $word2 = strtolower(trim($word2));
        
        // Explicit block: 'chef' and 'chief' have completely different meanings (culinary vs leadership)
        if (($word1 === 'chef' && $word2 === 'chief') || ($word1 === 'chief' && $word2 === 'chef')) {
            return false;
        }

        // Explicit block: generic verb 'wait' should not match professional roles 'waiter'/'waitress'
        if (($word1 === 'wait' && in_array($word2, ['waiter', 'waitress'])) || ($word2 === 'wait' && in_array($word1, ['waiter', 'waitress']))) {
            return false;
        }

        // Gender-equivalent role synonyms
        $synonyms = [
            'waiter' => 'waitress',
            'waitress' => 'waiter',
            'host' => 'hostess',
            'hostess' => 'host',
            'actor' => 'actress',
            'actress' => 'actor',
        ];
        if (isset($synonyms[$word1]) && $synonyms[$word1] === $word2) {
            return true;
        }

        if ($word1 === $word2) {
            return true;
        }

        // 1. Prefix root matching (stemming)
        $len1 = strlen($word1);
        $len2 = strlen($word2);
        $minLen = min($len1, $len2);
        
        if ($minLen >= 4) {
            $prefixLen = $minLen >= 5 ? 5 : 4;
            if (substr($word1, 0, $prefixLen) === substr($word2, 0, $prefixLen)) {
                return true;
            }
        }
        
        // 2. Levenshtein edit distance (very robust for spelling variations without visual collisions)
        $maxDist = 0;
        if ($minLen >= 8) {
            $maxDist = 2;
        } elseif ($minLen >= 5) {
            $maxDist = 1;
        }
        
        if ($maxDist > 0) {
            $dist = levenshtein($word1, $word2);
            if ($dist <= $maxDist) {
                return true;
            }
        }
        
        return false;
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
        // 1. If job is remote, location passes automatically
        if (stripos($job->job_type, 'remote') !== false || stripos($job->location, 'remote') !== false) {
            return [
                'passed' => true,
                'status' => 'match',
                'provided' => 'Remote Flexible',
                'required' => 'Remote',
                'message' => '',
            ];
        }

        // Get candidate location details from resume or profile
        $user = $resume->user ?? \App\Models\User::find($resume->user_id);
        $profile = $user?->profile;

        $candState = $resume->state ?: ($profile?->state ?: null);
        $candCity  = $resume->city ?: ($profile?->city ?: null);

        $preferredLocations = is_array($resume->preferred_locations) ? $resume->preferred_locations : [];
        $willingToRelocate = (bool) ($resume->willing_to_relocate ?? false);

        $jobState = trim($job->state ?? '');
        $jobCity  = trim($job->city ?? '');
        $jobLocationStr = trim($job->location ?? '');

        // Target location name
        $targetLocationName = $jobState ?: ($jobLocationStr ?: 'Specified Location');

        if (! $candState && empty($preferredLocations)) {
            return [
                'passed' => true,
                'status' => 'skipped',
                'provided' => 'Not Specified',
                'required' => $targetLocationName,
                'message' => 'Location Note: Candidate profile location not specified.',
            ];
        }

        // Check if job state or city matches candidate current state/city
        $isDirectStateMatch = $jobState && $candState && (strcasecmp($jobState, $candState) === 0);
        $isDirectCityMatch  = $jobCity && $candCity && (strcasecmp($jobCity, $candCity) === 0);
        $isLocationInText   = $jobLocationStr && $candState && (stripos($jobLocationStr, $candState) !== false);

        // Check preferred locations list (case insensitive)
        $isPreferredMatch = false;
        if (! empty($preferredLocations) && $jobState) {
            foreach ($preferredLocations as $pref) {
                if (strcasecmp(trim($pref), $jobState) === 0 || stripos($jobLocationStr, trim($pref)) !== false) {
                    $isPreferredMatch = true;
                    break;
                }
            }
        }

        $providedSummary = implode(', ', array_filter([$candCity, $candState])) ?: ($candState ?: 'Verified');

        // Case A: Exact Match or Preferred Location Match
        if ($isDirectStateMatch || $isDirectCityMatch || $isLocationInText || $isPreferredMatch) {
            return [
                'passed' => true,
                'status' => 'match',
                'provided' => $providedSummary,
                'required' => $targetLocationName,
                'message' => '',
            ];
        }

        // Case B: State Mismatch BUT Candidate is Willing to Relocate
        if ($willingToRelocate) {
            return [
                'passed' => true,
                'status' => 'match',
                'provided' => "{$providedSummary} (Willing to Relocate)",
                'required' => $targetLocationName,
                'message' => "Relocation Flexible: Candidate is currently in {$providedSummary} but willing to relocate to {$targetLocationName}.",
            ];
        }

        // Case C: Hybrid role with location variance
        if (stripos($job->job_type, 'hybrid') !== false) {
            return [
                'passed' => true,
                'status' => 'warning',
                'provided' => $providedSummary,
                'required' => "{$targetLocationName} (Hybrid)",
                'message' => "Location Note: Job is Hybrid in {$targetLocationName}; candidate is based in {$providedSummary}.",
            ];
        }

        // Case D: Strict On-site Location Mismatch
        return [
            'passed' => false,
            'status' => 'gap',
            'provided' => $providedSummary,
            'required' => $targetLocationName,
            'message' => "Location Mismatch: Job requires on-site presence in {$targetLocationName}; candidate is located in {$providedSummary}.",
        ];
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

        // Additional Fallback: If no skills specified in screening criteria, extract core domain words from job title
        if (empty($mustHave) && empty($niceHave)) {
            $jobTitle = strtolower($job->title ?? '');
            $stopwords = ['and', 'or', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'as', 'is', 'are', 'needed', 'wanted', 'urgent', 'hiring', 'looking', 'job', 'position', 'role', 'staff', 'supermarket', 'chief', 'head'];
            $extracted = array_filter(
                preg_split('/[\s,\/\-\_\(\)]+/', $jobTitle),
                fn($w) => strlen($w) >= 3 && !in_array($w, $stopwords)
            );
            $mustHave = array_values($extracted);
        }

        // Normalize lists
        $mustHave = $this->normalizeList($mustHave);
        $niceHave = $this->normalizeList($niceHave);

        $totalSkills = count($mustHave) + count($niceHave);

        if ($totalSkills === 0) {
            return ['score' => 25, 'percent' => 50, 'status' => 'skipped', 'missing' => []]; // Neutral score if no requirements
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
        $jobCategories = $job->categories->pluck('id')->toArray();
        $resumeCategories = $resume->job_category_ids ?? [];

        if (empty($jobCategories) || empty($resumeCategories)) {
            return [
                'passed' => true,
                'status' => 'skipped',
                'message' => 'No categories specified to check against.',
            ];
        }

        $overlap = array_intersect($jobCategories, $resumeCategories);
        
        if (empty($overlap)) {
            return [
                'passed' => false,
                'status' => 'gap',
                'message' => 'Category Mismatch: Candidate background does not align with the job categories.',
            ];
        }

        return [
            'passed' => true,
            'status' => 'match',
            'message' => '',
        ];
    }
}
