<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resume;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ResumeController extends Controller
{
    /**
     * Display a listing of the user's resumes.
     */
    public function index()
    {
        $resumes = Auth::user()->resumes()->orderByDesc('updated_at')->get();

        return response()->json($resumes);
    }

    /**
     * Store a newly created resume in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'bio' => 'nullable|string',
            'skills' => 'nullable|array',
            'experience' => 'nullable|array',
            'education' => 'nullable|array',
            'social_links' => 'nullable|array',
            'preferred_job_type' => 'nullable|array',
            'experience_level' => 'nullable|string',
            'education_level' => 'nullable|array',
            'is_primary' => 'boolean',
            'job_industry_id' => 'nullable|integer|exists:job_industries,id',
            'job_category_ids' => 'nullable|array',
            'job_category_ids.*' => 'exists:job_categories,id',
        ]);

        $resume = Auth::user()->resumes()->create($validated);

        if ($request->is_primary) {
            // Unset other primary resumes
            Auth::user()->resumes()->where('id', '!=', $resume->id)->update(['is_primary' => false]);
        }

        return response()->json($resume, 201);
    }

    /**
     * Display the specified resume.
     */
    public function show($id)
    {
        $resume = Auth::user()->resumes()->findOrFail($id);

        return response()->json($resume);
    }

    /**
     * Update the specified resume in storage.
     */
    public function update(Request $request, $id)
    {
        $resume = Auth::user()->resumes()->findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'bio' => 'nullable|string',
            'skills' => 'nullable|array',
            'experience' => 'nullable|array',
            'education' => 'nullable|array',
            'social_links' => 'nullable|array',
            'preferred_job_type' => 'nullable|array',
            'experience_level' => 'nullable|string',
            'education_level' => 'nullable|array',
            'is_primary' => 'boolean',
            'job_industry_id' => 'nullable|integer|exists:job_industries,id',
            'job_category_ids' => 'nullable|array',
            'job_category_ids.*' => 'exists:job_categories,id',
        ]);

        $resume->update($validated);

        if ($request->is_primary) {
            Auth::user()->resumes()->where('id', '!=', $resume->id)->update(['is_primary' => false]);
        }

        return response()->json($resume);
    }

    /**
     * Remove the specified resume from storage.
     */
    public function destroy($id)
    {
        $resume = Auth::user()->resumes()->findOrFail($id);
        $resume->delete();

        return response()->json(['message' => 'Resume deleted successfully']);
    }
}
