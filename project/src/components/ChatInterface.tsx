import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { Send, Mic, User, Bot } from 'lucide-react';

interface ChatInterfaceProps {
  messages: Message[];
  currentInput: string;
  onInputChange: (value: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  isListening: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  currentInput,
  onInputChange,
  onSendMessage,
  onKeyPress,
  isListening
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-[500px]">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-gray-50 rounded-lg mb-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start space-x-3 ${
              message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-orange-500 text-white'
              }`}
            >
              {message.type === 'user' ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>

            {/* Message Content */}
            <div className={`flex-1 max-w-xs md:max-w-md ${
              message.type === 'user' ? 'text-right' : 'text-left'
            }`}>
              <div
                className={`inline-block p-3 rounded-2xl ${
                  message.type === 'user'
                    ? 'bg-blue-600 text-white rounded-br-md'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'
                }`}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
              </div>
              <p className="text-xs text-gray-500 mt-1 px-2">
                {formatTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="relative">
        <div className="flex items-center space-x-2 bg-white border border-gray-300 rounded-xl p-2">
          <input
            type="text"
            value={currentInput}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyPress={onKeyPress}
            placeholder={isListening ? "Listening..." : "Type your response or use voice..."}
            className={`flex-1 px-4 py-3 bg-transparent focus:outline-none text-gray-800 ${
              isListening ? 'text-red-600' : ''
            }`}
            disabled={isListening}
          />
          
          {/* Send Button */}
          <button
            onClick={onSendMessage}
            disabled={!currentInput.trim() || isListening}
            className={`p-3 rounded-lg transition-colors ${
              currentInput.trim() && !isListening
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        {/* Listening Indicator */}
        {isListening && (
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
            <div className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center space-x-2 animate-pulse">
              <Mic className="w-4 h-4" />
              <span>Listening...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;