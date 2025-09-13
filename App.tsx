import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import FrustrationInput from './components/FrustrationInput';
import ResponseDisplay from './components/ResponseDisplay';
import { convertFrustration, CharacterResponse } from './services/geminiService';

const App: React.FC = () => {
  const [userInput, setUserInput] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<CharacterResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [language, setLanguage] = useState('en-US'); // For speech recognition

  const toggleSpeech = useCallback((text: string, lang: string) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Text-to-speech not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
        console.error("An error occurred during speech synthesis:", e);
        setIsSpeaking(false);
    };


    const setVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      // Find a voice that matches the language code exactly or the language part (e.g., 'en' for 'en-US')
      const targetVoice = voices.find(voice => voice.lang === lang) || voices.find(voice => voice.lang.startsWith(lang.split('-')[0]));
      if (targetVoice) {
        utterance.voice = targetVoice;
      } else {
        console.warn(`No voice found for language: ${lang}. Using browser default.`);
      }
      window.speechSynthesis.cancel(); // Stop any previous speech
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = setVoiceAndSpeak;
    } else {
      setVoiceAndSpeak();
    }
  }, [isSpeaking]);

  useEffect(() => {
    if (aiResponse?.dialogue && aiResponse?.language_code) {
      toggleSpeech(aiResponse.dialogue, aiResponse.language_code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiResponse]);

  const handleSubmit = useCallback(async (textToSubmit: string) => {
    if (!textToSubmit.trim() || isLoading) return;

    window.speechSynthesis.cancel();
    setIsSpeaking(false);

    setIsLoading(true);
    setError(null);
    setAiResponse(null);

    try {
      const response = await convertFrustration(textToSubmit);
      setAiResponse(response);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);


  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <main className="w-full max-w-2xl mx-auto bg-white/60 backdrop-blur-md rounded-2xl shadow-2xl shadow-purple-500/10 p-6 md:p-8 space-y-8 border border-white/30">
        <Header />
        <FrustrationInput 
          userInput={userInput}
          setUserInput={setUserInput}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          language={language}
          setLanguage={setLanguage}
        />
        <ResponseDisplay
          aiResponse={aiResponse}
          isLoading={isLoading}
          error={error}
          isSpeaking={isSpeaking}
          onToggleAudio={toggleSpeech}
        />
      </main>
      <footer className="text-center mt-8 text-gray-700 text-sm">
        <p>Powered by Gemini API. Get a dose of Furfuri Nagar's finest advice.</p>
      </footer>
    </div>
  );
};

export default App;