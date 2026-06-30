import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Play, Pause, Edit, RefreshCw, Download, Upload, Settings, CheckCircle, AlertCircle, Loader2, Volume2, Image as ImageIcon, FileText, Video, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useProject } from '@/contexts/ProjectContext';
import { useAuth } from '@/contexts/AuthContext';
import { getProject } from '@/lib/api/project';
import { Project } from '@/lib/api/types';
import ScriptEditModal from './ScriptEditModal';
import AudioSettingsModal from './AudioSettingsModal';
import ImageEditModal from './ImageEditModal';
import { Textarea } from '@/components/ui/textarea';

interface ProjectWorkflowProps {
  onBack: () => void;
}

interface AudioSettings {
  voice: string;
  tone: string;
  speed: number;
  pitch: number;
}

const ProjectWorkflow: React.FC<ProjectWorkflowProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [topic, setTopic] = useState('');
  const [sourceType, setSourceType] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedImages, setSelectedImages] = useState<number[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [publishChannel, setPublishChannel] = useState('');
  const [existingProject, setExistingProject] = useState<Project | null>(null);
  const [loadingExistingProject, setLoadingExistingProject] = useState(false);
  
  // Modal states
  const [isScriptModalOpen, setIsScriptModalOpen] = useState(false);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [editingImageId, setEditingImageId] = useState<number | null>(null);
  
  // Audio settings
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    voice: 'professional-female',
    tone: 'informative',
    speed: 1.0,
    pitch: 0
  });

  const { toast } = useToast();
  const { 
    currentProject, 
    isLoading: projectLoading, 
    createProject, 
    updateScript, 
    generateAudio, 
    generateImages, 
    regenerateImage,
    generateVideoPreview,
    publishToYouTube,
    saveProgress
  } = useProject();
  
  const { youtubeChannels, fetchYouTubeChannels } = useAuth();

  const steps = [
    { id: 1, title: 'Create Project', description: 'Define topic and source', icon: FileText },
    { id: 2, title: 'Script Generation', description: 'AI-generated script', icon: Edit },
    { id: 3, title: 'Audio Creation', description: 'Generate narration', icon: Volume2 },
    { id: 4, title: 'Image Generation', description: 'Create visuals', icon: ImageIcon },
    { id: 5, title: 'Video Assembly', description: 'Combine everything', icon: Video },
    { id: 6, title: 'Publish', description: 'Upload to YouTube', icon: Upload }
  ];

  // Check if a step is accessible based on project status
  const isStepAccessible = (stepId: number) => {
    if (!existingProject && !currentProject) return stepId === 1;
    
    const project = existingProject || currentProject;
    if (!project) return stepId === 1;
    
    // Step 1 is always accessible
    if (stepId === 1) return true;
    
    // Check prerequisites for each step based on actual project data
    switch (stepId) {
      case 2: // Script Generation
        return !!(project.topic && project.topic.length > 0);
      case 3: // Audio Creation
        return !!(project.script && project.script.length > 0);
      case 4: // Image Generation
        return !!(project.script && project.script.length > 0);
      case 5: // Video Assembly
        return !!(project.images && project.images.length > 0 && (project.audioUrl || project.narration));
      case 6: // Publish
        return !!project.video_url;
      default:
        return true;
    }
  };

  // Check if a step is completed
  const isStepCompleted = (stepId: number) => {
    if (!existingProject && !currentProject) return false;
    
    const project = existingProject || currentProject;
    if (!project) return false;
    
    switch (stepId) {
      case 1: // Create Project
        return !!(project.topic && project.topic.length > 0);
      case 2: // Script Generation
        return !!(project.script && project.script.length > 0);
      case 3: // Audio Creation
        return !!(project.audioUrl || project.narration);
      case 4: // Image Generation
        return !!(project.images && project.images.length > 0);
      case 5: // Video Assembly
        return !!project.video_url;
      case 6: // Publish
        return !!project.youtube_url;
      default:
        return false;
    }
  };

  // Get current step based on project status
  const getCurrentStepFromStatus = (project: Project) => {
    if (project.youtube_url) return 6;
    if (project.video_url) return 5;
    if (project.images && project.images.length > 0) return 4;
    if (project.audioUrl || project.narration) return 3;
    if (project.script && project.script.length > 0) return 2;
    if (project.topic && project.topic.length > 0) return 1;
    return 1;
  };

  // Get status message for current step
  const getStatusMessage = (project: Project) => {
    if (!project) return '';
    
    if (project.status === 'error') return 'Error occurred during processing';
    if (project.youtube_url) return 'Published to YouTube';
    if (project.video_url) return 'Video ready for publishing';
    if (project.images && project.images.length > 0) return 'Images generated, assembling video...';
    if (project.audioUrl || project.narration) return 'Audio generated, creating images...';
    if (project.script && project.script.length > 0) return 'Script generated, creating audio...';
    if (project.topic && project.topic.length > 0) return 'Project created, generating script...';
    return 'Creating project...';
  };

  const handleNext = async () => {
    const nextStep = currentStep + 1;
    
    try {
      switch (currentStep) {
        case 1:
          if (!topic || !sourceType) {
            toast({
              title: "Missing Information",
              description: "Please fill in both topic and source type to continue.",
              variant: "destructive"
            });
            return;
          }
          if (!existingProject) {
            await createProject({ topic, sourceType, sourceUrl });
            toast({
              title: "Project Created!",
              description: "Your project is now being processed. You can check back later to see the progress.",
            });
          }
          // Always allow moving to next step after project creation
          setCurrentStep(nextStep);
          return;
          
        case 2:
          // Script is already generated, just move to next step
          break;
          
        case 3:
          // Audio is already generated, just move to next step
          break;
          
        case 4:
          // Images are already generated, just move to next step
          break;
          
        case 5:
          // Video is already generated, just move to next step
          break;
          
        case 6:
          // Publish to YouTube
          if (publishChannel) {
            await publishToYouTube(publishChannel);
            toast({
              title: "Published!",
              description: "Your video has been published to YouTube successfully!",
            });
          }
          break;
      }
      
      setCurrentStep(nextStep);
    } catch (error) {
      console.error('Error in handleNext:', error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handlePrevious = async () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Load existing project if projectId is provided
  useEffect(() => {
    if (projectId && !existingProject && !loadingExistingProject) {
      const loadExistingProject = async () => {
        try {
          setLoadingExistingProject(true);
          const project = await getProject(projectId);
          setExistingProject(project);
          setTopic(project.topic || '');
          setSourceType(project.sourceType || '');
          setSourceUrl(project.sourceUrl || '');
          
          // Set current step based on project status
          const currentStepFromStatus = getCurrentStepFromStatus(project);
          setCurrentStep(currentStepFromStatus);
          
        } catch (error) {
          console.error('Failed to load project:', error);
          toast({
            title: "Error",
            description: "Failed to load project. Please try again.",
            variant: "destructive"
          });
        } finally {
          setLoadingExistingProject(false);
        }
      };
      
      loadExistingProject();
    }
  }, [projectId, existingProject, loadingExistingProject, toast]);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Create Your Video Project
            </h3>
            <p className="text-gray-600 mb-6">
              Start by defining your video topic and choosing your source material.
            </p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Video Topic
                </label>
                <Input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g.,Web Dev roadmap,  Tech review, Cooking tutorial..."
                  className="bg-white border-gray-300"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Source Type
                </label>
                <Select onValueChange={setSourceType}>
                  <SelectTrigger className="bg-white border-gray-300">
                    <SelectValue placeholder="Select source type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual-input">Manual Input</SelectItem>
                    <SelectItem value="youtube-url">YouTube URL</SelectItem>
                    <SelectItem value="article-url">Article URL</SelectItem>
                    <SelectItem value="text-file">Text File</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {sourceType === 'manual-input' && (
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">
                    Content Description
                  </label>
                  <Textarea
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="Describe the content you want to create a video about..."
                    className="bg-white border-gray-300"
                    rows={4}
                  />
                </div>
              )}
              
              {sourceType && sourceType !== 'manual-input' && (
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">
                    Source URL
                  </label>
                  <Input
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder={`Enter ${sourceType.replace('-', ' ')} URL...`}
                    className="bg-white border-gray-300"
                  />
                </div>
              )}
              
              {existingProject && (
                <div className="rounded-lg border-2 border-emerald-200 bg-emerald-50">
                  <div className="p-4">
                    <p className="text-sm font-medium text-emerald-800">
                      Project Status: {existingProject.status}
                    </p>
                    <p className="text-sm text-emerald-700">
                      {getStatusMessage(existingProject)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Script Generation
            </h3>
            <p className="text-gray-600 mb-6">
              Your AI-generated script is ready for review and editing.
            </p>
            
            <div className="space-y-4">
              <Button
                variant="outline"
                onClick={() => setIsScriptModalOpen(true)}
                className="border-gray-300 hover:bg-gray-50"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Script
              </Button>
              
              <div className="rounded-lg border-2 border-gray-200 bg-gray-50">
                <div className="p-4">
                  <h4 className="text-lg font-medium mb-2 text-gray-900">
                    Generated Script
                  </h4>
                  <p className="text-sm text-gray-600">
                    {existingProject?.script || currentProject?.script || 'Script will be generated after project creation...'}
                  </p>
                </div>
              </div>
              
              <div className="rounded-lg border-2 border-gray-200 bg-gray-50">
                <div className="prose max-w-none">
                  <div className="p-4">
                    <p className="text-sm text-gray-600">
                      {existingProject?.script || currentProject?.script || 'Script will be generated after project creation...'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-600">
                    {existingProject?.script?.length || currentProject?.script?.length || 0} characters
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsScriptModalOpen(true)}
                    className="border-gray-300 hover:bg-gray-50"
                  >
                    Edit
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Audio Creation
            </h3>
            <p className="text-gray-600 mb-6">
              Generate and customize the audio narration for your video.
            </p>
            
            <div className="space-y-4">
              <Button
                variant="outline"
                onClick={() => setIsAudioModalOpen(true)}
                className="border-gray-300 hover:bg-gray-50"
              >
                <Settings className="w-4 h-4 mr-2" />
                Audio Settings
              </Button>
              
              <div className="rounded-lg border-2 border-gray-200 bg-gray-50">
                <div className="p-4">
                  <h4 className="text-lg font-medium mb-2 text-gray-900">
                    Audio Status
                  </h4>
                  <p className="text-sm text-gray-600">
                    {existingProject?.audioUrl || existingProject?.narration || currentProject?.audioUrl || currentProject?.narration 
                      ? 'Audio generated successfully' 
                      : 'Audio will be generated after script completion...'}
                  </p>
                </div>
              </div>
              
              {(existingProject?.audioUrl || currentProject?.audioUrl) && (
                <div className="rounded-lg border-2 border-gray-200 bg-gray-50">
                  <div className="p-4">
                    <p className="text-sm text-gray-600">
                      Audio file: {existingProject?.audioUrl || currentProject?.audioUrl}
                    </p>
                    <p className="text-sm font-medium text-gray-900">
                      Duration: ~{Math.floor((existingProject?.script?.length || currentProject?.script?.length || 0) / 150)} seconds
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Image Generation
            </h3>
            <p className="text-gray-600 mb-6">
              AI-generated images that match your script content.
            </p>
            
            <div className="rounded-lg border-2 border-gray-200 bg-gray-50">
              <div className="p-4">
                <h4 className="text-lg font-medium mb-2 text-gray-900">
                  Generated Images
                </h4>
                <p className="text-sm text-gray-600">
                  {existingProject?.images?.length || currentProject?.images?.length || 0} images generated
                </p>
              </div>
            </div>
            
            <div className="rounded-lg border-2 border-gray-200 bg-white">
              <div className="p-8 text-center">
                <span className="text-2xl font-bold text-gray-400">
                  {existingProject?.images?.length || currentProject?.images?.length || 0}
                </span>
                <p className="text-sm mb-3 text-gray-700">
                  Images Generated
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-gray-300 hover:bg-gray-50"
                >
                  View Images
                </Button>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Video Assembly
            </h3>
            <p className="text-gray-600 mb-6">
              Your video is being assembled from script, audio, and images.
            </p>
            
            <div className="rounded-lg border-2 border-gray-200 bg-gray-50">
              <div className="p-4">
                <h4 className="text-lg font-medium mb-2 text-gray-900">
                  Video Status
                </h4>
                <p className="text-sm text-gray-600">
                  {existingProject?.video_url || currentProject?.video_url 
                    ? 'Video assembly completed' 
                    : 'Video is being assembled...'}
                </p>
              </div>
            </div>
            
            <div className="rounded-lg border-2 border-gray-200 bg-white">
              <div className="p-8 text-center">
                <Play className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Video Ready</p>
                {(existingProject?.video_url || currentProject?.video_url) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 border-gray-300 hover:bg-gray-50"
                  >
                    Preview Video
                  </Button>
                )}
              </div>
            </div>
            
            <div className="text-sm text-gray-600">
              Video duration: ~{Math.floor((existingProject?.script?.length || currentProject?.script?.length || 0) / 150)} seconds
            </div>
          </div>
        );

      case 6:
        return (
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Publish to YouTube
            </h3>
            <p className="text-gray-600 mb-6">
              Share your video with the world on YouTube.
            </p>
            
            <div className="space-y-4">
              <Button
                variant="outline"
                onClick={() => setIsAudioModalOpen(true)}
                className="border-gray-300 hover:bg-gray-50"
              >
                <Upload className="w-4 h-4 mr-2" />
                Publish Settings
              </Button>
              
              {(existingProject?.youtube_url || currentProject?.youtube_url) ? (
                <div className="rounded-lg border-2 border-emerald-200 bg-emerald-50">
                  <div className="p-4">
                    <h4 className="text-lg font-medium mb-2 text-emerald-800">
                      Published Successfully!
                    </h4>
                    <p className="text-sm text-emerald-700">
                      Your video is now live on YouTube.
                    </p>
                    <a
                      href={existingProject?.youtube_url || currentProject?.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-4 px-4 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                    >
                      View on YouTube
                    </a>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border-2 border-gray-200 bg-gray-50">
                  <div className="p-6">
                    <p className="text-sm text-gray-600">
                      Your video is ready to be published to YouTube. Click the Publish button to upload.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={handleBackToDashboard}
              className="hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {existingProject ? `Editing: ${existingProject.topic}` : 'Create New Video'}
              </h1>
              <p className="text-sm text-gray-600">
                {getStatusMessage(existingProject || currentProject)}
              </p>
            </div>
          </div>
          
          {loadingExistingProject && (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-gray-600">Loading project...</span>
            </div>
          )}
        </div>

        {/* Step Navigation - Rounded Border Container */}
        <div className="mb-8 rounded-2xl border-2 border-gray-200/50 bg-transparent">
          <div className="p-6">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => {
                const isAccessible = isStepAccessible(step.id);
                const isCompleted = isStepCompleted(step.id);
                const isCurrent = currentStep === step.id;
                
                return (
                  <div key={step.id} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                          isCurrent
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 border-purple-500 text-white'
                            : isCompleted
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : isAccessible
                            ? 'bg-white border-gray-300 text-gray-600 hover:border-purple-300 cursor-pointer'
                            : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                        onClick={() => {
                          if (isAccessible && !isCurrent) {
                            setCurrentStep(step.id);
                          }
                        }}
                      >
                        {isCompleted ? (
                          <CheckCircle className="w-7 h-7" />
                        ) : isAccessible ? (
                          <step.icon className="w-7 h-7" />
                        ) : (
                          <Lock className="w-7 h-7" />
                        )}
                      </div>
                      <div className="mt-3 text-center max-w-24">
                        <p className={`text-xs font-semibold ${
                          isCurrent
                            ? 'text-purple-600'
                            : isCompleted
                            ? 'text-emerald-600'
                            : isAccessible
                            ? 'text-gray-700'
                            : 'text-gray-400'
                        }`}>
                          {step.title}
                        </p>
                        <p className={`text-xs mt-1 ${
                          isCurrent
                            ? 'text-purple-500'
                            : 'text-gray-500'
                        }`}>
                          {step.description}
                        </p>
                      </div>
                    </div>
                    
                    {/* Connector Line */}
                    {index < steps.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-6 ${
                        isCompleted || isCurrent
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                          : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step Content - Rounded Border Container */}
        <div className="rounded-2xl border-2 border-gray-200/50 bg-transparent">
          <div className="p-8">
            <div className="space-y-6">
              {renderStepContent()}
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="border-gray-300 hover:bg-gray-50"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {currentStep} of {steps.length}
            </span>
            <Button
              onClick={handleNext}
              disabled={currentStep === 1 ? (!topic || !sourceType) : (!isStepAccessible(currentStep + 1) || projectLoading)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {currentStep === steps.length ? 'Finish' : 'Next'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Modals */}
        <ScriptEditModal
          isOpen={isScriptModalOpen}
          onClose={() => setIsScriptModalOpen(false)}
          onSave={updateScript}
          script={currentProject?.script || ''}
        />
        
        <AudioSettingsModal
          isOpen={isAudioModalOpen}
          onClose={() => setIsAudioModalOpen(false)}
          onSave={generateAudio}
          currentSettings={audioSettings}
        />
        
        <ImageEditModal
          isOpen={isImageModalOpen}
          onClose={() => setIsImageModalOpen(false)}
          onSave={(prompt: string, style: string) => {
            if (editingImageId) {
              regenerateImage(editingImageId, prompt, style);
            }
          }}
          currentPrompt="Generated image for video content"
          imageId={editingImageId || 1}
        />
      </div>
    </div>
  );
};

export default ProjectWorkflow;
