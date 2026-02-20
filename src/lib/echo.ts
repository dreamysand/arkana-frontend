import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

export const createEchoInstance = () => {
    const token = localStorage.getItem('token');
    
    // Ambil base URL dari env (Misal: https://205b...ngrok-free.app)
    const apiUrl = import.meta.env.VITE_API_URL; 
    
    return new Echo({
        broadcaster: "reverb",
        key: import.meta.env.VITE_REVERB_APP_KEY,
        // Host Reverb juga harus diarahkan ke domain Ngrok kalau Reverb-nya di-expose, 
        // tapi kalau cuma mau betulin Auth dulu, pastikan authEndpoint benar:
        wsHost: import.meta.env.VITE_REVERB_HOST || "localhost",
        wsPort: Number(import.meta.env.VITE_REVERB_PORT) || 8080,
        wssPort: Number(import.meta.env.VITE_REVERB_PORT) || 8080,
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME || 'http') === 'https',
        enabledTransports: ["ws", "wss"],
        
        // --- PERBAIKAN DI SINI ---
        authEndpoint: `${apiUrl}/broadcasting/auth`, 
        auth: {
            headers: {
                Authorization: token ? `Bearer ${token}` : "",
                Accept: 'application/json',
                // Jangan lupa tambahin header ngrok biar nggak kena intersep halaman warning
                'ngrok-skip-browser-warning': 'true',
            },
        },
    });
};

// Instance awal (mungkin tanpa auth jika belum login)
export let echo = createEchoInstance();

// Fungsi untuk update instance setelah login
export const updateEchoAuth = () => {
    echo = createEchoInstance();
};