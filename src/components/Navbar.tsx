import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  PlusCircle, 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  Target, 
  Settings as SettingsIcon,
  HardDrive,
  Share2
} from 'lucide-react';
import { AppSettings } from '../types';
import { CURRENCY_OPTIONS } from '../utils/formatters';

interface NavbarProps {
  activeTab: 'overview' | 'transactions' | 'budgets' | 'analytics' | 'settings';
  setActiveTab: (tab: 'overview' | 'transactions' | 'budgets' | 'analytics' | 'settings') => void;
  onOpenAddModal: () => void;
  onOpenBankModal: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddModal,
  onOpenBankModal,
  settings,
  onUpdateSettings,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCode = e.target.value;
    const found = CURRENCY_OPTIONS.find(c => c.code === selectedCode);
    if (found) {
      onUpdateSettings({
        ...settings,
        currency: found.code,
        currencySymbol: found.symbol,
      });
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Offline Badge */}
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30 text-emerald-400">
              <HardDrive className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold tracking-tight text-white font-sans">
                  Gastos <span className="text-emerald-400">Offline</span>
                </h1>
                
                {/* Offline Badge */}
                <div 
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                    isOnline 
                      ? 'bg-slate-800 text-slate-300 border-slate-700' 
                      : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 animate-pulse'
                  }`}
                  title={isOnline ? 'Conectado a Internet (guardado en almacenamiento local)' : 'Modo Offline activo. Datos 100% guardados localmente'}
                >
                  {isOnline ? (
                    <>
                      <Wifi className="w-3 h-3 mr-1 text-slate-400" />
                      <span className="hidden xs:inline">Modo Local</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3 mr-1 text-emerald-400" />
                      <span>Modo Offline Activo</span>
                    </>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-slate-400 hidden md:block">
                Tus finanzas seguras y privadas sin depender de internet
              </p>
            </div>
          </div>

          {/* Controls: Share CLABE, Currency & New Transaction Button */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={onOpenBankModal}
              className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 font-medium text-xs sm:text-sm px-3 py-2 rounded-lg transition-all active:scale-95 cursor-pointer"
              title="Compartir tarjeta / datos bancarios para depósito o CLABE"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Compartir CLABE</span>
              <span className="sm:hidden">CLABE</span>
            </button>

            <select
              value={settings.currency}
              onChange={handleCurrencyChange}
              className="bg-slate-800 text-slate-200 text-xs sm:text-sm font-medium border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:bg-slate-750 transition"
              aria-label="Seleccionar Moneda"
            >
              {CURRENCY_OPTIONS.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>

            <button
              onClick={onOpenAddModal}
              className="inline-flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-lg transition-all shadow-sm shadow-emerald-500/20 active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden xs:inline">Nuevo Registro</span>
              <span className="xs:hidden">Nuevo</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/80 text-xs sm:text-sm">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Resumen</span>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'transactions'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Movimientos</span>
          </button>

          <button
            onClick={() => setActiveTab('budgets')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'budgets'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>Presupuestos</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Análisis</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            <span>Ajustes / Copias</span>
          </button>
        </nav>

      </div>
    </header>
  );
};
