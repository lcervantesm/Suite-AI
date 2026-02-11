
import React, { useState, useEffect } from 'react';
import { Users, BookOpen, Upload, TrendingUp, AlertTriangle, FileText, CheckCircle } from 'lucide-react';
import { fetchGroupAnalytics, uploadContextMaterial } from '../services/api';
import { StudentAnalytics } from '../types';

const VistaProfesor: React.FC = () => {
  const [students, setStudents] = useState<StudentAnalytics[]>([]);
  const [average, setAverage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Upload State
  const [uploadTopic, setUploadTopic] = useState('');
  const [uploadContent, setUploadContent] = useState('');
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await fetchGroupAnalytics();
      setStudents(data.students);
      setAverage(data.classAverage);
    } catch (e) {
      console.error("Error loading analytics");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadStatus('uploading');
    try {
      await uploadContextMaterial({
        topic: uploadTopic,
        content: uploadContent,
        sourceType: 'text'
      });
      setUploadStatus('success');
      setTimeout(() => {
        setShowUploadModal(false);
        setUploadStatus('idle');
        setUploadTopic('');
        setUploadContent('');
      }, 2000);
    } catch (error) {
      setUploadStatus('error');
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden relative">
      
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-6 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users size={24} className="text-blue-600" /> Control Docente
          </h1>
          <p className="text-sm text-slate-500">Gestión de Grupo: Ing. Industrial 4B</p>
        </div>
        <div className="flex gap-4">
            <div className="px-4 py-2 bg-slate-100 rounded-lg text-center">
                <span className="block text-xs text-slate-500 uppercase font-bold">Promedio Grupo</span>
                <span className="text-xl font-bold text-slate-800">{average}%</span>
            </div>
            <button 
                onClick={() => setShowUploadModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
            >
                <Upload size={18} />
                Refinar Contexto
            </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        
        {loading ? (
           <div className="flex items-center justify-center h-64">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
           </div>
        ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-700 text-sm">Estudiante</th>
                            <th className="px-6 py-4 font-semibold text-slate-700 text-sm">Progreso Malla</th>
                            <th className="px-6 py-4 font-semibold text-slate-700 text-sm">Nivel de Esfuerzo</th>
                            <th className="px-6 py-4 font-semibold text-slate-700 text-sm">Riesgo Deserción</th>
                            <th className="px-6 py-4 font-semibold text-slate-700 text-sm">Última Actividad</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {students.map((student) => (
                            <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="font-medium text-slate-800">{student.name}</div>
                                    <div className="text-xs text-slate-400">ID: {student.id}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="w-full bg-slate-200 rounded-full h-2.5 max-w-[100px]">
                                        <div 
                                            className="bg-blue-600 h-2.5 rounded-full" 
                                            style={{ width: `${student.progress}%` }}
                                        ></div>
                                    </div>
                                    <span className="text-xs text-slate-500 mt-1 block">{student.progress}% Completado</span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                        student.effortLevel === 'Alto' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                        student.effortLevel === 'Medio' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                        'bg-red-50 text-red-700 border-red-200'
                                    }`}>
                                        <TrendingUp size={12} />
                                        {student.effortLevel}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                     <div className="flex items-center gap-2">
                                        {student.riskScore > 50 && <AlertTriangle size={16} className="text-red-500" />}
                                        <span className={`text-sm font-bold ${
                                            student.riskScore > 70 ? 'text-red-600' : 
                                            student.riskScore > 30 ? 'text-amber-600' : 'text-emerald-600'
                                        }`}>
                                            {student.riskScore}%
                                        </span>
                                     </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-500">
                                    {student.lastActive}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 animate-fade-in-up">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <BookOpen size={20} className="text-blue-600" />
                        Refinar Contexto (Vector DB)
                    </h2>
                    <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>

                {uploadStatus === 'success' ? (
                    <div className="text-center py-8">
                        <div className="inline-flex p-4 bg-emerald-100 rounded-full text-emerald-600 mb-4">
                            <CheckCircle size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">¡Material Procesado!</h3>
                        <p className="text-slate-500">El tutor socrático ahora tiene conocimiento sobre este tema.</p>
                    </div>
                ) : (
                    <form onSubmit={handleUpload}>
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tema / Título</label>
                                <input 
                                    type="text" 
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Ej. Normativa Ambiental Veracruz 2024"
                                    value={uploadTopic}
                                    onChange={(e) => setUploadTopic(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Contenido / Texto</label>
                                <textarea 
                                    className="w-full h-32 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                    placeholder="Pega aquí el texto del artículo, ley o documento..."
                                    value={uploadContent}
                                    onChange={(e) => setUploadContent(e.target.value)}
                                    required
                                ></textarea>
                                <p className="text-xs text-slate-400 mt-1">
                                    <FileText size={12} className="inline mr-1" />
                                    El contenido será vectorizado automáticamente.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button 
                                type="button"
                                onClick={() => setShowUploadModal(false)}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit"
                                disabled={uploadStatus === 'uploading'}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50"
                            >
                                {uploadStatus === 'uploading' ? 'Procesando...' : 'Indexar Material'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
      )}

    </div>
  );
};

export default VistaProfesor;
