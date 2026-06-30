import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Film, Calendar, Settings, User, LogOut, TrendingUp, Eye, Clock, Play, Pause, AlertCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getProjects, deleteProject } from '@/lib/api/project';
import { Project } from '@/lib/api/types';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, logout, user } = useAuth();
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);

  // Fetch projects on component mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        // Try to get projects for the current user if we have user info
        const response = await getProjects({ limit: 10 });
        
        // Handle both array response and PaginatedResponse format
        let projectsData: Project[] = [];
        if (Array.isArray(response)) {
          // API returned array directly
          projectsData = response;
        } else if (response.items && Array.isArray(response.items)) {
          // API returned PaginatedResponse format
          projectsData = response.items;
        }
        
        console.log('Final projects data:', projectsData);
        setProjects(projectsData);
      } catch (error) {
        console.error('Failed to fetch projects:', error);
        setError('Failed to fetch projects');
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    // If not authenticated and not loading, redirect to home
    if (!isLoading && !isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render anything (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCreateProject = () => {
    navigate('/new-project');
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'initialized':
        return { label: 'Project Created', color: 'gray', icon: <Clock className="w-4 h-4" /> };
      case 'topic_understanding':
        return { label: 'Analyzing Topic', color: 'blue', icon: <Play className="w-4 h-4" /> };
      case 'script_generated':
        return { label: 'Script Generated', color: 'green', icon: <Film className="w-4 h-4" /> };
      case 'audio_generated':
        return { label: 'Audio Generated', color: 'purple', icon: <Play className="w-4 h-4" /> };
      case 'images_generated':
        return { label: 'Images Generated', color: 'indigo', icon: <Film className="w-4 h-4" /> };
      case 'captions_generated':
        return { label: 'Captions Generated', color: 'yellow', icon: <Film className="w-4 h-4" /> };
      case 'video_generated':
        return { label: 'Video Generated', color: 'green', icon: <Play className="w-4 h-4" /> };
      case 'published':
        return { label: 'Published', color: 'green', icon: <Play className="w-4 h-4" /> };
      case 'error':
        return { label: 'Error', color: 'red', icon: <AlertCircle className="w-4 h-4" /> };
      default:
        return { label: 'Unknown', color: 'gray', icon: <Clock className="w-4 h-4" /> };
    }
  };

  const getDetailedStatusInfo = (project: Project) => {
    // Check for more granular status based on project data
    if (project.status === 'error') {
      return { label: 'Error Occurred', color: 'red', icon: <AlertCircle className="w-4 h-4" /> };
    }
    
    if (project.status === 'published' && project.youtube_url) {
      return { label: 'Published to YouTube', color: 'green', icon: <Play className="w-4 h-4" /> };
    }
    
    if (project.video_url && project.status === 'video_generated') {
      return { label: 'Video Ready', color: 'green', icon: <Play className="w-4 h-4" /> };
    }
    
    if (project.captions && Object.keys(project.captions).length > 0) {
      return { label: 'Captions Generated', color: 'yellow', icon: <Film className="w-4 h-4" /> };
    }
    
    if (project.images && project.images.length > 0) {
      return { label: 'Images Generated', color: 'indigo', icon: <Film className="w-4 h-4" /> };
    }
    
    if (project.audioUrl || project.narration) {
      return { label: 'Audio Generated', color: 'purple', icon: <Play className="w-4 h-4" /> };
    }
    
    if (project.script && project.script.length > 0) {
      return { label: 'Script Generated', color: 'green', icon: <Film className="w-4 h-4" /> };
    }
    
    if (project.status === 'topic_understanding') {
      return { label: 'Analyzing Topic', color: 'blue', icon: <Play className="w-4 h-4" /> };
    }
    
    return { label: 'Project Created', color: 'gray', icon: <Clock className="w-4 h-4" /> };
  };

  const getProgressSteps = (project: Project) => {
    const steps = [
      { key: 'topic', label: 'Topic', completed: true },
      { key: 'script', label: 'Script', completed: !!(project.script && project.script.length > 0) },
      { key: 'audio', label: 'Audio', completed: !!(project.audioUrl || project.narration) },
      { key: 'images', label: 'Images', completed: !!(project.images && project.images.length > 0) },
      { key: 'video', label: 'Video', completed: !!project.video_url },
      { key: 'published', label: 'Published', completed: !!project.youtube_url }
    ];
    
    return steps;
  };

  const getStatusColorClasses = (color: string) => {
    const colorMap = {
      gray: 'bg-gray-100 text-gray-600',
      blue: 'bg-blue-100 text-blue-700',
      green: 'bg-green-100 text-green-700',
      purple: 'bg-purple-100 text-purple-700',
      indigo: 'bg-indigo-100 text-indigo-700',
      yellow: 'bg-yellow-100 text-yellow-700',
      red: 'bg-red-100 text-red-700'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.gray;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const getViewsCount = (project: Project) => {
    // Mock views based on project status and age
    if (project.status === 'published' && project.youtube_url) {
      return Math.floor(Math.random() * 10000) + 1000;
    }
    return 0;
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await deleteProject(projectId);
      setProjects(projects.filter(p => p.id !== projectId));
      setDeletingProjectId(null);
    } catch (error) {
      console.error('Failed to delete project:', error);
      setError('Failed to delete project');
      setDeletingProjectId(null);
    }
  };

  const confirmDelete = (projectId: string) => {
    setDeletingProjectId(projectId);
  };

  const cancelDelete = () => {
    setDeletingProjectId(null);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-gray-900'
    }`}>
      {/* Top Navigation */}
      <nav className={`border-b transition-colors duration-300 ${
        'bg-white/80 border-gray-200/50 backdrop-blur-md'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className={`text-2xl font-bold bg-gradient-to-r ${
            'from-indigo-600 to-purple-600'
          } bg-clip-text text-transparent`}>
            VideoAI
          </div>
          
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              className={`transition-colors duration-300 ${
                'hover:bg-white/10'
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
                  'hover:bg-white/10'
                }`}
              >
                <User className="w-4 h-4" />
              </Button>
              
              {/* User Details Popup */}
              {showUserDetails && user && (
                <div className={`absolute right-0 top-12 w-64 p-4 rounded-lg shadow-lg border transition-all duration-300 z-50 ${
                  'bg-white/90 border-gray-200/50 backdrop-blur-md text-gray-900'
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
                      <p className={`text-sm`}>
                        {user.email}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className={`transition-colors duration-300 ${
                'hover:bg-red-50 text-red-600'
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
            <h1 className={`text-4xl font-bold mb-2`}>
              Welcome back, {user?.name || 'Creator'}
            </h1>
            <p className={`text-lg`}>
              Let's create something amazing today
            </p>
          </div>
          
          <Button 
            onClick={handleCreateProject}
            size="lg"
            className={`bg-gradient-to-r ${
              'from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'
            } text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-xl`}
          >
            <Plus className="mr-2 w-5 h-5" />
            New Project
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className={`transition-all duration-300 hover:transform hover:scale-105 ${
            'bg-white/70 border-gray-200/50 backdrop-blur-sm hover:shadow-lg'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm`}>Total Projects</p>
                  <p className={`text-3xl font-bold`}>{projects.length}</p>
                </div>
                <div className={`p-3 rounded-full`}>
                  <Film className={`w-6 h-6`} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={`transition-all duration-300 hover:transform hover:scale-105 ${
            'bg-white/70 border-gray-200/50 backdrop-blur-sm hover:shadow-lg'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm`}>Published</p>
                  <p className={`text-3xl font-bold`}>
                    {projects.filter(p => p.status === 'published').length}
                  </p>
                </div>
                <div className={`p-3 rounded-full`}>
                  <TrendingUp className={`w-6 h-6`} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={`transition-all duration-300 hover:transform hover:scale-105 ${
            'bg-white/70 border-gray-200/50 backdrop-blur-sm hover:shadow-lg'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm`}>Total Views</p>
                  <p className={`text-3xl font-bold`}>
                    {projects.reduce((total, p) => total + getViewsCount(p), 0).toLocaleString()}
                  </p>
                </div>
                <div className={`p-3 rounded-full`}>
                  <Eye className={`w-6 h-6`} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={`transition-all duration-300 hover:transform hover:scale-105 ${
            'bg-white/70 border-gray-200/50 backdrop-blur-sm hover:shadow-lg'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm`}>In Progress</p>
                  <p className={`text-3xl font-bold`}>
                    {projects.filter(p => p.status !== 'published' && p.status !== 'error').length}
                  </p>
                </div>
                <div className={`p-3 rounded-full`}>
                  <Clock className={`w-6 h-6`} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Projects */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-2xl font-bold`}>Recent Projects</h2>
            {error && (
              <p className={`text-sm`}>
                {error} (showing dummy data)
              </p>
            )}
          </div>
          
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className={`animate-pulse ${
                  'bg-white/70 border-gray-200/50'
                }`}>
                  <CardContent className="p-6">
                    <div className={`aspect-video rounded-lg mb-4`}></div>
                    <div className={`h-4 rounded mb-2`}></div>
                    <div className={`h-3 rounded w-2/3`}></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => {
                const statusInfo = getDetailedStatusInfo(project);
                const progressSteps = getProgressSteps(project);
                const views = getViewsCount(project);
                
                return (
                  <Card key={project.id} className={`transition-all duration-300 hover:transform hover:scale-105 ${
                    'bg-white/70 border-gray-200/50 backdrop-blur-sm hover:shadow-lg'
                  }`}>
                    <CardContent className="p-6">
                      <div className={`aspect-video rounded-lg mb-4 flex items-center justify-center`}>
                        {project.video_url ? (
                          <Play className={`w-12 h-12`} />
                        ) : (
                          <Film className={`w-12 h-12`} />
                        )}
                      </div>
                      <h3 className={`text-lg font-semibold mb-2`}>
                        {project.topic}
                      </h3>
                      
                      {/* Status Badge */}
                      <div className="flex items-center justify-between text-sm mb-3">
                        <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColorClasses(statusInfo.color)}`}>
                          {statusInfo.icon}
                          {statusInfo.label}
                        </span>
                        {views > 0 && (
                          <span>
                            {views.toLocaleString()} views
                          </span>
                        )}
                      </div>

                      {/* Progress Steps */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span>Progress</span>
                          <span>{project.progress}%</span>
                        </div>
                        <div className="flex gap-1">
                          {progressSteps.map((step, index) => (
                            <div
                              key={step.key}
                              className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                                step.completed
                                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                                  : 'bg-gray-200'
                              }`}
                              title={`${step.label}: ${step.completed ? 'Completed' : 'Pending'}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Step Labels */}
                      <div className="flex justify-between text-xs mb-3">
                        {progressSteps.map((step) => (
                          <span
                            key={step.key}
                            className={`${
                              step.completed
                                ? 'text-indigo-600'
                                : 'text-gray-400'
                            }`}
                          >
                            {step.label}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <p>
                          {project.created_at ? formatDate(project.created_at) : 'Recently'}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`text-xs ${
                              'hover:bg-white/10 text-indigo-600'
                            }`}
                            onClick={() => navigate(`/new-project?projectId=${project.id}`)}
                          >
                            {project.video_url ? 'View Video' : 'Continue'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`text-xs ${
                              'hover:bg-white/10 text-red-600'
                            }`}
                            onClick={() => confirmDelete(project.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className={`${
            'bg-white/70 border-gray-200/50 backdrop-blur-sm'
          }`}>
            <CardContent className="p-6">
              <h3 className={`text-lg font-semibold mb-4`}>Quick Actions</h3>
              <div className="space-y-3">
                <Button 
                  variant="outline" 
                  className={`w-full justify-start ${
                    'border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                  }`}
                  onClick={handleCreateProject}
                >
                  <Plus className="mr-2 w-4 h-4" />
                  Create New Project
                </Button>
                <Button 
                  variant="outline" 
                  className={`w-full justify-start ${
                    'border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                  }`}
                >
                  <Calendar className="mr-2 w-4 h-4" />
                  Schedule Content
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className={`${
            'bg-white/70 border-gray-200/50 backdrop-blur-sm'
          }`}>
            <CardContent className="p-6">
              <h3 className={`text-lg font-semibold mb-4`}>Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>This Month</span>
                    <span>+23%</span>
                  </div>
                  <div className={`w-full rounded-full h-2`}>
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Engagement Rate</span>
                    <span>8.5%</span>
                  </div>
                  <div className={`w-full rounded-full h-2`}>
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deletingProjectId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Delete Project</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this project? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={cancelDelete}
                className="border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteProject(deletingProjectId)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage; 