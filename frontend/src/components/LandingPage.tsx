import React from 'react';
import { ArrowRight, Play, Sparkles, Film, Upload, Share, Zap, Target, Shield, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-gray-900 overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-md bg-white/80 border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            VideoAI
          </div>
          <div className="flex items-center gap-6">
            <Button 
              variant="ghost" 
              className="text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-300"
            >
              Features
            </Button>
            <Button 
              variant="ghost" 
              className="text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-300"
            >
              Pricing
            </Button>
            <Button 
              onClick={onGetStarted}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-2 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-100/50 to-purple-100/50 blur-3xl"></div>
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-200/40 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-200/40 rounded-full blur-3xl animate-pulse delay-1000"></div>
        
        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100/80 backdrop-blur-sm border border-indigo-200/50 text-sm mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-indigo-800 font-medium">Powered by Advanced AI</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-indigo-700 to-purple-700 bg-clip-text text-transparent leading-tight animate-fade-in">
            Create Videos
            <br />
            <span className="text-5xl md:text-7xl">with AI Magic</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in">
            Transform your ideas into stunning videos with our AI-powered platform. 
            From script to screen in minutes, not hours.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
            <Button 
              onClick={onGetStarted}
              size="lg"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-lg"
            >
              Start Creating
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              className="border-indigo-300 text-indigo-700 hover:bg-indigo-50 px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
            >
              <Play className="mr-2 w-5 h-5" />
              Watch Demo
            </Button>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 left-10 w-20 h-20 bg-gradient-to-br from-indigo-300/40 to-purple-300/40 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-10 w-32 h-32 bg-gradient-to-br from-purple-300/30 to-indigo-300/30 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-indigo-700 bg-clip-text text-transparent">
              Everything You Need
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our AI handles the entire video creation process, so you can focus on your ideas
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Film className="w-8 h-8" />,
                title: "AI Script Generation",
                description: "Generate compelling scripts from any topic or source material"
              },
              {
                icon: <Play className="w-8 h-8" />,
                title: "Voice Synthesis",
                description: "Convert scripts to natural-sounding audio with customizable tones"
              },
              {
                icon: <Sparkles className="w-8 h-8" />,
                title: "Smart Images",
                description: "AI-generated visuals that perfectly match your script content"
              },
              {
                icon: <Upload className="w-8 h-8" />,
                title: "Auto Publishing",
                description: "Direct integration with YouTube for seamless publishing"
              }
            ].map((feature, index) => (
              <div key={index} className="group p-8 rounded-2xl bg-white/70 backdrop-blur-sm border border-gray-200/50 hover:border-indigo-200 transition-all duration-500 hover:transform hover:scale-105 shadow-lg hover:shadow-xl">
                <div className="text-indigo-600 mb-4 group-hover:text-purple-600 transition-colors duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { number: "10K+", label: "Videos Created", icon: <Zap className="w-6 h-6" /> },
              { number: "95%", label: "Success Rate", icon: <Target className="w-6 h-6" /> },
              { number: "24/7", label: "AI Support", icon: <Shield className="w-6 h-6" /> }
            ].map((stat, index) => (
              <div key={index} className="text-center p-8 rounded-2xl bg-white/70 backdrop-blur-sm border border-gray-200/50">
                <div className="text-indigo-600 mb-4 flex justify-center">
                  {stat.icon}
                </div>
                <div className="text-4xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 text-center relative">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-100/30 to-purple-100/30 blur-3xl"></div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-indigo-700 bg-clip-text text-transparent">
            Ready to Create?
          </h2>
          <p className="text-xl text-gray-600 mb-12">
            Join thousands of creators who are already using AI to produce amazing content
          </p>
          <Button 
            onClick={onGetStarted}
            size="lg"
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-12 py-4 rounded-full text-xl font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-lg"
          >
            Get Started Free
            <ArrowRight className="ml-2 w-6 h-6" />
          </Button>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
