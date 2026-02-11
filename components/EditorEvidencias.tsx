import React, { useState, useEffect, useRef } from 'react';
import { Save, CloudOff, Cloud, FileText, Activity } from 'lucide-react';
import { DraftSnapshot, TelemetryEvent } from '../types';
import { validateLogic } from '../services/api';

const EditorEvidencias: React.FC = () => {
  const [content, setContent] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  
  // Telemetry refs
  const draftHistory = useRef<DraftSnapshot[]>([]);
  const currentTelemetry = useRef<TelemetryEvent[]>([]);
  const lastSnapshotTime = useRef(Date.now());

  useEffect(() => {
    // Online/Offline listeners
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);

    // Draft Auto-save interval (30s)
    const interval = setInterval(() => {
      saveDraftLocally();
    }, 30000);

    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
      clearInterval(interval);
    };
  }, [content]);

  const saveDraftLocally = () => {
    const snapshot: DraftSnapshot = {
      timestamp: Date.now(),
      content: content,
      telemetryEvents: [...currentTelemetry.current]
    };
    
    draftHistory.current.push(snapshot);
    currentTelemetry.current = []; // Reset events for next interval
    lastSnapshotTime.current = Date.now();
    
    // Store in localStorage as fallback
    localStorage.setItem('malla_current_draft', JSON.stringify(snapshot));
    console.debug('Draft auto-saved');
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pastedData = e.clipboardData.getData('Text');
    currentTelemetry.current.push({
      timestamp: Date.now(),
      type: 'paste',
      data: { length: pastedData.length }
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    // Basic keystroke tracking could go here, but kept simple for performance
  };

  const handleSubmit = async () => {
    setSaving(true);
    setFeedback(null);
    try {
        // Force a final snapshot
        saveDraftLocally();
        
        // Send to Backend Proxy -> n8n
        const result = await validateLogic(content, draftHistory.current, 'assignment-123');
        
        if (result.feedback) {
            setFeedback(result.feedback);
        } else {
            setFeedback('Evidencia enviada correctamente. Análisis pendiente.');
        }
    } catch (error) {
        setFeedback('Error al enviar. Se ha guardado una copia offline.');
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Editor de Evidencias</h2>
          <p className="text-sm text-slate-500">Proyecto Final: Análisis de Datos en Veracruz</p>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 text-sm ${isOnline ? 'text-emerald-600' : 'text-amber-600'}`}>
            {isOnline ? <Cloud size={16} /> : <CloudOff size={16} />}
            {isOnline ? 'Conectado' : 'Modo Offline'}
          </div>
          <button 
            onClick={handleSubmit}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? 'Validando...' : 'Enviar Evidencia'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Editor Column */}
        <div className="flex-1 flex flex-col">
            <div className="flex-1 relative rounded-xl shadow-sm border border-slate-300 bg-white overflow-hidden">
                <textarea
                    value={content}
                    onChange={handleChange}
                    onPaste={handlePaste}
                    className="w-full h-full p-6 resize-none focus:outline-none focus:bg-slate-50 transition-colors font-mono text-sm leading-relaxed"
                    placeholder="Escribe tu análisis aquí. Se guardará un borrador automáticamente..."
                />
            </div>
            <div className="mt-2 text-xs text-slate-400 flex justify-between px-2">
                <span>Caracteres: {content.length}</span>
                <span>Último guardado: {new Date(lastSnapshotTime.current).toLocaleTimeString()}</span>
            </div>
        </div>

        {/* Feedback/Preview Column */}
        <div className="w-full lg:w-1/3 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Activity size={20} className="text-blue-600" />
            Análisis en Tiempo Real
          </h3>
          
          <div className="flex-1 space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <h4 className="text-sm font-bold text-blue-800 mb-1">Telemetría Activa</h4>
                <p className="text-xs text-blue-600">
                    Estamos registrando tu proceso de escritura para validar la autoría y consistencia del aprendizaje.
                </p>
            </div>

            {feedback && (
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100 animate-fade-in">
                    <h4 className="text-sm font-bold text-emerald-800 mb-1">Feedback del Tutor</h4>
                    <p className="text-sm text-emerald-700">{feedback}</p>
                </div>
            )}

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <h4 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <FileText size={14} /> Guía de Estilo
                </h4>
                <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
                    <li>Usa datos locales (INEGI, Gobierno de Puebla).</li>
                    <li>Cita tus fuentes en formato APA.</li>
                    <li>Evita el copy-paste de bloques grandes.</li>
                </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorEvidencias;
