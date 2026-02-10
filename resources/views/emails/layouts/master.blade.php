<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
    <title>{{ config('app.name') }}</title>
    <style>
        /* Base Styles */
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #f8fafc;
            color: #334155;
            margin: 0;
            padding: 0;
            width: 100% !important;
            line-height: 1.6;
            -webkit-font-smoothing: antialiased;
        }
        
        .wrapper {
            background-color: #f8fafc;
            padding: 20px 0;
            width: 100%;
        }

        .content {
            background-color: #ffffff;
            margin: 0 auto;
            max-width: 600px;
            padding: 0;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            border: 1px solid #e2e8f0;
        }

        /* Top Navigation Bar */
        .top-nav {
            background-color: #1e293b;
            padding: 16px 24px;
            color: #ffffff;
            border-bottom: 4px solid #D4AF37; /* Gold Accent */
        }
        
        .top-nav table {
            width: 100%;
        }
        
        .top-nav .app-logo {
            font-size: 20px;
            font-weight: 700;
            letter-spacing: -0.025em;
        }
        
        .top-nav a {
            color: #ffffff;
            text-decoration: none;
        }

        /* Hero Header Section */
        .hero {
            background: linear-gradient(135deg, #73003e 0%, #4a0028 100%); /* Project Plum Gradient */
            padding: 48px 24px;
            text-align: center;
            color: #ffffff;
        }

        .hero-icon-container {
            background-color: rgba(255, 255, 255, 0.15);
            width: 72px;
            height: 72px;
            border-radius: 20px;
            margin: 0 auto 24px;
            display: table;
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .hero-icon-inner {
            display: table-cell;
            vertical-align: middle;
            text-align: center;
            font-size: 32px;
        }
        
        .hero-icon-inner img {
            width: 36px;
            height: 36px;
        }

        .hero h1 {
            font-size: 32px;
            margin: 0 0 8px 0;
            font-weight: 800;
            letter-spacing: -0.025em;
            color: #ffffff;
        }

        .hero .date {
            font-size: 14px;
            color: #e2e8f0;
            font-weight: 500;
        }

        /* Main Body Content */
        .body {
            padding: 40px 32px;
            background-color: #ffffff;
        }

        .body p {
            margin: 0 0 20px 0;
            color: #475569;
            font-size: 16px;
            line-height: 1.7;
        }

        .body strong {
            color: #0f172a;
            font-weight: 600;
        }

        /* Action Button */
        .button-container {
            text-align: center;
            margin: 32px 0;
        }

        .button {
            display: inline-block;
            background-color: #73003e;
            color: #ffffff !important;
            padding: 14px 32px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 700;
            font-size: 16px;
            box-shadow: 0 4px 6px -1px rgba(115, 0, 62, 0.2);
        }

        /* Footer Section */
        .footer {
            padding: 32px;
            text-align: center;
            font-size: 14px;
            color: #64748b;
            background-color: #f8fafc;
            border-top: 1px solid #e2e8f0;
        }

        .footer p {
            margin: 0 0 10px 0;
        }

        .footer a {
            color: #73003e;
            text-decoration: none;
            font-weight: 600;
        }

        .footer .bottom-links {
            margin-top: 24px;
            padding-top: 24px;
            border-top: 1px solid #e2e8f0;
        }

        /* Responsive */
        @media only screen and (max-width: 600px) {
            .wrapper {
                padding: 0 !important;
            }
            .content {
                width: 100% !important;
                border-radius: 0 !important;
                border: none !important;
            }
            .body {
                padding: 32px 20px !important;
            }
            .hero h1 {
                font-size: 26px !important;
            }
        }
    </style>
</head>
<body>
    @php
        $siteName = \App\Models\Setting::where('key', 'site_name')->value('value') ?? config('app.name');
        $supportEmail = \App\Models\Setting::where('key', 'support_email')->value('value') ?? 'support@a27unifiedhub.com';
    @endphp
    <div class="wrapper">
        <div class="content">
            <!-- Top Nav -->
            <div class="top-nav">
                <table>
                    <tr>
                        <td class="app-logo">
                            {{ $siteName }}
                        </td>
                        <td style="text-align: right; font-size: 12px; color: #cbd5e1;">
                            <a href="{{ url('/') }}" style="color: #cbd5e1;">Visit Site</a>
                        </td>
                    </tr>
                </table>
            </div>

            <!-- Hero Section -->
            <div class="hero">
                <div class="hero-icon-container">
                    <div class="hero-icon-inner">
                        @yield('hero-icon')
                    </div>
                </div>
                <h1>@yield('hero-title')</h1>
                <div class="date">{{ date('j M, Y') }}</div>
            </div>
            
            <!-- Body Section -->
            <div class="body">
                @yield('content')
            </div>

            <!-- Footer Section -->
            <div class="footer">
                <p>Regards,</p>
                <p><strong>The {{ $siteName }} Team</strong></p>

                <div class="bottom-links">
                    Questions? Reach out via <a href="mailto:{{ $supportEmail }}">Support</a> or visit our <a href="{{ url('/help') }}">Help Center</a>.
                </div>
                <div style="margin-top: 20px; font-size: 11px; color: #94a3b8;">
                    &copy; {{ date('Y') }} {{ $siteName }}. All rights reserved.
                </div>
            </div>
        </div>
    </div>
</body>
</html>

