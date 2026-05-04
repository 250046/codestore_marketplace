import { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

interface PageSectionProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  linkText?: string;
  linkHref?: string;
  children: ReactNode;
  className?: string;
}

export default function PageSection({
  title,
  subtitle,
  icon,
  linkText,
  linkHref,
  children,
  className = ''
}: PageSectionProps) {
  return (
    <section className={className}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            {icon && <div className="text-blue-600">{icon}</div>}
            <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
          </div>
          {subtitle && <p className="text-gray-600">{subtitle}</p>}
        </div>
        {linkText && linkHref && (
          <a
            href={linkHref}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <span>{linkText}</span>
            <ArrowRight size={20} />
          </a>
        )}
      </div>
      {children}
    </section>
  );
}
