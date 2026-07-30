<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Application Report - {{ $application->user->name }}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap');

        @page { 
            margin: 15mm; 
        }
        body {
            font-family: 'Montserrat', 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #1e293b;
            line-height: 1.5;
            font-size: 12px;
            background-color: #ffffff;
            margin: 0;
            padding: 0;
        }
        .container {
            padding: 0;
        }
        
        /* Header section mimicking the React app layout */
        .header-table {
            width: 100%;
            margin-bottom: 25px;
            border-collapse: collapse;
        }
        .avatar-cell {
            width: 60px;
            vertical-align: middle;
        }
        .avatar-circle {
            width: 50px;
            height: 50px;
            border-radius: 25px;
            background-color: #eff6ff;
            color: #2563eb;
            text-align: center;
            line-height: 50px;
            font-size: 18px;
            font-weight: bold;
            border: 1px solid #dbeafe;
        }
        .header-info-cell {
            vertical-align: middle;
            padding-left: 15px;
        }
        .candidate-name {
            font-size: 22px;
            font-weight: bold;
            color: #0f172a;
            margin: 0;
        }
        .status-badge {
            display: inline-block;
            padding: 2px 10px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
            text-transform: capitalize;
            margin-top: 4px;
        }
        /* Badge Colors matching the frontend */
        .status-shortlisted { background-color: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
        .status-rejected { background-color: #ffe4e6; color: #be123c; border: 1px solid #fecdd3; }
        .status-offered { background-color: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
        .status-hired { background-color: #d1fae5; color: #047857; border: 1px solid #a7f3d0; }
        .status-interviewed { background-color: #f3e8ff; color: #6b21a8; border: 1px solid #e9d5ff; }
        .status-pending { background-color: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

        .application-meta {
            font-size: 12px;
            color: #64748b;
            margin-top: 5px;
        }
        .meta-job-title {
            color: #1a73e8;
            font-weight: 600;
        }

        /* 4-column Metadata Panel matching the frontend grid */
        .metadata-panel {
            width: 100%;
            border-collapse: collapse;
            border-top: 1px solid #e2e8f0;
            border-bottom: 1px solid #e2e8f0;
            margin-bottom: 25px;
        }
        .metadata-cell {
            width: 25%;
            padding: 15px 5px;
            vertical-align: top;
        }
        .metadata-label {
            font-size: 10px;
            font-weight: 600;
            text-transform: uppercase;
            color: #64748b;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
        }
        .metadata-value {
            font-size: 13px;
            font-weight: 600;
            color: #0f172a;
        }

        /* Section Title styling */
        .section-title {
            font-size: 13px;
            font-weight: bold;
            color: #64748b;
            margin-bottom: 15px;
            margin-top: 25px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .divider {
            border-top: 1px solid #e2e8f0;
            margin: 25px 0;
        }

        /* Vetting / Evaluation Card */
        .eval-card {
            background-color: #fafafa;
            border: 1px solid #f1f5f9;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 25px;
        }
        .eval-card-hold {
            background-color: #fffbeb;
            border: 1px solid #fef3c7;
            border-radius: 8px;
            padding: 15px 20px;
            margin-bottom: 25px;
        }
        .eval-hold-title {
            font-weight: bold;
            color: #92400e;
            font-size: 14px;
            margin-bottom: 5px;
        }
        .eval-hold-desc {
            color: #b45309;
            font-size: 12px;
            line-height: 1.4;
        }
        .scores-container {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }
        .score-box {
            width: 50%;
            padding: 10px;
            text-align: center;
        }
        .score-label {
            font-size: 10px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: 600;
            margin-bottom: 5px;
        }
        .score-val {
            font-size: 26px;
            font-weight: 800;
            color: #1a73e8;
        }
        .reliability-box {
            border-left: 3px solid #cbd5e1;
            padding-left: 12px;
            margin-top: 15px;
        }
        .reliability-label {
            font-size: 9px;
            text-transform: uppercase;
            color: #94a3b8;
            font-weight: bold;
        }
        .reliability-text {
            font-size: 12px;
            color: #475569;
            margin-top: 3px;
        }
        .assessment-box {
            margin-top: 20px;
            border-top: 1px solid #f1f5f9;
            padding-top: 15px;
        }
        .assessment-label {
            font-size: 10px;
            text-transform: uppercase;
            color: #1a73e8;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .assessment-text {
            font-size: 13px;
            font-style: italic;
            color: #1e293b;
            line-height: 1.5;
        }

        /* Cover Letter block */
        .cover-letter {
            font-size: 13px;
            color: #334155;
            line-height: 1.6;
            padding-left: 15px;
            border-left: 2px solid #e2e8f0;
            white-space: pre-wrap;
        }

        /* Experience Timeline */
        .timeline-item {
            position: relative;
            padding-left: 20px;
            border-left: 1px solid #e2e8f0;
            margin-bottom: 20px;
            padding-bottom: 5px;
        }
        .timeline-dot {
            position: absolute;
            left: -4px;
            top: 5px;
            width: 7px;
            height: 7px;
            border-radius: 4px;
            background-color: #cbd5e1;
        }
        .timeline-header {
            width: 100%;
            border-collapse: collapse;
        }
        .timeline-title {
            font-size: 13px;
            font-weight: bold;
            color: #0f172a;
        }
        .timeline-date {
            text-align: right;
            font-size: 11px;
            color: #64748b;
            font-weight: 500;
        }
        .timeline-company {
            font-size: 12px;
            font-weight: 600;
            color: #1a73e8;
            margin-top: 2px;
        }
        .timeline-desc {
            font-size: 12px;
            color: #475569;
            margin-top: 6px;
            white-space: pre-wrap;
        }

        /* Education Layout */
        .education-grid {
            width: 100%;
            border-collapse: collapse;
        }
        .education-item {
            width: 50%;
            padding-right: 20px;
            padding-bottom: 15px;
            vertical-align: top;
        }
        .edu-degree {
            font-size: 13px;
            font-weight: bold;
            color: #0f172a;
        }
        .edu-institution {
            font-size: 12px;
            font-weight: 600;
            color: #1a73e8;
            margin-top: 2px;
        }
        .edu-meta {
            font-size: 11px;
            color: #64748b;
            margin-top: 2px;
        }

        /* Vetting Q&A */
        .vetting-item {
            margin-bottom: 15px;
        }
        .vetting-q {
            font-weight: 600;
            color: #0f172a;
            font-size: 13px;
            margin-bottom: 5px;
        }
        .vetting-a {
            background-color: #f8fafc;
            border: 1px solid #f1f5f9;
            padding: 10px 15px;
            border-radius: 8px;
            font-size: 13px;
            color: #334155;
            line-height: 1.5;
        }

        .page-break {
            page-break-after: always;
        }

        /* CV-specific styling to avoid nested HTML/body issues */
        .cv-wrapper {
            margin-top: 10px;
        }
        .cv-header {
            background-color: #0f172a;
            color: #ffffff;
            padding: 30px;
            margin-left: -15mm;
            margin-right: -15mm;
            margin-top: -15mm;
            margin-bottom: 25px;
        }
        .cv-header table {
            width: 100%;
        }
        .cv-name {
            font-size: 28px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin: 0 0 5px 0;
            color: #ffffff;
        }
        .cv-title {
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 3px;
            color: #94a3b8;
            margin: 0 0 15px 0;
        }
        .cv-contact-info {
            margin-top: 10px;
        }
        .cv-contact-row {
            margin-bottom: 4px;
            font-size: 11px;
            color: #94a3b8;
        }
        .cv-contact-label {
            font-weight: bold;
            color: #64748b;
            text-transform: uppercase;
            display: inline-block;
            width: 50px;
        }
        .cv-avatar-container {
            text-align: right;
            vertical-align: top;
        }
        .cv-avatar {
            width: 70px;
            height: 70px;
            border-radius: 35px;
            border: 2px solid rgba(255, 255, 255, 0.2);
            padding: 3px;
            object-fit: cover;
        }
        .cv-main-content {
            width: 100%;
            border-collapse: collapse;
        }
        .cv-col-left {
            width: 33%;
            background-color: #f8fafc;
            padding: 20px;
            vertical-align: top;
            border-right: 1px solid #f1f5f9;
        }
        .cv-col-right {
            width: 67%;
            padding: 20px 20px 20px 30px;
            vertical-align: top;
        }
        .cv-section-title {
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #1e293b;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 4px;
            margin-bottom: 12px;
            margin-top: 20px;
        }
        .cv-section-title.first {
            margin-top: 0;
        }
        .cv-bio {
            font-size: 12px;
            color: #475569;
            text-align: justify;
        }
        .cv-skill-item {
            font-size: 12px;
            font-weight: 500;
            color: #475569;
            margin-bottom: 7px;
        }
        .cv-skill-dot {
            display: inline-block;
            width: 4px;
            height: 4px;
            background-color: #94a3b8;
            border-radius: 2px;
            margin-right: 8px;
            vertical-align: middle;
        }
        .cv-exp-item {
            margin-bottom: 20px;
        }
        .cv-exp-header {
            margin-bottom: 4px;
        }
        .cv-position {
            font-weight: bold;
            font-size: 12px;
            color: #0f172a;
            text-transform: uppercase;
            letter-spacing: 1px;
            float: left;
        }
        .cv-date {
            font-size: 10px;
            font-weight: bold;
            color: #94a3b8;
            text-transform: uppercase;
            letter-spacing: 1px;
            float: right;
            margin-top: 1px;
        }
        .cv-clearfix::after {
            content: "";
            clear: both;
            display: table;
        }
        .cv-company {
            font-size: 11px;
            font-weight: bold;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 8px;
        }
        .cv-description {
            font-size: 12px;
            color: #475569;
            text-align: justify;
            white-space: pre-wrap;
        }
        .cv-edu-item {
            margin-bottom: 15px;
        }
        .cv-institution {
            font-weight: bold;
            font-size: 12px;
            color: #1e293b;
            text-transform: uppercase;
            float: left;
        }
        .cv-edu-date {
            font-size: 10px;
            font-weight: bold;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 1px;
            float: right;
        }
        .cv-degree {
            font-size: 12px;
            color: #475569;
            font-weight: 500;
            clear: both;
            padding-top: 4px;
        }
        .cv-empty-text {
            font-size: 11px;
            color: #94a3b8;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header Panel -->
        <table class="header-table" border="0" cellpadding="0" cellspacing="0">
            <tr>
                <td class="avatar-cell">
                    <div class="avatar-circle">
                        {{ strtoupper(substr($application->user->name, 0, 2)) }}
                    </div>
                </td>
                <td class="header-info-cell">
                    <h1 class="candidate-name">{{ $application->user->name }}</h1>
                    <div>
                        <span class="status-badge status-{{ $application->status }}">
                            {{ $application->status }}
                        </span>
                    </div>
                    <div class="application-meta">
                        Applied {{ $application->created_at->format('M d, Y') }} &bull; <span class="meta-job-title">{{ $application->job->title ?? 'Position' }}</span>
                    </div>
                </td>
            </tr>
        </table>

        <!-- Metadata Grid -->
        <table class="metadata-panel" border="0" cellpadding="0" cellspacing="0">
            <tr>
                <td class="metadata-cell">
                    <div class="metadata-label">Primary Email</div>
                    <div class="metadata-value">{{ $application->user->email }}</div>
                </td>
                <td class="metadata-cell">
                    <div class="metadata-label">Phone</div>
                    <div class="metadata-value">{{ $data['user']['phone'] ?? 'Not provided' }}</div>
                </td>
                <td class="metadata-cell">
                    <div class="metadata-label">Salary Target</div>
                    <div class="metadata-value">{{ $application->expected_salary ? '₦' . number_format($application->expected_salary) : 'Not specified' }}</div>
                </td>
                <td class="metadata-cell">
                    <div class="metadata-label">Home Location</div>
                    <div class="metadata-value">{{ $data['location'] ?? 'Global' }}</div>
                </td>
            </tr>
        </table>

        <!-- AI Match Intelligence Section -->
        @if(empty($application->match_score) && empty($application->match_breakdown))
            <div class="eval-card-hold">
                <div class="eval-hold-title">Resume Data Required</div>
                <div class="eval-hold-desc">
                    The AI vetting engine requires a completed Resume profile or an uploaded CV to generate match scores and insights. Please verify the candidate's background manually or request a CV update.
                </div>
            </div>
        @else
            <div class="section-title">Candidate Evaluation</div>
            <div class="eval-card">
                <table class="scores-container" border="0" cellpadding="0" cellspacing="0">
                    <tr>
                        <td class="score-box" style="border-right: 1px solid #f1f5f9;">
                            <div class="score-label">AI Match Score</div>
                            <div class="score-val">{{ round($application->match_score) }}%</div>
                        </td>
                        <td class="score-box">
                            <div class="score-label">Confidence</div>
                            <div class="score-val">{{ round($application->confidence ?? 0) }}%</div>
                        </td>
                    </tr>
                </table>

                @php
                    $confidenceScore = round($application->confidence ?? 0);
                    $missing = $application->match_breakdown['confidence_details']['missing'] ?? [];
                    
                    $labels = [
                        'bio' => 'professional summary',
                        'skills' => 'technical expertise',
                        'experience' => 'work history',
                        'education' => 'academic background'
                    ];
                    
                    $verdict = "";
                    if ($confidenceScore >= 100) {
                        $verdict = "This candidate has a verified, comprehensive profile. The match intelligence provided is based on a full data set, ensuring maximum reliability for your hiring decision.";
                    } elseif ($confidenceScore >= 80) {
                        $verdict = "Reliability is high, though minor profile sections are missing. While the core assessment is stable, we recommend a secondary manual review to verify specific background nuances.";
                    } elseif ($confidenceScore >= 60) {
                        $missingLabels = [];
                        foreach ($missing as $m) {
                            $missingLabels[] = $labels[$m] ?? $m;
                        }
                        $verdict = "Assessment is based on partial data. Critical gaps identified in " . implode(', ', $missingLabels) . " may have suppressed the match score. Manual CV verification is essential.";
                    } else {
                        $verdict = "Extremely sparse profile data detected. This report provides a baseline assessment only; current metrics carry significant uncertainty. Please refer primarily to the uploaded CV for vetting.";
                    }

                    $reasoning = $application->match_breakdown['reasoning'] ?? null;
                    $reasoningText = '';
                    if (is_array($reasoning)) {
                        $reasoningText = $reasoning['narrative'] ?? '';
                    } else {
                        $reasoningText = $reasoning ?: ($application->ai_summary ?? '');
                    }
                @endphp

                <div class="reliability-box">
                    <div class="reliability-label">Reliability Assessment</div>
                    <div class="reliability-text">{{ $verdict }}</div>
                </div>

                @if(!empty($reasoningText))
                    <div class="assessment-box">
                        <div class="assessment-label">Our Assessment</div>
                        <div class="assessment-text font-light">"{{ $reasoningText }}"</div>
                    </div>
                @endif

                @if(!empty($application->vetting_notes) && count($application->vetting_notes) > 0)
                    <div style="margin-top: 20px; padding: 15px; background-color: #fff1f2; border: 1px solid #ffe4e6; border-radius: 8px;">
                        <div style="font-weight: bold; color: #991b1b; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">Vetting Warning Flags</div>
                        <ul style="margin: 0; padding-left: 15px; color: #b91c1c; font-size: 11.5px; line-height: 1.5;">
                            @foreach($application->vetting_notes as $flag)
                                <li>{{ $flag }}</li>
                            @endforeach
                        </ul>
                    </div>
                @endif
            </div>

            <!-- Detailed Vetting Analysis Breakdown -->
            @if(!empty($application->match_breakdown))
                <div class="section-title" style="margin-top: 25px;">Vetting Analysis Breakdown</div>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 11px;">
                    <thead>
                        <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                            <th style="padding: 10px; text-align: left; font-weight: 700; color: #475569; width: 25%;">Criteria</th>
                            <th style="padding: 10px; text-align: left; font-weight: 700; color: #475569; width: 20%;">Requirement / Standard</th>
                            <th style="padding: 10px; text-align: left; font-weight: 700; color: #475569; width: 20%;">Provided / Candidate</th>
                            <th style="padding: 10px; text-align: center; font-weight: 700; color: #475569; width: 15%;">Status</th>
                            <th style="padding: 10px; text-align: right; font-weight: 700; color: #475569; width: 20%;">Points / Weight</th>
                        </tr>
                    </thead>
                    <tbody>
                        @php
                            $breakdown = $application->match_breakdown;
                            $categories = [
                                'role_relevance' => 'Role Relevance',
                                'skills'         => 'Technical Skills',
                                'experience'     => 'Work Experience',
                                'education'      => 'Education',
                                'industry'       => 'Industry Fit',
                                'job_type'       => 'Job Type Preferred',
                                'location'       => 'Location Alignment',
                                'budget'         => 'Salary Target',
                                'availability'   => 'Availability'
                            ];
                        @endphp
                        @foreach($categories as $key => $name)
                            @if(isset($breakdown[$key]))
                                @php
                                    $item = $breakdown[$key];
                                    $status = $item['status'] ?? ($item['passed'] ? 'match' : 'gap');
                                    $statusColor = '#10b981'; // Green for match
                                    $statusText = 'Match';
                                    if ($status === 'gap') {
                                        $statusColor = '#ef4444'; // Red for gap
                                        $statusText = 'Gap';
                                    } elseif ($status === 'warning') {
                                        $statusColor = '#f59e0b'; // Yellow for warning
                                        $statusText = 'Warning';
                                    } elseif ($status === 'skipped') {
                                        $statusColor = '#64748b'; // Gray for skipped
                                        $statusText = 'N/A';
                                    }
                                @endphp
                                <tr style="border-bottom: 1px solid #e2e8f0;">
                                    <td style="padding: 10px; font-weight: 600; color: #0f172a; vertical-align: top;">
                                        {{ $name }}
                                        @if(!empty($item['summary']) || !empty($item['message']))
                                            <div style="font-size: 9.5px; font-weight: normal; color: #64748b; margin-top: 3px; line-height: 1.3;">
                                                {{ $item['summary'] ?: $item['message'] }}
                                            </div>
                                        @endif
                                    </td>
                                    <td style="padding: 10px; color: #475569; vertical-align: top;">
                                        {{ $item['required'] ?? 'None specified' }}
                                    </td>
                                    <td style="padding: 10px; color: #475569; vertical-align: top;">
                                        {{ $item['provided'] ?? 'Not specified' }}
                                    </td>
                                    <td style="padding: 10px; vertical-align: top; text-align: center;">
                                        <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; color: #ffffff; background-color: {{ $statusColor }}; text-transform: uppercase;">
                                            {{ $statusText }}
                                        </span>
                                    </td>
                                    <td style="padding: 10px; text-align: right; font-weight: 600; color: #334155; vertical-align: top;">
                                        {{ $item['score'] ?? 0 }} / {{ $item['max'] ?? 0 }}
                                    </td>
                                </tr>
                            @endif
                        @endforeach
                    </tbody>
                </table>
            @endif
        @endif

        <!-- Cover Letter -->
        <div class="section-title">Cover Letter / Note</div>
        <div class="cover-letter">
            {{ $application->cover_letter ?: 'No cover letter provided.' }}
        </div>

        <div class="divider"></div>

        <!-- Experience -->
        <div class="section-title">Professional Experience</div>
        @if(!empty($data['experience']) && count($data['experience']) > 0)
            @foreach($data['experience'] as $exp)
                <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <table class="timeline-header" border="0" cellpadding="0" cellspacing="0">
                        <tr>
                            <td class="timeline-title">{{ $exp['title'] ?? ($exp['position'] ?? '') }}</td>
                            <td class="timeline-date">
                                {{ $exp['start_date'] ?? '' }} &mdash; {{ !empty($exp['current']) ? 'Present' : ($exp['end_date'] ?? '') }}
                            </td>
                        </tr>
                    </table>
                    <div class="timeline-company">{{ $exp['company'] ?? '' }}</div>
                    @if(!empty($exp['description']))
                        <div class="timeline-desc">{{ $exp['description'] }}</div>
                    @endif
                </div>
            @endforeach
        @else
            <p style="font-style: italic; color: #94a3b8;">No experience listed.</p>
        @endif

        <div class="divider"></div>

        <!-- Education -->
        <div class="section-title">Education & Qualifications</div>
        @if(!empty($data['education']) && count($data['education']) > 0)
            <table class="education-grid" border="0" cellpadding="0" cellspacing="0">
                @php $count = 0; @endphp
                @foreach($data['education'] as $edu)
                    @if($count % 2 == 0)
                        <tr>
                    @endif
                    <td class="education-item">
                        <div class="edu-degree">{{ $edu['degree'] ?? '' }}</div>
                        <div class="edu-institution">{{ $edu['institution'] ?? '' }}</div>
                        <div class="edu-meta">
                            {{ $edu['field_of_study'] ?? '' }} &bull; {{ $edu['start_date'] ?? '' }} - {{ $edu['end_date'] ?? '' }}
                        </div>
                    </td>
                    @if($count % 2 == 1 || $loop->last)
                        </tr>
                    @endif
                    @php $count++; @endphp
                @endforeach
            </table>
        @else
            <p style="font-style: italic; color: #94a3b8;">No education listed.</p>
        @endif

        <div class="divider"></div>

        <!-- Vetting Questions -->
        <div class="section-title">Vetting Questions</div>
        @if(!empty($application->screening_answers))
            @foreach($application->screening_answers as $ans)
                <div class="vetting-item">
                    <div class="vetting-q">Q: {{ $ans['question'] ?? '' }}</div>
                    <div class="vetting-a">A: "{{ $ans['answer'] ?? '' }}"</div>
                </div>
            @endforeach
        @elseif(!empty($application->custom_answers))
            @foreach($application->custom_answers as $question => $answer)
                <div class="vetting-item">
                    <div class="vetting-q">Q: {{ $question }}</div>
                    <div class="vetting-a">A: "{{ is_array($answer) ? implode(', ', $answer) : $answer }}"</div>
                </div>
            @endforeach
        @else
            <p style="font-style: italic; color: #94a3b8;">No vetting answers provided.</p>
        @endif

    </div>

    <!-- Page Break before CV section -->
    <div class="page-break"></div>

    <!-- CV Section (Inlined directly without full HTML/body tags to prevent blank pages) -->
    <div class="cv-wrapper">
        <div class="cv-header">
            <table border="0" cellpadding="0" cellspacing="0">
                <tr>
                    <td style="vertical-align: top;">
                        <h1 class="cv-name">{{ $data['user']['name'] }}</h1>
                        <p class="cv-title">{{ $data['title'] }}</p>
                        
                        <div class="cv-contact-info">
                            @if(!empty($data['user']['phone']))
                                <div class="cv-contact-row">
                                    <span class="cv-contact-label">Phone:</span>
                                    <span>{{ $data['user']['phone'] }}</span>
                                </div>
                            @endif
                            @if(!empty($data['user']['email']))
                                <div class="cv-contact-row">
                                    <span class="cv-contact-label">Email:</span>
                                    <span>{{ $data['user']['email'] }}</span>
                                </div>
                            @endif
                            @if(!empty($data['location']))
                                <div class="cv-contact-row">
                                    <span class="cv-contact-label">Home:</span>
                                    <span>{{ $data['location'] }}</span>
                                </div>
                            @endif
                        </div>
                    </td>
                    @if(!empty($data['user']['avatar']))
                    <td class="cv-avatar-container">
                        <img src="{{ $data['user']['avatar'] }}" class="cv-avatar" alt="Avatar">
                    </td>
                    @endif
                </tr>
            </table>
        </div>

        <table class="cv-main-content" border="0" cellpadding="0" cellspacing="0">
            <tr>
                <!-- LEFT COLUMN -->
                <td class="cv-col-left">
                    @if(!empty($data['bio']))
                    <div class="cv-section-title first">Profile</div>
                    <div class="cv-bio">{{ $data['bio'] }}</div>
                    @endif

                    <div class="cv-section-title {{ empty($data['bio']) ? 'first' : '' }}">Skills</div>
                    @if(!empty($data['skills']) && count($data['skills']) > 0)
                        @foreach($data['skills'] as $skill)
                            <div class="cv-skill-item">
                                <span class="cv-skill-dot"></span>{{ $skill }}
                            </div>
                        @endforeach
                    @else
                        <div class="cv-empty-text">No skills listed</div>
                    @endif
                </td>

                <!-- RIGHT COLUMN -->
                <td class="cv-col-right">
                    <div class="cv-section-title first">Experience</div>
                    @if(!empty($data['experience']) && count($data['experience']) > 0)
                        @foreach($data['experience'] as $exp)
                        <div class="cv-exp-item">
                            <div class="cv-exp-header cv-clearfix">
                                <div class="cv-position">{{ $exp['title'] ?? ($exp['position'] ?? '') }}</div>
                                <div class="cv-date">
                                    {{ $exp['start_date'] ?? '' }} &mdash; {{ !empty($exp['current']) ? 'PRESENT' : ($exp['end_date'] ?? '') }}
                                </div>
                            </div>
                            <div class="cv-company">{{ $exp['company'] ?? '' }}</div>
                            @if(!empty($exp['description']))
                                <div class="cv-description">{{ $exp['description'] }}</div>
                            @endif
                        </div>
                        @endforeach
                    @else
                        <div class="cv-empty-text">No experience listed</div>
                    @endif

                    <div class="cv-section-title">Education</div>
                    @if(!empty($data['education']) && count($data['education']) > 0)
                        @foreach($data['education'] as $edu)
                        <div class="cv-edu-item">
                            <div class="cv-clearfix">
                                <div class="cv-institution">{{ $edu['institution'] ?? '' }}</div>
                                <div class="cv-edu-date">
                                    {{ $edu['start_date'] ?? '' }} &mdash; {{ !empty($edu['current']) ? 'PRESENT' : ($edu['end_date'] ?? '') }}
                                </div>
                            </div>
                            <div class="cv-degree">
                                {{ $edu['degree'] ?? '' }}
                                @if(!empty($edu['field_of_study']))
                                    in {{ $edu['field_of_study'] }}
                                @endif
                            </div>
                        </div>
                        @endforeach
                    @else
                        <div class="cv-empty-text">No education provided</div>
                    @endif
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
