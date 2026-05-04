import { useEffect } from 'react';
import LoadingState from '../components/LoadingState';
import Layout from '../components/Layout';

export default function AuthCallbackPage() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token') || params.get('access_token');

    if (token) {
      localStorage.setItem('access_token', token);
    }

    // AuthContext may already have consumed the query token and cleaned the URL.
    // If a token exists in storage, continue to home so auth can hydrate normally.
    const storedToken = localStorage.getItem('access_token');
    if (storedToken) {
      window.location.replace('/');
      return;
    }

    window.location.replace('/login?error=Login%20failed.%20Please%20try%20again.');
  }, []);

  return (
    <Layout>
      <LoadingState message="Completing login..." fullScreen />
    </Layout>
  );
}
