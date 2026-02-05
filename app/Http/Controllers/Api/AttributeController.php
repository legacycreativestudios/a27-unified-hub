<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\Skill;
use App\Models\JobIndustry;
use App\Models\JobRole;
use App\Models\EmploymentType;
use App\Models\WorkMode;
use App\Models\EducationLevel;
use App\Models\ExperienceLevel;
use App\Models\JobCategory;
use App\Models\JobBenefit;

class AttributeController extends Controller
{
    /**
     * Get list of attributes by type
     * Publicly accessible (or protected by auth:sanctum if preferred, usually public is fine for these lists)
     */
    public function index(Request $request, string $type): JsonResponse
    {
        $model = $this->getModelByType($type);
        if (!$model) {
            return response()->json(['message' => 'Invalid type'], 400);
        }

        $query = $model::query()->where('is_active', true);

        if ($request->filled('search')) {
            $query->where('name', 'like', "%{$request->search}%");
        }
        
        // Sorting: Education and Experience have sort_order
        if (in_array($type, ['education-levels', 'experience-levels', 'categories'])) {
            $query->orderBy('sort_order');
        } else {
            $query->orderBy('name');
        }

        return response()->json($query->get());
    }

    private function getModelByType(string $type): ?string
    {
        return match ($type) {
            'skills' => Skill::class,
            'industries' => JobIndustry::class,
            'roles' => JobRole::class,
            'employment-types' => EmploymentType::class,
            'work-modes' => WorkMode::class,
            'education-levels' => EducationLevel::class,
            'experience-levels' => ExperienceLevel::class,
            'categories' => JobCategory::class,
            'benefits' => JobBenefit::class,
            default => null,
        };
    }
}
