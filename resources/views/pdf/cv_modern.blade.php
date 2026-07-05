<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $data['user']['name'] }} - CV</title>
    <style>
        @page { margin: 0; }
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; font-size: 13px; margin: 0; padding: 0; }
        
        /* Header */
        .header { background-color: #0f172a; color: #ffffff; padding: 40px; }
        .header table { width: 100%; }
        .name { font-size: 32px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 5px 0; }
        .title { font-size: 14px; text-transform: uppercase; letter-spacing: 3px; color: #94a3b8; margin: 0 0 20px 0; }
        .contact-info { margin-top: 15px; }
        .contact-row { margin-bottom: 5px; font-size: 11px; color: #94a3b8; font-weight: lighter; }
        .contact-label { font-weight: bold; color: #64748b; text-transform: uppercase; display: inline-block; width: 60px; }
        
        .avatar-container { text-align: right; vertical-align: top; }
        .avatar { width: 80px; height: 80px; border-radius: 40px; border: 2px solid rgba(255, 255, 255, 0.2); padding: 4px; object-fit: cover; filter: grayscale(100%); }

        /* Main Content using Table for layout */
        .main-content { width: 100%; border-collapse: collapse; }
        .col-left { width: 33%; background-color: #f8fafc; padding: 30px; vertical-align: top; border-right: 1px solid #f1f5f9; }
        .col-right { width: 67%; padding: 30px; vertical-align: top; }

        /* Section Titles */
        .section-title { font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 15px; margin-top: 25px; }
        .section-title.first { margin-top: 0; }

        /* Left Column Content */
        .bio { font-size: 12px; color: #475569; text-align: justify; }
        .skill-item { font-size: 12px; font-weight: 500; color: #475569; margin-bottom: 8px; }
        .skill-dot { display: inline-block; width: 4px; height: 4px; background-color: #94a3b8; border-radius: 2px; margin-right: 8px; vertical-align: middle; }

        /* Right Column Content */
        .exp-item { margin-bottom: 25px; }
        .exp-header { margin-bottom: 5px; }
        .position { font-weight: bold; font-size: 13px; color: #0f172a; text-transform: uppercase; letter-spacing: 1px; float: left; }
        .date { font-size: 10px; font-weight: bold; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; float: right; margin-top: 2px; }
        .clearfix::after { content: ""; clear: both; display: table; }
        .company { font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
        .description { font-size: 12px; color: #475569; text-align: justify; white-space: pre-wrap; }

        .edu-item { margin-bottom: 20px; }
        .institution { font-weight: bold; font-size: 13px; color: #1e293b; text-transform: uppercase; float: left; }
        .edu-date { font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 1px; float: right; }
        .degree { font-size: 12px; color: #475569; font-weight: 500; clear: both; padding-top: 5px; }
        
        .empty-text { font-size: 12px; color: #94a3b8; font-style: italic; }
    </style>
</head>
<body>
    <div class="header">
        <table border="0" cellpadding="0" cellspacing="0">
            <tr>
                <td style="vertical-align: top;">
                    <h1 class="name">{{ $data['user']['name'] }}</h1>
                    <p class="title">{{ $data['title'] }}</p>
                    
                    <div class="contact-info">
                        @if(!empty($data['user']['phone']))
                            <div class="contact-row">
                                <span class="contact-label">Phone:</span>
                                <span>{{ $data['user']['phone'] }}</span>
                            </div>
                        @endif
                        @if(!empty($data['user']['email']))
                            <div class="contact-row">
                                <span class="contact-label">Email:</span>
                                <span>{{ $data['user']['email'] }}</span>
                            </div>
                        @endif
                        @if(!empty($data['location']))
                            <div class="contact-row">
                                <span class="contact-label">Home:</span>
                                <span>{{ $data['location'] }}</span>
                            </div>
                        @endif
                    </div>
                </td>
                @if(!empty($data['user']['avatar']))
                <td class="avatar-container">
                    <!-- Note: DomPDF handles external images poorly sometimes. Ensure the URL is accessible or use base64 -->
                    <img src="{{ $data['user']['avatar'] }}" class="avatar" alt="Avatar">
                </td>
                @endif
            </tr>
        </table>
    </div>

    <table class="main-content" border="0" cellpadding="0" cellspacing="0">
        <tr>
            <!-- LEFT COLUMN -->
            <td class="col-left">
                @if(!empty($data['bio']))
                <div class="section-title first">Profile</div>
                <div class="bio">{{ $data['bio'] }}</div>
                @endif

                <div class="section-title <?php echo empty($data['bio']) ? 'first' : ''; ?>">Skills</div>
                @if(!empty($data['skills']) && count($data['skills']) > 0)
                    @foreach($data['skills'] as $skill)
                        <div class="skill-item">
                            <span class="skill-dot"></span>{{ $skill }}
                        </div>
                    @endforeach
                @else
                    <div class="empty-text">No skills listed</div>
                @endif
            </td>

            <!-- RIGHT COLUMN -->
            <td class="col-right">
                <div class="section-title first">Experience</div>
                @if(!empty($data['experience']) && count($data['experience']) > 0)
                    @foreach($data['experience'] as $exp)
                    <div class="exp-item">
                        <div class="exp-header clearfix">
                            <div class="position">{{ $exp['position'] ?? '' }}</div>
                            <div class="date">
                                @if(!empty($exp['start_date']))
                                    {{ strtoupper(date('M Y', strtotime($exp['start_date']))) }}
                                @endif
                                @if(!empty($exp['current']) && $exp['current'])
                                    - PRESENT
                                @elseif(!empty($exp['end_date']))
                                    - {{ strtoupper(date('M Y', strtotime($exp['end_date']))) }}
                                @endif
                            </div>
                        </div>
                        <div class="company">{{ $exp['company'] ?? '' }}</div>
                        <div class="description">{{ $exp['description'] ?? '' }}</div>
                    </div>
                    @endforeach
                @else
                    <div class="empty-text">No experience listed</div>
                @endif

                <div class="section-title">Education</div>
                @if(!empty($data['education']) && count($data['education']) > 0)
                    @foreach($data['education'] as $edu)
                    <div class="edu-item">
                        <div class="clearfix">
                            <div class="institution">{{ $edu['institution'] ?? '' }}</div>
                            <div class="edu-date">
                                @if(!empty($edu['start_date']))
                                    {{ strtoupper(date('M Y', strtotime($edu['start_date']))) }}
                                @endif
                                @if(!empty($edu['current']) && $edu['current'])
                                    - PRESENT
                                @elseif(!empty($edu['end_date']))
                                    - {{ strtoupper(date('M Y', strtotime($edu['end_date']))) }}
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
                    <div class="empty-text">No education provided</div>
                @endif
            </td>
        </tr>
    </table>
</body>
</html>
