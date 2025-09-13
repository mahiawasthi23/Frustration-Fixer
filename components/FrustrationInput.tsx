import React, { useState, useEffect, useRef } from 'react';
import { MicrophoneIcon } from './icons/MicrophoneIcon';

// FIX: Define a minimal interface for the SpeechRecognition instance to provide type safety
// and resolve issues with missing global types for the Web Speech API.
interface ISpeechRecognition {
  continuous: boolean;
  lang: string;
  interimResults: boolean;
  onstart: () => void;
  onend: () => void;
  // FIX: Correct the type for the onresult event. The original type was too deeply nested,
  // causing a type error when accessing `event.results[0][0].transcript`.
  // The new type models `results` as a 2D array-like structure of alternatives with a `transcript` property.
  onresult: (event: { results: { transcript: string }[][] }) => void;
  onerror: (event: { error: any }) => void;
  start: () => void;
  stop: () => void;
}

// FIX: Access SpeechRecognition from the window object using 'as any' to bypass
// TypeScript errors about the property not existing on the default Window type.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognition;

const supportedLanguages = [
    { code: 'en-US', name: 'English (US)' },
    { code: 'en-GB', name: 'English (UK)' },
    { code: 'hi-IN', name: 'Hindi' },
    { code: 'mr-IN', name: 'Marathi' },
    { code: 'bn-IN', name: 'Bengali' },
    { code: 'gu-IN', name: 'Gujarati' },
    { code: 'kn-IN', name: 'Kannada' },
    { code: 'ml-IN', name: 'Malayalam' },
    { code: 'pa-IN', name: 'Punjabi' },
    { code: 'ta-IN', name: 'Tamil' },
    { code: 'te-IN', name: 'Telugu' },
    { code: 'ur-IN', name: 'Urdu' },
    { code: 'es-ES', name: 'Spanish (Spain)' },
    { code: 'es-MX', name: 'Spanish (Mexico)' },
    { code: 'fr-FR', name: 'French' },
    { code: 'de-DE', name: 'German' },
    { code: 'it-IT', name: 'Italian' },
    { code: 'ja-JP', name: 'Japanese' },
    { code: 'ko-KR', name: 'Korean' },
    { code: 'pt-BR', name: 'Portuguese (Brazil)' },
    { code: 'ru-RU', name: 'Russian' },
    { code: 'zh-CN', name: 'Chinese (Mandarin)' },
    { code: 'ar-SA', name: 'Arabic' },
    { code: 'id-ID', name: 'Indonesian' },
    { code: 'nl-NL', name: 'Dutch' },
    { code: 'pl-PL', name: 'Polish' },
    { code: 'tr-TR', name: 'Turkish' },
    { code: 'vi-VN', name: 'Vietnamese' },
];


interface FrustrationInputProps {
  userInput: string;
  setUserInput: (value: string) => void;
  onSubmit: (text: string) => void;
  isLoading: boolean;
  language: string;
  setLanguage: (lang: string) => void;
}

const FrustrationInput: React.FC<FrustrationInputProps> = ({
  userInput,
  setUserInput,
  onSubmit,
  isLoading,
  language,
  setLanguage,
}) => {
  const [isListening, setIsListening] = useState(false);
  // FIX: Use the custom ISpeechRecognition interface for the ref to avoid a name collision
  // with the 'SpeechRecognition' variable and to provide proper typing.
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  useEffect(() => {
    if (!isSpeechRecognitionSupported) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    const recognition: ISpeechRecognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = language;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setUserInput(transcript);
      onSubmit(transcript);
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, [setUserInput, onSubmit, language]);

  const handleMicClick = () => {
    const recognition = recognitionRef.current;
    if (!recognition || isLoading) return;

    if (isListening) {
      recognition.stop();
    } else {
      window.speechSynthesis.cancel(); // Stop any currently playing audio
      setUserInput('');
      recognition.start();
    }
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      onSubmit(userInput);
    }
  };

  return (
    <div className="flex flex-col gap-4">
       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <label htmlFor="frustration-input" className="font-semibold text-gray-800">
          Vent your frustration here:
        </label>
         {isSpeechRecognitionSupported && (
            <div className="flex items-center gap-2">
                 <label htmlFor="language-select" className="text-sm text-gray-600">Speak in:</label>
                <select 
                    id="language-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-white/50 border border-gray-300 rounded-md text-sm p-1 focus:ring-1 focus:ring-purple-500 focus:outline-none text-gray-800"
                    >
                    {supportedLanguages.map(lang => (
                        <option key={lang.code} value={lang.code}>{lang.name}</option>
                    ))}
                </select>
            </div>
         )}
      </div>
      <div className="relative w-full">
        <textarea
          id="frustration-input"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g., 'My Wi-Fi is slower than a snail climbing a mountain of molasses...'"
          className="w-full h-32 p-3 pr-12 bg-white/70 text-gray-900 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-purple-500 focus:outline-none transition-shadow duration-200 placeholder-gray-500"
          disabled={isLoading}
        />
        {isSpeechRecognitionSupported && (
          <button
            onClick={handleMicClick}
            disabled={isLoading}
            className={`absolute right-3 top-3 p-2 rounded-full transition-colors duration-200 disabled:opacity-50 ${
              isListening
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-white/80 text-gray-700 hover:bg-white'
            }`}
            aria-label={isListening ? 'Stop recording' : 'Start recording'}
          >
            <MicrophoneIcon className="w-5 h-5" />
          </button>
        )}
      </div>
      <button
        onClick={() => onSubmit(userInput)}
        disabled={isLoading || !userInput.trim()}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:from-purple-500 hover:to-pink-400 disabled:bg-gray-300 disabled:from-gray-300 disabled:cursor-not-allowed disabled:text-gray-500 transition-all duration-300 ease-in-out flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
      >
        {isLoading ? 'Converting...' : 'Convert My Frustration'}
      </button>
       <p className="text-xs text-gray-600 text-center">
        Tip: Press <kbd className="font-mono bg-gray-200 px-1.5 py-0.5 rounded text-gray-700">Ctrl/Cmd</kbd> + <kbd className="font-mono bg-gray-200 px-1.5 py-0.5 rounded text-gray-700">Enter</kbd> to submit.
      </p>
    </div>
  );
};

export default FrustrationInput;