import React, { useState } from 'react';
import { X, Sparkles, Image as ImageIcon, Palette, Download, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ImageEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (prompt: string, style: string) => void;
  currentPrompt: string;
  imageId: number;
}

const ImageEditModal: React.FC<ImageEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentPrompt,
  imageId
}) => {
  const [prompt, setPrompt] = useState(currentPrompt);
  const [style, setStyle] = useState('realistic');
  const [isGenerating, setIsGenerating] = useState(false);

  const styleOptions = [
    { value: 'realistic', label: 'Realistic', description: 'Photorealistic images' },
    { value: 'cartoon', label: 'Cartoon', description: 'Animated cartoon style' },
    { value: 'artistic', label: 'Artistic', description: 'Painterly artistic style' },
    { value: 'minimalist', label: 'Minimalist', description: 'Clean and simple' },
    { value: 'vintage', label: 'Vintage', description: 'Retro and nostalgic' },
    { value: 'futuristic', label: 'Futuristic', description: 'Sci-fi and modern' }
  ];

  const handleSave = () => {
    onSave(prompt, style);
    onClose();
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    // Simulate generation
    setTimeout(() => {
      setIsGenerating(false);
      onSave(prompt, style);
    }, 2000);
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
              Edit Image
            </CardTitle>
            
            <p className="text-center text-indigo-100">
              Customize the image prompt and style for better results
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6 p-6">
            {/* Current Image Preview */}
            <div className="text-center">
              <Sparkles className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600">
                Image #{imageId} - Click generate to create a new version
              </p>
            </div>

            {/* Prompt Input */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Image Description
              </label>
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the image you want to generate..."
                className="bg-white border-gray-300"
              />
            </div>

            {/* Style Selection */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Visual Style
              </label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger className="bg-white border-gray-300">
                  <SelectValue placeholder="Select a style" />
                </SelectTrigger>
                <SelectContent>
                  {styleOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center justify-between w-full">
                        <span>{option.label}</span>
                        <div className={`w-3 h-3 rounded-full border-2 ${
                          style === option.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}>
                          {style === option.value && (
                            <div className="w-full h-full bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                      </div>
                      <div className="font-medium text-sm text-gray-900">{option.label}</div>
                      <div className="text-xs text-gray-600">{option.description}</div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Style Preview */}
            <div className="grid grid-cols-2 gap-2">
              {styleOptions.slice(0, 4).map((option) => (
                <Card
                  key={option.value}
                  className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
                    style === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setStyle(option.value)}
                >
                  <CardContent className="p-3">
                    <div className="font-medium text-sm text-gray-900">{option.label}</div>
                    <div className="text-xs text-gray-600">{option.description}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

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
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate New Image
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageEditModal;
