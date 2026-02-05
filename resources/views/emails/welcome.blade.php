@extends('emails.layouts.master')

@section('content')
    <p style="font-size: 18px; font-weight: 600; color: #1e293b; margin-bottom: 16px;">
        Welcome, {{ $name }}! 🎉
    </p>
    
    <p>
        Thank you for joining <strong>{{ $siteName ?? config('app.name') }}</strong>. 
        We're excited to have you on board!
    </p>
    
    <p>
        Our platform offers you access to:
    </p>
    
    <ul style="margin: 16px 0; padding-left: 20px; color: #374151;">
        <li style="margin-bottom: 8px;">🔹 <strong>Job Recruitment</strong> – Find opportunities or hire talent</li>
        <li style="margin-bottom: 8px;">🏠 <strong>Real Estate</strong> – Browse and list properties</li>
        <li style="margin-bottom: 8px;">🧹 <strong>Cleaning Services</strong> – Book professional cleaning</li>
        <li style="margin-bottom: 8px;">🎨 <strong>Interior Design</strong> – Get expert consultation</li>
    </ul>

    <div style="text-align: center; margin: 30px 0;">
        <a href="{{ $dashboardUrl ?? url('/dashboard') }}" class="button">
            Explore Your Dashboard
        </a>
    </div>

    <div class="divider"></div>

    <p style="font-size: 14px; color: #64748b;">
        <strong>Need help getting started?</strong><br>
        Visit our help center or contact our support team anytime.
    </p>

    <p style="color: #374151;">
        Best regards,<br>
        <strong>The {{ $siteName ?? config('app.name') }} Team</strong>
    </p>
@endsection
