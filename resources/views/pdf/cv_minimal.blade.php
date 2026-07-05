<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $data['user']['name'] }} - CV</title>
    <style>
        @page { margin: 15mm; }
        body { font-family: 'Times New Roman', Times, serif; color: #111827; line-height: 1.5; font-size: 14px; }
        .header { border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
        .name { font-size: 36px; font-weight: bold; margin: 0 0 5px 0; letter-spacing: -1px; }
        .title { font-size: 18px; color: #4b5563; font-style: italic; margin: 0 0 15px 0; }
        .contact-info { font-size: 12px; color: #4b5563; font-family: Arial, sans-serif; }
        .contact-item { display: inline-block; margin-right: 15px; margin-bottom: 5px; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 15px; color: #6b7280; font-family: Arial, sans-serif; }
        .bio { font-size: 14px; color: #1f2937; }
        .exp-item { margin-bottom: 20px; }
        .exp-header { margin-bottom: 5px; }
        .company { font-weight: bold; font-size: 16px; float: left; }
        .date { font-size: 12px; color: #6b7280; float: right; font-family: Arial, sans-serif; margin-top: 3px; }
        .clearfix::after { content: ""; clear: both; display: table; }
        .position { color: #374151; font-style: italic; margin-bottom: 5px; }
        .description { color: #374151; white-space: pre-wrap; }
        .edu-item { margin-bottom: 15px; }
        .institution { font-weight: bold; font-size: 15px; float: left; }
        .degree { color: #4b5563; clear: both; }
        .skills-container { margin-top: 10px; }
        .skill-badge { display: inline-block; background-color: #f3f4f6; border: 1px solid #e5e7eb; padding: 3px 8px; border-radius: 3px; font-size: 12px; color: #1f2937; margin-right: 5px; margin-bottom: 5px; font-family: Arial, sans-serif; }
        .preferences { font-size: 12px; color: #4b5563; font-family: Arial, sans-serif; }
        .pref-item { margin-bottom: 5px; }
        .pref-label { font-weight: bold; color: #111827; }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="name">{{ $data['user']['name'] }}</h1>
        <p class="title">{{ $data['title'] }}</p>
        
        <div class="contact-info">
            @if(!empty($data['user']['email']))
                <div class="contact-item">Mail: {{ $data['user']['email'] }}</div>
            @endif
            @if(!empty($data['user']['phone']))
                <div class="contact-item">Phone: {{ $data['user']['phone'] }}</div>
            @endif
            @if(!empty($data['location']))
                <div class="contact-item">Location: {{ $data['location'] }}</div>
            @endif
        </div>
    </div>

    @if(!empty($data['bio']))
    <div class="section">
        <div class="section-title">Profile</div>
        <div class="bio">{{ $data['bio'] }}</div>
    </div>
    @endif

    @if(!empty($data['experience']) && count($data['experience']) > 0)
    <div class="section">
        <div class="section-title">Experience</div>
        @foreach($data['experience'] as $exp)
        <div class="exp-item">
            <div class="exp-header clearfix">
                <div class="company">{{ $exp['company'] ?? '' }}</div>
                <div class="date">
                    @if(!empty($exp['start_date']))
                        {{ date('M Y', strtotime($exp['start_date'])) }}
                    @endif
                    @if(!empty($exp['current']) && $exp['current'])
                        - Present
                    @elseif(!empty($exp['end_date']))
                        - {{ date('M Y', strtotime($exp['end_date'])) }}
                    @endif
                </div>
            </div>
            <div class="position">{{ $exp['position'] ?? '' }}</div>
            <div class="description">{{ $exp['description'] ?? '' }}</div>
        </div>
        @endforeach
    </div>
    @endif

    <div class="section">
        <div class="section-title">Education</div>
        @if(!empty($data['education']) && count($data['education']) > 0)
            @foreach($data['education'] as $edu)
            <div class="edu-item">
                <div class="exp-header clearfix">
                    <div class="institution">{{ $edu['institution'] ?? '' }}</div>
                    <div class="date">
                        @if(!empty($edu['start_date']))
                            {{ date('Y', strtotime($edu['start_date'])) }}
                        @endif
                        @if(!empty($edu['current']) && $edu['current'])
                            - Present
                        @elseif(!empty($edu['end_date']))
                            - {{ date('Y', strtotime($edu['end_date'])) }}
                        @endif
                    </div>
                </div>
                <div class="degree">
                    {{ $edu['degree'] ?? '' }}
                    @if(!empty($edu['field_of_study']))
                        in {{ $edu['field_of_study'] }}
                    @endif
                </div>
            </div>
            @endforeach
        @else
            <p style="color: #9ca3af; font-style: italic; font-size: 12px;">No education provided</p>
        @endif
    </div>

    @if(!empty($data['skills']) && count($data['skills']) > 0)
    <div class="section">
        <div class="section-title">Skills</div>
        <div class="skills-container">
            @foreach($data['skills'] as $skill)
                <span class="skill-badge">{{ $skill }}</span>
            @endforeach
        </div>
    </div>
    @endif

    @if(!empty($data['experience_level']) || (!empty($data['preferred_job_type']) && count($data['preferred_job_type']) > 0))
    <div class="section">
        <div class="section-title">Preferences</div>
        <div class="preferences">
            @if(!empty($data['experience_level']))
                <div class="pref-item">
                    <span class="pref-label">Experience Level:</span>
                    <span style="text-transform: capitalize;">{{ str_replace('-', ' ', $data['experience_level']) }}</span>
                </div>
            @endif
            @if(!empty($data['preferred_job_type']) && count($data['preferred_job_type']) > 0)
                <div class="pref-item">
                    <span class="pref-label">Looking for:</span>
                    <span style="text-transform: capitalize;">{{ implode(', ', array_map(function($t) { return str_replace('-', ' ', $t); }, $data['preferred_job_type'])) }}</span>
                </div>
            @endif
        </div>
    </div>
    @endif
</body>
</html>
