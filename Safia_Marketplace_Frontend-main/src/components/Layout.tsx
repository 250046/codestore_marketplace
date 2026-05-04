import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  currentPath?: string;
}

export default function Layout({ children, currentPath }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activePath = currentPath || window.location.pathname;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMobileMenuToggle={() => setMobileMenuOpen((prev) => !prev)} />
      <Sidebar
        currentPath={activePath}
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <main className="md:ml-64 pt-28 md:pt-16">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
