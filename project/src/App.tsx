import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Download, User, Briefcase, BookOpen, MapPin } from 'lucide-react';
import { ResumeData, Message, QuestionFlow } from './types';
import { AIEngine } from './services/aiEngine';
import { VoiceService } from './services/voiceService';
import { ResumeGenerator } from './services/resumeGenerator';
import ChatInterface from './components/ChatInterface';
import ResumePreview from './components/ResumePreview';
import VoiceControls from './components/VoiceControls';

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hi! I'm here to help you create a professional resume. Let's start with your name - what should I call you?",
      timestamp: new Date()
    }
  ]);
  
  const [resumeData, setResumeData] = useState<ResumeData>({
    personalInfo: {},
    workExperience: [],
    skills: [],
    education: [],
    languages: []
  });
  
  const [currentInput, setCurrentInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  
  const aiEngine = useRef(new AIEngine());
  const voiceService = useRef(new VoiceService());
  const resumeGenerator = useRef(new ResumeGenerator());
  
  useEffect(() => {
    // Initialize voice service
    voiceService.current.onSpeechStart = () => setIsSpeaking(true);
    voiceService.current.onSpeechEnd = () => setIsSpeaking(false);
    voiceService.current.onListeningStart = () => setIsListening(true);
    voiceService.current.onListeningEnd = () => setIsListening(false);
    voiceService.current.onSpeechResult = (text: string) => {
      setCurrentInput(text);
      handleSendMessage(text);
    };
  }, []);

  const handleSendMessage = async (text: string = currentInput) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentInput('');

    // Process with AI engine
    const response = await aiEngine.current.processUserInput(text, resumeData, currentStep);
    
    // Update resume data
    if (response.updatedData) {
      setResumeData(response.updatedData);
    }

    // Add bot response
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      content: response.nextQuestion || response.message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, botMessage]);
    
    // Speak the response if voice is enabled
    if (voiceEnabled && response.nextQuestion) {
      voiceService.current.speak(response.nextQuestion);
    }

    // Update progress
    if (response.stepComplete) {
      setCurrentStep(prev => prev + 1);
    }

    if (response.isComplete) {
      setIsComplete(true);
      const completeMessage = "Great! I have all the information I need. Your resume is ready for download. You can review it and make any changes if needed.";
      
      setTimeout(() => {
        const finalMessage: Message = {
          id: (Date.now() + 2).toString(),
          type: 'bot',
          content: completeMessage,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, finalMessage]);
        
        if (voiceEnabled) {
          voiceService.current.speak(completeMessage);
        }
      }, 1000);
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      voiceService.current.stopListening();
    } else {
      voiceService.current.startListening();
    }
  };

  const handleDownloadResume = () => {
    resumeGenerator.current.generatePDF(resumeData);
  };

  const progress = Math.min((currentStep / 6) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Smart Resume Maker</h1>
                <p className="text-sm text-gray-600">AI-powered resume builder for professionals</p>
              </div>
            </div>
            
            <VoiceControls
              voiceEnabled={voiceEnabled}
              isListening={isListening}
              isSpeaking={isSpeaking}
              onVoiceToggle={() => setVoiceEnabled(!voiceEnabled)}
              onMicToggle={handleVoiceToggle}
            />
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Progress</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-600 to-orange-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chat Interface */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Briefcase className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-900">Let's Build Your Resume</h2>
              </div>
              
              <ChatInterface
                messages={messages}
                currentInput={currentInput}
                onInputChange={setCurrentInput}
                onSendMessage={() => handleSendMessage()}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                isListening={isListening}
              />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleVoiceToggle}
                className={`p-4 rounded-xl border-2 transition-all ${
                  isListening
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : 'border-blue-300 bg-blue-50 text-blue-700 hover:border-blue-400'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  <span className="font-medium">
                    {isListening ? 'Stop Voice' : 'Use Voice'}
                  </span>
                </div>
              </button>
              
              <button
                onClick={handleDownloadResume}
                disabled={!isComplete}
                className={`p-4 rounded-xl border-2 transition-all ${
                  isComplete
                    ? 'border-green-300 bg-green-50 text-green-700 hover:border-green-400'
                    : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <Download className="w-5 h-5" />
                  <span className="font-medium">Download</span>
                </div>
              </button>
            </div>
          </div>

          {/* Resume Preview */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <BookOpen className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-semibold text-gray-900">Resume Preview</h2>
            </div>
            
            <ResumePreview data={resumeData} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;