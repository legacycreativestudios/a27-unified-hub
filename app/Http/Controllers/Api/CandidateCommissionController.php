<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CandidateCommissionController extends Controller
{
    /**
     * Get commissions/placement fees for the authenticated candidate.
     */
    public function index(Request $request): JsonResponse
    {
        $candidateId = $request->user()->id;

        // Query for applications where the user is the applicant AND there is a commission
        $query = JobApplication::with(['job:id,title,employer_id', 'job.employer:id,name'])
            ->where('applicant_id', $candidateId)
            ->whereNotNull('commission_amount')
            ->where('commission_amount', '>', 0);

        // Filter by status if needed
        if ($request->has('status')) {
            $query->where('status', $request->status);
        } else {
            // Default to showing Hired (Due) and Offered (Pending)
            $query->whereIn('status', ['hired', 'offered']);
        }

        $commissions = $query->latest('accepted_at')->paginate(20);

        // Calculate totals for this candidate
        // 1. Total Due (Hired)
        $totalDue = JobApplication::where('applicant_id', $candidateId)
            ->where('status', 'hired')
            ->whereNotNull('commission_amount')
            ->sum('commission_amount');
            
        // 2. Total Pending (Offered but not yet Hired)
        $totalPending = JobApplication::where('applicant_id', $candidateId)
            ->where('status', 'offered')
            ->whereNotNull('commission_amount')
            ->sum('commission_amount');

        return response()->json([
            'commissions' => $commissions,
            'stats' => [
                'total_due' => $totalDue,
                'total_pending' => $totalPending
            ]
        ]);
    }
}
