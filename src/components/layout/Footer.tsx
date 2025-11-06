import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 text-white">
      {/* Wave decoration */}
      <div className="w-full">
        <svg viewBox="0 0 1200 120" className="w-full h-12 fill-white">
          <path d="M0,60 C300,120 900,0 1200,60 L1200,0 L0,0 Z"></path>
        </svg>
      </div>
      
      <div className="py-12">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Brand Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold">M</span>
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  MockArena
                </h3>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">
                Master competitive programming with our comprehensive platform. 
                Practice, compete, and level up your coding skills.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="w-8 h-8 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors">
                  <span className="text-sm">📧</span>
                </a>
                <a href="#" className="w-8 h-8 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors">
                  <span className="text-sm">🐙</span>
                </a>
                <a href="#" className="w-8 h-8 bg-gray-800 hover:bg-purple-600 rounded-lg flex items-center justify-center transition-colors">
                  <span className="text-sm">💬</span>
                </a>
              </div>
            </div>
            
            {/* Practice Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-lg flex items-center space-x-2">
                <span className="text-blue-400">🎯</span>
                <span>Practice</span>
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link 
                    to="/problems" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">🧩</span>
                    <span>All Problems</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/contests" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">🏆</span>
                    <span>Live Contests</span>
                  </Link>
                </li>
                <li>
                  <a 
                    href="#" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">📚</span>
                    <span>Study Plans</span>
                  </a>
                </li>
              </ul>
            </div>
            
            {/* Community Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-lg flex items-center space-x-2">
                <span className="text-purple-400">👥</span>
                <span>Community</span>
              </h4>
              <ul className="space-y-3">
                <li>
                  <a 
                    href="#" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">💬</span>
                    <span>Discussions</span>
                  </a>
                </li>
                <li>
                  <a 
                    href="#" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">❓</span>
                    <span>Help Center</span>
                  </a>
                </li>
                <li>
                  <a 
                    href="#" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">📈</span>
                    <span>Leaderboard</span>
                  </a>
                </li>
              </ul>
            </div>
            
            {/* Company Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-lg flex items-center space-x-2">
                <span className="text-green-400">🏢</span>
                <span>Company</span>
              </h4>
              <ul className="space-y-3">
                <li>
                  <a 
                    href="#" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">ℹ️</span>
                    <span>About Us</span>
                  </a>
                </li>
                <li>
                  <a 
                    href="#" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">📞</span>
                    <span>Contact</span>
                  </a>
                </li>
                <li>
                  <a 
                    href="#" 
                    className="text-gray-300 hover:text-white hover:translate-x-1 transform transition-all duration-200 flex items-center space-x-2"
                  >
                    <span className="text-xs">🔒</span>
                    <span>Privacy</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          
          {/* Bottom Section */}
          <div className="mt-12 pt-8 border-t border-gray-700">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-center md:text-left">
                <p className="text-gray-400 text-sm">
                  &copy; 2024 MockArena. All rights reserved.
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Built with ❤️ for competitive programmers worldwide
                </p>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-gray-400">
                <a href="#" className="hover:text-white transition-colors">Terms</a>
                <a href="#" className="hover:text-white transition-colors">Privacy</a>
                <a href="#" className="hover:text-white transition-colors">Cookies</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
