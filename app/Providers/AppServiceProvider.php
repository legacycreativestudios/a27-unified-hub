<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Cache\RateLimiting\Limit;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \Illuminate\Support\Facades\Mail::extend('brevo', function (array $config) {
            return new \App\Mail\Transport\BrevoTransport(
                $config['key'] ?? ''
            );
        });

        \Illuminate\Support\Facades\Notification::extend('custom_db', function ($app) {
            return new \App\Channels\CustomDatabaseChannel;
        });

        // Rate limit for outbound emails (e.g., max 10 per minute)
        RateLimiter::for('emails', function ($job) {
            return Limit::perMinute(10);
        });

        Gate::define('manage-system', function (User $user) {
            return $user->isAdmin() || $user->isStaff();
        });

        \App\Models\User::observe(\App\Observers\UserObserver::class);

        \App\Models\User::observe(\App\Observers\UserObserver::class);

        // Override Config from Database for Failover (Cached for 24 hours)

        // Override Config from Database for Failover (Cached for 24 hours)
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('settings')) {
                $dbConfig = \Illuminate\Support\Facades\Cache::remember('system_settings_config', 86400, function () {
                    $settings = \App\Models\Setting::whereIn('group', ['email', 'system', 'branding'])->get();
                    $config = [];
                    foreach ($settings as $setting) {
                        $config[$setting->key] = $setting->value;
                    }

                    // Also fetch individual keys needed for sharing
                    $keys = ['site_name', 'site_logo_light', 'site_favicon', 'site_description', 'app_debug'];
                    foreach ($keys as $key) {
                        if (! isset($config[$key])) {
                            $config[$key] = \App\Models\Setting::where('key', $key)->value('value');
                        }
                    }

                    return $config;
                });

                if (! empty($dbConfig)) {
                    // 1. Determine which mailer/driver to use
                    $driver = app()->environment('local') ? 'log' : ($dbConfig['mail_driver'] ?? 'brevo');

                    // 2. Populate the 'brevo' mailer config
                    if ($driver === 'brevo') {
                        $brevoKey = $dbConfig['brevo_api_key'] ?? env('BREVO_API_KEY');
                        if (! empty($brevoKey)) {
                            config(['mail.mailers.brevo.key' => $brevoKey]);
                            config(['mail.default' => 'brevo']);
                        } else {
                            config(['mail.default' => env('MAIL_MAILER', 'log')]);
                        }
                    } else {
                        config(['mail.default' => $driver]);
                    }

                    // 3. Set Global From Address if provided in DB
                    if (! empty($dbConfig['mail_from_address'])) {
                        config(['mail.from.address' => $dbConfig['mail_from_address']]);
                    }
                    if (! empty($dbConfig['mail_from_name'])) {
                        config(['mail.from.name' => $dbConfig['mail_from_name']]);
                    }

                    // 4. Override Debug Mode
                    if (isset($dbConfig['app_debug'])) {
                        config(['app.debug' => (bool) $dbConfig['app_debug']]);
                    }

                    // 5. Shared Design/Branding Settings
                    if (! empty($dbConfig['site_name'])) {
                        config(['app.name' => $dbConfig['site_name']]);
                        view()->share('site_name', $dbConfig['site_name']);
                    }

                    if (! empty($dbConfig['site_logo_light'])) {
                        view()->share('site_logo', $dbConfig['site_logo_light']);
                    }

                    if (! empty($dbConfig['site_favicon'])) {
                        view()->share('site_favicon', $dbConfig['site_favicon']);
                    }

                    if (! empty($dbConfig['site_description'])) {
                        view()->share('site_description', $dbConfig['site_description']);
                    }
                }
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Mail Config Override Failed: '.$e->getMessage());
        }
    }
}
