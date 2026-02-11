<?php

namespace App\Handlers\Data;

use App\Contracts\DataHandlerInterface;
use App\Models\JobListing;
use App\Models\JobCategory;
use App\Models\JobIndustry;
use App\Models\WorkMode;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class JobHandler implements DataHandlerInterface
{
    public function getName(): string
    {
        return "Job Listings";
    }

    public function getDescription(): string
    {
        return "Export and import job postings, descriptions, and requirements.";
    }

    public function getHeaders(): array
    {
        return [
            'id' => 'Job ID (Leave empty for new)',
            'title' => 'Job Title',
            'company' => 'Company Name',
            'location' => 'Location',
            'category' => 'Category',
            'industry' => 'Industry',
            'work_mode' => 'Work Mode',
            'salary_min' => 'Min Salary',
            'salary_max' => 'Max Salary',
            'description' => 'Description (HTML)',
            'status' => 'Status (published, draft, closed)'
        ];
    }

    public function validate(array $row): ?array
    {
        $errors = [];
        if (empty($row['title'])) $errors[] = "Job Title is required.";
        if (empty($row['company'])) {
            $errors[] = "Company Name is required.";
        } else {
            $employerExists = User::where('company_name', $row['company'])
                                  ->orWhere('name', $row['company'])
                                  ->exists();
            if (!$employerExists) {
                $errors[] = "Employer '{$row['company']}' not found in the system.";
            }
        }
        
        if (empty($row['category'])) $errors[] = "Category is required.";
        
        if (!empty($row['salary_min']) && !is_numeric($row['salary_min'])) {
            $errors[] = "Min Salary must be numeric.";
        }
        if (!empty($row['salary_max']) && !is_numeric($row['salary_max'])) {
            $errors[] = "Max Salary must be numeric.";
        }

        return empty($errors) ? null : $errors;
    }

    public function export(Collection $data): array
    {
        return $data->map(function ($job) {
            return [
                'id' => $job->id,
                'title' => $job->title,
                'company' => $job->employer->company_name ?? $job->employer->name ?? 'Unknown',
                'location' => $job->location,
                'category' => $job->categories->first()->name ?? '',
                'industry' => $job->industry->name ?? '',
                'work_mode' => $job->workMode->name ?? '',
                'salary_min' => $job->salary_min,
                'salary_max' => $job->salary_max,
                'description' => $job->description,
                'status' => $job->status,
            ];
        })->toArray();
    }

    public function import(array $row, bool $isDryRun = false): void
    {
        $category = JobCategory::firstOrCreate(
            ['name' => $row['category']],
            ['slug' => Str::slug($row['category'])]
        );
        
        $industry = JobIndustry::firstOrCreate(
            ['name' => $row['industry']],
            ['slug' => Str::slug($row['industry'])]
        );
        
        $workMode = WorkMode::firstOrCreate(['name' => $row['work_mode']]);

        $employer = User::where('company_name', $row['company'])
                        ->orWhere('name', $row['company'])
                        ->first();

        $data = [
            'employer_id' => $employer?->id,
            'title' => $row['title'],
            'location' => $row['location'],
            'job_industry_id' => $industry->id,
            'work_mode_id' => $workMode->id,
            'salary_min' => $row['salary_min'],
            'salary_max' => $row['salary_max'],
            'description' => $row['description'],
            'status' => $row['status'] ?? 'active',
            // Slug will be handled by model boot method if missing
        ];

        if (!empty($row['id'])) {
            $job = JobListing::updateOrCreate(['id' => $row['id']], $data);
        } else {
            // Match by title and employer
            $job = JobListing::updateOrCreate([
                'title' => $row['title'], 
                'employer_id' => $employer?->id
            ], $data);
        }

        // Sync category many-to-many
        if ($job && $category) {
            $job->categories()->sync([$category->id]);
        }
    }
}
