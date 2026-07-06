<?php

namespace App\Http\Controllers\Api\Recruitment;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\JobApplication;

class PdfExportController extends Controller
{
    /**
     * Export the current authenticated user's CV as a PDF.
     */
    public function exportUserCv(Request $request)
    {
        return $this->generateCvPdf($request->user(), $request->query('template', 'modern'));
    }

    /**
     * Export any user's CV as a PDF (Admin/Staff only)
     */
    public function exportUserCvById(Request $request, $id)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isStaff()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        $user = \App\Models\User::findOrFail($id);
        return $this->generateCvPdf($user, $request->query('template', 'modern'));
    }

    private function ensureFontsDirectoryExists()
    {
        $fontsPath = storage_path('fonts');
        if (!file_exists($fontsPath)) {
            mkdir($fontsPath, 0775, true);
        }
    }

    private function generateCvPdf($user, $template)
    {
        $this->ensureFontsDirectoryExists();

        $data = [
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->settings['phone'] ?? null,
                'avatar' => $user->avatar_url ?? null,
            ],
            'title' => $user->settings['job_title'] ?? 'Professional',
            'bio' => $user->settings['bio'] ?? null,
            'location' => $user->settings['location'] ?? null,
            'skills' => $user->settings['skills'] ?? [],
            'experience' => $user->settings['experience'] ?? [],
            'education' => $user->settings['education'] ?? [],
            'preferred_job_type' => $user->settings['preferred_job_type'] ?? [],
            'experience_level' => $user->settings['experience_level'] ?? null,
        ];

        $view = $template === 'minimal' ? 'pdf.cv_minimal' : 'pdf.cv_modern';

        $pdf = Pdf::loadView($view, ['data' => $data]);
        $pdf->setPaper('A4', 'portrait');

        return $pdf->download(preg_replace('/[^a-zA-Z0-9]/', '_', $user->name) . '_CV.pdf');
    }

    /**
     * Export an application report along with the applicant's CV.
     */
    public function exportApplication(Request $request, $id)
    {
        // Must be employer/admin to access this
        if (!$request->user()->isAdmin() && !$request->user()->isEmployer()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $this->ensureFontsDirectoryExists();

        $application = JobApplication::with(['job', 'user.profile'])->findOrFail($id);

        $applicant = $application->user;
        $data = [
            'user' => [
                'name' => $applicant->name,
                'email' => $applicant->email,
                'phone' => $applicant->profile?->phone ?? ($applicant->settings['phone'] ?? null),
                'avatar' => $applicant->avatar_url ?? null,
            ],
            'title' => $applicant->settings['job_title'] ?? 'Professional',
            'bio' => $applicant->profile?->bio ?? ($applicant->settings['bio'] ?? null),
            'location' => implode(', ', array_filter([$applicant->profile?->city ?? null, $applicant->profile?->state ?? null])) ?: ($applicant->settings['location'] ?? 'Global'),
            'skills' => $applicant->settings['skills'] ?? [],
            'experience' => $application->resume_snapshot['experience'] ?? ($applicant->settings['experience'] ?? []),
            'education' => $application->resume_snapshot['education'] ?? ($applicant->settings['education'] ?? []),
        ];

        // Ensure we handle custom answers and AI scoring properly
        $pdf = Pdf::loadView('pdf.application_report', [
            'application' => $application,
            'data' => $data,
        ]);
        $pdf->setPaper('A4', 'portrait');

        $filename = preg_replace('/[^a-zA-Z0-9]/', '_', $applicant->name) . '_Application_Report.pdf';
        return $pdf->download($filename);
    }
}
