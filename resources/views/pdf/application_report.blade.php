<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Candidate Evaluation Report - {{ $application->applicant->name ?? 'Candidate' }}</title>
    <style>
        body {
            font-family: 'DejaVu Sans', 'Helvetica', sans-serif;
            color: #000000;
            line-height: 1.5;
            margin: 0;
            padding: 20px;
            background-color: #ffffff;
        }

        .header {
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 20px;
            margin-bottom: 30px;
            position: relative;
        }

        .brand {
            color: #000000;
            font-size: 10px;
            text-transform: uppercase;
            font-weight: 800;
            letter-spacing: 2px;
            margin-bottom: 5px;
        }

        .report-title {
            font-size: 26px;
            font-weight: 800;
            margin: 0;
            color: #000000;
        }

        .candidate-info {
            margin-top: 10px;
            color: #111827;
            font-size: 14px;
        }

        .section {
            margin-bottom: 40px;
        }

        .section-title {
            font-size: 11px;
            text-transform: uppercase;
            font-weight: 800;
            letter-spacing: 2.5px;
            color: #374151;
            margin-bottom: 15px;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 5px;
        }

        .metrics-grid {
            width: 100%;
            margin-bottom: 30px;
        }

        .metric-card {
            background-color: #f1f5f9;
            border-radius: 12px;
            padding: 15px;
            text-align: center;
        }

        .metric-value {
            font-size: 30px;
            font-weight: 800;
            color: #000000;
        }

        .metric-label {
            font-size: 10px;
            text-transform: uppercase;
            font-weight: 800;
            color: #374151;
            margin-top: 5px;
        }

        .intelligence-summary {
            background-color: #f8fafc;
            border-left: 5px solid #1e293b;
            padding: 20px;
            font-size: 15px;
            color: #000000;
            line-height: 1.6;
            font-style: italic;
            border-radius: 4px;
        }

        .checklist-table {
            width: 100%;
            border-collapse: collapse;
        }

        .checklist-item {
            border-bottom: 1px solid #f1f5f9;
            padding: 12px 0;
        }

        .status-badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 9999px;
            font-size: 10px;
            font-weight: 800;
            text-transform: uppercase;
        }

        .status-match { background-color: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
        .status-gap { background-color: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
        .status-warning { background-color: #fef3c7; color: #92400e; border: 1px solid #fde68a; }

        .experience-item {
            margin-bottom: 25px;
            padding-left: 15px;
            border-left: 3px solid #e2e8f0;
        }

        .exp-title { font-weight: 800; font-size: 17px; margin: 0; color: #000000; }
        .exp-company { font-weight: 800; color: #2563eb; font-size: 15px; margin: 3px 0; }
        .exp-date { font-size: 12px; color: #374151; font-weight: bold; }
        .exp-desc { font-size: 14px; color: #111827; margin-top: 10px; text-align: justify; }

        .footer {
            margin-top: 60px;
            text-align: center;
            font-size: 11px;
            color: #4b5563;
            font-weight: bold;
            border-top: 2px solid #f1f5f9;
            padding-top: 20px;
        }

        .answer-item {
            margin-bottom: 20px;
        }
        .question { font-weight: 800; font-size: 13px; color: #374151; }
        .answer { font-size: 14px; color: #000000; margin-top: 6px; border-left: 2px solid #f1f5f9; padding-left: 10px; }

        .skills-container {
            margin-top: 10px;
        }
        .skill-tag {
            display: inline-block;
            background-color: #e2e8f0;
            color: #000000;
            padding: 5px 12px;
            border-radius: 6px;
            font-size: 12px;
            margin-right: 6px;
            margin-bottom: 8px;
            font-weight: 800;
            border: 1px solid #cbd5e1;
        }

        .page-break {
            page-break-after: always;
        }

        .cv-header {
            margin-top: 20px;
            margin-bottom: 30px;
        }
        .cv-name { font-size: 20px; font-weight: bold; color: #000; }
        .cv-bio { font-size: 12px; color: #64748b; font-style: italic; margin-top: 5px; }

        @page {
            margin: 1cm;
        }
    </style>
</head>
<body>
    <!-- PAGE 1: EVALUATION REPORT -->
    <div class="header">
        <div class="brand">A27 Unified Hub • Recruitment Intelligence</div>
        <h1 class="report-title">Evaluation Report</h1>
        <div class="candidate-info">
            <strong>Candidate:</strong> {{ $application->applicant->name ?? 'Candidate' }}<br>
            <strong>Position:</strong> {{ $application->job->title ?? 'N/A' }}<br>
            <strong>Date:</strong> {{ date('M d, Y') }}
        </div>
    </div>

    <table width="100%" class="metrics-grid">
        <tr>
            <td width="32%" style="padding-right: 10px;">
                <div class="metric-card">
                    <div class="metric-value">{{ round($application->match_score ?? 0) }}%</div>
                    <div class="metric-label">Overall Match</div>
                </div>
            </td>
            <td width="32%" style="padding-right: 10px;">
                <div class="metric-card">
                    <div class="metric-value">{{ round($application->confidence ?? 0) }}%</div>
                    <div class="metric-label">Data Confidence</div>
                </div>
            </td>
            <td width="32%">
                <div class="metric-card">
                    <div class="metric-value">₦{{ number_format($application->expected_salary ?? 0) }}</div>
                    <div class="metric-label">Salary Target</div>
                </div>
            </td>
        </tr>
    </table>

    <div class="section" style="margin-bottom: 20px;">
        <div style="font-size: 13px; color: #111827; background-color: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <strong>Data Confidence:</strong> This score ({{ round($application->confidence ?? 0) }}%) indicates how much professional information the candidate has provided. 100% means a complete profile, while lower scores mean some sections (like skills or experience) are missing.
        </div>
    </div>

    <div class="section">
        <div class="section-title">AI Summary & Verdict</div>
        <div class="intelligence-summary">
            @php
                $reasoning = $matchBreakdown['reasoning'] ?? null;
                $narrative = is_array($reasoning) ? ($reasoning['narrative'] ?? 'Analysis not available.') : ($reasoning ?? 'Analysis not available.');
            @endphp
            "{{ $narrative }}"
        </div>
    </div>

    <div class="section">
        <div class="section-title">Alignment Intelligence</div>
        <table class="checklist-table">
            @php
                $checkItems = [
                    ['Industry Fit', $matchBreakdown['industry'] ?? null],
                    ['Core Skills', $matchBreakdown['skills'] ?? null],
                    ['Work Level Fit', $matchBreakdown['experience'] ?? null],
                    ['Salary Alignment', $matchBreakdown['budget'] ?? null],
                    ['Education Check', $matchBreakdown['education'] ?? null],
                    ['Ideal Start Date', $matchBreakdown['availability'] ?? null]
                ];
            @endphp

            @php $foundItems = 0; @endphp
            @foreach($checkItems as $item)
                @if($item[1] && is_array($item[1]) && isset($item[1]['status']))
                @php $foundItems++; @endphp
                <tr class="checklist-item">
                    <td width="50%" style="font-size: 13px; font-weight: bold;">{{ $item[0] }}</td>
                    <td width="30%" style="font-size: 13px; color: #64748b;">{{ $item[1]['status'] === 'match' ? 'Pass' : ($item[1]['status'] === 'gap' ? 'Gap' : 'Partial') }}</td>
                    <td width="20%" style="text-align: right;">
                        <span class="status-badge status-{{ $item[1]['status'] }}">
                            {{ strtoupper($item[1]['status']) }}
                        </span>
                    </td>
                </tr>
                @endif
            @endforeach

            @if($foundItems === 0)
                <tr>
                    <td colspan="3" style="font-size: 13px; color: #94a3b8; font-style: italic; padding: 10px 0;">Intelligence data pending candidate review.</td>
                </tr>
            @endif
        </table>
    </div>

    @if(is_array($application->screening_answers ?? null) && count($application->screening_answers) > 0)
    <div class="section">
        <div class="section-title">Screening Response</div>
        @foreach($application->screening_answers as $ans)
            @if(isset($ans['question']) && isset($ans['answer']))
            <div class="answer-item">
                <div class="question">{{ $ans['question'] }}</div>
                <div class="answer">“{{ $ans['answer'] }}”</div>
            </div>
            @endif
        @endforeach
    </div>
    @endif

    <!-- PAGE BREAK -->
    <div class="page-break"></div>

    <!-- PAGE 2: CANDIDATE DIGITAL CV -->
    <div class="cv-header">
        <div class="brand">Candidate Profile • Digital CV</div>
        <div class="cv-name">{{ $application->applicant->name ?? 'Candidate' }}</div>
        @if(isset($application->resume_snapshot['bio']))
            <div class="cv-bio">{{ $application->resume_snapshot['bio'] }}</div>
        @endif
        <div class="candidate-info" style="margin-top: 15px;">
            <strong>Email:</strong> {{ $application->applicant->email ?? 'N/A' }}<br>
            <strong>Phone:</strong> {{ $application->applicant->profile->phone ?? 'N/A' }}<br>
            <strong>Title:</strong> {{ $application->resume_snapshot['title'] ?? 'Professional candidate' }}
        </div>
    </div>

    @if(isset($application->resume_snapshot['skills']) && is_array($application->resume_snapshot['skills']) && count($application->resume_snapshot['skills']) > 0)
    <div class="section">
        <div class="section-title">Skills & Competencies</div>
        <div class="skills-container">
            @foreach($application->resume_snapshot['skills'] as $skill)
                <span class="skill-tag">{{ $skill }}</span>
            @endforeach
        </div>
    </div>
    @endif

    <div class="section">
        <div class="section-title">Education History</div>
        @if(isset($application->resume_snapshot['education']) && is_array($application->resume_snapshot['education']) && count($application->resume_snapshot['education']) > 0)
            @foreach($application->resume_snapshot['education'] as $edu)
                <div class="experience-item">
                    <h4 class="exp-title">{{ $edu['degree'] ?? 'Degree/Certificate' }}</h4>
                    <p class="exp-company">{{ $edu['institution'] ?? 'Educational Institution' }}</p>
                    <div class="exp-date">{{ $edu['start_date'] ?? '' }} — {{ ($edu['current'] ?? false) ? 'PRESENT' : ($edu['end_date'] ?? '') }}</div>
                    @if(isset($edu['description']))
                        <p class="exp-desc">{{ $edu['description'] }}</p>
                    @endif
                </div>
            @endforeach
        @else
            <p style="font-size: 13px; color: #94a3b8; font-style: italic;">No education history provided.</p>
        @endif
    </div>

    <div class="section">
        <div class="section-title">Professional Experience</div>
        @if(isset($application->resume_snapshot['experience']) && is_array($application->resume_snapshot['experience']) && count($application->resume_snapshot['experience']) > 0)
            @foreach($application->resume_snapshot['experience'] as $exp)
                <div class="experience-item">
                    <h4 class="exp-title">{{ $exp['title'] ?? 'Role' }}</h4>
                    <p class="exp-company">{{ $exp['company'] ?? 'Company' }}</p>
                    <div class="exp-date">{{ $exp['start_date'] ?? '' }} — {{ ($exp['current'] ?? false) ? 'PRESENT' : ($exp['end_date'] ?? '') }}</div>
                    @if(isset($exp['description']))
                        <p class="exp-desc">{{ $exp['description'] }}</p>
                    @endif
                </div>
            @endforeach
        @else
            <p style="font-size: 13px; color: #94a3b8; font-style: italic;">No work history provided.</p>
        @endif
    </div>

    <div class="footer">
        Generated by A27 Unified Hub • © {{ date('Y') }} legacycreativestudios. All rights reserved.
    </div>
</body>
</html>
