@extends('emails.layouts.master')

@section('hero-icon')
    <img src="{{ asset('assets/icons/briefcase.png') }}" alt="Job Invitation" style="width: 48px; height: 48px;">
@endsection

@section('hero-title', 'You\'ve been invited to apply!')

@section('content')
    <p>Hello {{ $candidate_name }},</p>
    
    <p><strong>{{ $company_name }}</strong> has reviewed your profile and thinks you would be a great fit for their open position:</p>
    
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 24px 0;">
        <h2 style="margin-top: 0; color: #0f172a; font-size: 18px;">{{ $job_title }}</h2>
        
        <table style="width: 100%; margin-top: 12px;">
            <tr>
                <td style="padding-bottom: 8px; color: #64748b;">📍 Location:</td>
                <td style="padding-bottom: 8px; color: #334155; font-weight: 500;">{{ $location }}</td>
            </tr>
            @if($salary)
            <tr>
                <td style="padding-bottom: 8px; color: #64748b;">💰 Salary:</td>
                <td style="padding-bottom: 8px; color: #334155; font-weight: 500;">{{ $salary }}</td>
            </tr>
            @endif
            <tr>
                <td style="color: #64748b;">💼 Job Type:</td>
                <td style="color: #334155; font-weight: 500;">{{ ucwords(str_replace('-', ' ', $job_type)) }}</td>
            </tr>
        </table>
    </div>

    <p>Applications for this role are moving fast. Review the full job description and accept the invitation to apply.</p>

    <div class="button-container">
        <a href="{{ $action_url }}" class="button">View Invitation</a>
    </div>

    <p style="font-size: 14px; color: #64748b; margin-top: 24px; text-align: center;">
        <a href="{{ $job_url }}" style="color: #64748b; text-decoration: underline;">View Job Details</a>
    </p>
@endsection
