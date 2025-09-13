import React from 'react';
import { LoadingSpinner } from './icons/LoadingSpinner';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { StopIcon } from './icons/StopIcon';
import { CharacterResponse } from '../services/geminiService';

interface ResponseDisplayProps {
  aiResponse: CharacterResponse | null;
  isLoading: boolean;
  error: string | null;
  isSpeaking: boolean;
  onToggleAudio: (text: string, lang: string) => void;
}

const characterStyles = {
  "Motu": {
    emoji: '🥟',
    borderColor: 'border-amber-400',
    bgColor: 'bg-amber-400/10',
    textColor: 'text-amber-800',
  },
  "Patlu": {
    emoji: '💡',
    borderColor: 'border-cyan-400',
    bgColor: 'bg-cyan-400/10',
    textColor: 'text-cyan-800',
  },
  "Dr. Jhatka": {
    emoji: '🧑‍🔬',
    borderColor: 'border-lime-500',
    bgColor: 'bg-lime-500/10',
    textColor: 'text-lime-800',
  },
  "Ghasitaram": {
    emoji: '👴',
    borderColor: 'border-fuchsia-500',
    bgColor: 'bg-fuchsia-500/10',
    textColor: 'text-fuchsia-800',
  },
};

const funnyLoadingMessages = [
  "Reticulating splines...",
  "Asking Dr. Jhatka for a brilliant (and flawed) idea...",
  "Charging up the absurdity-generator...",
  "Distracting Motu with samosas...",
  "Translating your frustration into cosmic giggles...",
  "Consulting the 20-year experience of Ghasitaram...",
  "Waking up the AI from its nap...",
];

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({
  aiResponse,
  isLoading,
  error,
  isSpeaking,
  onToggleAudio,
}) => {
  const renderContent = () => {
    if (isLoading) {
      const randomMessage = funnyLoadingMessages[Math.floor(Math.random() * funnyLoadingMessages.length)];
      return (
        <div className="flex flex-col items-center justify-center gap-4 text-gray-600">
          <LoadingSpinner className="w-8 h-8" />
          <p>{randomMessage}</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="text-center text-red-800 bg-red-200/80 p-4 rounded-lg animate-pop-in">
          <p className="font-semibold">Oh no, a cosmic hiccup!</p>
          <p className="text-sm">{error}</p>
        </div>
      );
    }
    if (aiResponse) {
      const styles = characterStyles[aiResponse.character_type];
      return (
         <div className={`w-full p-4 rounded-lg border-l-4 ${styles.borderColor} ${styles.bgColor} animate-pop-in transition-transform duration-300 hover:scale-105 hover:shadow-lg`}>
          <div className="flex items-center justify-between gap-3 mb-3">
             <div className="flex items-center gap-3">
                <span className="text-5xl">{styles.emoji}</span>
                <div>
                  <h3 className={`font-bold text-lg ${styles.textColor}`}>{aiResponse.character_type}</h3>
                  <p className="text-xs text-gray-600 capitalize">Expression: {aiResponse.expression}</p>
                </div>
              </div>
              <button 
                onClick={() => onToggleAudio(aiResponse.dialogue, aiResponse.language_code)}
                className="p-2 text-gray-600 hover:text-black hover:bg-white/50 rounded-full transition-colors"
                aria-label={isSpeaking ? 'Stop audio' : 'Play audio'}
              >
                {isSpeaking ? <StopIcon className="w-5 h-5" /> : <SpeakerIcon className="w-5 h-5" />}
            </button>
          </div>
          <blockquote className="relative">
            <p className="text-gray-800 text-lg italic">"{aiResponse.dialogue}"</p>
          </blockquote>
        </div>
      );
    }
    return (
      <div className="text-center text-gray-600">
        <p>Your moment of zen (or absurdity) awaits.</p>
      </div>
    );
  };

  return (
    <div className="min-h-[120px] w-full flex items-center justify-center p-4 bg-white/30 rounded-lg transition-all duration-300">
      {renderContent()}
    </div>
  );
};

export default ResponseDisplay;