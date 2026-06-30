import React, { useState } from 'react';
import { X, Volume2, Play, Pause, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: AudioSettings) => void;
  currentSettings: AudioSettings;
}

interface AudioSettings {
  voice: string;
  tone: string;
  speed: number;
  pitch: number;
}

const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentSettings
}) => {
  const [settings, setSettings] = useState<AudioSettings>(currentSettings);
  const [isPlaying, setIsPlaying] = useState(false);

  const voices = [
    { value: 'professional-female', label: 'Professional Female' },
    { value: 'professional-male', label: 'Professional Male' },
    { value: 'casual-female', label: 'Casual Female' },
    { value: 'casual-male', label: 'Casual Male' },
    { value: 'enthusiastic', label: 'Enthusiastic' },
    { value: 'calm', label: 'Calm & Soothing' }
  ];

  const tones = [
    { value: 'informative', label: 'Informative' },
    { value: 'conversational', label: 'Conversational' },
    { value: 'enthusiastic', label: 'Enthusiastic' },
    { value: 'professional', label: 'Professional' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'authoritative', label: 'Authoritative' }
  ];

  const handleSave = () => {
    onSave(settings);
    onClose();
  };

  const handlePreview = () => {
    setIsPlaying(!isPlaying);
    // Here you would typically call an API to preview the audio
    setTimeout(() => setIsPlaying(false), 3000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
      <div className="relative w-full max-w-2xl z-50">
        <Card className="w-full bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200/50">
          <CardHeader className="text-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-2xl">
            <Button
              variant="ghost"
              className="absolute right-4 top-4 text-white hover:bg-white/20"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
            <CardTitle className="text-2xl font-bold text-white">
              Audio Settings
            </CardTitle>
            
            <p className="text-center text-indigo-100">
              Customize the voice and tone for your video narration
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6 p-6">
            {/* Voice Selection */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Voice Type
              </label>
              <Select value={settings.voice} onValueChange={(value) => setSettings({ ...settings, voice: value })}>
                <SelectTrigger className="bg-white border-gray-300">
                  <SelectValue placeholder="Select a voice" />
                </SelectTrigger>
                <SelectContent>
                  {voices.map((voice) => (
                    <SelectItem key={voice.value} value={voice.value}>
                      <div className="flex items-center justify-between w-full">
                        <span>{voice.label}</span>
                        <div className={`w-3 h-3 rounded-full border-2 ${
                          settings.voice === voice.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}>
                          {settings.voice === voice.value && (
                            <div className="w-full h-full bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                      </div>
                      <div className="font-medium text-sm text-gray-900">{voice.label}</div>
                      <div className="text-xs text-gray-600">Natural and clear</div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tone Selection */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Tone & Style
              </label>
              <Select value={settings.tone} onValueChange={(value) => setSettings({ ...settings, tone: value })}>
                <SelectTrigger className="bg-white border-gray-300">
                  <SelectValue placeholder="Select a tone" />
                </SelectTrigger>
                <SelectContent>
                  {tones.map((tone) => (
                    <SelectItem key={tone.value} value={tone.value}>
                      <div className="flex items-center justify-between w-full">
                        <span>{tone.label}</span>
                        <div className={`w-3 h-3 rounded-full border-2 ${
                          settings.tone === tone.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}>
                          {settings.tone === tone.value && (
                            <div className="w-full h-full bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                      </div>
                      <div className="font-medium text-sm text-gray-900">{tone.label}</div>
                      <div className="text-xs text-gray-600">Perfect for {tone.value} content</div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Speed Control */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Speed: {settings.speed}x
              </label>
              <Slider
                value={[settings.speed]}
                onValueChange={([value]) => setSettings({ ...settings, speed: value })}
                max={2}
                min={0.5}
                step={0.1}
                className="w-full"
              />
              <div className="flex justify-between text-xs mt-1 text-gray-600">
                <span>Slow</span>
                <span>Normal</span>
                <span>Fast</span>
              </div>
            </div>

            {/* Pitch Control */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Pitch: {settings.pitch > 0 ? '+' : ''}{settings.pitch}
              </label>
              <Slider
                value={[settings.pitch]}
                onValueChange={([value]) => setSettings({ ...settings, pitch: value })}
                max={12}
                min={-12}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs mt-1 text-gray-600">
                <span>Lower</span>
                <span>Normal</span>
                <span>Higher</span>
              </div>
            </div>

            {/* Preview Section */}
            <Card className="bg-gray-50 border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">Preview</div>
                    <div className="text-xs text-gray-600">Listen to a sample with current settings</div>
                  </div>
                  <Volume2 className="w-5 h-5 text-gray-600" />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreview}
                  className="mt-3 border-gray-300 hover:bg-gray-50"
                >
                  {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  {isPlaying ? 'Stop' : 'Preview'}
                </Button>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1 border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
              >
                Save Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AudioSettingsModal;
