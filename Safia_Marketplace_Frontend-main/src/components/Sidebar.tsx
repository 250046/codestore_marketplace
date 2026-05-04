import { Home, Package, Wrench, Building2, HelpCircle, User, GraduationCap, Truck, Briefcase, X } from 'lucide-react';

interface NavSection {
  title: string;
  items: NavItem[];
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  external?: boolean;
}

const navSections: NavSection[] = [
  {
    title: 'MARKETPLACE',
    items: [
      { label: 'General', icon: <Home size={20} />, path: '/' },
      { label: 'Codestore Campus', icon: <GraduationCap size={20} />, path: '/campus' },
      { label: 'Product catalog', icon: <Package size={20} />, path: '/catalog' },
      { label: 'Suppliers', icon: <Truck size={20} />, path: '/suppliers' },
      { label: 'Codestore Internship', icon: <Briefcase size={20} />, path: '/internship' },
    ],
  },
  {
    title: 'FOR BUSINESS',
    items: [
      { label: 'Apps & Services', icon: <Wrench size={20} />, path: '/services' },
      { label: 'Solutions', icon: <Building2 size={20} />, path: '/solutions' },
      { label: "Supplier's account", icon: <User size={20} />, path: '/supplier' },
    ],
  },
  {
    title: 'HELP',
    items: [
      { label: 'FAQ', icon: <HelpCircle size={20} />, path: '/faq' },
      { label: 'Chat & support', icon: <HelpCircle size={20} />, path: '/support' },
    ],
  },
];

interface SidebarProps {
  currentPath?: string;
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  currentPath = '/',
  mobileOpen = false,
  onClose,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`w-72 max-w-[85vw] md:w-64 bg-white border-r border-gray-200 fixed left-0 top-28 md:top-16 bottom-0 overflow-y-auto z-40 transform transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
      <div className="md:hidden sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-700">Navigation</p>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="py-4 md:py-6">
        {navSections.map((section, idx) => (
          <div key={idx} className="mb-8">
            <h3 className="px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              {section.title}
            </h3>
            <ul>
              {section.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  <a
                    href={item.path}
                    onClick={onClose}
                    className={`flex items-center px-6 py-3 text-sm transition-colors ${
                      currentPath === item.path
                        ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600 font-medium'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
    </>
  );
}
