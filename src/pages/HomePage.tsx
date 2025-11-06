import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/common/Button';

export default function HomePage() {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute top-10 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            {/* Main heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-8">
              Master{' '}
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient">
                Competitive Programming
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-gray-600 mb-12 max-w-4xl mx-auto leading-relaxed">
              🚀 Solve algorithmic challenges, participate in contests, and level up your coding skills 
              with our comprehensive platform designed for programmers of all levels.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 mb-16">
              <Link to="/problems">
                <Button 
                  size="lg" 
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  <span className="flex items-center space-x-2">
                    <span>🧩</span>
                    <span>Explore Problems</span>
                    <span>→</span>
                  </span>
                </Button>
              </Link>
              <Link to="/contests">
                <Button 
                  variant="secondary" 
                  size="lg" 
                  className="px-8 py-4 border-2 border-gray-300 hover:border-purple-300 hover:bg-purple-50 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  <span className="flex items-center space-x-2">
                    <span>🏆</span>
                    <span>View Contests</span>
                  </span>
                </Button>
              </Link>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">1000+</div>
                <div className="text-sm text-gray-600 mt-1">Problems</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">50+</div>
                <div className="text-sm text-gray-600 mt-1">Contests</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-600">10k+</div>
                <div className="text-sm text-gray-600 mt-1">Coders</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Features Section */}
      <div className="py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Choose MockArena?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Everything you need to excel in competitive programming, all in one place.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border border-gray-100 hover:border-blue-200">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">🧩</span>
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-900">Practice Problems</h3>
                <p className="text-gray-600 leading-relaxed">
                  Over 1000+ carefully curated algorithmic problems ranging from beginner-friendly 
                  to expert-level challenges. Perfect for skill development.
                </p>
                <div className="mt-6 flex items-center text-blue-600 font-medium group-hover:translate-x-2 transition-transform duration-300">
                  <span>Start Practicing</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border border-gray-100 hover:border-purple-200">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">🏆</span>
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-900">Live Contests</h3>
                <p className="text-gray-600 leading-relaxed">
                  Participate in exciting weekly contests and compete with programmers worldwide. 
                  Climb the leaderboard and earn recognition.
                </p>
                <div className="mt-6 flex items-center text-purple-600 font-medium group-hover:translate-x-2 transition-transform duration-300">
                  <span>Join Contests</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border border-gray-100 hover:border-green-200">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-900">Track Progress</h3>
                <p className="text-gray-600 leading-relaxed">
                  Monitor your progress with detailed analytics, performance insights, and 
                  personalized recommendations to accelerate your growth.
                </p>
                <div className="mt-6 flex items-center text-green-600 font-medium group-hover:translate-x-2 transition-transform duration-300">
                  <span>View Dashboard</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    {/* CTA Section - Modern Card Style (RECOMMENDED) */}
{!isAuthenticated && (
  <div className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-12 border border-gray-100 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full blur-3xl opacity-10"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-pink-400 to-blue-500 rounded-full blur-2xl opacity-10"></div>
        
        <div className="text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
            Join thousands of developers who are improving their skills every day.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
            {/* Sign Up Button */}
            <Link to="/auth/register">
              <Button 
                size="lg" 
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                <span className="flex items-center justify-center space-x-2">
                  <span className="text-lg">✨</span>
                  <span>Sign Up Free</span>
                </span>
              </Button>
            </Link>
            
      <Link to="/auth/login">
  <Button 
    size="lg" 
    className="w-full sm:w-auto px-8 py-4 bg-gray-700 text-white font-bold hover:bg-gray-900 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
  >
    <span className="flex items-center justify-center space-x-2">
      <span className="text-lg">🔑</span>
      <span>Login</span>
    </span>
  </Button>
</Link>


          </div>
          
          {/* Trust indicators */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600">
            <div className="flex items-center justify-center space-x-2">
              <span className="text-green-500 font-bold">✓</span>
              <span>100% Free</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <span className="text-green-500 font-bold">✓</span>
              <span>No Credit Card</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <span className="text-green-500 font-bold">✓</span>
              <span>Instant Access</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)}

    </div>
  );
}
