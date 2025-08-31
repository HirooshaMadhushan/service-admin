import React, { useState } from 'react';
import { Home, Calendar, Users, Menu, X, Package, Settings, BarChart3, FileText, Shield, CreditCard } from 'lucide-react';
import PackageDetails from './PackageDetails';
import Reviews from './Reviews';
import ContactDetails from './ContactDetails';
import BookingDashboard from './BookingDetails';
import DashboardHome from './DashboardHome';
import UserPage from './UserPage';

const navigation = [
  { name: 'Dashboard', key: 'dashboard', icon: Home, component: DashboardHome },
  { name: 'Bookings', key: 'bookings', icon: Calendar, component: BookingDashboard },
  { name: 'Customers', key: 'customers', icon: Users, component: UserPage },
  { name: 'Packages', key: 'packages', icon: Package, component: PackageDetails },
  { name: 'Contacts', key: 'contacts', icon: BarChart3, component: ContactDetails },
  { name: 'Reviews', key: 'reviews', icon: FileText, component: Reviews},
  { name: 'Payments', key: 'payments', icon: CreditCard, component: null },
  { name: 'Settings', key: 'settings', icon: Settings, component: null },
];

const AdminDashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Keep sidebar open on desktop by default
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Call once on mount

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderContent = () => {
    // Find the active menu item
    const activeItem = navigation.find(item => item.key === activeTab);
    
    if (activeItem && activeItem.component) {
      // Render the actual imported component
      const ComponentToRender = activeItem.component;
      return <ComponentToRender />;
    }
    
    // Fallback for components that aren't imported yet
    const pageTitle = activeItem ? activeItem.name : 'Dashboard';
    
    switch(activeTab) {
      case 'dashboard':
        return <DashboardHome />;
      default:
        return (
          <div className="p-8 animate-fade-in">
            <div className="mb-8 animate-slide-up">
              <h1 className="text-3xl font-bold text-black mb-2">{pageTitle}</h1>
              <p className="text-black opacity-70">Manage your {pageTitle.toLowerCase()} here</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-8 shadow-lg text-center animate-scale-in hover:shadow-xl transition-all duration-300 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 50%, transparent 100%)' }}></div>
              <div className="mb-6 relative z-10">
                {activeItem && (
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full shadow-lg animate-bounce-slow" style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
                    <activeItem.icon size={36} className="text-white" />
                  </div>
                )}
              </div>
              <h3 className="text-xl font-semibold text-black mb-2 relative z-10">{pageTitle} Module</h3>
              <p className="text-gray-600 relative z-10">This section is under development. The {pageTitle.toLowerCase()} component will be added here.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      {/* Custom CSS Styles */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slide-up {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes slide-in-left {
          from { transform: translateX(-20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        
        @keyframes fade-in-up {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(-5%); }
          50% { transform: translateY(0); }
        }
        
        @keyframes blue-glow {
          0%, 100% { box-shadow: 0 0 5px #3b82f6, 0 0 10px #3b82f6, 0 0 15px #3b82f6; }
          50% { box-shadow: 0 0 10px #3b82f6, 0 0 20px #3b82f6, 0 0 30px #3b82f6; }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        
        .animate-slide-up {
          animation: slide-up 0.8s ease-out forwards;
        }
        
        .animate-slide-in-left {
          animation: slide-in-left 0.6s ease-out forwards;
        }
        
        .animate-scale-in {
          animation: scale-in 0.5s ease-out forwards;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
        
        .blue-glow {
          animation: blue-glow 2s ease-in-out infinite alternate;
        }
        
        .sidebar-item {
          position: relative;
          overflow: hidden;
        }
        
        .sidebar-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.1), transparent);
          transition: left 0.5s;
        }
        
        .sidebar-item:hover::before {
          left: 100%;
        }
        
        .search-input:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
          outline: none;
        }
      `}</style>

      {/* Sidebar */}
      <aside className={`fixed lg:static z-30 inset-y-0 left-0 w-64 transition-all duration-500 ease-in-out transform ${
        sidebarOpen ? 'translate-x-0 scale-100' : '-translate-x-full lg:translate-x-0 lg:scale-100 scale-95'
      } shadow-2xl flex flex-col relative h-full overflow-hidden`}
      style={{
        background: 'linear-gradient(145deg, #2c3e50 0%, #34495e 25%, #3b4a5c 50%, #485a6b 75%, #556b7d 100%)',
        boxShadow: '0 25px 50px -12px rgba(44, 62, 80, 0.3)'
      }}>
        
        {/* Decorative shapes */}
        <div className="absolute top-12 right-6 w-16 h-16 rounded-full opacity-10 animate-pulse" 
             style={{ background: 'radial-gradient(circle, rgba(52, 152, 219, 0.6) 0%, transparent 70%)' }}></div>
        <div className="absolute bottom-24 left-6 w-10 h-10 rounded-lg rotate-45 opacity-15 animate-bounce-slow" 
             style={{ background: 'linear-gradient(45deg, rgba(46, 204, 113, 0.4) 0%, transparent 100%)' }}></div>
        <div className="absolute top-1/3 left-3 w-4 h-4 rounded-full opacity-20 animate-pulse" 
             style={{ background: 'radial-gradient(circle, rgba(241, 196, 15, 0.7) 0%, transparent 70%)' }}></div>
        <div className="absolute top-2/3 right-3 w-6 h-6 rounded-full opacity-12 animate-pulse" 
             style={{ background: 'radial-gradient(circle, rgba(231, 76, 60, 0.5) 0%, transparent 70%)' }}></div>

        {/* Logo/Brand */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-gray-600/30 animate-slide-up relative z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg blue-glow transform hover:rotate-12 transition-transform duration-300" style={{
              background: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)',
              boxShadow: '0 4px 14px 0 rgba(52, 152, 219, 0.39)'
            }}>
              <Shield size={24} className="text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">CarService Pro</span>
          </div>
          <button 
            className="lg:hidden text-white hover:text-gray-200 transition-all duration-300 p-2 rounded-lg hover:bg-white/10 transform hover:scale-110" 
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto relative z-10">
          {navigation.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                onClick={() => { 
                  setActiveTab(item.key); 
                  if (window.innerWidth < 1024) setSidebarOpen(false); 
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 sidebar-item group ${
                  activeTab === item.key 
                    ? 'bg-white shadow-xl text-gray-800 transform scale-105' 
                    : 'text-gray-200 hover:bg-white/10 hover:text-white hover:shadow-lg hover:scale-102 transform'
                }`}
                style={{ 
                  animationDelay: `${index * 0.1}s`
                }}
              >
                <Icon size={20} className={`transform group-hover:scale-110 transition-transform duration-200 ${
                  activeTab === item.key ? 'text-blue-600' : 'text-gray-200'
                }`} />
                <span className="font-semibold">{item.name}</span>
                {activeTab === item.key && (
                  <div className="ml-auto w-2 h-2 rounded-full animate-pulse bg-blue-500"></div>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="px-6 py-4 border-t border-gray-600/30 relative z-10" 
             style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
          <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-all duration-300 cursor-pointer group">
            <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-all duration-300"
                 style={{ background: 'linear-gradient(135deg, #e67e22 0%, #d35400 100%)' }}>
              <span className="text-white font-bold text-sm">AD</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm truncate group-hover:text-white transition-colors duration-300">Admin User</p>
              <p className="text-gray-300 text-xs truncate group-hover:text-gray-200 transition-colors duration-300">admin@carservice.com</p>
            </div>
            <div className="w-2 h-2 rounded-full animate-pulse bg-green-400"></div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-lg z-20 animate-slide-up overflow-hidden flex-shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/30 to-transparent opacity-50"></div>
          <div className="flex items-center justify-between px-6 lg:px-8 py-4 relative z-10">
            <div className="flex items-center space-x-4">
              <button 
                className="lg:hidden text-white hover:text-white transition-all duration-300 p-3 rounded-xl transform hover:scale-110 hover:shadow-lg"
                style={{ background: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)' }}
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={20} />
              </button>
              <div className="animate-fade-in">
                <h1 className="text-xl font-bold text-black">Admin Dashboard</h1>
                <p className="text-black opacity-60 text-sm">Manage your car service operations</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden md:block animate-scale-in">
                <input
                  type="text"
                  placeholder="Search..."
                  className="search-input px-4 py-2 border-2 border-gray-200 rounded-xl bg-white text-black placeholder-black placeholder-opacity-60 transition-all duration-300 transform hover:scale-105 focus:outline-none"
                />
              </div>
              
              <div className="flex items-center space-x-3 pl-4 border-l border-gray-200 animate-slide-in-left">
                <div className="text-right hidden sm:block">
                  <p className="text-black font-semibold text-sm">John Doe</p>
                  <p className="text-black opacity-60 text-xs">Administrator</p>
                </div>
                <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg cursor-pointer transform hover:scale-110 transition-all duration-300"
                     style={{ background: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)' }}>
                  <span className="text-white font-bold text-sm">JD</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 bg-gray-50 relative overflow-y-auto">
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-5 animate-pulse pointer-events-none"
               style={{ background: 'radial-gradient(circle, #3498db 0%, transparent 70%)' }}></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full opacity-5 animate-bounce-slow pointer-events-none"
               style={{ background: 'radial-gradient(circle, #2980b9 0%, transparent 70%)' }}></div>
          <div className="absolute top-1/2 right-10 w-32 h-32 rounded-full opacity-3 animate-pulse pointer-events-none"
               style={{ background: 'radial-gradient(circle, #52c41a 0%, transparent 70%)' }}></div>
          <div className="relative z-10 min-h-full">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-60 lg:hidden transition-all duration-500 animate-fade-in" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}
    </div>
  );
};

export default AdminDashboardLayout;