<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class EmployerCommissionController extends Controller
{
    /**
     * Get commissions for the authenticated employer.
     */
    public function index(Request $request): JsonResponse
    {
        $employerId = $request->user()->id;

        $query = JobApplication::with(['job:id,title', 'applicant:id,name,email'])
            ->whereHas('job', function ($q) use ($employerId) {
                $q->where('employer_id', $employerId);
            })
            ->whereNotNull('commission_amount')
            ->where('commission_amount', '>', 0);

        // Filter by status if needed
        if ($request->has('status')) {
            $query->where('status', $request->status);
        } else {
            $query->whereIn('status', ['hired', 'offered']);
        }

        $commissions = $query->latest('accepted_at')->paginate(20);

        // Calculate totals for this employer
        $totalCommission = JobApplication::whereHas('job', function ($q) use ($employerId) {
                $q->where('employer_id', $employerId);
            })
            ->where('status', 'hired')
            ->sum('commission_amount');
            
        $pendingCommission = JobApplication::whereHas('job', function ($q) use ($employerId) {
                $q->where('employer_id', $employerId);
            })
            ->where('status', 'offered')
            ->sum('commission_amount');

        return response()->json([
            'commissions' => $commissions,
            'stats' => [
                'total_due' => $totalCommission,
                'total_pending' => $pendingCommission
            ]
        ]);
    }
}
