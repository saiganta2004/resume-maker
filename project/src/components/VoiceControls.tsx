import React from 'react';
import { Volume2, VolumeX, Mic, MicOff } from 'lucide-react';

interface VoiceControlsProps {
  voiceEnabled: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  onVoiceToggle: () => void;
  onMicToggle: () => void;
}

const VoiceControls: React.FC<VoiceControlsProps> = ({
  voiceEnabled,
  isListening,
  isSpeaking,
  onVoiceToggle,
  onMicToggle
}) => {
  return (
    <div className="flex items-center space-x-3">
      {/* Voice Enable/Disable */}
      <button
        onClick={onVoiceToggle}
        className={`p-2 rounded-lg transition-colors ${
          voiceEnabled
            ? 'bg-green-100 text-green-700 hover:bg-green-200'
            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
        }`}
        title={voiceEnabled ? 'Voice enabled' : 'Voice disabled'}
      >
        {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
      </button>

      {/* Microphone Control */}
      <button
        onClick={onMicToggle}
        className={`p-2 rounded-lg transition-colors ${
          isListening
            ? 'bg-red-100 text-red-700 hover:bg-red-200 animate-pulse'
            : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
        }`}
        title={isListening ? 'Stop listening' : 'Start voice input'}
      >
        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      </button>

      {/* Speaking Indicator */}
      {isSpeaking && (
        <div className="flex items-center space-x-2 text-orange-600">
          <Volume2 className="w-4 h-4 animate-pulse" />
          <span className="text-sm font-medium">Speaking...</span>
        </div>
      )}
    </div>
  );
};

export default VoiceControls;