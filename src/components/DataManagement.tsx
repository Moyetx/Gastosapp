import React, { useState, useRef } from 'react';
import { 
  Download, 
  Upload, 
  RotateCcw, 
  Trash2, 
  Plus, 
  HardDrive, 
  Database, 
  FileCheck, 
  ShieldCheck,
  Tag,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Share2,
  HelpCircle,
  ExternalLink,
  CreditCard,
  Layers
} from 'lucide-react';
import { Category, AppSettings, Transaction, TransactionType } from '../types';
import { exportDataToJSON, exportTransactionsToCSV, importDataFromJSON, resetToDefaultData, clearAllData } from '../utils/storage';
import { CategoryIcon } from './CategoryIcon';

interface DataManagementProps {
  categories: Category[];
  transactions: Transaction[];
  settings: AppSettings;
  onRefreshData: () => void;
  onSaveCategories: (categories: Category[]) => void;
  onUpdateSettings: (settings: AppSettings) => void;
  onOpenBankModal: () => void;
}

export const DataManagement: React.FC<DataManagementProps> = ({
  categories,
  transactions,
  settings,
  onRefreshData,
  onSaveCategories,
  onUpdateSettings,
  onOpenBankModal,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Category State
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');
  const [newCatColor, setNewCatColor] = useState('#3b82f6');
  const [newCatIcon, setNewCatIcon] = useState('Tag');

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const categoriesMap = new Map<string, Category>(categories.map(c => [c.id, c]));

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const id = `cat_custom_${Date.now()}`;
    const newCategory: Category = {
      id,
      name: newCatName.trim(),
      type: newCatType,
      color: newCatColor,
      icon: newCatIcon,
    };

    const updated = [...categories, newCategory];
    onSaveCategories(updated);
    setNewCatName('');
    showNotification('success', `Categoría "${newCategory.name}" añadida con éxito.`);
  };

  const handleDeleteCategory = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;

    if (confirm(`¿Seguro que deseas eliminar la categoría "${cat.name}"?`)) {
      const updated = categories.filter(c => c.id !== catId);
      onSaveCategories(updated);
      showNotification('success', `Categoría "${cat.name}" eliminada.`);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDataFromJSON(content);
        if (success) {
          onRefreshData();
          showNotification('success', '¡Copia de seguridad restaurada correctamente!');
        } else {
          showNotification('error', 'Error al leer el archivo JSON de copia de seguridad.');
        }
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleResetSampleData = () => {
    if (confirm('¿Restablecer datos por defecto con registros de ejemplo? Reemplazará tus datos actuales.')) {
      resetToDefaultData();
      onRefreshData();
      showNotification('success', 'Datos restablecidos a los valores de ejemplo por defecto.');
    }
  };

  const handleClearAll = () => {
    if (confirm('⚠️ ¿ATENCIÓN: Borrar TODOS tus registros de gastos e ingresos de este dispositivo? Esta acción es irreversible.')) {
      clearAllData();
      onRefreshData();
      showNotification('success', 'Todos los movimientos han sido eliminados.');
    }
  };

  // Estimate storage usage
  const storageKB = (JSON.stringify(localStorage).length / 1024).toFixed(1);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <h2 className="text-lg font-bold text-white flex items-center space-x-2">
          <Database className="w-5 h-5 text-emerald-400" />
          <span>Ajustes, Categorías y Copias de Seguridad</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Tus datos se almacenan de forma local y privada en la memoria de este navegador web.
        </p>
      </div>

      {notification && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-in fade-in ${
          notification.type === 'success' 
            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Grid: Storage Info + Backup Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Backup & Export */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-2">
            <HardDrive className="w-4 h-4 text-emerald-400" />
            <span>Copias de Seguridad (Exportar e Importar)</span>
          </h3>

          <p className="text-xs text-slate-400">
            Descarga una copia completa en formato JSON para transferir tus datos a otro dispositivo o guardar un respaldo seguro.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={exportDataToJSON}
              className="flex items-center justify-center space-x-2 p-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Copia (JSON)</span>
            </button>

            <button
              onClick={() => exportTransactionsToCSV(categoriesMap, settings.currencySymbol)}
              className="flex items-center justify-center space-x-2 p-3 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium transition cursor-pointer"
            >
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Exportar Reporte (CSV)</span>
            </button>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Restaurar Copia de Seguridad desde Archivo JSON
            </label>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center space-x-2 p-3 bg-slate-950 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-xl text-xs font-medium transition cursor-pointer"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Cargar Archivo JSON de Respaldo</span>
            </button>
          </div>
        </div>

        {/* Device Offline Storage Health */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Estado de Almacenamiento Local</span>
          </h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span>Transacciones Registradas:</span>
              <strong className="font-mono text-emerald-400 text-sm">{transactions.length}</strong>
            </div>

            <div className="flex justify-between items-center text-slate-300">
              <span>Categorías Activas:</span>
              <strong className="font-mono text-white">{categories.length}</strong>
            </div>

            <div className="flex justify-between items-center text-slate-300">
              <span>Uso de Almacenamiento Local:</span>
              <strong className="font-mono text-white">{storageKB} KB</strong>
            </div>

            <div className="flex justify-between items-center text-slate-300 pt-2 border-t border-slate-800">
              <span>Compatibilidad Offline:</span>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-md font-bold text-[10px]">
                100% Funcional sin Internet
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <button
              onClick={handleResetSampleData}
              className="flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-xs font-medium border border-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Cargar Datos de Ejemplo</span>
            </button>

            <button
              onClick={handleClearAll}
              className="flex items-center justify-center space-x-1.5 py-2 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl text-xs font-semibold border border-rose-500/30 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Vaciar Todo</span>
            </button>
          </div>
        </div>

      </div>

      {/* Category Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
        <h3 className="font-bold text-white text-sm flex items-center space-x-2">
          <Tag className="w-4 h-4 text-emerald-400" />
          <span>Administrador de Categorías</span>
        </h3>

        {/* Add Category Form */}
        <form onSubmit={handleAddCategory} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Crear Nueva Categoría</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Nombre de la categoría (ej. Mascotas, Gimnasio)"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <select
                value={newCatType}
                onChange={(e) => setNewCatType(e.target.value as TransactionType)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="expense">Gasto (-)</option>
                <option value="income">Ingreso (+)</option>
              </select>
            </div>

            <div>
              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-1 py-2 px-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Añadir</span>
              </button>
            </div>
          </div>
        </form>

        {/* Categories List Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {categories.map(cat => (
            <div key={cat.id} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div 
                  className="p-2 rounded-lg border"
                  style={{
                    backgroundColor: `${cat.color}15`,
                    borderColor: `${cat.color}30`,
                  }}
                >
                  <CategoryIcon name={cat.icon} color={cat.color} className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold text-slate-200 text-xs block">{cat.name}</span>
                  <span className="text-[10px] text-slate-500 capitalize">{cat.type === 'income' ? 'Ingreso' : 'Gasto'}</span>
                </div>
              </div>

              {!cat.id.startsWith('cat_') || cat.id.startsWith('cat_custom_') ? (
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition cursor-pointer"
                  title="Eliminar categoría"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* Share Bank Details Card Box */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-emerald-500/30 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Ficha de Depósito / Generador de Imagen CLABE</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Crea una ficha gráfica limpia con tu Banco, Titular, CLABE y No. de Cuenta para enviar por WhatsApp o redes sociales.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenBankModal}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 py-2.5 px-5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer shadow-md shadow-emerald-500/20"
          >
            <Share2 className="w-4 h-4" />
            <span>Generar y Compartir Imagen</span>
          </button>
        </div>
      </div>

      {/* App Installation and File Export Instructions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="font-bold text-white text-sm flex items-center space-x-2">
          <Smartphone className="w-4 h-4 text-emerald-400" />
          <span>Guía de Instalación y Descarga de Archivos de la Aplicación</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          
          {/* Method 1: PWA Direct Install */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center space-x-2 font-bold text-emerald-400">
              <span className="p-1 bg-emerald-500/20 rounded-lg text-emerald-300">1</span>
              <span>Instalar directamente en Pantalla de Inicio (PWA)</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              En tu teléfono Android o iPhone, abre el menú del navegador (los 3 puntos en Chrome o el botón "Compartir" en Safari) y selecciona:
            </p>
            <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 font-mono text-emerald-300 font-semibold text-[11px] text-center">
              "Añadir a la pantalla de inicio" o "Instalar aplicación"
            </div>
            <p className="text-slate-400 text-[11px]">
              ✨ La app se instalará de forma nativa sin consumir espacio de tienda y funcionará 100% Offline.
            </p>
          </div>

          {/* Method 2: Export Source Code & APK Build */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center space-x-2 font-bold text-emerald-400">
              <span className="p-1 bg-emerald-500/20 rounded-lg text-emerald-300">2</span>
              <span>Descargar Proyecto ZIP o Compilar APK de Android</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Para obtener el archivo ejecutable APK o el código fuente completo:
            </p>
            <ol className="list-disc list-inside text-slate-400 space-y-1 text-[11px]">
              <li>Haz clic en el menú superior derecho de <strong>Google AI Studio</strong> (icono de Ajustes / Exportar).</li>
              <li>Selecciona <strong>"Export to GitHub"</strong> o <strong>"Download ZIP"</strong> para obtener todos los archivos.</li>
              <li>Para generar el APK, ejecuta en la carpeta del proyecto:
                <code className="block my-1 p-1 bg-slate-900 rounded border border-slate-800 font-mono text-sky-300 text-[10px]">
                  npx cap add android && npx cap open android
                </code>
              </li>
            </ol>
          </div>

        </div>
      </div>

    </div>
  );
};
