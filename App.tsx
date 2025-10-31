
import React, { useState, useCallback } from 'react';
import { InputMethod } from './types';
import { solveMathProblem } from './services/geminiService';
import { CameraIcon, TextIcon, SpinnerIcon } from './components/icons';
import CameraCapture from './components/CameraCapture';

// Helper component for rendering the solution area
const SolutionCard: React.FC<{ isLoading: boolean; error: string | null; solution: string | null }> = ({ isLoading, error, solution }) => {
    if (isLoading) {
        return (
            <div className="w-full p-6 bg-slate-800 rounded-lg flex flex-col items-center justify-center text-cyan-400 min-h-[10rem]">
                <SpinnerIcon className="w-10 h-10" />
                <p className="mt-4 text-lg font-medium">Thinking...</p>
                <p className="text-sm text-slate-400">The AI is working on your problem.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full p-6 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">
                <h3 className="font-bold text-lg mb-2">An Error Occurred</h3>
                <p className="font-mono text-sm">{error}</p>
            </div>
        );
    }
    
    if (solution) {
      return (
          <div className="w-full p-6 bg-slate-800 rounded-lg border border-slate-700">
              <h2 className="text-2xl font-bold text-cyan-400 mb-4">Solution</h2>
              <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: solution.replace(/\n/g, '<br />') }}>
              </div>
          </div>
      );
    }

    return (
        <div className="w-full p-6 bg-slate-800 rounded-lg flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-700 min-h-[10rem]">
            <h2 className="text-xl font-semibold text-slate-300">Welcome to Math Solver AI</h2>
            <p className="text-slate-400 mt-2">Your step-by-step math solution is waiting.</p>
            <p className="text-slate-500 mt-1">Enter a problem above to get started.</p>
        </div>
    );
};

const App: React.FC = () => {
  const [inputMethod, setInputMethod] = useState<InputMethod>(InputMethod.Text);
  const [textInput, setTextInput] = useState<string>('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [solution, setSolution] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleImageCapture = (imageDataUrl: string) => {
    setCapturedImage(imageDataUrl);
  };

  const handleClearImage = () => {
    setCapturedImage(null);
  };

  const handleSubmit = useCallback(async () => {
    if (!textInput && !capturedImage) {
      setError("Please type a question or capture an image of a problem.");
      return;
    }

    setIsLoading(true);
    setSolution(null);
    setError(null);

    let imagePart;
    if (capturedImage) {
      const base64Data = capturedImage.split(',')[1];
      imagePart = {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data,
        },
      };
    }
    
    const prompt = textInput || (capturedImage ? "Solve the math problem shown in the image." : "");
    
    const result = await solveMathProblem(prompt, imagePart);
    
    // Simple check if the result might be an error message from the service
    if(result.toLowerCase().startsWith('an error occurred')) {
      setError(result);
    } else {
      setSolution(result);
    }
    
    setIsLoading(false);
  }, [textInput, capturedImage]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-3xl mx-auto flex flex-col items-center space-y-8">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
            Math Solver AI
          </h1>
          <p className="mt-2 text-lg text-slate-400">Get instant, step-by-step math solutions with Gemini.</p>
        </header>

        <div className="w-full p-6 bg-slate-800/50 rounded-lg border border-slate-700 space-y-6 shadow-2xl">
          {/* Input Method Switcher */}
          <div className="flex justify-center bg-slate-900 p-1 rounded-lg">
            <button
              onClick={() => setInputMethod(InputMethod.Text)}
              className={`w-1/2 flex items-center justify-center space-x-2 px-4 py-2 rounded-md transition-colors ${inputMethod === InputMethod.Text ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}
            >
              <TextIcon />
              <span>Type Problem</span>
            </button>
            <button
              onClick={() => setInputMethod(InputMethod.Camera)}
              className={`w-1/2 flex items-center justify-center space-x-2 px-4 py-2 rounded-md transition-colors ${inputMethod === InputMethod.Camera ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}
            >
              <CameraIcon />
              <span>Scan Problem</span>
            </button>
          </div>

          {/* Input Area */}
          <div className="space-y-4">
            {inputMethod === InputMethod.Text ? (
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type your math problem here, e.g., 'solve for x in 2x + 5 = 15'"
                className="w-full h-32 p-3 bg-slate-900 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-colors text-slate-200 resize-none"
              />
            ) : (
              <div>
                <p className="text-center text-slate-400 mb-2">Use your camera to scan a math problem.</p>
                 <CameraCapture 
                    onCapture={handleImageCapture}
                    onClear={handleClearImage}
                    capturedImage={capturedImage}
                 />
                 {capturedImage && (
                    <textarea
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="(Optional) Add any extra context or questions about the scanned problem."
                        className="w-full h-20 mt-4 p-3 bg-slate-900 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-colors text-slate-200 resize-none"
                    />
                 )}
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full py-3 text-lg font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 rounded-lg shadow-lg hover:from-cyan-500 hover:to-teal-500 focus:outline-none focus:ring-4 focus:ring-cyan-500 focus:ring-opacity-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? <SpinnerIcon className="w-6 h-6 mr-2" /> : null}
            {isLoading ? 'Solving...' : 'Get Solution'}
          </button>
        </div>

        {/* Solution Display Area */}
        <SolutionCard isLoading={isLoading} error={error} solution={solution} />
        
      </main>
      <footer className="w-full text-center text-slate-500 mt-12 pb-4">
        <p>Powered by Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;
