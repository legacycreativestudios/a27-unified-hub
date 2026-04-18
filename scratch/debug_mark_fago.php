<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use App\Models\JobListing;
use App\Models\JobApplication;

echo "--- User Search ('mark', 'fago') ---\n";
$users = User::whereRaw('LOWER(name) LIKE ?', ['%mark%'])
    ->orWhereRaw('LOWER(company_name) LIKE ?', ['%mark%'])
    ->orWhereRaw('LOWER(name) LIKE ?', ['%fago%'])
    ->get(['id', 'name', 'company_name', 'role']);
foreach($users as $user) {
    echo "ID: {$user->id} | Name: {$user->name} | Company: {$user->company_name} | Role: {$user->role}\n";
}

echo "\n--- Job Search ('mark', 'fago') ---\n";
$jobs = JobListing::whereRaw('LOWER(title) LIKE ?', ['%mark%'])
    ->orWhereRaw('LOWER(title) LIKE ?', ['%fago%'])
    ->get(['id', 'title', 'employer_id']);
foreach($jobs as $job) {
    echo "ID: {$job->id} | Title: {$job->title} | Employer ID: {$job->employer_id}\n";
}

echo "\n--- Application Search ('mark', 'fago') ---\n";
$apps = JobApplication::whereHas('applicant', function($q) {
        $q->whereRaw('LOWER(name) LIKE ?', ['%fago%'])
          ->orWhereRaw('LOWER(name) LIKE ?', ['%mark%']);
    })
    ->orWhereHas('job', function($q) {
        $q->whereRaw('LOWER(title) LIKE ?', ['%fago%'])
          ->orWhereRaw('LOWER(title) LIKE ?', ['%mark%']);
    })
    ->with(['applicant:id,name', 'job:id,title'])
    ->get();
foreach($apps as $app) {
    echo "ID: {$app->id} | Applicant: " . ($app->applicant->name ?? 'N/A') . " | Job: " . ($app->job->title ?? 'N/A') . "\n";
}
