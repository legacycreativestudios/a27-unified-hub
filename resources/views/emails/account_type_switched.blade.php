@extends('emails.layouts.master')

@section('hero-title', 'Welcome to the ' . ($accountType === 'company' ? 'Employer' : 'Candidate') . ' Track')

@section('content')
    <p>Hi {{ $name }},</p>
    
    <p>Your account track on <strong>{{ $siteName }}</strong> has been successfully updated to the <strong>{{ $accountType === 'company' ? 'Employer' : 'Candidate' }}</strong> track!</p>

    @if($accountType === 'company')
        <h3>Employer Onboarding Instructions</h3>
        <p>As an employer, here are the first steps to get your recruitment pipeline running:</p>
        <ul style="color: #555555; margin-bottom: 25px;">
            <li style="margin-bottom: 10px;"><strong>Complete your Company Profile:</strong> Go to settings and add your logo, description, and website.</li>
            <li style="margin-bottom: 10px;"><strong>Post a Job:</strong> Navigate to the "Jobs" section in your dashboard to create your first listing.</li>
            <li style="margin-bottom: 10px;"><strong>Review Candidates:</strong> Once applications roll in, you can vet them directly in your Applicant Tracking System (ATS).</li>
        </ul>
    @else
        <h3>Candidate Onboarding Instructions</h3>
        <p>As a candidate, here are the best steps to land your next great role:</p>
        <ul style="color: #555555; margin-bottom: 25px;">
            <li style="margin-bottom: 10px;"><strong>Complete your Profile:</strong> Fill out your resume, skills, and past experience in the dashboard.</li>
            <li style="margin-bottom: 10px;"><strong>Search for Roles:</strong> Browse the job board and apply directly to roles that fit your skill set.</li>
            <li style="margin-bottom: 10px;"><strong>Track Applications:</strong> Keep an eye on your dashboard for status updates and interview requests.</li>
        </ul>
    @endif

    <div class="button-container">
        <a href="{{ $dashboardUrl }}" class="button">
            Go to Dashboard
        </a>
    </div>

    <p>If you have any questions or need assistance getting started with your new features, don't hesitate to reach out to our support team.</p>

    <p style="color: #374151;">
        Best regards,<br>
        <strong>The {{ $siteName ?? config('app.name') }} Team</strong>
    </p>
@endsection
