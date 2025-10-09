import { Home, MessageSquare, BookOpen, Users, BarChart3, Heart } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  role: 'student' | 'staff' | 'admin';
}

export default function Navbar({ activeTab, setActiveTab, role }: NavbarProps) {
  const getNavItems = () => {
    switch (role) {
      case 'student':
        return [
          { id: 'home', label: 'Home', icon: Home },
          { id: 'chat', label: 'Anonymous Chat', icon: MessageSquare },
          { id: 'books', label: 'Suggestion', icon: BookOpen },
        ];
      case 'staff':
        return [
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          { id: 'mentees', label: 'Mentees', icon: Users },
          { id: 'counselling', label: 'Counselling', icon: MessageSquare },
        ];
      case 'admin':
        return [
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'overstressed', label: 'Over Stressed', icon: Users },
          { id: 'feedback', label: 'Student Feedback', icon: Heart },
          { id: 'messages', label: 'Messages', icon: MessageSquare },
          { id: 'counselling', label: 'Counselling', icon: MessageSquare },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200 mt-[72px] sticky top-[72px] z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === item.id
                    ? 'border-blue-600 text-blue-600 font-medium'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
