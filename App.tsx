
import React, { useState, useCallback } from 'react';
import { SearchInput } from './components/SearchInput';
import { Whiteboard } from './components/Whiteboard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { generateAnimationSteps } from './services/geminiService';
import { AppState, WhiteboardStep } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [animationSteps, setAnimationSteps] = useState<WhiteboardStep[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleVisualize = useCallback(async (prompt: string) => {
    if (!prompt) {
      setError('Please enter a scenario.');
      return;
    }
    setAppState(AppState.LOADING);
    setError(null);
    try {
      const steps = await generateAnimationSteps(prompt);
      setAnimationSteps(steps);
      setAppState(AppState.VISUALIZING);
    } catch (e) {
      console.error(e);
      setError('Failed to generate visualization. The model may be unavailable or the request was blocked. Please try a different scenario.');
      setAppState(AppState.IDLE);
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState(AppState.IDLE);
    setAnimationSteps([]);
    setError(null);
  }, []);

  const renderContent = () => {
    switch (appState) {
      case AppState.LOADING:
        return <LoadingSpinner />;
      case AppState.VISUALIZING:
        return <Whiteboard steps={animationSteps} onReset={handleReset} />;
      case AppState.IDLE:
      default:
        return (
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center h-full px-4">
            <h1 className="text-5xl md:text-7xl font-bold text-center mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-red-500">
              What If...?
            </h1>
            <p className="text-gray-400 text-lg md:text-xl text-center mb-12">
              Visualize the unimaginable. Enter any scenario and watch the consequences unfold.
            </p>
            <SearchInput onVisualize={handleVisualize} />
            {error && <p className="text-red-400 mt-4">{error}</p>}
          </div>
        );
    }
  };

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 bg-gray-900 transition-all duration-500">
      {renderContent()}
    </main>
  );
};

export default App;
