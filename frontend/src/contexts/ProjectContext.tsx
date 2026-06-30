import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  createProject as createProjectApi,
  updateProject as updateProjectApi,
  createVideo as createVideoApi,
  updateStep as updateStepApi,
  generateScript as generateScriptApi,
  generateAudio as generateAudioApi,
  generateImages as generateImagesApi,
  regenerateImage as regenerateImageApi,
  generateVideoPreview as generateVideoPreviewApi,
  publishToYouTube as publishToYouTubeApi,
  saveProjectProgress as saveProjectProgressApi,
  Project, 
  GeneratedImage, 
  AudioSettings 
} from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface ProjectContextType {
  currentProject: Project | null;
  isLoading: boolean;
  createProject: (data: { topic: string; sourceType: string; sourceUrl?: string }) => Promise<void>;
  updateScript: (script: string) => Promise<void>;
  generateAudio: (settings: AudioSettings) => Promise<void>;
  generateImages: (prompts: string[], style: string) => Promise<void>;
  regenerateImage: (imageId: number, prompt: string, style: string) => Promise<void>;
  generateVideoPreview: () => Promise<void>;
  publishToYouTube: (channelId: string, metadata: any) => Promise<void>;
  saveProgress: (currentStep: string, progress: number) => Promise<void>;
  updateStep: (step: string, data: any) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};

interface ProjectProviderProps {
  children: ReactNode;
}

export const ProjectProvider: React.FC<ProjectProviderProps> = ({ children }) => {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const createProject = async (data: { topic: string; sourceType: string; sourceUrl?: string }) => {
    try {
      setIsLoading(true);
      console.log('Creating project:', data);
      
      // First create the project
      const project = await createProjectApi(data);
      setCurrentProject(project);
      
      // Then start the video creation workflow using VideoCreatorAgent
      const videoProject = await createVideoApi({
        projectId: project.id,
        topic: data.topic,
        url: data.sourceUrl
      });
      
      setCurrentProject(videoProject);
      
      toast({
        title: "Project Created",
        description: "Your project has been created and video creation workflow started.",
      });
    } catch (error) {
      console.error('Failed to create project:', error);
      toast({
        title: "Project Creation Failed",
        description: error instanceof Error ? error.message : "Failed to create project. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateStep = async (step: string, data: any) => {
    if (!currentProject) return;
    
    try {
      setIsLoading(true);
      console.log('Updating step:', step, 'for project:', currentProject.id);
      
      const updatedProject = await updateStepApi({
        projectId: currentProject.id,
        step: step,
        data: data
      });
      
      setCurrentProject(updatedProject);
      
      toast({
        title: "Step Updated",
        description: `Successfully updated ${step} step.`,
      });
    } catch (error) {
      console.error('Failed to update step:', error);
      toast({
        title: "Step Update Failed",
        description: error instanceof Error ? error.message : "Failed to update step. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateScript = async (script: string) => {
    if (!currentProject) return;
    
    try {
      setIsLoading(true);
      console.log('Updating script for project:', currentProject.id);
      
      const updatedProject = await updateProjectApi(currentProject.id, { script });
      setCurrentProject(updatedProject);
      
      toast({
        title: "Script Updated",
        description: "Your script has been saved successfully.",
      });
    } catch (error) {
      console.error('Failed to update script:', error);
      toast({
        title: "Script Update Failed",
        description: error instanceof Error ? error.message : "Failed to update script. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateAudio = async (settings: AudioSettings) => {
    if (!currentProject) return;
    
    try {
      setIsLoading(true);
      console.log('Generating audio for project:', currentProject.id);
      
      const response = await generateAudioApi({
        projectId: currentProject.id,
        script: currentProject.script || '',
        settings
      });
      
      const updatedProject = { ...currentProject, audioUrl: response.audioUrl };
      setCurrentProject(updatedProject);
      
      toast({
        title: "Audio Generated",
        description: "Your audio has been generated successfully.",
      });
    } catch (error) {
      console.error('Failed to generate audio:', error);
      toast({
        title: "Audio Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate audio. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateImages = async (prompts: string[], style: string) => {
    if (!currentProject) return;
    
    try {
      setIsLoading(true);
      console.log('Generating images for project:', currentProject.id);
      
      const response = await generateImagesApi({
        projectId: currentProject.id,
        prompts,
        style
      });
      
      const updatedProject = { ...currentProject, images: response.map(img => img.url) };
      setCurrentProject(updatedProject);
      
      toast({
        title: "Images Generated",
        description: `Successfully generated ${response.length} images.`,
      });
    } catch (error) {
      console.error('Failed to generate images:', error);
      toast({
        title: "Image Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate images. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const regenerateImage = async (imageId: number, prompt: string, style: string) => {
    if (!currentProject) return;
    
    try {
      setIsLoading(true);
      console.log('Regenerating image:', imageId);
      
      const response = await regenerateImageApi({
        projectId: currentProject.id,
        imageId,
        prompt,
        style
      });
      
      // Update the specific image in the project
      const updatedImages = currentProject.images?.map((url, index) => 
        index === imageId - 1 ? response.url : url
      ) || [];
      
      const updatedProject = { ...currentProject, images: updatedImages };
      setCurrentProject(updatedProject);
      
      toast({
        title: "Image Regenerated",
        description: `Image #${imageId} has been regenerated successfully.`,
      });
    } catch (error) {
      console.error('Failed to regenerate image:', error);
      toast({
        title: "Image Regeneration Failed",
        description: error instanceof Error ? error.message : "Failed to regenerate image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateVideoPreview = async () => {
    if (!currentProject) return;
    
    try {
      setIsLoading(true);
      console.log('Generating video preview for project:', currentProject.id);
      
      const response = await generateVideoPreviewApi(currentProject.id);
      
      const updatedProject = { ...currentProject, video_url: response.videoUrl };
      setCurrentProject(updatedProject);
      
      toast({
        title: "Video Preview Generated",
        description: "Your video preview is ready for viewing.",
      });
    } catch (error) {
      console.error('Failed to generate video preview:', error);
      toast({
        title: "Video Preview Failed",
        description: error instanceof Error ? error.message : "Failed to generate video preview. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const publishToYouTube = async (channelId: string, metadata: any) => {
    if (!currentProject) return;
    
    try {
      setIsLoading(true);
      console.log('Publishing to YouTube:', channelId);
      
      const response = await publishToYouTubeApi({
        projectId: currentProject.id,
        channelId,
        metadata
      });
      
      const updatedProject = { ...currentProject, youtube_url: response.url };
      setCurrentProject(updatedProject);
      
      toast({
        title: "Published Successfully!",
        description: `Your video has been published to YouTube: ${response.url}`,
      });
    } catch (error) {
      console.error('Failed to publish to YouTube:', error);
      toast({
        title: "Publishing Failed",
        description: error instanceof Error ? error.message : "Failed to publish to YouTube. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveProgress = async (currentStep: string, progress: number) => {
    if (!currentProject) return;
    
    try {
      await saveProjectProgressApi(currentProject.id, currentStep, progress);
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  };

  const value: ProjectContextType = {
    currentProject,
    isLoading,
    createProject,
    updateScript,
    generateAudio,
    generateImages,
    regenerateImage,
    generateVideoPreview,
    publishToYouTube,
    saveProgress,
    updateStep,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};
