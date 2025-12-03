import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ProblemInput from './components/ProblemInput';
import SolutionOutput from './components/SolutionOutput';
import HistoryPanel from './components/HistoryPanel';
import { solvePhysicsProblem, ImageInput } from './services/gemini';
import { SolutionState, HistoryItem } from './types';
import { AlertCircle, History } from 'lucide-react';

const App: React.FC = () => {
  const [solution, setSolution] = useState<SolutionState>({
    isLoading: false,
    error: null,
    data: null,
  });

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('fisica_deco_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('fisica_deco_history', JSON.stringify(history));
  }, [history]);

  const extractTheme = (text: string): string => {
    const match = text.match(/\*\*Tema:\*\*\s*(.+?)(\n|$)/i);
    if (match && match[1]) {
      return match[1].trim();
    }
    return "General";
  };

  const handleSolve = async (text: string, image?: ImageInput) => {
    setSolution({ isLoading: true, error: null, data: null });
    
    try {
      const result = await solvePhysicsProblem(text, image);
      
      setSolution({
        isLoading: false,
        error: null,
        data: result,
      });

      // Save to history
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        theme: extractTheme(result),
        originalInput: text || (image ? "Problema con imagen" : "Sin texto"),
        preview: text ? (text.length > 60 ? text.substring(0, 60) + '...' : text) : (image ? "Imagen adjunta" : "Problema"),
        fullSolution: result
      };

      setHistory(prev => [newHistoryItem, ...prev]);

    } catch (err: any) {
      setSolution({
        isLoading: false,
        error: err.message,
        data: null,
      });
    }
  };

  const handleDeleteItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleLoadItem = (item: HistoryItem) => {
    setSolution({
      isLoading: false,
      error: null,
      data: item.fullSolution
    });
    setIsHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportHistory = (importedItems: HistoryItem[]) => {
    // Merge importing avoiding duplicates by ID
    setHistory(prev => {
        const currentIds = new Set(prev.map(i => i.id));
        const newItems = importedItems.filter(i => !currentIds.has(i.id));
        return [...newItems, ...prev];
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative">
      <Header />
      
      {/* Floating History Button */}
      <button 
        onClick={() => setIsHistoryOpen(true)}
        className="fixed right-6 bottom-6 z-30 bg-slate-800 text-white p-4 rounded-full shadow-lg hover:bg-slate-700 hover:scale-105 transition-all flex items-center gap-2 print:hidden"
        title="Ver historial de problemas guardados"
      >
        <History size={24} />
        <span className="font-semibold hidden sm:inline">Historial</span>
      </button>

      <HistoryPanel 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onLoadItem={handleLoadItem}
        onDeleteItem={handleDeleteItem}
        onImportHistory={handleImportHistory}
      />

      <main className="flex-grow w-full max-w-4xl mx-auto px-4 py-8">
        
        {/* Intro / Context */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            Resolución Experta, Paso a Paso para la Universidad
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Pega tu problema tipo DECO (UNMSM, UNI, Callao) y obtén una solución detallada, paso a paso y razonamiento físico.
          </p>
        </div>

        <ProblemInput 
          onSubmit={handleSolve} 
          isLoading={solution.isLoading} 
        />

        {solution.error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h4 className="font-semibold text-red-800">Error al procesar</h4>
              <p className="text-red-700 text-sm mt-1">{solution.error}</p>
            </div>
          </div>
        )}

        {solution.data && (
          <div className="mb-12">
            <SolutionOutput content={solution.data} />
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto no-print">
        <div className="max-w-4xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Física DECO Expert. Desarrollado con Gemini 3 Pro.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;