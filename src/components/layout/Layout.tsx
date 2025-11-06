import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { useEffect, useState } from 'react';

export default function Layout() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Different background for different pages
  const getPageBackground = () => {
    if (location.pathname === '/') {
      return 'bg-gradient-to-br from-blue-50 via-white to-purple-50';
    }
    if (location.pathname.startsWith('/problems')) {
      return 'bg-gray-50';
    }
    if (location.pathname.startsWith('/contests')) {
      return 'bg-gradient-to-br from-purple-50 to-pink-50';
    }
    return 'bg-gray-50';
  };

  return (
    <div className={`min-h-screen flex flex-col ${getPageBackground()}`}>
      {/* Floating header on scroll */}
      <div className={`transition-all duration-300 ${isScrolled ? 'shadow-lg' : ''}`}>
        <Header />
      </div>
      
      {/* Main content with smooth transitions */}
      <main className="flex-1 relative">
        {/* Page transition overlay */}
        <div className="absolute inset-0 bg-white opacity-0 pointer-events-none transition-opacity duration-300" />
        
        {/* Content */}
        <div className="relative z-10">
          <Outlet />
        </div>
        
        {/* Scroll to top button */}
        {isScrolled && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-8 right-8 w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 z-50 flex items-center justify-center"
            aria-label="Scroll to top"
          >
            <span className="text-lg">↑</span>
          </button>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
