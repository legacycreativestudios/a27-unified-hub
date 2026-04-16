<?php

namespace App\Models;

use App\Traits\HasMedia;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserProfile extends Model
{
    use HasFactory, HasMedia;

    protected $fillable = [
        'user_id',
        'bio',
        'phone',
        'address',
        'city',
        'state',
        'country',
        'cv_file',
        'company_registration',
        // Organization-specific fields
        'company_size',
        'industry',
        'company_logo',
        'company_description',
        'company_website',
        'contact_person',
        'contact_phone',
        'billing_email',
        'billing_address',
        'tax_id',
        'preferences',
    ];

    protected function casts(): array
    {
        return [
            'preferences' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get company size options
     */
    public static function getCompanySizeOptions(): array
    {
        return [
            '1-10' => '1-10 employees',
            '11-50' => '11-50 employees',
            '51-200' => '51-200 employees',
            '201-500' => '201-500 employees',
            '500+' => '500+ employees',
        ];
    }

    /**
     * Get industry options for organizations
     */
    public static function getIndustryOptions(): array
    {
        return [
            'technology' => 'Technology & IT',
            'finance' => 'Finance & Banking',
            'healthcare' => 'Healthcare',
            'education' => 'Education',
            'manufacturing' => 'Manufacturing',
            'retail' => 'Retail & E-commerce',
            'real_estate' => 'Real Estate',
            'construction' => 'Construction',
            'hospitality' => 'Hospitality & Tourism',
            'media' => 'Media & Entertainment',
            'consulting' => 'Consulting & Professional Services',
            'logistics' => 'Logistics & Transportation',
            'agriculture' => 'Agriculture',
            'energy' => 'Energy & Utilities',
            'ngo' => 'Non-Profit / NGO',
            'government' => 'Government',
            'other' => 'Other',
        ];
    }

    /**
     * Check if this is an organization profile with complete info
     */
    public function isOrganizationComplete(): bool
    {
        return $this->user->isCompany() &&
               ! empty($this->industry) &&
               ! empty($this->company_size) &&
               ! empty($this->city) &&
               ! empty($this->state) &&
               ! empty($this->company_description);
    }

    /**
     * Check if this is a candidate profile with complete info
     */
    public function isCandidateComplete(): bool
    {
        // Must have uploaded a CV OR created a Resume on the platform
        return ! empty($this->cv_file) || $this->user->resumes()->exists();
    }

    /**
     * Get the billing email or fallback to user email
     */
    public function getBillingEmailAttribute($value): string
    {
        return $value ?? $this->user->email;
    }
}
