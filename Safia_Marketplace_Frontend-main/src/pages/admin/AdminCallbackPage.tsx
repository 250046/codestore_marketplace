import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function AdminCallbackPage() {
  useEffect(() => {
    // Get token from URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (token) {
      // Store token
      localStorage.setItem('admin_token', token);
      // Redirect to dashboard
      window.location.href = '/admin/dashboard';
    } else {
      // No token, redirect to login with error
      window.location.href = '/admin?error=Authentication failed. Please try again.';
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mx-auto" />
        <p className="text-slate-400 mt-4">Completing sign in...</p>
      </div>
    </div>
  );
}
