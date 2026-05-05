import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { translations } from '../translations';
import { LogOut, User, Shield, Settings, BarChart, FileText, Users, MessageSquare } from 'lucide-react';
import DeclaracionesJuradasForm from './DeclaracionesJuradasForm';
import DjcClientesView from './DjcClientesView';

export default function AdminDashboard() {
  const { signOut, user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language].newAuth;
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Admin Header */}
      <header className="bg-black/90 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <img src="/logorge.png" alt="Rios Global Experts" className="h-8 w-8" />
              <span className="ml-2 text-xl font-bold text-white">
                RGE Admin
              </span>
            </div>
            
            <div className="flex items-center">
              <span className="text-gray-300 mr-4">
                {user?.email}
              </span>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-3 py-1.5 border border-cyan-400/20 text-cyan-400 rounded-md hover:bg-cyan-400/10 transition-all duration-300"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="w-full md:w-64 flex-shrink-0">
            <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-4">
              <nav className="space-y-2">
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md ${
                    activeTab === 'dashboard' 
                      ? 'bg-cyan-900/30 text-cyan-300' 
                      : 'text-gray-300 hover:bg-cyan-900/30 hover:text-cyan-300'
                  } transition-colors`}
                >
                  <BarChart className="w-5 h-5" />
                  <span>Dashboard</span>
                </button>
                <button 
                  onClick={() => setActiveTab('declaraciones')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md ${
                    activeTab === 'declaraciones' 
                      ? 'bg-cyan-900/30 text-cyan-300' 
                      : 'text-gray-300 hover:bg-cyan-900/30 hover:text-cyan-300'
                  } transition-colors`}
                >
                  <FileText className="w-5 h-5" />
                  <span>Declaraciones Juradas</span>
                </button>
                <button 
                  onClick={() => setActiveTab('djc-clientes')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md ${
                    activeTab === 'djc-clientes' 
                      ? 'bg-cyan-900/30 text-cyan-300' 
                      : 'text-gray-300 hover:bg-cyan-900/30 hover:text-cyan-300'
                  } transition-colors`}
                >
                  <Users className="w-5 h-5" />
                  <span>DJC CLIENTES</span>
                </button>
                <button 
                  onClick={() => setActiveTab('messages')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md ${
                    activeTab === 'messages' 
                      ? 'bg-cyan-900/30 text-cyan-300' 
                      : 'text-gray-300 hover:bg-cyan-900/30 hover:text-cyan-300'
                  } transition-colors`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>Mensajes</span>
                </button>
                <button 
                  onClick={() => setActiveTab('permissions')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md ${
                    activeTab === 'permissions' 
                      ? 'bg-cyan-900/30 text-cyan-300' 
                      : 'text-gray-300 hover:bg-cyan-900/30 hover:text-cyan-300'
                  } transition-colors`}
                >
                  <Shield className="w-5 h-5" />
                  <span>Permisos</span>
                </button>
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md ${
                    activeTab === 'settings' 
                      ? 'bg-cyan-900/30 text-cyan-300' 
                      : 'text-gray-300 hover:bg-cyan-900/30 hover:text-cyan-300'
                  } transition-colors`}
                >
                  <Settings className="w-5 h-5" />
                  <span>Configuración</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1">
            {activeTab === 'dashboard' && (
              <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-6">
                <h1 className="text-2xl font-bold text-cyan-400 mb-4">Admin Dashboard</h1>
                <p className="text-gray-300 mb-6">Bienvenido al panel administrativo de Rios Global Experts.</p>
                
                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-4">
                    <h3 className="text-gray-400 text-sm">DJC CLIENTES</h3>
                    <p className="text-2xl font-bold text-cyan-400">25</p>
                  </div>
                  <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-4">
                    <h3 className="text-gray-400 text-sm">Mensajes</h3>
                    <p className="text-2xl font-bold text-cyan-400">12</p>
                  </div>
                  <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-4">
                    <h3 className="text-gray-400 text-sm">Servicios</h3>
                    <p className="text-2xl font-bold text-cyan-400">4</p>
                  </div>
                  <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-4">
                    <h3 className="text-gray-400 text-sm">Declaraciones</h3>
                    <p className="text-2xl font-bold text-cyan-400">8</p>
                  </div>
                </div>

                {/* Recent activity */}
                <div className="bg-black/60 border border-cyan-400/10 rounded-lg p-4">
                  <h2 className="text-lg font-medium text-cyan-400 mb-3">Actividad Reciente</h2>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 border-b border-gray-800 pb-3">
                      <div className="flex-1">
                        <p className="text-gray-300">Nueva declaración jurada creada</p>
                        <p className="text-sm text-gray-500">Por: admin@riosglobalexperts.com</p>
                      </div>
                      <span className="text-xs text-gray-500">30m ago</span>
                    </div>
                    <div className="flex items-start space-x-3 border-b border-gray-800 pb-3">
                      <div className="flex-1">
                        <p className="text-gray-300">Nuevo mensaje de contacto</p>
                        <p className="text-sm text-gray-500">De: cliente@ejemplo.com</p>
                      </div>
                      <span className="text-xs text-gray-500">2h ago</span>
                    </div>
                    <div className="flex items-start space-x-3 border-b border-gray-800 pb-3">
                      <div className="flex-1">
                        <p className="text-gray-300">Cuenta de usuario actualizada</p>
                        <p className="text-sm text-gray-500">Por: admin@riosglobalexperts.com</p>
                      </div>
                      <span className="text-xs text-gray-500">Ayer</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex-1">
                        <p className="text-gray-300">Nuevo servicio añadido</p>
                        <p className="text-sm text-gray-500">Servicio: Marketing Digital</p>
                      </div>
                      <span className="text-xs text-gray-500">3 días atrás</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'declaraciones' && <DeclaracionesJuradasForm />}

            {activeTab === 'djc-clientes' && <DjcClientesView />}

            {activeTab === 'messages' && (
              <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-6">
                <h1 className="text-2xl font-bold text-cyan-400 mb-4">Mensajes de Contacto</h1>
                <p className="text-gray-300 mb-6">Revise los mensajes enviados a través del formulario de contacto.</p>
                <div className="text-gray-400 flex items-center justify-center h-32 border border-dashed border-gray-700 rounded-lg">
                  Sección en desarrollo
                </div>
              </div>
            )}

            {activeTab === 'permissions' && (
              <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-6">
                <h1 className="text-2xl font-bold text-cyan-400 mb-4">Gestión de Permisos</h1>
                <p className="text-gray-300 mb-6">Administre los permisos y roles de usuario.</p>
                <div className="text-gray-400 flex items-center justify-center h-32 border border-dashed border-gray-700 rounded-lg">
                  Sección en desarrollo
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="bg-black/50 border border-cyan-400/20 rounded-lg p-6">
                <h1 className="text-2xl font-bold text-cyan-400 mb-4">Configuración</h1>
                <p className="text-gray-300 mb-6">Ajuste la configuración del sistema.</p>
                <div className="text-gray-400 flex items-center justify-center h-32 border border-dashed border-gray-700 rounded-lg">
                  Sección en desarrollo
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}