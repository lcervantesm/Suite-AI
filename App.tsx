
import React, { useState } from 'react';
import { LayoutDashboard, MessageSquare, FileEdit, Menu, X, GraduationCap, Users } from 'lucide-react';
import DashboardAlumno from './components/DashboardAlumno';
import ChatSocratico from './components/ChatSocratico';
import EditorEvidencias from './components/EditorEvidencias';
import VistaProfesor from './components/VistaProfesor';

type View = 'dashboard' | 'chat' | 'editor' | 'teacher';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chat', label: 'Tutor Socrático', icon: MessageSquare },
    { id: 'editor', label: 'Evidencias', icon: FileEdit },
    { id: 'teacher', label: 'Panel Docente', icon: Users },
  ];

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-900">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg">
             <GraduationCap size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Malla-IA</h1>
            <p className="text-xs text-slate-400">Universidad Pública</p>
          </div>
          <button 
            className="ml-auto lg:hidden text-slate-400"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id as View);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-300">
              JP
            </div>
            <div>
              <p className="text-sm font-medium text-white">Juan Pérez</p>
              <p className="text-xs text-slate-500">Ing. Mecatrónica</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
                 <div className="bg-blue-600 p-1.5 rounded-lg">
                    <GraduationCap size={18} className="text-white" />
                </div>
                <span className="font-bold text-slate-800">Malla-IA</span>
            </div>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* View Container */}
        <div className="flex-1 overflow-hidden relative">
          {currentView === 'dashboard' && <DashboardAlumno />}
          {currentView === 'chat' && <ChatSocratico />}
          {currentView === 'editor' && <EditorEvidencias />}
          {currentView === 'teacher' && <VistaProfesor />}
        </div>
      </main>
    </div>
  );
};

export default App;
