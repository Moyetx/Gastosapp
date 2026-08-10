import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  PlusCircle, 
  ArrowUpDown, 
  Calendar, 
  Download,
  Tag,
  CreditCard,
  FileSpreadsheet
} from 'lucide-react';
import { Transaction, Category, AppSettings, TransactionFilter, PaymentMethod } from '../types';
import { formatCurrency, formatDate, getPaymentMethodLabel } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  settings: AppSettings;
  onOpenAddModal: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onExportCSV: () => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categories,
  settings,
  onOpenAddModal,
  onEditTransaction,
  onDeleteTransaction,
  onExportCSV,
}) => {
  const categoriesMap = new Map<string, Category>(categories.map(c => [c.id, c]));

  const [filter, setFilter] = useState<TransactionFilter>({
    searchQuery: '',
    type: 'all',
    categoryId: 'all',
    paymentMethod: 'all',
    startDate: '',
    endDate: '',
    sortBy: 'date-desc',
  });

  // Filter & Sort Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Search query
      if (filter.searchQuery.trim()) {
        const query = filter.searchQuery.toLowerCase();
        const matchesDesc = tx.description.toLowerCase().includes(query);
        const matchesNotes = (tx.notes || '').toLowerCase().includes(query);
        const catName = categoriesMap.get(tx.categoryId)?.name.toLowerCase() || '';
        const matchesCat = catName.includes(query);

        if (!matchesDesc && !matchesNotes && !matchesCat) return false;
      }

      // Type filter
      if (filter.type !== 'all' && tx.type !== filter.type) return false;

      // Category filter
      if (filter.categoryId !== 'all' && tx.categoryId !== filter.categoryId) return false;

      // Payment method
      if (filter.paymentMethod !== 'all' && tx.paymentMethod !== filter.paymentMethod) return false;

      // Date range
      if (filter.startDate && tx.date < filter.startDate) return false;
      if (filter.endDate && tx.date > filter.endDate) return false;

      return true;
    }).sort((a, b) => {
      if (filter.sortBy === 'date-desc') {
        return new Date(b.date).getTime() - new Date(a.date).getTime() || b.createdAt - a.createdAt;
      }
      if (filter.sortBy === 'date-asc') {
        return new Date(a.date).getTime() - new Date(b.date).getTime() || a.createdAt - b.createdAt;
      }
      if (filter.sortBy === 'amount-desc') {
        return b.amount - a.amount;
      }
      if (filter.sortBy === 'amount-asc') {
        return a.amount - b.amount;
      }
      return 0;
    });
  }, [transactions, filter, categoriesMap]);

  // Subtotals of filtered view
  const subtotalIncome = filteredTransactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const subtotalExpense = filteredTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const subtotalNet = subtotalIncome - subtotalExpense;

  const handleResetFilters = () => {
    setFilter({
      searchQuery: '',
      type: 'all',
      categoryId: 'all',
      paymentMethod: 'all',
      startDate: '',
      endDate: '',
      sortBy: 'date-desc',
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Quick Actions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Historial de Movimientos</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Consulta, busca y exporta tus gastos e ingresos guardados en tu dispositivo
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onExportCSV}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium transition cursor-pointer"
            title="Exportar movimientos visibles a archivo CSV Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs sm:text-sm transition shadow-md cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>Añadir Registro</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-4">
        
        {/* Search & Sort */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* Search Input */}
          <div className="relative md:col-span-2">
            <input
              type="text"
              value={filter.searchQuery}
              onChange={(e) => setFilter({ ...filter, searchQuery: e.target.value })}
              placeholder="Buscar por descripción, nota o categoría..."
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          </div>

          {/* Sort selector */}
          <div className="relative">
            <select
              value={filter.sortBy}
              onChange={(e) => setFilter({ ...filter, sortBy: e.target.value as any })}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
            >
              <option value="date-desc">Más reciente primero</option>
              <option value="date-asc">Más antiguo primero</option>
              <option value="amount-desc">Mayor monto</option>
              <option value="amount-asc">Menor monto</option>
            </select>
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          </div>

        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
          
          {/* Type Filter */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Tipo</label>
            <select
              value={filter.type}
              onChange={(e) => setFilter({ ...filter, type: e.target.value as any })}
              className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
            >
              <option value="all">Todos los Tipos</option>
              <option value="expense">Solo Gastos (-)</option>
              <option value="income">Solo Ingresos (+)</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Categoría</label>
            <select
              value={filter.categoryId}
              onChange={(e) => setFilter({ ...filter, categoryId: e.target.value })}
              className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
            >
              <option value="all">Todas las Categorías</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Método de Pago</label>
            <select
              value={filter.paymentMethod}
              onChange={(e) => setFilter({ ...filter, paymentMethod: e.target.value })}
              className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
            >
              <option value="all">Todos los Métodos</option>
              <option value="debit_card">Tarjeta Débito</option>
              <option value="credit_card">Tarjeta Crédito</option>
              <option value="cash">Efectivo</option>
              <option value="transfer">Transferencia</option>
              <option value="other">Otro</option>
            </select>
          </div>

          {/* Reset button */}
          <div className="flex items-end">
            <button
              onClick={handleResetFilters}
              className="w-full py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg border border-slate-700 font-medium transition cursor-pointer"
            >
              Limpiar Filtros
            </button>
          </div>

        </div>

      </div>

      {/* Subtotal Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-3">
        <div>
          Mostrando <span className="font-bold text-white">{filteredTransactions.length}</span> de {transactions.length} registros
        </div>
        <div className="flex items-center space-x-4 font-mono">
          <div>
            Ingresos: <span className="text-emerald-400 font-bold">+{formatCurrency(subtotalIncome, settings.currencySymbol, settings.currency)}</span>
          </div>
          <div>
            Gastos: <span className="text-rose-400 font-bold">-{formatCurrency(subtotalExpense, settings.currencySymbol, settings.currency)}</span>
          </div>
          <div className="border-l border-slate-800 pl-3">
            Neto: <span className={subtotalNet >= 0 ? 'text-white font-bold' : 'text-rose-400 font-bold'}>
              {formatCurrency(subtotalNet, settings.currencySymbol, settings.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Table / Cards List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-16 px-4 space-y-3">
            <div className="w-12 h-12 bg-slate-800 text-slate-500 rounded-full flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-slate-300 text-sm font-semibold">No se encontraron movimientos con los filtros seleccionados.</p>
            <p className="text-slate-500 text-xs">Intenta cambiar la búsqueda o limpia los filtros.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredTransactions.map(tx => {
              const cat = categoriesMap.get(tx.categoryId);
              return (
                <div
                  key={tx.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-850/60 transition-colors"
                >
                  {/* Left info */}
                  <div className="flex items-start space-x-3.5">
                    <div 
                      className="p-3 rounded-xl border shrink-0 mt-0.5"
                      style={{
                        backgroundColor: `${cat?.color || '#6b7280'}15`,
                        borderColor: `${cat?.color || '#6b7280'}30`,
                      }}
                    >
                      <CategoryIcon name={cat?.icon || 'Tag'} color={cat?.color} className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-slate-100 text-sm">{tx.description}</h4>
                        {tx.isRecurring && (
                          <span className="px-1.5 py-0.5 text-[10px] bg-slate-800 text-slate-400 rounded border border-slate-700">
                            Recurrente
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
                        <span className="font-medium text-slate-300">{cat?.name || 'Sin Categoría'}</span>
                        <span>•</span>
                        <span>{formatDate(tx.date)}</span>
                        <span>•</span>
                        <span className="text-slate-400">{getPaymentMethodLabel(tx.paymentMethod)}</span>
                      </div>

                      {tx.notes && (
                        <p className="text-xs text-slate-500 mt-1 italic">
                          "{tx.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Amount & Actions */}
                  <div className="flex items-center justify-between sm:justify-end space-x-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                    <span className={`font-mono font-black text-base sm:text-lg ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, settings.currencySymbol, settings.currency)}
                    </span>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => onEditTransaction(tx)}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar el movimiento "${tx.description}"?`)) {
                            onDeleteTransaction(tx.id);
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
