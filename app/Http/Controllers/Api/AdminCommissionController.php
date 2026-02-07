<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminCommissionController extends Controller
{
    /**
     * Get all commissions (hired applications with commission_amount)
     */
    public function index(Request $request): JsonResponse
    {
        $query = JobApplication::with(['job:id,title,employer_id', 'job.employer:id,name,email,company_name', 'applicant:id,name,email'])
            ->whereNotNull('commission_amount')
            ->where('commission_amount', '>', 0);

        // Filter by status if needed (though usually we only care about 'hired')
        if ($request->has('status')) {
            $query->where('status', $request->status);
        } else {
            // Default to showing all relevant ones, primarily 'hired' or 'offered'
            $query->whereIn('status', ['hired', 'offered']);
        }

        $commissions = $query->latest('accepted_at')->paginate(20);

        // Calculate totals
        $totalCommission = JobApplication::whereIn('status', ['hired'])
            ->sum('commission_amount');
            
        $pendingCommission = JobApplication::whereIn('status', ['offered'])
            ->sum('commission_amount');

        return response()->json([
            'commissions' => $commissions,
            'stats' => [
                'total_collected' => $totalCommission, // Assuming hired = collected/due
                'total_pending' => $pendingCommission
            ]
        ]);
    }
}
