import React, { useState, useEffect, useRef, useCallback } from 'react';

const exampleScenarios = [
  "what if the earth was part of a three star system?",
  "what if humans were originally extraterrestrial aliens?",
  "what if all humans spoke only a single language?",
  "what if humans could breathe under water?",
  "what if animals could talk and converse with humans?",
  "what if everything was free for everyone?",
  "what if no one aged and everyone was immortal?",
  "what if humans could travel through time?",
  "what if there were no world wars?",
  "what if earth had no oceans?",
  "what if life on earth did not follow the laws of physics?",
];

export const SearchInput: React.FC<{ onVisualize: (prompt: string) => void; }> = ({ onVisualize }) => {
  const [prompt, setPrompt] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [placeholder, setPlaceholder] = useState('');
  // Fix: Use ReturnType<typeof setTimeout> for browser compatibility instead of NodeJS.Timeout
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scenarioIndexRef = useRef(0);
  const charIndexRef = useRef(0);
  const isDeletingRef = useRef(false);

  const typingAnimation = useCallback(() => {
    if (isFocused) return;

    const currentScenario = exampleScenarios[scenarioIndexRef.current];
    let speed = 100; // Typing speed

    if (isDeletingRef.current) {
      // Deleting
      setPlaceholder(currentScenario.substring(0, charIndexRef.current - 1));
      charIndexRef.current--;
      speed = 50;
      if (charIndexRef.current === 0) {
        isDeletingRef.current = false;
        scenarioIndexRef.current = (scenarioIndexRef.current + 1) % exampleScenarios.length;
        speed = 1000; // Pause before typing next one
      }
    } else {
      // Typing
      setPlaceholder(currentScenario.substring(0, charIndexRef.current + 1));
      charIndexRef.current++;
      if (charIndexRef.current === currentScenario.length) {
        isDeletingRef.current = true;
        speed = 2000; // Pause at the end of sentence
      }
    }

    typingTimeoutRef.current = setTimeout(typingAnimation, speed);
  }, [isFocused]);

  useEffect(() => {
    typingAnimation();
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [typingAnimation]);

  const handleFocus = () => {
    setIsFocused(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setPlaceholder('');
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (prompt === '') {
        charIndexRef.current = 0;
        isDeletingRef.current = false;
        typingAnimation();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onVisualize(prompt);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full relative">
      <input
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
        className="w-full p-4 pr-32 bg-gray-800 border-2 border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-md transition-all duration-300 transform hover:scale-105 disabled:bg-gray-500 disabled:cursor-not-allowed"
        disabled={!prompt}
      >
        Visualize
      </button>
    </form>
  );
};