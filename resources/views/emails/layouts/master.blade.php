<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
    <meta name="color-scheme" content="light dark" />
    <meta name="supported-color-schemes" content="light dark" />
    <title>{{ config('app.name') }}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';
            background-color: #f8fafc;
            color: #333333;
            margin: 0;
            padding: 0;
            width: 100% !important;
            line-height: 1.6;
        }
        
        .wrapper {
            background-color: #f8fafc;
            padding: 30px 15px;
            width: 100%;
        }

        .content {
            background-color: #ffffff;
            margin: 0 auto;
            max-width: 600px;
            padding: 0;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.08);
            overflow: hidden;
        }

        .header {
            text-align: center;
            padding: 30px 20px;
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
        }

        .header img.logo {
            max-height: 50px;
            width: auto;
            margin-bottom: 10px;
        }

        .header h1 {
            color: #ffffff;
            font-size: 24px;
            margin: 0;
            font-weight: 600;
        }

        .body {
            padding: 30px 25px;
        }

        .body p {
            margin: 0 0 16px 0;
            color: #374151;
        }

        .footer {
            text-align: center;
            font-size: 12px;
            color: #64748b;
            padding: 25px;
            border-top: 1px solid #e2e8f0;
            background-color: #f8fafc;
        }

        .footer p {
            margin: 0 0 10px 0;
        }

        .footer a {
            color: #64748b;
            text-decoration: underline;
        }

        .footer a:hover {
            color: #2563eb;
        }

        .social-links {
            margin: 15px 0;
        }

        .social-links a {
            display: inline-block;
            margin: 0 8px;
            color: #64748b;
            text-decoration: none;
            font-size: 13px;
        }

        .social-links a:hover {
            color: #2563eb;
        }

        a {
            color: #2563eb;
            text-decoration: none;
        }
        
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            color: #ffffff !important;
            padding: 14px 28px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 15px;
            margin: 20px 0;
            box-shadow: 0 2px 4px rgba(37, 99, 235, 0.3);
            transition: all 0.2s ease;
        }

        .button:hover {
            background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
            box-shadow: 0 4px 8px rgba(37, 99, 235, 0.4);
        }

        .divider {
            height: 1px;
            background-color: #e2e8f0;
            margin: 20px 0;
        }

        .unsubscribe-text {
            font-size: 11px;
            color: #94a3b8;
            margin-top: 15px;
        }

        @media only screen and (max-width: 600px) {
            .content {
                margin: 0 10px;
            }
            .body {
                padding: 20px 15px;
            }
            .header {
                padding: 20px 15px;
            }
            .footer {
                padding: 20px 15px;
            }
        }

        @media (prefers-color-scheme: dark) {
            body, .wrapper {
                background-color: #0f172a !important;
                color: #e2e8f0 !important;
            }
            .content {
                background-color: #1e293b !important;
                box-shadow: 0 4px 6px rgba(0,0,0,0.3) !important;
            }
            .body p {
                color: #e2e8f0 !important;
            }
            .footer {
                background-color: #0f172a !important;
                border-top-color: #334155 !important;
            }
            .footer p, .footer a, .social-links a {
                color: #94a3b8 !important;
            }
            .divider {
                background-color: #334155 !important;
            }
        }
    </style>
</head>
<body>
    <div class="wrapper">
        <div class="content">
            <div class="header">
                @php
                    $logoUrl = \App\Models\Setting::where('key', 'site_logo_light')->value('value');
                    $siteName = \App\Models\Setting::where('key', 'site_name')->value('value') ?? config('app.name');
                @endphp
                @if($logoUrl)
                    <img src="{{ $logoUrl }}" alt="{{ $siteName }}" class="logo">
                @endif
                <h1>{{ $siteName }}</h1>
            </div>
            
            <div class="body">
                @yield('content')
            </div>

            <div class="footer">
                @php
                    $supportEmail = \App\Models\Setting::where('key', 'support_email')->value('value');
                @endphp
                
                <div class="social-links">
                    {{-- Add social links here when configured in settings --}}
                    {{-- Example: <a href="#">Facebook</a> | <a href="#">LinkedIn</a> | <a href="#">Twitter</a> --}}
                </div>

                <p>&copy; {{ date('Y') }} {{ $siteName }}. All rights reserved.</p>
                
                @if($supportEmail)
                    <p>Questions? Contact us at <a href="mailto:{{ $supportEmail }}">{{ $supportEmail }}</a></p>
                @endif

                <p class="unsubscribe-text">
                    You're receiving this email because you have an account with us.
                    {{-- <a href="#">Manage email preferences</a> | <a href="#">Unsubscribe</a> --}}
                </p>
            </div>
        </div>
    </div>
</body>
</html>

