<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobListing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SavedJobController extends Controller
{
    /**
     * Get all saved jobs for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $savedJobs = $user->savedJobs()
            ->with(['employer:id,name,company_name,avatar'])
            ->latest('saved_jobs.created_at')
            ->paginate(20);

        return response()->json($savedJobs);
    }

    /**
     * Toggle saved status for a job.
     */
    public function toggle(Request $request, JobListing $job): JsonResponse
    {
        try {
            $user = $request->user();
            $toggled = $user->savedJobs()->toggle($job->id);

            $isSaved = count($toggled['attached']) > 0;

            return response()->json([
                'saved' => $isSaved,
                'message' => $isSaved ? 'Job saved successfully' : 'Job removed from saved list',
            ]);
        } catch (\Exception $e) {
            \Log::error('SavedJob Toggle Error: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'job_id' => $job->id,
            ]);

            return response()->json([
                'message' => 'An error occurred while updating saved jobs. Please try again.',
            ], 500);
        }
    }

    /**
     * Check if a job is saved.
     */
    public function check(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();
        $isSaved = $user->savedJobs()->where('job_listing_id', $job->id)->exists();

        return response()->json(['saved' => $isSaved]);
    }
}
