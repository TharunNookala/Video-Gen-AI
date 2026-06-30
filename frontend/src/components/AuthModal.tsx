import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GoogleLoginButton } from './GoogleLoginButton';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuth: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuth }) => {
  return (
    <div className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm ${isOpen ? 'flex' : 'hidden'} items-center justify-center`}>
      <div className="relative w-full max-w-md z-50">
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
              Welcome Back!
            </CardTitle>
            
            <p className="text-center text-indigo-100">
              Sign in to start creating amazing videos with AI
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6 p-6">
            <div className="w-full">
              <GoogleLoginButton onSuccess={onAuth} onClose={onClose} />
            </div>
            
            <div className="text-center text-xs text-gray-500">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AuthModal;
