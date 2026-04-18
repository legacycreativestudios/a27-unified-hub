<?php

namespace App\Http\Requests;

use App\Models\Setting;
use Illuminate\Foundation\Http\FormRequest;

class StoreJobRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user = $this->user();

        return $user->isAdmin() || $user->isCompany() || $user->isStaff();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $isActive = ($this->input('status') !== 'draft');

        return [
            'category_ids' => [$isActive ? 'required' : 'nullable', 'array', 'min:1'],
            'category_ids.*' => ['exists:job_categories,id'],
            'job_industry_id' => [$isActive ? 'required' : 'nullable', 'exists:job_industries,id'],
            'benefit_ids' => ['nullable', 'array'],
            'benefit_ids.*' => ['exists:job_benefits,id'],
            'title' => ['required', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string'],
            'description' => [$isActive ? 'required' : 'nullable', 'string', $isActive ? 'min:100' : 'min:10'],
            'requirements' => ['nullable', 'string'],
            'salary_min' => ['nullable', 'numeric', 'min:0'],
            'salary_max' => ['nullable', 'numeric', 'gte:salary_min'],
            'location' => [$isActive ? 'required' : 'nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'job_type' => [$isActive ? 'required' : 'nullable', 'sometimes', 'exists:employment_types,slug'],
            'experience_level' => [$isActive ? 'required' : 'nullable', 'sometimes', 'exists:experience_levels,slug'],
            'education_level_ids' => ['nullable', 'array'],
            'education_level_ids.*' => ['exists:education_levels,id'],
            'expires_at' => ['nullable', 'date', 'after:today'],

            'screening_criteria' => ['nullable', 'array'],
            'screening_questions' => ['nullable', 'array'],
            'featured_image' => ['nullable', 'image', 'max:'.Setting::getValue('max_file_size', 10240)],
            'featured_image_id' => ['nullable', 'exists:media,id'],
        ];
    }
}
