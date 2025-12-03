import React, { useRef } from 'react';
import { HistoryItem, HistoryGroup } from '../types';
import { Trash2, Eye, Download, Upload, X, Calendar, FileJson, FolderOpen } from 'lucide-react';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onLoadItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onImportHistory: (items: HistoryItem[]) => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({
  isOpen,
  onClose,
  history,
  onLoadItem,
  onDeleteItem,
  onImportHistory
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Group history items by theme
  const groupedHistory: HistoryGroup[] = React.useMemo(() => {
    const groups: { [key: string]: HistoryItem[] } = {};
    
    history.forEach(item => {
      const theme = item.theme || 'Sin Categoría';
      if (!groups[theme]) {
        groups[theme] = [];
      }
      groups[theme].push(item);
    });

    return Object.entries(groups)
      .map(([theme, items]) => ({ theme, items: items.sort((a, b) => b.timestamp - a.timestamp) }))
      .sort((a, b) => a.theme.localeCompare(b.theme));
  }, [history]);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "historial_fisica_deco.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed)) {
            onImportHistory(parsed);
          } else {
            alert("El archivo no tiene un formato válido.");
          }
        } catch (error) {
          alert("Error al leer el archivo JSON.");
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FolderOpen className="text-blue-600" size={20} />
            Historial de Problemas
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200">
            <X size={20} />
          </button>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {history.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="bg-slate-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Calendar className="text-slate-400" size={32} />
              </div>
              <h3 className="text-slate-600 font-medium mb-2">No hay problemas guardados</h3>
              <p className="text-slate-400 text-sm">Los problemas que resuelvas se guardarán aquí automáticamente por tema.</p>
            </div>
          ) : (
            groupedHistory.map((group) => (
              <div key={group.theme} className="space-y-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider sticky top-0 bg-white py-2 border-b border-slate-100">
                  {group.theme} ({group.items.length})
                </h3>
                {group.items.map((item) => (
                  <div key={item.id} className="bg-white border border-slate-200 rounded-lg p-3 hover:shadow-md transition-shadow group">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <p className="text-sm font-medium text-slate-800 line-clamp-2" title={item.originalInput || "Problema de imagen"}>
                        {item.preview || "Problema sin texto previo"}
                      </p>
                      <button 
                        onClick={() => onDeleteItem(item.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-1"
                        title="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-500">
                      <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                      <button 
                        onClick={() => onLoadItem(item)}
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium bg-blue-50 px-2 py-1 rounded-md hover:bg-blue-100 transition-colors"
                      >
                        <Eye size={12} />
                        Ver Solución
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
          <button 
            onClick={handleExport}
            disabled={history.length === 0}
            className="w-full flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-700 py-2 rounded-lg hover:bg-slate-100 transition-colors text-sm font-medium disabled:opacity-50"
          >
            <Download size={16} />
            Descargar Copia (Archivo)
          </button>
          
          <div className="relative">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
            <button 
              onClick={handleImportClick}
              className="w-full flex items-center justify-center gap-2 bg-slate-200 text-slate-700 py-2 rounded-lg hover:bg-slate-300 transition-colors text-sm font-medium"
            >
              <Upload size={16} />
              Cargar Archivo de Problemas
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default HistoryPanel;