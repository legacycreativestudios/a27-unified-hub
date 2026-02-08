<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;
use App\Models\User;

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
        \Illuminate\Support\Facades\Notification::extend('custom_db', function ($app) {
            return new \App\Channels\CustomDatabaseChannel();
        });

        Gate::define('manage-system', function (User $user) {
            return $user->isAdmin() || $user->isStaff();
        });

        \App\Models\User::observe(\App\Observers\UserObserver::class);

        \Illuminate\Support\Facades\Event::listen(
            \Illuminate\Mail\Events\MessageSending::class,
            \App\Listeners\LogEmailSending::class
        );

        \Illuminate\Support\Facades\Event::listen(
            \Illuminate\Mail\Events\MessageSent::class,
            \App\Listeners\LogEmailSent::class
        );

        // Listen for failed queue jobs (including mail jobs)
        \Illuminate\Support\Facades\Event::listen(
            \Illuminate\Queue\Events\JobFailed::class,
            \App\Listeners\LogEmailFailed::class
        );

        // Override Config from Database for Failover
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('settings')) {
                // Fetch email settings from DB
                $mailSettings = \App\Models\Setting::where('group', 'email')->get();
                
                if ($mailSettings->isNotEmpty()) {
                    $dbConfig = [];
                    foreach ($mailSettings as $setting) {
                        $dbConfig[$setting->key] = $setting->value;
                    }

                    // 1. Determine which mailer/driver to use
                    $driver = $dbConfig['mail_driver'] ?? 'smtp';
                    
                    // 2. Populate the 'smtp_db' mailer config
                    if ($driver === 'smtp') {
                        if (!empty($dbConfig['mail_host'])) {
                            config(['mail.mailers.smtp_db.host' => $dbConfig['mail_host']]);
                        }
                        if (!empty($dbConfig['mail_port'])) {
                            config(['mail.mailers.smtp_db.port' => $dbConfig['mail_port']]);
                        }
                        if (!empty($dbConfig['mail_username'])) {
                            config(['mail.mailers.smtp_db.username' => $dbConfig['mail_username']]);
                        }
                        if (!empty($dbConfig['mail_password'])) {
                            config(['mail.mailers.smtp_db.password' => $dbConfig['mail_password']]);
                        }
                        if (!empty($dbConfig['mail_encryption'])) {
                            config(['mail.mailers.smtp_db.encryption' => $dbConfig['mail_encryption']]);
                        }
                        
                        // Set default to smtp_db instead of failover to avoid ambiguity
                        config(['mail.default' => 'smtp_db']);
                    } else {
                        config(['mail.default' => $driver]);
                    }

                    // 3. Set Global From Address if provided in DB
                    if (!empty($dbConfig['mail_from_address'])) {
                        config(['mail.from.address' => $dbConfig['mail_from_address']]);
                    }
                    if (!empty($dbConfig['mail_from_name'])) {
                        config(['mail.from.name' => $dbConfig['mail_from_name']]);
                    }

                    // 4. Override Debug Mode
                    $appDebugSetting = \App\Models\Setting::where('key', 'app_debug')->first();
                    if ($appDebugSetting) {
                        config(['app.debug' => (bool)$appDebugSetting->value]);
                    }

                    // 5. Shared Design/Branding Settings
                    $siteName = \App\Models\Setting::where('key', 'site_name')->value('value');
                    if ($siteName) {
                        config(['app.name' => $siteName]);
                        view()->share('site_name', $siteName);
                    }

                    $siteLogo = \App\Models\Setting::where('key', 'site_logo_light')->value('value');
                    view()->share('site_logo', $siteLogo);

                    $siteFavicon = \App\Models\Setting::where('key', 'site_favicon')->value('value');
                    view()->share('site_favicon', $siteFavicon);

                    $siteDescription = \App\Models\Setting::where('key', 'site_description')->value('value');
                    view()->share('site_description', $siteDescription);
                }
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Mail Config Override Failed: ' . $e->getMessage());
        }
    }
}
