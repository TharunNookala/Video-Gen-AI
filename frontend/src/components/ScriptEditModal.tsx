import React, { useState } from 'react';
import { X, Save, RotateCcw, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

interface ScriptEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (script: string) => void;
  script: string;
}

const ScriptEditModal: React.FC<ScriptEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  script
}) => {
  const [editedScript, setEditedScript] = useState(script);
  const [wordCount, setWordCount] = useState(script.split(' ').length);

  const handleSave = () => {
    onSave(editedScript);
    onClose();
  };

  const handleReset = () => {
    setEditedScript(script);
    setWordCount(script.split(' ').length);
  };

  const handleScriptChange = (value: string) => {
    setEditedScript(value);
    setWordCount(value.split(' ').filter(word => word.length > 0).length);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center">
      <div className="relative w-full max-w-4xl z-50">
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
              Edit Script
            </CardTitle>
            
            <p className="text-center text-indigo-100">
              Review and modify your AI-generated script
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6 p-6">
            {/* Script Editor */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Script Content
                </label>
                <div className="text-sm text-gray-600">
                  {wordCount} words
                </div>
              </div>
              <Textarea
                value={editedScript}
                onChange={(e) => handleScriptChange(e.target.value)}
                placeholder="Enter your script content here..."
                className="resize-none bg-white border-gray-300 min-h-[400px]"
                rows={20}
              />
            </div>

            {/* Script Statistics */}
            <div className="text-sm text-gray-600">
              Estimated video duration: ~{Math.ceil(wordCount / 150)} minutes
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={handleReset}
                className="border-gray-300 hover:bg-gray-50"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
              <Button
                variant="outline"
                onClick={onClose}
                className="border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ScriptEditModal;
