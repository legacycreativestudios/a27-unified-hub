<?php

namespace App\Handlers\Data;

use App\Contracts\DataHandlerInterface;
use App\Models\JobApplication;
use Illuminate\Support\Collection;

class ApplicationHandler implements DataHandlerInterface
{
    public function getName(): string
    {
        return 'Job Applications';
    }

    public function getDescription(): string
    {
        return 'Export application data for external analysis or reporting.';
    }

    public function getHeaders(): array
    {
        return [
            'id' => 'Application ID',
            'candidate_name' => 'Candidate Name',
            'candidate_email' => 'Candidate Email',
            'job_title' => 'Applied For',
            'status' => 'Status',
            'applied_at' => 'Applied At',
            'match_score' => 'Match Score (%)',
        ];
    }

    public function validate(array $row): ?array
    {
        $errors = [];
        if (empty($row['id'])) {
            $errors[] = 'Application ID is required for updates.';
        }
        if (empty($row['status'])) {
            $errors[] = 'Status is required.';
        }

        return empty($errors) ? null : $errors;
    }

    public function export(Collection $data): array
    {
        return $data->map(function ($app) {
            return [
                'id' => $app->id,
                'candidate_name' => $app->user->name ?? 'Unknown',
                'candidate_email' => $app->user->email ?? 'N/A',
                'job_title' => $app->job->title ?? 'Deleted Job',
                'status' => $app->status,
                'applied_at' => $app->created_at->format('Y-m-d H:i:s'),
                'match_score' => $app->match_score,
            ];
        })->toArray();
    }

    public function import(array $row, bool $isDryRun = false): void
    {
        // Applications are generally read-only for import via CSV to maintain data integrity
        // but we can support status updates.
        if (! empty($row['id'])) {
            $app = JobApplication::find($row['id']);
            if ($app) {
                $app->update(['status' => $row['status']]);
            }
        }
    }
}
