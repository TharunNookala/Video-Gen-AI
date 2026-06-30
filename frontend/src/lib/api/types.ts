export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id: string;
  topic: string;
  status: 'initialized' | 'topic_understanding' | 'script_generated' | 'audio_generated' | 'images_generated' | 'captions_generated' | 'video_generated' | 'published' | 'error';
  summary?: string;
  script?: string;
  narration?: string;
  images?: string[];
  captions?: Record<string, any>;
  video_url?: string;
  youtube_url?: string;
  current_step?: string;
  progress: number;
  error?: Record<string, any>;
  user_id: string;
  sourceType?: string;
  sourceUrl?: string;
  audioUrl?: string;
  created_at?: string;
  updated_at?: string;
}

export interface GeneratedImage {
  id: number;
  url: string;
  prompt: string;
  style: string;
  timestamp: number;
}

export interface AudioSettings {
  voice: string;
  tone: string;
  speed: number;
  pitch: number;
}

export interface YouTubeChannel {
  id: string;
  title: string;
  thumbnailUrl: string;
}

export interface YouTubeUploadRequest {
  projectId: string;
  channelId: string;
  metadata: {
    title: string;
    description: string;
    tags: string[];
    categoryId: string;
    privacyStatus: string;
  };
}

// Request interfaces
export interface CreateProjectRequest {
  topic: string;
  sourceType: string;
  sourceUrl?: string;
}

export interface UpdateProjectRequest {
  topic?: string;
  status?: string;
  summary?: string;
  script?: string;
  narration?: string;
  images?: string[];
  captions?: Record<string, any>;
  video_url?: string;
  youtube_url?: string;
  current_step?: string;
  progress?: number;
  error?: Record<string, any>;
  audioUrl?: string;
}

export interface GenerateScriptRequest {
  projectId: string;
  topic: string;
  sourceUrl?: string;
}

export interface GenerateAudioRequest {
  projectId: string;
  script: string;
  settings: AudioSettings;
}

export interface GenerateImagesRequest {
  projectId: string;
  prompts: string[];
  style: string;
}

export interface RegenerateImageRequest {
  projectId: string;
  imageId: number;
  prompt: string;
  style: string;
}

export interface GenerateCaptionsRequest {
  projectId: string;
  script: string;
}

export interface VideoCreatorRequest {
  projectId: string;
  topic: string;
  url?: string;
}

export interface UpdateStepRequest {
  projectId: string;
  step: string;
  data: any;
}

// Pagination interfaces
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginationParams {
  skip?: number;
  limit?: number;
} 