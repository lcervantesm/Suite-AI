import React, { useState, useEffect, useRef } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { GraphData, GraphNode } from '../types';
import { Target, Zap, BookOpen, AlertCircle } from 'lucide-react';

const MOCK_GRAPH_DATA: GraphData = {
  nodes: [
    { id: '1', group: 1, label: 'Cálculo Diferencial', status: 'completed' },
    { id: '2', group: 1, label: 'Álgebra Lineal', status: 'completed' },
    { id: '3', group: 2, label: 'Física Mecánica', status: 'available' },
    { id: '4', group: 2, label: 'Termodinámica', status: 'locked' },
    { id: '5', group: 3, label: 'Ética e IA', status: 'available' },
  ],
  links: [
    { source: '1', target: '3' },
    { source: '2', target: '3' },
    { source: '3', target: '4' },
    { source: '1', target: '5' },
  ]
};

const DashboardAlumno: React.FC = () => {
  const [data, setData] = useState<GraphData>(MOCK_GRAPH_DATA);
  const [width, setWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);

  useEffect(() => {
    if (containerRef.current) {
      setWidth(containerRef.current.clientWidth);
    }
    const handleResize = () => {
        if(containerRef.current) setWidth(containerRef.current.clientWidth);
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNodeClick = (node: any) => {
    alert(`Navegando al módulo: ${node.label}`);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <Target size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Progreso de Malla</p>
            <p className="text-2xl font-bold text-slate-800">32%</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
            <Zap size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Racha de Aprendizaje</p>
            <p className="text-2xl font-bold text-slate-800">5 Días</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                <BookOpen size={24} />
            </div>
            <div>
                <p className="text-sm text-slate-500">Créditos Acumulados</p>
                <p className="text-2xl font-bold text-slate-800">45 / 120</p>
            </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 px-6 pb-6 gap-6">
        {/* Knowledge Graph */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h2 className="font-semibold text-slate-700">Tu Mapa de Conocimiento</h2>
                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded">Interactivo</span>
            </div>
            <div className="flex-1 relative" ref={containerRef}>
                {width > 0 && (
                     <ForceGraph2D
                        width={width}
                        height={400} // Fixed height for consistency
                        graphData={data}
                        nodeLabel="label"
                        nodeColor={(node: any) => {
                            if (node.status === 'completed') return '#10b981'; // Emerald
                            if (node.status === 'locked') return '#94a3b8'; // Slate
                            return '#3b82f6'; // Blue
                        }}
                        onNodeClick={handleNodeClick}
                        linkColor={() => '#e2e8f0'}
                     />
                )}
            </div>
        </div>

        {/* Daily Challenge Widget */}
        <div className="w-full lg:w-96 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
          <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <AlertCircle size={20} className="text-amber-500" /> Reto del Día
          </h2>
          
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4 flex-1">
            <h3 className="text-sm font-medium text-slate-700 mb-2">Optimización Industrial</h3>
            <p className="text-sm text-slate-600">
              Considerando la producción en la planta automotriz de Puebla, calcula la reducción de merma si se aplica un algoritmo de visión por computadora en la línea de ensamblaje final.
            </p>
          </div>

          <button 
            onClick={() => setLoadingChallenge(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex justify-center items-center"
            disabled={loadingChallenge}
          >
            {loadingChallenge ? 'Cargando contexto...' : 'Iniciar Reto'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardAlumno;