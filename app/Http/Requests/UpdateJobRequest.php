<?php

namespace App\Http\Requests;

use App\Models\Setting;
use Illuminate\Foundation\Http\FormRequest;

class UpdateJobRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Controller handles policy check for specific job ownership
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category_ids' => ['sometimes', 'array'],
            'category_ids.*' => ['exists:job_categories,id'],
            'job_industry_id' => ['sometimes', 'exists:job_industries,id'],
            'benefit_ids' => ['nullable', 'array'],
            'benefit_ids.*' => ['exists:job_benefits,id'],
            'title' => ['sometimes', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string'],
            'description' => ['sometimes', 'string', ($this->input('status') === 'draft' ? 'min:10' : 'min:100')],
            'requirements' => ['nullable', 'string'],
            'salary_min' => ['nullable', 'numeric', 'min:0'],
            'salary_max' => ['nullable', 'numeric', 'gte:salary_min'],
            'location' => ['sometimes', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'job_type' => ['sometimes', 'exists:employment_types,slug'],
            'experience_level' => ['sometimes', 'exists:experience_levels,slug'],
            'education_level_ids' => ['nullable', 'array'],
            'education_level_ids.*' => ['exists:education_levels,id'],
            'expires_at' => ['nullable', 'date'],
            'status' => ['sometimes', 'in:active,draft,closed,pending,rejected'],
            'screening_criteria' => ['nullable', 'array'],
            'featured_image' => ['nullable', 'image', 'max:'.Setting::getValue('max_file_size', 10240)],
            'featured_image_id' => ['nullable', 'exists:media,id'],
            'is_featured' => ['sometimes', 'boolean'],
        ];
    }
}
