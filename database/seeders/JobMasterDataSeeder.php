<?php

namespace Database\Seeders;

use App\Models\EducationLevel;
use App\Models\EmploymentType;
use App\Models\ExperienceLevel;
use App\Models\JobCategory;
use App\Models\JobIndustry;
use App\Models\JobRole;
use App\Models\Skill;
use App\Models\WorkMode;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class JobMasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(SeoSettingsSeeder::class);

        // 0. Job Categories (Standard functional groupings)
        $categories = [
            'Software Development', 'Data Science & Analytics', 'IT Infrastructure & DevOps',
            'Cybersecurity', 'Product Management', 'UI/UX & Product Design',
            'Graphic Design & Multimedia', 'Content Writing & Copywriting', 'Video Production & Photography',
            'Marketing & Advertising', 'Sales & Business Development', 'Finance & Accounting',
            'Human Resources & Recruitment', 'Administrative & Office Support', 'Customer Service & Success',
            'Legal & Compliance', 'Engineering', 'Education & Training', 'Project & Program Management',
            'Healthcare & Medical', 'Logistics, Supply Chain & Warehouse', 'Hospitality & Tourism',
            'Construction & Skilled Trades', 'Real Estate', 'Manufacturing & Production', 'Security & Safety',
        ];

        foreach ($categories as $name) {
            JobCategory::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'is_active' => true]
            );
        }

        // 1. Job Industries
        $industries = [
            'Technology', 'Finance & Banking', 'Healthcare', 'Education', 'Media & Entertainment',
            'Construction', 'Manufacturing', 'Retail & E-commerce', 'Logistics & Transportation',
            'Hospitality & Tourism', 'Telecommunications', 'Energy & Utilities', 'Agriculture',
            'Real Estate', 'Legal Services', 'Government & Public Sector', 'Non-Profit & NGOs',
            'Automotive', 'Fashion & Lifestyle', 'Sports & Fitness', 'Security Services',
        ];

        foreach ($industries as $name) {
            JobIndustry::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'is_active' => true]
            );
        }

        // 2. Job Roles / Functions
        // Note: For simplicity, we are not strictly linking roles to limited industries yet,
        // as many roles (like Accountant) exist in all industries.
        $roles = [
            'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Mobile App Developer', 'DevOps Engineer',
            'UI/UX Designer', 'Graphic Designer', 'Product Designer', 'Product Manager', 'Project Manager',
            'Scrum Master', 'Digital Marketer', 'SEO Specialist', 'Content Writer', 'Social Media Manager',
            'Sales Executive', 'Business Development Manager', 'Account Manager', 'Customer Support Agent',
            'Customer Success Manager', 'HR Officer', 'HR Manager', 'Recruitment Officer', 'Finance Officer',
            'Accountant', 'Auditor', 'Operations Manager', 'Administrative Officer', 'Data Analyst', 'Data Scientist',
            'Business Analyst', 'Machine Operator', 'Electrical Engineer', 'Mechanical Engineer', 'Civil Engineer',
            'Site Supervisor', 'Quality Assurance Engineer', 'IT Support Officer', 'Network Engineer',
            'Cybersecurity Analyst', 'Legal Officer', 'Compliance Manager', 'Medical Doctor', 'Nurse', 'Pharmacist',
            'Lab Technician', 'Teacher', 'Lecturer', 'Instructor', 'Logistics Officer', 'Supply Chain Manager',
            'Warehouse Supervisor', 'Procurement Officer', 'Security Officer', 'Facility Manager',
        ];

        foreach ($roles as $name) {
            JobRole::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'is_active' => true]
            );
        }

        // 3. Skills
        $skillSets = [
            'technical' => [
                'JavaScript', 'TypeScript', 'React', 'Vue.js', 'Angular', 'Node.js', 'Laravel', 'PHP',
                'Python', 'Django', 'Java', 'Spring Boot', 'C#', '.NET', 'SQL', 'PostgreSQL', 'MySQL',
                'MongoDB', 'REST APIs', 'GraphQL', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud',
                'Linux', 'CI/CD', 'Git',
            ],
            'design' => [
                'Figma', 'Adobe XD', 'Photoshop', 'Illustrator', 'InDesign', 'After Effects',
                'Premiere Pro', 'Motion Design', 'Brand Design', 'UI Design', 'UX Research',
                'Wireframing', 'Prototyping',
            ],
            'business' => [
                'Digital Marketing', 'SEO', 'SEM', 'Email Marketing', 'Content Strategy', 'Copywriting',
                'Market Research', 'Sales Strategy', 'Lead Generation', 'CRM Management', 'Negotiation',
                'Customer Relationship Management',
            ],
            'soft' => [
                'Communication', 'Leadership', 'Problem Solving', 'Critical Thinking', 'Time Management',
                'Team Collaboration', 'Adaptability', 'Decision Making', 'Conflict Resolution', 'Presentation Skills',
            ],
        ];

        foreach ($skillSets as $type => $skills) {
            foreach ($skills as $name) {
                Skill::firstOrCreate(
                    ['slug' => Str::slug($name)],
                    ['name' => $name, 'type' => $type, 'is_active' => true]
                );
            }
        }

        // 4. Employment Types
        $employmentTypes = ['Full Time', 'Part Time', 'Contract', 'Freelance', 'Internship', 'Temporary'];
        foreach ($employmentTypes as $name) {
            EmploymentType::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'is_active' => true]
            );
        }

        // 5. Work Modes
        $workModes = ['On-site', 'Remote', 'Hybrid'];
        foreach ($workModes as $name) {
            WorkMode::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'is_active' => true]
            );
        }

        // 6. Education Levels
        $educationLevels = [
            'No Formal Education', 'Secondary School', 'Diploma', 'Associate Degree',
            'Bachelor\'s Degree', 'Master\'s Degree', 'Doctorate', 'Professional Certification',
        ];
        foreach ($educationLevels as $index => $name) {
            EducationLevel::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'sort_order' => $index, 'is_active' => true]
            );
        }

        // 7. Experience Levels
        // Converting user's "Years" list to ranges for better logic
        $experienceLevels = [
            ['name' => 'No Experience', 'min' => 0, 'max' => 0],
            ['name' => 'Less than 1 Year', 'min' => 0, 'max' => 1],
            ['name' => '1-2 Years', 'min' => 1, 'max' => 2],
            ['name' => '3-5 Years', 'min' => 3, 'max' => 5],
            ['name' => '5-10 Years', 'min' => 5, 'max' => 10],
            ['name' => '10+ Years', 'min' => 10, 'max' => null],
        ];

        foreach ($experienceLevels as $index => $level) {
            ExperienceLevel::firstOrCreate(
                ['slug' => Str::slug($level['name'])],
                [
                    'name' => $level['name'],
                    'years_min' => $level['min'],
                    'years_max' => $level['max'],
                    'sort_order' => $index,
                    'is_active' => true,
                ]
            );
        }
    }
}
