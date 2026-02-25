<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreJobRequest;
use App\Http\Requests\UpdateJobRequest;
use App\Models\JobCategory;
use App\Models\JobListing;
use App\Models\Media;
use App\Models\JobApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use App\Traits\LogsRecruitmentActivity;
use App\Models\JobReport;
use App\Notifications\SystemNotification;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class JobController extends Controller
{
    use LogsRecruitmentActivity;
    use AuthorizesRequests;
    /**
     * List all active job listings (public)
     */
    public function index(Request $request): JsonResponse
    {
        $query = JobListing::with(['employer:id,name,company_name,avatar', 'categories:id,name,slug', 'benefits:id,name'])
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('expires_at')
                  ->orWhere('expires_at', '>', now());
            });

        // Filters
        if ($request->filled('category')) {
            $query->whereHas('categories', fn($q) => $q->where('slug', $request->category));
        }

        if ($request->filled('job_type')) {
            $query->where('job_type', $request->job_type);
        }

        if ($request->filled('experience_level')) {
            $query->where('experience_level', $request->experience_level);
        }

        if ($request->filled('location')) {
            $query->where(function($q) use ($request) {
                $q->where('location', 'like', "%{$request->location}%")
                  ->orWhere('city', 'like', "%{$request->location}%")
                  ->orWhere('state', 'like', "%{$request->location}%");
            });
        }

        if ($request->filled('salary_min')) {
            $query->where('salary_min', '>=', $request->salary_min);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Sorting — featured status never affects sort order on the public board
        $sortBy = $request->get('sort', 'latest');
        if ($sortBy === 'salary_high') {
            $query->orderByDesc('salary_max')->orderByDesc('created_at');
        } elseif ($sortBy === 'salary_low') {
            $query->orderBy('salary_min')->orderByDesc('created_at');
        } else {
            // Default: strictly latest first — is_featured has no influence
            $query->orderByDesc('created_at')->orderByDesc('id');
        }

        // \Illuminate\Support\Facades\Log::info('SQL: ' . $query->toSql());
        // \Illuminate\Support\Facades\Log::info('Bindings: ' . json_encode($query->getBindings()));

        $jobs = $query->paginate($request->get('per_page', 20));

        // PRIVACY: Redact for public list
        $user = auth('sanctum')->user();
        
        $jobs->getCollection()->transform(function ($job) use ($user) {
            $isOwnerOrAdmin = $user && ($user->id === $job->employer_id || $user->isAdmin());
            
            // Attach application status for authenticated users
            if ($user) {
                 $application = \App\Models\JobApplication::where('applicant_id', $user->id)
                    ->where('job_id', $job->id)
                    ->select('id', 'status')
                    ->first();
                 
                 if ($application) {
                     $job->setRelation('current_application', $application);
                 }
            }

            if (!$isOwnerOrAdmin && $job->employer) {
                // Check if we should reveal for detailed view? No, this is list view.
                // Consistent privacy:
                $job->employer->name = 'Confidential Employer';
                $job->employer->company_name = 'Confidential Company';
                $job->employer->avatar = null;
                $job->employer->email = null;
            }
            return $job;
        });

        return response()->json($jobs);
    }

    /**
     * Get job categories
     */
    public function categories(): JsonResponse
    {
        $categories = JobCategory::where('is_active', true)
            ->withCount(['jobs' => fn($q) => $q->where('status', 'active')])
            ->orderBy('sort_order')
            ->get();

        return response()->json($categories);
    }

    /**
     * Show single job
     */
    public function show(Request $request, string $identifier): JsonResponse
    {
        $job = JobListing::where('id', $identifier)
            ->orWhere('slug', $identifier)
            ->firstOrFail();

        $user = auth('sanctum')->user();
        $isManagement = $user && ($user->isAdmin() || $user->isStaff() || $user->id === $job->employer_id);

        // Access Control for Drafts (Admins/Staff can only see Company Drafts)
        if ($job->status === 'draft') {
            $isOwner = $user && $user->id === $job->employer_id;
            $isManagementDraft = $job->isManagementJob();
            
            // Allow if Owner OR (Management AND it's a Management Job)
            $canSeeDraft = $isOwner || (($user && ($user->isAdmin() || $user->isStaff())) && $isManagementDraft);
            
            if (!$canSeeDraft) {
                return response()->json(['message' => 'Unauthorized to view this draft'], 403);
            }
        }
        
        if (!$isManagement && $job->status === 'active') {
            $job->incrementViews();
        }

        $job->load([
            'employer',
            'employer.profile',
            'categories',
            'benefits',
            'educationLevels',
        ]);

        if ($user = $request->user()) {
            $application = $job->applications()->where('applicant_id', $user->id)->first();
            if ($application) {
                $job->setRelation('current_application', $application);
            }
        }

        // Suspended Check - Only Admin/Owner sees raw data, others see limited "Notice"
        if ($job->status === 'suspended' && !$isManagement) {
            return response()->json([
                'job' => [
                    'id' => $job->id,
                    'title' => 'Job Suspended',
                    'status' => 'suspended',
                    'employer' => $job->employer ? ['company_name' => 'Confidential'] : null
                ]
            ]);
        }

        // PRIVACY: Redact Employer Identity for Applicants (Anonymous Jobs)
        if (!$isManagement) {
            if ($job->employer) {
                $job->employer->name = 'Confidential Employer';
                $job->employer->company_name = 'Confidential Company';
                $job->employer->email = null;
                $job->employer->avatar = null;
                // We keep ID so they can arguably "group" anonymous jobs, or should we hide that too? 
                // Hiding ID might break frontend consistency if it expects an ID. Let's keep ID but mask display.
            }
        }

        return response()->json([
            'job' => $job,
        ]);
    }

    /**
     * Get job insights (views, application stats)
     */
    public function insights(Request $request, JobListing $job): JsonResponse
    {
        $this->authorize('viewApplications', $job);

        // Load correct count
        $job->loadCount('applications');

        $stats = [
            'views' => $job->views_count,
            'total_applications' => $job->applications_count,
            'status_breakdown' => $job->applications()->select('status', DB::raw('count(*) as total'))->groupBy('status')->pluck('total', 'status'),
            'recent_applicants' => $job->applications()->with('applicant:id,name,email,avatar')->latest()->take(5)->get(),
        ];

        return response()->json($stats);
    }

    /**
     * Find suitable candidates for a job
     */
    public function matches(Request $request, JobListing $job): JsonResponse
    {
        $this->authorize('update', $job); // Only owner/admin

        $vettingService = app(\App\Services\VettingService::class);
        
        // Load Settings
        $maxKeywords = \App\Models\RecruitmentSetting::getValue('discovery_max_keywords', 25);
        $poolSize = \App\Models\RecruitmentSetting::getValue('discovery_pool_size_employer', 50);
        $enableTitleDiscovery = \App\Models\RecruitmentSetting::getValue('discovery_enable_title_keywords', true);
        $enableCVDiscovery = \App\Models\RecruitmentSetting::getValue('discovery_enable_cv_search', true);
        $minScore = \App\Models\RecruitmentSetting::getValue('discovery_min_score', 50);

        // 1. Extract Keywords from Job (Mirroring recommended() logic)
        $criteria = $job->screening_criteria ?? [];
        $jobKeywords = array_merge(
            $criteria['must_have_skills'] ?? [],
            $criteria['nice_to_have_skills'] ?? [],
            $criteria['skills'] ?? []
        );

        // Add Category keywords
        $job->loadMissing('categories');
        foreach ($job->categories as $cat) {
            $jobKeywords[] = $cat->name;
        }

        // Add Title & Description keywords - Lowered threshold to 2
        if ($enableTitleDiscovery) {
            $textToScan = $job->title . ' ' . $job->description . ' ' . ($job->requirements ?? '');
            $words = explode(' ', str_replace(['/', '&', '-', ',', '.', '(', ')'], ' ', strip_tags($textToScan)));
            foreach ($words as $word) {
                $word = trim($word);
                if (strlen($word) > 1) $jobKeywords[] = $word;
            }
        }

        $jobKeywords = array_unique(array_filter(array_map('trim', $jobKeywords)));
        $jobExp = $job->experience_level;

        // 2. Query Potential Candidates
        $potentialCandidates = \App\Models\Resume::with('user:id,name,email,avatar', 'user.profile')
            ->where('resumes.user_id', '!=', $request->user()->id) // Don't match self
            ->whereNotIn('resumes.user_id', function($query) use ($job) {
                $query->select('applicant_id')
                    ->from('job_applications')
                    ->where('job_id', $job->id);
            })
            ->where(function($query) use ($jobKeywords, $jobExp, $enableCVDiscovery, $job) {
                if (!empty($jobKeywords)) {
                    foreach (array_slice($jobKeywords, 0, 20) as $keyword) {
                        $query->orWhereJsonContains('skills', $keyword)
                              ->orWhere('resumes.title', 'like', "%{$keyword}%")
                              ->orWhere('resumes.bio', 'like', "%{$keyword}%");

                        if ($enableCVDiscovery) {
                            $query->orWhereRaw("LOWER(cv_content) LIKE ?", ["%".strtolower($keyword)."%"])
                                  ->orWhereRaw("LOWER(experience) LIKE ?", ["%".strtolower($keyword)."%"])
                                  ->orWhereRaw("LOWER(education) LIKE ?", ["%".strtolower($keyword)."%"]);
                        }
                    }
                }
                
                // Experience level match
                if ($jobExp) {
                    $query->orWhere('experience_level', $jobExp);
                }

                // Job Type preference match
                if ($job->job_type) {
                    $query->orWhereJsonContains('preferred_job_type', $job->job_type);
                }
            })
            ->select('resumes.*')
            ->join('users', 'resumes.user_id', '=', 'users.id')
            ->orderBy('resumes.is_primary', 'desc')
            ->orderBy('resumes.created_at', 'desc')
            ->limit(150) // Larger pool for unique user filtering
            ->get()
            ->unique('user_id')
            ->take($poolSize);

        // 3. Score and Sort
        $matches = $potentialCandidates->map(function($resume) use ($job, $vettingService) {
            $analysis = $vettingService->analyzeApplication($job, $resume);
            return [
                'user' => $resume->user,
                'resume_id' => $resume->id,
                'score' => $analysis['score'],
                'skill_match_percent' => $analysis['skill_match_percent'] ?? 0,
                'flags' => $analysis['flags'] ?? [],
            ];
        })
        ->filter(fn($match) => $match['score'] >= $minScore)
        ->sortByDesc('score')
        ->values();

        return response()->json($matches);
    }

    /**
     * List jobs posted by the authenticated employer
     */
    public function myJobs(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->isCompany() && !$user->isAdmin() && !$user->isStaff()) {
            return response()->json([
                'message' => 'Unauthorized access to job management',
            ], 403);
        }

        $query = JobListing::with('categories:id,name');

        if ($user->isAdmin() || $user->isStaff()) {
            // Unify Admin and Staff jobs for management
            $query->whereHas('employer', function($q) {
                $q->whereIn('role', ['admin', 'staff']);
            });
        } else {
            $query->where('employer_id', $user->id);
        }

        $jobs = $query->orderByDesc('created_at')
            ->paginate($request->get('per_page', 20));

        return response()->json($jobs);
    }

    /**
     * Create new job listing
     */
    public function store(StoreJobRequest $request): JsonResponse
    {
        $user = $request->user();
        
        // Check business verification for employers (Exclude Admin/Staff)
        $profile = $user->profile;
        if (!$user->isAdmin() && !$user->isStaff() && (!$profile || !$profile->isOrganizationComplete())) {
            return response()->json([
                'message' => 'Please complete your company profile before posting jobs.',
                'code' => 'INCOMPLETE_PROFILE'
            ], 403);
        }

        $isActive = ($request->input('status') !== 'draft');

        // Set Default Expiration (30 days) if not provided
        if ($isActive && !$request->filled('expires_at')) {
            $request->merge(['expires_at' => now()->addDays(30)]);
        }

        $validated = $request->validated();

        try {
            \Illuminate\Support\Facades\Log::info("JobController(Store): Starting submission for user {$user->id}");
            
            return DB::transaction(function () use ($request, $user, $validated, $isActive) {
                // Prepare job data
                $jobData = [
                    'employer_id' => $user->id,
                    'title' => $validated['title'],
                    'is_featured' => (bool) ($user->isAdmin() && $request->input('is_featured')),
                    'status' => ($isActive && ($user->isAdmin() || $user->isStaff())) ? 'active' : ($isActive ? 'pending' : 'draft'),
                    'published_at' => $isActive ? now() : null,
                    'expires_at' => $isActive ? ($validated['expires_at'] ?? now()->addDays(30)) : null,
                ];

                // Map optional fields from validated data
                $optionalFields = [
                    'excerpt', 'description', 'requirements', 'salary_min', 'salary_max',
                    'location', 'city', 'state', 'job_type', 'experience_level',
                    'screening_criteria', 'screening_questions'
                ];

                foreach ($optionalFields as $field) {
                    if (isset($validated[$field])) {
                         // Sanitize rich text fields
                         if (in_array($field, ['description', 'requirements'])) {
                             try {
                                 $jobData[$field] = clean($validated[$field]);
                             } catch (\Exception $e) {
                                 \Illuminate\Support\Facades\Log::warning("Purifier failed on {$field}: " . $e->getMessage());
                                 $jobData[$field] = $validated[$field]; // Fallback to uncleaned
                             }
                         } else {
                             $jobData[$field] = $validated[$field];
                         }
                    }
                }

                // Create job listing
                \Illuminate\Support\Facades\Log::debug("JobController(Store): Creating job record...");
                $job = JobListing::create($jobData);
                \Illuminate\Support\Facades\Log::info("JobController(Store): Job record created with ID: {$job->id}");

                // Handle Image
                if ($request->hasFile('featured_image')) {
                    \Illuminate\Support\Facades\Log::debug("JobController(Store): Processing featured_image file...");
                    $file = $request->file('featured_image');
                    $filename = \Illuminate\Support\Str::uuid() . '.' . $file->getClientOriginalExtension();
                    $path = "media/" . now()->format('Y/m') . "/{$filename}";
                    
                    try {
                        \Illuminate\Support\Facades\Storage::disk('public')->put($path, $file->get());
                    } catch (\Exception $e) {
                        \Illuminate\Support\Facades\Log::error("Storage::put failed: " . $e->getMessage());
                        throw $e;
                    }

                    // Create Media Record
                    $media = \App\Models\Media::create([
                        'user_id' => $user->id,
                        'filename' => $filename,
                        'original_name' => $file->getClientOriginalName(),
                        'path' => $path,
                        'disk' => 'public',
                        'mime_type' => $file->getMimeType(),
                        'size' => $file->getSize(),
                        'title' => $job->title . ' Featured Image',
                        'collection' => 'jobs',
                        'is_external' => false,
                    ]);

                    \Illuminate\Support\Facades\Log::info("JobController(Store): Media created. ID: {$media->id}, user_id: {$user->id}");

                    $job->update(['featured_image' => $path]);
                    
                    try {
                        $job->syncMedia([$media->id], 'featured_image');
                    } catch (\Exception $e) {
                        \Illuminate\Support\Facades\Log::error('Failed to sync media to job (syncMedia): ' . $e->getMessage());
                    }

                } elseif ($request->filled('featured_image_id')) {
                    $media = Media::find($request->featured_image_id);
                    if ($media) {
                        try {
                            $job->syncMedia([$media->id], 'featured_image');
                        } catch (\Exception $e) {
                            \Illuminate\Support\Facades\Log::error('Failed to sync media to job (from library): ' . $e->getMessage());
                        }
                        $path = $media->is_external ? $media->external_url : $media->path;
                        $job->update(['featured_image' => $path]);
                    }
                }

                // Sync relationships
                \Illuminate\Support\Facades\Log::debug("JobController(Store): Syncing relationships...");
                if (!empty($validated['category_ids'])) $job->categories()->sync($validated['category_ids']);
                if (!empty($validated['benefit_ids'])) $job->benefits()->sync($validated['benefit_ids']);
                if (!empty($validated['education_level_ids'])) $job->educationLevels()->sync($validated['education_level_ids']);
                
                $this->logActivity('job_posted', $job);

                // Notify Admins & Staff for Approval
                if ($job->status === 'pending') {
                    \Illuminate\Support\Facades\Log::info("JobController(Store): Sending pending notification...");
                    $moderators = \App\Models\User::where('role', 'admin')
                        ->orWhere('role', 'staff')
                        ->get();
                    
                    try {
                        \Illuminate\Support\Facades\Notification::send($moderators, new \App\Notifications\SystemNotification(
                            'New Job Requires Approval',
                            "{$user->company_name} posted '{$job->title}'",
                            'warning',
                            "/dashboard/staff/review/job/{$job->id}",
                            'file-text',
                            'jobs'
                        ));
                    } catch (\Exception $e) {
                        \Illuminate\Support\Facades\Log::error('Notification failure: ' . $e->getMessage());
                    }
                }

                return response()->json([
                    'message' => 'Job posted successfully',
                    'job' => $job->load(['categories', 'benefits']),
                ], 201);
            });
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::critical('Job submission CRITICAL failure: ' . $e->getMessage(), [
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'user_id' => auth()->id(),
                'request_data' => $request->all(),
                'trace' => array_slice($e->getTrace(), 0, 10)
            ]);
            
            return response()->json([
                'message' => 'An internal server error occurred while posting the job.',
                'debug' => config('app.debug') ? $e->getMessage() : null,
                'trace' => config('app.debug') ? $e->getTraceAsString() : null
            ], 500);
        }
    }

    /**
     * Update job listing
     */
    public function update(UpdateJobRequest $request, JobListing $job): JsonResponse
    {
        $user = $request->user();

        // Check ownership
        $this->authorize('update', $job);

        // Cannot edit closed jobs
        if ($job->status === 'closed') {
            return response()->json(['message' => 'Cannot edit closed jobs'], 400);
        }

        $validated = $request->validated();

        if (isset($validated['is_featured']) && !($user->isAdmin() || $user->role === 'staff')) {
            unset($validated['is_featured']);
        }

        // Sanitize rich text fields
        if (isset($validated['description'])) {
            $validated['description'] = clean($validated['description']);
        }
        if (isset($validated['requirements'])) {
            $validated['requirements'] = clean($validated['requirements']);
        }

        // Moderation: Force active status to pending for non-admins/non-staff
        $wasDraft = $job->status === 'draft';
        if (!($user->isAdmin() || $user->role === 'staff') && isset($validated['status']) && $validated['status'] === 'active') {
             $validated['status'] = 'pending';
             $validated['published_at'] = now();
             if (!$job->expires_at) {
                 $validated['expires_at'] = now()->addDays(30);
             }
        }

        return DB::transaction(function () use ($job, $validated, $request, $wasDraft, $user) {
            $job->update($validated);

            // Handle Image Update
            if ($request->hasFile('featured_image')) {
                // Delete old if exists
                if ($job->featured_image && Storage::disk('public')->exists($job->featured_image)) {
                    // Optional: Don't delete from disk if it's a media item used elsewhere? 
                    // For simplicity, we just delete the job's ref. If it was a media item, the media record remains but might point to deleted file if we aren't careful.
                    // Better approach: Just replace the job's featured_image path.
                    // Storage::disk('public')->delete($job->featured_image); 
                }

                $file = $request->file('featured_image');
                $filename = \Illuminate\Support\Str::uuid() . '.' . $file->getClientOriginalExtension();
                $path = "media/" . now()->format('Y/m') . "/{$filename}";
                
                \Illuminate\Support\Facades\Storage::disk('public')->put($path, file_get_contents($file));

                // Create Media Record
                $media = \App\Models\Media::create([
                    'user_id' => $user->id,
                    'filename' => $filename,
                    'original_name' => $file->getClientOriginalName(),
                    'path' => $path,
                    'disk' => 'public',
                    'mime_type' => $file->getMimeType(),
                    'size' => $file->getSize(),
                    'title' => $job->title . ' Featured Image',
                    'collection' => 'jobs',
                    'is_external' => false,
                ]);

                \Illuminate\Support\Facades\Log::info("JobController(Update): Media created. ID: {$media->id}, user_id: {$user->id}");

                $job->update(['featured_image' => $path]);
                
                try {
                    $job->syncMedia([$media->id], 'featured_image');
                } catch (\Exception $e) {
                    \Illuminate\Support\Facades\Log::error('Update Job: Failed to sync media: ' . $e->getMessage());
                }

            } elseif ($request->filled('featured_image_id')) {
                $media = Media::find($request->featured_image_id);
                if ($media) {
                    try {
                        $job->syncMedia([$media->id], 'featured_image');
                    } catch (\Exception $e) {
                        \Illuminate\Support\Facades\Log::error('Update Job: Failed to sync media (library): ' . $e->getMessage());
                    }
                    $path = $media->is_external ? $media->external_url : $media->path;
                    $job->update(['featured_image' => $path]);
                }
            }

            if (isset($validated['category_ids'])) {
                $job->categories()->sync($validated['category_ids']);
            }

            if (isset($validated['benefit_ids'])) {
                $job->benefits()->sync($validated['benefit_ids']);
            }

            if (isset($validated['education_level_ids'])) {
                $job->educationLevels()->sync($validated['education_level_ids']);
            }

            $job->load(['employer', 'categories', 'benefits', 'educationLevels']);

            // Notify Admins & Staff for Approval if status moved from draft to pending
            if ($wasDraft && $job->status === 'pending') {
                $moderators = \App\Models\User::where('role', 'admin')
                    ->orWhere('role', 'staff')
                    ->get();
                
                \Illuminate\Support\Facades\Notification::send($moderators, new \App\Notifications\SystemNotification(
                    'New Job Requires Approval',
                    "{$user->company_name} published '{$job->title}'",
                    'warning',
                    "/dashboard/staff/review/job/{$job->id}",
                    'file-text',
                    'jobs'
                ));
            }

            return response()->json([
                'message' => 'Job updated successfully',
                'job' => $job,
            ]);
        });
    }

    /**
     * Close job listing
     */
    public function close(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();

        $this->authorize('update', $job);

        $job->update(['status' => 'closed']);

        return response()->json([
            'message' => 'Job closed successfully',
        ]);
    }


    /**
     * Get recommended jobs based on user profile/skills
     */
    public function recommended(Request $request): JsonResponse
    {
        $user = $request->user();
        $resume = $user->resumes()->where('is_primary', true)->first();
        
        // Use VettingService for accurate scoring and ranking
        $vettingService = app(\App\Services\VettingService::class);

        // Exclude jobs already applied to
        $appliedJobIds = JobApplication::where('applicant_id', $user->id)->pluck('job_id');

        // Base query with common filters
        $baseQuery = JobListing::with(['employer:id,name,company_name,avatar', 'categories:id,name'])
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('expires_at')
                  ->orWhere('expires_at', '>', now());
            })
            ->whereNotIn('id', $appliedJobIds);

        $jobs = collect();

        // 1. Try Skill & Experience Matching if user has profile data
        if ($resume) {
            $skillQuery = clone $baseQuery;
            
            // Extract keywords from skills, experience, and education
            $userKeywords = $resume->skills ?? [];
            
            // Add words from bio/title/cv_content - LOWERED THRESHOLD to 2
            $textToScan = ($resume->title . ' ' . $resume->bio . ' ' . ($resume->cv_content ?? ''));
            $bioWords = explode(' ', str_replace(['/', '&', '-', ',', '.', '(', ')'], ' ', strip_tags($textToScan)));
            foreach ($bioWords as $word) {
                $word = trim($word);
                if (strlen($word) > 1) $userKeywords[] = $word;
            }

            // Add words from experience descriptions
            if (!empty($resume->experience)) {
                foreach ($resume->experience as $exp) {
                    $context = ($exp['role'] ?? '') . ' ' . ($exp['description'] ?? '');
                    $expWords = explode(' ', str_replace(['/', '&', '-', ','], ' ', $context));
                    foreach ($expWords as $word) {
                        $word = trim($word);
                        if (strlen($word) > 1) $userKeywords[] = $word;
                    }
                }
            }

            $userKeywords = array_unique(array_filter(array_map('trim', $userKeywords)));

            if (!empty($userKeywords)) {
                $skillQuery->where(function ($q) use ($userKeywords) {
                    foreach (array_slice($userKeywords, 0, 20) as $keyword) { 
                        $q->orWhere('title', 'like', "%{$keyword}%")
                          ->orWhere('description', 'like', "%{$keyword}%")
                          ->orWhereJsonContains('screening_criteria->skills', $keyword)
                          ->orWhereJsonContains('screening_criteria->must_have_skills', $keyword)
                          ->orWhereJsonContains('screening_criteria->nice_to_have_skills', $keyword);
                    }
                });
                
                $jobs = $skillQuery->take(15)->get(); // Get a pool for ranking
            }
        }

        // 2. Fallback to Random if no skill matches found
        if ($jobs->isEmpty()) {
             $jobs = $baseQuery->inRandomOrder()->take(6)->get();
        }

        // 3. Ultimate Fallback: If still empty (e.g. user applied to ALL active jobs), 
        // show random active jobs IGNORING the 'applied' filter.
        if ($jobs->isEmpty()) {
            $jobs = JobListing::with(['employer:id,name,company_name,avatar', 'categories:id,name'])
                ->where('status', 'active')
                ->where(function ($q) {
                    $q->whereNull('expires_at')
                      ->orWhere('expires_at', '>', now());
                })
                ->inRandomOrder()
                ->take(6)
                ->get();
        }

        // Apply scoring and strict filtering if user has a resume
        if ($resume) {
            $scoredJobs = $jobs->map(function($job) use ($resume, $vettingService) {
                $analysis = $vettingService->analyzeApplication($job, $resume);
                $job->match_score = $analysis['score'];
                $job->vetting_flags = $analysis['flags'] ?? [];
                return $job;
            });

            $highMatches = $scoredJobs->filter(fn($job) => ($job->match_score ?? 0) >= 50);

            // If we have high-quality matches, show them. 
            // Otherwise, show the basic recommendations without the DNA score badge.
            if ($highMatches->isNotEmpty()) {
                $jobs = $highMatches->sortByDesc('match_score')->values();
            } else {
                // Clear match scores to avoid showing low badges (e.g. 10%)
                $jobs = $jobs->map(function($job) {
                    $job->match_score = null;
                    return $job;
                })->values();
            }
        }

        return response()->json($jobs);
    }

    /**
     * Get featured jobs (for slider)
     */
    public function featured(Request $request): JsonResponse
    {
        $jobs = JobListing::with(['employer:id,name,company_name,avatar', 'categories:id,name'])
            ->where('status', 'active')
            ->where('is_featured', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')
                  ->orWhere('expires_at', '>', now());
            })
            ->latest()
            ->take(10)
            ->get();

        return response()->json($jobs);
    }

    /**
     * Delete job listing
     */
    public function destroy(Request $request, JobListing $job): JsonResponse
    {
        $this->authorize('delete', $job);
        
        $job->delete();

        return response()->json([
            'message' => 'Job deleted successfully',
        ]);
    }
    /**
     * Bulk action for employers (Close/Delete)
     */
    public function bulkAction(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $validated = $request->validate([
            'job_ids' => ['required', 'array'],
            'job_ids.*' => ['exists:job_listings,id'],
            'action' => ['required', 'in:close,delete'],
        ]);

        // Verify ownership for ALL passed IDs (Security check)
        $ownedJobIds = JobListing::whereIn('id', $validated['job_ids'])
            ->where('employer_id', $user->id)
            ->pluck('id')
            ->toArray();

        // If count mismatch, user tried to touch jobs they don't own
        if (count($ownedJobIds) !== count($validated['job_ids']) && !$user->isAdmin()) {
             return response()->json(['message' => 'Unauthorized access to some jobs'], 403);
        }

        $count = 0;
        if ($validated['action'] === 'close') {
            $count = JobListing::whereIn('id', $ownedJobIds)->update(['status' => 'closed']);
        } elseif ($validated['action'] === 'delete') {
            $count = JobListing::whereIn('id', $ownedJobIds)->delete();
        }

        return response()->json([
            'message' => "Bulk action '{$validated['action']}' completed on {$count} jobs",
        ]);
    }

    /**
     * Report a job listing
     */
    public function report(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();

        // Prevent spam reporting
        if (JobReport::where('job_id', $job->id)->where('user_id', $user->id)->exists()) {
            return response()->json(['message' => 'You have already reported this job'], 400);
        }

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:50'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        JobReport::create([
            'job_id' => $job->id,
            'user_id' => $user->id,
            'reason' => $validated['reason'],
            'description' => $validated['description'],
            'status' => 'pending'
        ]);

        return response()->json(['message' => 'Report submitted successfully']);
    }

    /**
     * Suspend a job listing (Admin Only)
     */
    public function suspend(Request $request, JobListing $job): JsonResponse
    {
        $user = $request->user();

        if (!$user->isAdmin()) {
            return response()->json(['message' => 'Unauthorized action'], 403);
        }

        $job->update(['status' => 'suspended']);

        // Notify Employer
        $job->load('employer');
        if ($job->employer) {
            $job->employer->notify(new SystemNotification(
                'Job Suspended',
                "Your job '{$job->title}' has been suspended due to reports. Please contact support.",
                'error',
                "/dashboard/recruitment/employer/jobs",
                'alert-triangle',
                'jobs'
            ));
        }

        return response()->json(['message' => 'Job suspended successfully']);
    }

    /**
     * Update internal notes (Admin Only)
     */
    public function updateInternalNotes(Request $request, JobListing $job): JsonResponse
    {
        $this->authorize('updateInternalNotes', $job);

        $validated = $request->validate([
            'internal_notes' => 'nullable|string'
        ]);

        $job->update(['internal_notes' => $validated['internal_notes']]);

        return response()->json(['message' => 'Internal notes updated successfully']);
    }

    /**
     * Invite a candidate to apply for a job
     */
    public function inviteCandidate(Request $request, \App\Models\User $user): JsonResponse
    {
        $employer = $request->user();
        $jobId = $request->input('job_id');
        
        $job = JobListing::findOrFail($jobId);
        
        // Verify Individual Ownership (Strict)
        // Even if Admin/Staff, you must be the personal poster of the job to invite candidates
        if ($job->employer_id !== $employer->id) {
            return response()->json(['message' => 'You can only invite candidates to jobs you personally posted.'], 403);
        }
        
        // Verify ownership (Moderation/Existence)
        $this->authorize('update', $job);
        
        // Check if already invited
        $existing = \App\Models\JobInvitation::where('job_id', $jobId)
            ->where('candidate_id', $user->id)
            ->where('status', 'pending')
            ->first();
            
        if ($existing) {
            return response()->json(['message' => 'Candidate has already been invited to this job'], 400);
        }

        // Persist Invitation
        \App\Models\JobInvitation::create([
            'job_id' => $job->id,
            'employer_id' => $employer->id,
            'candidate_id' => $user->id,
            'status' => 'pending'
        ]);
        
        // Send Notification
        $user->notifyNow(new \App\Notifications\SystemNotification(
            'Job Invitation',
            "{$employer->company_name} invited you to apply for '{$job->title}'",
            'success',
            "/dashboard/recruitment/invitations",
            'briefcase',
            'jobs'
        ));
        
        // Log Activity
        $this->logActivity('candidate_invited', $job, [
            'candidate_id' => $user->id,
            'candidate_name' => $user->name
        ]);

        return response()->json([
            'message' => 'Invitation sent successfully'
        ]);
    }
}
