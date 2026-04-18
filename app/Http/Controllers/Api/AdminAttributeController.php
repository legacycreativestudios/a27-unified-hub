<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EducationLevel;
use App\Models\EmploymentType;
use App\Models\ExperienceLevel;
use App\Models\JobBenefit;
use App\Models\JobCategory;
use App\Models\JobIndustry;
use App\Models\JobRole;
use App\Models\Skill;
use App\Models\WorkMode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminAttributeController extends Controller
{
    private function authorize(Request $request, bool $requireAdmin = true)
    {
        $user = $request->user();
        if (! $user) {
            abort(401);
        }

        $isAdmin = $user->isAdmin();
        $isStaff = $user->role === 'staff';

        if (! $isAdmin && ! $isStaff) {
            abort(403, 'Unauthorized');
        }

        if ($requireAdmin && ! $isAdmin) {
            abort(403, 'Unauthorized. Admin access required for this action.');
        }
    }

    public function index(Request $request, string $type): JsonResponse
    {
        $this->authorize($request, false); // Staff can view

        $model = $this->getModelByType($type);
        if (! $model) {
            return response()->json(['message' => 'Invalid type'], 400);
        }

        $query = $model::query();
        if ($request->filled('search')) {
            $query->where('name', 'like', "%{$request->search}%");
        }

        return response()->json($query->orderBy('name')->get());
    }

    public function store(Request $request, string $type): JsonResponse
    {
        $this->authorize($request, true); // Admin only

        $model = $this->getModelByType($type);
        if (! $model) {
            return response()->json(['message' => 'Invalid type'], 400);
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique($model->getTable(), 'name')
            ],
            'description' => 'sometimes|nullable|string',
            'icon' => 'sometimes|nullable|string',
            'type' => 'sometimes|string', // For skills
        ]);

        $data = [
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'is_active' => true,
        ];

        if (isset($validated['description'])) {
            $data['description'] = $validated['description'];
        }
        if (isset($validated['icon'])) {
            $data['icon'] = $validated['icon'];
        }
        if (isset($validated['type'])) {
            $data['type'] = $validated['type'];
        }

        $item = $model::create($data);

        return response()->json($item, 201);
    }

    public function update(Request $request, string $type, int $id): JsonResponse
    {
        $this->authorize($request, true); // Admin only

        $model = $this->getModelByType($type);
        if (! $model) {
            return response()->json(['message' => 'Invalid type'], 400);
        }

        $item = $model::findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique($model->getTable(), 'name')->ignore($id)
            ],
            'description' => 'sometimes|nullable|string',
            'icon' => 'sometimes|nullable|string',
            'type' => 'sometimes|string',
        ]);

        $data = [
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
        ];

        if (isset($validated['description'])) {
            $data['description'] = $validated['description'];
        }
        if (isset($validated['icon'])) {
            $data['icon'] = $validated['icon'];
        }
        if (isset($validated['type'])) {
            $data['type'] = $validated['type'];
        }

        $item->update($data);

        return response()->json($item);
    }

    public function destroy(Request $request, string $type, int $id): JsonResponse
    {
        $this->authorize($request, true); // Admin only

        $model = $this->getModelByType($type);
        if (! $model) {
            return response()->json(['message' => 'Invalid type'], 400);
        }

        $item = $model::findOrFail($id);
        $item->delete();

        return response()->json(['message' => 'Deleted successfully']);
    }

    public function bulkDestroy(Request $request, string $type): JsonResponse
    {
        $this->authorize($request, true); // Admin only

        $model = $this->getModelByType($type);
        if (! $model) {
            return response()->json(['message' => 'Invalid type'], 400);
        }

        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required|integer',
        ]);

        $model::whereIn('id', $validated['ids'])->delete();

        return response()->json(['message' => 'Selected items deleted successfully']);
    }

    private function getModelByType(string $type)
    {
        $class = match ($type) {
            'skills' => Skill::class,
            'industries' => JobIndustry::class,
            'roles' => JobRole::class,
            'employment-types' => EmploymentType::class,
            'work-modes' => WorkMode::class,
            'education-levels' => EducationLevel::class,
            'experience-levels' => ExperienceLevel::class,
            'categories' => JobCategory::class,
            'benefits' => JobBenefit::class,
        };

        return $class ? new $class : null;
    }
}
