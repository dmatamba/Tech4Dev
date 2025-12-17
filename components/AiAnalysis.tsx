import React, { useState, useEffect } from 'react';
import { Mobilizer } from '../types';
import { analyzeCoverage } from '../services/geminiService';
import { Sparkles, Loader2, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AiAnalysisProps {
  mobilizers: Mobilizer[];
}

const AiAnalysis: React.FC<AiAnalysisProps> = ({ mobilizers }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // We only analyze when the user actively clicks to save tokens/costs, or on first mount if empty
  const runAnalysis = async () => {
    setLoading(true);
    try {
      const result = await analyzeCoverage(mobilizers);
      setAnalysis(result);
    } catch (e) {
      setAnalysis("Erreur lors de l'analyse.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Sparkles className="text-yellow-300" />
              Insights IA
            </h2>
            <p className="text-blue-100 max-w-xl">
              Utilisez la puissance de Gemini pour analyser la répartition de vos mobilisateurs, 
              détecter les zones blanches et optimiser votre stratégie de couverture.
            </p>
          </div>
          <button
            onClick={runAnalysis}
            disabled={loading}
            className="px-6 py-3 bg-white text-blue-700 font-bold rounded-lg hover:bg-blue-50 transition-colors shadow-md disabled:opacity-70 flex items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : <FileText />}
            {analysis ? "Relancer l'Analyse" : "Lancer l'Analyse"}
          </button>
        </div>
      </div>

      {loading && (
         <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-gray-200 shadow-sm animate-pulse">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Gemini analyse vos données...</p>
         </div>
      )}

      {!loading && analysis && (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 prose prose-blue max-w-none">
           {/* Custom renderer to style markdown output cleanly */}
            <ReactMarkdown
              components={{
                h1: ({node, ...props}) => <h3 className="text-xl font-bold text-gray-800 mt-4 mb-2" {...props} />,
                h2: ({node, ...props}) => <h4 className="text-lg font-bold text-gray-800 mt-3 mb-2" {...props} />,
                ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-2 text-gray-700" {...props} />,
                li: ({node, ...props}) => <li className="pl-1" {...props} />,
                strong: ({node, ...props}) => <strong className="font-semibold text-blue-900" {...props} />
              }}
            >
              {analysis}
            </ReactMarkdown>
        </div>
      )}

      {!loading && !analysis && (
        <div className="text-center p-12 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-400">
          Cliquez sur "Lancer l'Analyse" pour obtenir un rapport détaillé.
        </div>
      )}
    </div>
  );
};

export default AiAnalysis;