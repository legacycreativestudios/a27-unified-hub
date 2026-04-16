<?php

use App\Models\JobListing;
use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Identify Primary Admin (Destination for Unified Management Jobs)
        $mainAdmin = User::where('role', 'admin')->orderBy('id', 'asc')->first();

        if (! $mainAdmin) {
            // Fallback: If no admin exists (unlikely), find user 1 or skip job transfer
            $mainAdmin = User::find(1);
        }

        if ($mainAdmin) {
            // 2. Identify and Correct Staff Accounts
            // We target accounts that should be staff (currently user or staff)
            // AND ensure they have the correct internal account type.
            $staffCandidates = User::where(function ($q) {
                // Heuristic: Targeted emails or already staff
                $q->where('email', 'like', '%staff%')
                    ->orWhere('role', 'staff');
            })->get();

            foreach ($staffCandidates as $staff) {
                // Ensure correct role and account type
                $staff->update([
                    'role' => 'staff',
                    'account_type' => 'individual', // Unify to individual to remove org requirements
                ]);

                // 3. Ownership Transfer (Unification)
                // Transfer all jobs posted by staff to the Main Admin
                // This makes them "Unified Platform Jobs"
                JobListing::where('employer_id', $staff->id)->update([
                    'employer_id' => $mainAdmin->id,
                    'internal_notes' => DB::raw("CONCAT(IFNULL(internal_notes, ''), '\n[MIGRATION] Transferred from staff: ".$staff->email."')"),
                ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Reverse might be complex as we don't track original ownership
        // besides the internal_notes, so we skip destructive reversal.
    }
};
