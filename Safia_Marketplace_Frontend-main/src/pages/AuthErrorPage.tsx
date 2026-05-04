import Layout from '../components/Layout';
import { AlertTriangle } from 'lucide-react';

export default function AuthErrorPage() {
  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} className="text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Login Failed</h1>
            <p className="text-gray-600 mb-6">
              Something went wrong during Google login. Please try again.
            </p>
            <div className="flex flex-col gap-3">
              <a
                href="/login"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
              >
                Try Again
              </a>
              <a
                href="/"
                className="px-6 py-3 text-gray-700 hover:bg-gray-100 font-medium rounded-lg transition-colors"
              >
                Go to Homepage
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
