<x-mail::message>
# Application Update: {{ ucfirst($status) }}

Hello {{ $candidateName }},

This is an update regarding your application for the position of **{{ $jobTitle }}** at **{{ $companyName }}**.

Your application status has been updated to: **{{ ucfirst($status) }}**.

@if($status === 'shortlisted')
Congratulations! Your profile has been shortlisted for further review. We will contact you soon regarding the next steps.
@elseif($status === 'interviewed')
We have scheduled/conducted an interview with you. Please check your dashboard for specific interview details and timing.
@elseif($status === 'hired')
**Congratulations!** We are pleased to inform you that you have been selected for this position. Our team will reach out with the formal offer and onboarding details.
@elseif($status === 'rejected')
Thank you for your interest in joining {{ $companyName }}. After careful consideration, we have decided to move forward with other candidates at this time. We wish you the best of luck in your job search.
@else
Your application is currently being reviewed by our hiring team.
@endif

You can view more details and track your application on your dashboard.

<x-mail::button :url="config('app.url') . '/dashboard/recruitment/my-applications'">
View Application Dashboard
</x-mail::button>

Regards,<br>
The {{ config('app.name') }} Team
</x-mail::message>
