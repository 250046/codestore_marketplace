import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  gradient?: boolean;
  children?: ReactNode;
  icon?: ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  gradient = false,
  children,
  icon
}: PageHeaderProps) {
  const baseClasses = "rounded-2xl p-12";
  const colorClasses = gradient
    ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white"
    : "bg-white shadow-sm border border-gray-100";

  return (
    <div className={`${baseClasses} ${colorClasses}`}>
      <div className="max-w-3xl">
        {icon && <div className="mb-4">{icon}</div>}
        <h1 className={`text-5xl font-bold mb-4 ${gradient ? 'text-white' : 'text-gray-900'}`}>
          {title}
        </h1>
        {subtitle && (
          <p className={`text-xl ${gradient ? 'text-blue-100' : 'text-gray-600'}`}>
            {subtitle}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}
