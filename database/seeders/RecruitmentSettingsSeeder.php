<?php

namespace Database\Seeders;

use App\Models\RecruitmentSetting;
use Illuminate\Database\Seeder;

class RecruitmentSettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            // Vetting Weights (Total 100)
            [
                'key' => 'vetting_weight_role_relevance',
                'value' => '30',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Role & Work History Relevance Weight (%)',
                'description' => 'Percentage assigned to matching past work history and CV content against job role.',
            ],
            [
                'key' => 'vetting_weight_skills',
                'value' => '20',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Skills Weight (%)',
                'description' => 'Percentage of total score assigned to Skill matching.',
            ],
            [
                'key' => 'vetting_weight_experience',
                'value' => '15',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Experience Level Weight (%)',
                'description' => 'Percentage assigned to seniority level and tenure length.',
            ],
            [
                'key' => 'vetting_weight_industry',
                'value' => '15',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Industry Weight (%)',
                'description' => 'Percentage of total score assigned to Industry/Sector match.',
            ],
            [
                'key' => 'vetting_weight_education',
                'value' => '10',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Education Weight (%)',
                'description' => 'Percentage of total score assigned to Education Level match.',
            ],
            [
                'key' => 'vetting_weight_job_type',
                'value' => '5',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Job Type Weight (%)',
                'description' => 'Percentage of total score assigned to Job Type preference match.',
            ],
            [
                'key' => 'vetting_weight_location',
                'value' => '5',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Location Weight (%)',
                'description' => 'Percentage assigned to Location match (ignored for Remote jobs).',
            ],

            // Thresholds & Options
            [
                'key' => 'vetting_score_threshold',
                'value' => '70',
                'type' => 'integer',
                'group' => 'vetting',
                'label' => 'Passing Score Threshold',
                'description' => 'Minimum score required to be considered a "Good Match".',
            ],
            [
                'key' => 'vetting_skills_strict_mode',
                'value' => '0',
                'type' => 'boolean',
                'group' => 'vetting',
                'label' => 'Strict Skills Mode',
                'description' => 'If enabled, checks for "Must Have" skills rigidly.',
            ],
            // Discovery Settings
            [
                'key' => 'discovery_min_word_length',
                'value' => '4',
                'type' => 'integer',
                'group' => 'discovery',
                'label' => 'Minimum Keyword Length',
                'description' => 'Length of words to extract from titles/bios for matching.',
            ],
            [
                'key' => 'discovery_max_keywords',
                'value' => '15',
                'type' => 'integer',
                'group' => 'discovery',
                'label' => 'Max Keywords per Search',
                'description' => 'Maximum number of keywords to use in the discovery query.',
            ],
            [
                'key' => 'discovery_pool_size_employer',
                'value' => '30',
                'type' => 'integer',
                'group' => 'discovery',
                'label' => 'Employer Match Pool Size',
                'description' => 'Number of potential candidates to vet for a job.',
            ],
            [
                'key' => 'discovery_pool_size_candidate',
                'value' => '12',
                'type' => 'integer',
                'group' => 'discovery',
                'label' => 'Candidate Recommendation Pool Size',
                'description' => 'Number of jobs to recommend to a candidate.',
            ],
            [
                'key' => 'discovery_enable_cv_search',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'discovery',
                'label' => 'Enable CV Builder Search',
                'description' => 'Include Work Experience and Education in matching search.',
            ],
            [
                'key' => 'discovery_min_score',
                'value' => '50',
                'type' => 'integer',
                'group' => 'discovery',
                'label' => 'Minimum Match Score',
                'description' => 'Candidates below this score will be hidden from Talent Match.',
            ],
            [
                'key' => 'discovery_enable_title_keywords',
                'value' => '1',
                'type' => 'boolean',
                'group' => 'discovery',
                'label' => 'Enable Title Keyword Search',
                'description' => 'Extract discovery keywords from Job/Resume titles.',
            ],
            [
                'key' => 'recruitment.commission_rate',
                'value' => '50',
                'type' => 'integer',
                'group' => 'finance',
                'label' => 'Recruitment Commission Rate (%)',
                'description' => 'Percentage of offered salary charged as commission upon hiring.',
            ],
        ];

        foreach ($settings as $setting) {
            RecruitmentSetting::firstOrCreate(
                ['key' => $setting['key']],
                $setting
            );
        }
    }
}
