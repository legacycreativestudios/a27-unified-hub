<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DashboardHighlightController extends Controller
{
    /**
     * Get the single most relevant highlight for the user.
     * Logic Priority:
     * 1. Urgent (Wallet Low, Profile Incomplete)
     * 2. Contextual (Next step in a workflow)
     * 3. Discovery (Promote modules)
     */
    public function index(Request $request)
    {
        $user = Auth::user();

        // 1. URGENT CHECKS
        
        // Note: Profile completion is handled by the OnboardingBanner component on the frontend.
        // We skip it here to avoid duplicate cards.



        // 2. CONTEXTUAL CHECKS (Mocked for now)
        // If user recently applied to a job...
        // If user recently viewed a property...
        
        // 3. DISCOVERY (Random Rotation or Fallback)
        $discoveryOptions = [
            [
                'id' => 'promo_cleaning',
                'type' => 'promotion',
                'title' => 'Need a Cleaner? 🧹',
                'message' => 'Book professional cleaning services instantly. Verified professionals.',
                'cta_text' => 'Book Now',
                'cta_link' => '/dashboard/cleaning',
                'icon' => 'sparkles',
                'color' => 'bg-cyan-600'
            ],
            [
                'id' => 'promo_real_estate',
                'type' => 'promotion',
                'title' => 'Looking for a new home? 🏠',
                'message' => 'Check out the latest properties in your area.',
                'cta_text' => 'Explore',
                'cta_link' => '/dashboard/real-estate',
                'icon' => 'home',
                'color' => 'bg-emerald-600'
            ],
            [
                'id' => 'promo_recruitment',
                'type' => 'suggestion',
                'title' => 'Career Growth 🚀',
                'message' => 'Update your CV to attract top employers.',
                'cta_text' => 'Edit CV',
                'cta_link' => '/dashboard/recruitment/cv',
                'icon' => 'briefcase',
                'color' => 'bg-indigo-600'
            ]
        ];

        // Return a random discovery item for variety
        return response()->json($discoveryOptions[array_rand($discoveryOptions)]);
    }
}
