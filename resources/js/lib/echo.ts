import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Define the global Pusher for Echo
(window as any).Pusher = Pusher;

const key = import.meta.env.VITE_REVERB_APP_KEY;

let echoInstance: any = null;

if (key) {
    echoInstance = new Echo({
        broadcaster: 'reverb',
        key: key,
        wsHost: import.meta.env.VITE_REVERB_HOST,
        wsPort: import.meta.env.VITE_REVERB_PORT ?? 80,
        wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
        enabledTransports: ['ws', 'wss'],
        authEndpoint: '/api/broadcasting/auth',
        auth: {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            }
        }
    });
} else {
    // Return a dummy object to prevent frontend crashes when VITE keys are missing
    echoInstance = {
        private: () => ({
            notification: () => ({
                stopListening: () => { }
            }),
            listen: () => ({
                stopListening: () => { }
            })
        }),
        channel: () => ({
            listen: () => ({
                stopListening: () => { }
            })
        }),
        leave: () => { },
        join: () => ({
            here: () => ({ joining: () => ({ leaving: () => ({ listen: () => ({}) }) }) }),
            listen: () => ({})
        })
    };
}

export const echo = echoInstance;
