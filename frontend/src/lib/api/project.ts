import axiosInstance from './axios-instance';
import { 
  Project, 
  CreateProjectRequest, 
  UpdateProjectRequest,
  VideoCreatorRequest,
  UpdateStepRequest,
  GenerateScriptRequest,
  GenerateAudioRequest,
  GenerateImagesRequest,
  RegenerateImageRequest,
  GenerateCaptionsRequest,
  YouTubeUploadRequest,
  GeneratedImage,
  AudioSettings,
  PaginatedResponse,
  PaginationParams
} from './types';

// Project Management
const createProject = async (data: CreateProjectRequest): Promise<Project> => {
  const projectData = {
    topic: data.topic,
    status: "initialized",
    summary: "",
    script: "",
    narration: "",
    images: [],
    captions: {},
    video_url: "",
    youtube_url: "",
    current_step: "topic_defined",
    progress: 0,
    error: {},
    user_id: "", // Will be set by backend
    sourceType: data.sourceType,
    sourceUrl: data.sourceUrl
  };

  const response = await axiosInstance.post<Project>('/projects', projectData);
  return response as unknown as Project;
};

const getProjects = async (params: PaginationParams = {}): Promise<PaginatedResponse<Project> | Project[]> => {
  const { skip = 0, limit = 100 } = params;
  const response = await axiosInstance.get<Project[] | PaginatedResponse<Project>>(`/projects?skip=${skip}&limit=${limit}`);
  return response as unknown as Project[] | PaginatedResponse<Project>;
};

const getProject = async (id: string): Promise<Project> => {
  const response = await axiosInstance.get<Project>(`/projects/${id}`);
  return response as unknown as Project;
};

const updateProject = async (id: string, data: UpdateProjectRequest): Promise<Project> => {
  const response = await axiosInstance.put<Project>(`/projects/${id}`, data);
  return response as unknown as Project;
};

const deleteProject = async (id: string): Promise<void> => {
  const response = await axiosInstance.delete<void>(`/projects/${id}`);
  return response as unknown as void;
};

const getProjectsByUser = async (userId: string, params: PaginationParams = {}): Promise<PaginatedResponse<Project>> => {
  const { skip = 0, limit = 100 } = params;
  const response = await axiosInstance.get<PaginatedResponse<Project>>(`/projects/user/${userId}?skip=${skip}&limit=${limit}`);
  return response as unknown as PaginatedResponse<Project>;
};

// Video Creator Agent
const createVideo = async (data: VideoCreatorRequest): Promise<Project> => {
  const response = await axiosInstance.post<Project>('/agents/video-creator/create', {
    project_id: data.projectId,
    topic: data.topic,
    url: data.url
  });
  return response as unknown as Project;
};

const updateStep = async (data: UpdateStepRequest): Promise<Project> => {
  const response = await axiosInstance.post<Project>('/agents/video-creator/update-step', {
    project_id: data.projectId,
    step: data.step,
    data: data.data
  });
  return response as unknown as Project;
};

// Content Generation
const generateScript = async (data: GenerateScriptRequest): Promise<{ script: string; summary: string }> => {
  const response = await axiosInstance.post<{ script: string; summary: string }>('/agents/content/generate-script', {
    project_id: data.projectId,
    topic: data.topic,
    source_url: data.sourceUrl
  });

  const responseData = response as unknown as { script: string; summary: string };

  // Update project status after script generation
  await updateProject(data.projectId, {
    script: responseData.script,
    summary: responseData.summary,
    status: 'script_generated',
    current_step: 'script_completed',
    progress: 30
  });

  return responseData;
};

const generateAudio = async (data: GenerateAudioRequest): Promise<{ audioUrl: string }> => {
  const response = await axiosInstance.post<{ audioUrl: string }>('/agents/audio/generate-narration', {
    project_id: data.projectId,
    script: data.script,
    settings: data.settings
  });

  const responseData = response as unknown as { audioUrl: string };

  // Update project status after audio generation
  await updateProject(data.projectId, {
    audioUrl: responseData.audioUrl,
    status: 'audio_generated',
    current_step: 'audio_completed',
    progress: 50
  });

  return responseData;
};

const generateImages = async (data: GenerateImagesRequest): Promise<GeneratedImage[]> => {
  const response = await axiosInstance.post<GeneratedImage[]>('/agents/content/generate-images', {
    project_id: data.projectId,
    prompts: data.prompts,
    style: data.style
  });

  const responseData = response as unknown as GeneratedImage[];

  // Update project status after image generation
  await updateProject(data.projectId, {
    images: responseData.map(img => img.url),
    status: 'images_generated',
    current_step: 'images_completed',
    progress: 70
  });

  return responseData;
};

const regenerateImage = async (data: RegenerateImageRequest): Promise<GeneratedImage> => {
  const response = await axiosInstance.post<GeneratedImage>('/agents/content/regenerate-image', {
    project_id: data.projectId,
    image_id: data.imageId,
    prompt: data.prompt,
    style: data.style
  });

  return response as unknown as GeneratedImage;
};

const generateCaptions = async (data: GenerateCaptionsRequest): Promise<{ captions: Record<string, any> }> => {
  const response = await axiosInstance.post<{ captions: Record<string, any> }>('/agents/content/generate-captions', {
    project_id: data.projectId,
    script: data.script
  });

  const responseData = response as unknown as { captions: Record<string, any> };

  // Update project with captions
  await updateProject(data.projectId, {
    captions: responseData.captions,
    status: 'captions_generated',
    current_step: 'captions_completed',
    progress: 80
  });

  return responseData;
};

const generateVideoPreview = async (projectId: string): Promise<{ videoUrl: string }> => {
  const response = await axiosInstance.post<{ videoUrl: string }>('/agents/video-creator/stitch-video', {
    project_id: projectId
  });

  const responseData = response as unknown as { videoUrl: string };

  // Update project status after video generation
  await updateProject(projectId, {
    video_url: responseData.videoUrl,
    status: 'video_generated',
    current_step: 'video_completed',
    progress: 90
  });

  return responseData;
};

// YouTube Publishing
const publishToYouTube = async (data: YouTubeUploadRequest): Promise<{ videoId: string; url: string }> => {
  const response = await axiosInstance.post<{ videoId: string; url: string }>('/youtube/upload', {
    project_id: data.projectId,
    channel_id: data.channelId,
    metadata: data.metadata
  });

  const responseData = response as unknown as { videoId: string; url: string };

  // Update project status after publishing
  await updateProject(data.projectId, {
    youtube_url: responseData.url,
    status: 'published',
    current_step: 'published',
    progress: 100
  });

  return responseData;
};

// Utility methods
const saveProjectProgress = async (projectId: string, currentStep: string, progress: number): Promise<void> => {
  await updateProject(projectId, {
    current_step: currentStep,
    progress: progress
  });
};

const updateProjectError = async (projectId: string, error: Record<string, any>): Promise<void> => {
  await updateProject(projectId, {
    status: 'error',
    error: error
  });
};

export {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  getProjectsByUser,
  createVideo,
  updateStep,
  generateScript,
  generateAudio,
  generateImages,
  regenerateImage,
  generateCaptions,
  generateVideoPreview,
  publishToYouTube,
  saveProjectProgress,
  updateProjectError
};
