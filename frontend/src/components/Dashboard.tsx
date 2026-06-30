import React, { useState } from 'react';
import { Plus, Film, Calendar, Settings, User, LogOut, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

interface DashboardProps {
  onCreateProject: () => void;
  onLogout: () => void;
  isDark: boolean;
  toggleTheme: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onCreateProject, onLogout, isDark, toggleTheme }) => {
  const { user } = useAuth();
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [projects] = useState([
    {
      id: 1,
      title: "AI Revolution Explained",
      status: "Published",
      views: "12.5K",
      date: "2 days ago",
      thumbnail: "/api/placeholder/300/180"
    },
    {
      id: 2,
      title: "Future of Web Development",
      status: "Draft",
      views: "0",
      date: "1 week ago",
      thumbnail: "/api/placeholder/300/180"
    },
    {
      id: 3,
      title: "Climate Change Solutions",
      status: "Processing",
      views: "0",
      date: "3 days ago",
      thumbnail: "/api/placeholder/300/180"
    }
  ]);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark 
        ? 'bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white' 
        : 'bg-gradient-to-br from-gray-50 to-blue-50 text-gray-900'
    }`}>
      {/* Top Navigation */}
      <nav className={`border-b transition-colors duration-300 ${
        isDark ? 'bg-black/20 border-white/10 backdrop-blur-md' : 'bg-white/80 border-gray-200 backdrop-blur-md'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className={`text-2xl font-bold bg-gradient-to-r ${
            isDark ? 'from-blue-400 to-purple-400' : 'from-blue-600 to-purple-600'
          } bg-clip-text text-transparent`}>
            VideoAI
          </div>
          
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              className={`transition-colors duration-300 ${
                isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className={`transition-colors duration-300 ${
                isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'
              }`}
            >
              <Settings className="w-4 h-4" />
            </Button>
            
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onMouseEnter={() => setShowUserDetails(true)}
                onMouseLeave={() => setShowUserDetails(false)}
                className={`transition-colors duration-300 ${
                  isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'
                }`}
              >
                <User className="w-4 h-4" />
              </Button>
              
              {/* User Details Popup */}
              {showUserDetails && user && (
                <div className={`absolute right-0 top-12 w-64 p-4 rounded-lg shadow-lg border transition-all duration-300 ${
                  isDark 
                    ? 'bg-gray-800 border-gray-700 text-white' 
                    : 'bg-white border-gray-200 text-gray-900'
                }`}>
                  <div className="flex items-center space-x-3 mb-3">
                    {user.picture && (
                      <img 
                        src={user.picture} 
                        alt={user.name} 
                        className="w-10 h-10 rounded-full"
                      />
                    )}
                    <div>
                      <p className="font-semibold">{user.name}</p>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className={`border-t ${isDark ? 'border-gray-700' : 'border-gray-200'} pt-3`}>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      User ID: {user.id}
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className={`transition-colors duration-300 ${
                isDark ? 'hover:bg-red-900/20 text-red-400' : 'hover:bg-red-50 text-red-600'
              }`}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className={`text-4xl font-bold mb-2 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Welcome back, {user?.name || 'Creator'}
            </h1>
            <p className={`text-lg ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Let's create something amazing today
            </p>
          </div>
          
          <Button 
            onClick={onCreateProject}
            size="lg"
            className={`bg-gradient-to-r ${
              isDark 
                ? 'from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700' 
                : 'from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600'
            } text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-xl`}
          >
            <Plus className="mr-2 w-5 h-5" />
            New Project
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          {[
            { label: "Total Projects", value: "12", icon: <Film className="w-6 h-6" /> },
            { label: "Total Views", value: "847K", icon: <Calendar className="w-6 h-6" /> },
            { label: "Published", value: "8", icon: <Settings className="w-6 h-6" /> },
            { label: "This Month", value: "+24%", icon: <User className="w-6 h-6" /> }
          ].map((stat, index) => (
            <Card key={index} className={`transition-all duration-300 hover:transform hover:scale-105 ${
              isDark 
                ? 'bg-white/5 border-white/10 hover:bg-white/10' 
                : 'bg-white border-gray-200 hover:shadow-lg'
            }`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {stat.label}
                    </p>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    {stat.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Projects Grid */}
        <div>
          <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Recent Projects
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className={`group cursor-pointer transition-all duration-300 hover:transform hover:scale-105 ${
                isDark 
                  ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20' 
                  : 'bg-white border-gray-200 hover:shadow-xl'
              }`}>
                <CardContent className="p-0">
                  <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-t-lg flex items-center justify-center">
                    <Film className={`w-12 h-12 ${isDark ? 'text-white/50' : 'text-gray-400'}`} />
                  </div>
                  
                  <div className="p-6">
                    <h3 className={`font-semibold mb-2 group-hover:text-blue-500 transition-colors duration-300 ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>
                      {project.title}
                    </h3>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        project.status === 'Published' 
                          ? (isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700')
                          : project.status === 'Draft'
                          ? (isDark ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700')
                          : (isDark ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-100 text-blue-700')
                      }`}>
                        {project.status}
                      </span>
                      <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                        {project.views} views
                      </span>
                    </div>
                    
                    <p className={`text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      {project.date}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
