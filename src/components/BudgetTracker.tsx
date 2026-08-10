import React, { useState } from 'react';
import { Target, AlertCircle, CheckCircle2, AlertTriangle, Plus, Save, RotateCcw } from 'lucide-react';
import { Category, CategoryBudget, AppSettings, Transaction } from '../types';
import { formatCurrency } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface BudgetTrackerProps {
  budgets: CategoryBudget[];
  categories: Category[];
  transactions: Transaction[];
  settings: AppSettings;
  onSaveBudgets: (updatedBudgets: CategoryBudget[]) => void;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const BudgetTracker: React.FC<BudgetTrackerProps> = ({
  budgets,
  categories,
  transactions,
  settings,
  onSaveBudgets,
  onUpdateSettings,
}) => {
  const expenseCategories = categories.filter(c => c.type === 'expense');

  // Local state for budget limits input
  const [budgetLimits, setBudgetLimits] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    budgets.forEach(b => {
      initial[b.categoryId] = b.monthlyLimit.toString();
    });
    return initial;
  });

  const [overallLimitInput, setOverallLimitInput] = useState<string>(
    settings.monthlyOverallBudget ? settings.monthlyOverallBudget.toString() : ''
  );

  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  // Current month expense calculations
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthTransactions = transactions.filter(
    tx => tx.type === 'expense' && tx.date.startsWith(currentMonthStr)
  );

  // Spent per category
  const spentPerCategory = new Map<string, number>();
  currentMonthTransactions.forEach(tx => {
    const current = spentPerCategory.get(tx.categoryId) || 0;
    spentPerCategory.set(tx.categoryId, current + tx.amount);
  });

  const totalSpentMonth = Array.from(spentPerCategory.values()).reduce((a, b) => a + b, 0);

  const handleLimitChange = (catId: string, val: string) => {
    setBudgetLimits(prev => ({ ...prev, [catId]: val }));
  };

  const handleSaveAllBudgets = () => {
    const newBudgets: CategoryBudget[] = [];
    Object.entries(budgetLimits).forEach(([catId, valStr]) => {
      const parsed = parseFloat(String(valStr));
      if (!isNaN(parsed) && parsed > 0) {
        newBudgets.push({ categoryId: catId, monthlyLimit: parsed });
      }
    });

    onSaveBudgets(newBudgets);

    const parsedOverall = parseFloat(overallLimitInput);
    onUpdateSettings({
      ...settings,
      monthlyOverallBudget: !isNaN(parsedOverall) && parsedOverall >= 0 ? parsedOverall : 0,
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Gestión de Presupuestos Mensuales</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Establece límites de gasto para evitar sorpresas a fin de mes.
          </p>
        </div>

        <button
          onClick={handleSaveAllBudgets}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition shadow-md cursor-pointer self-start md:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Guardar Presupuestos</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>¡Presupuestos actualizados y guardados correctamente en tu almacenamiento local!</span>
        </div>
      )}

      {/* Global Monthly Budget Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="font-bold text-white text-sm">Presupuesto Global Mensual</h3>
            <p className="text-xs text-slate-400">Límite máximo total recomendado para todos tus gastos del mes</p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-400">{settings.currencySymbol}</span>
            <input
              type="number"
              min="0"
              step="10"
              value={overallLimitInput}
              onChange={(e) => setOverallLimitInput(e.target.value)}
              placeholder="Ej. 1500"
              className="w-32 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Global Progress Bar */}
        {settings.monthlyOverallBudget > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">
                Gastado: <strong className="text-white">{formatCurrency(totalSpentMonth, settings.currencySymbol, settings.currency)}</strong>
              </span>
              <span className={totalSpentMonth > settings.monthlyOverallBudget ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                Límite: {formatCurrency(settings.monthlyOverallBudget, settings.currencySymbol, settings.currency)} ({((totalSpentMonth / settings.monthlyOverallBudget) * 100).toFixed(0)}%)
              </span>
            </div>

            <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden border border-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  totalSpentMonth > settings.monthlyOverallBudget
                    ? 'bg-rose-500'
                    : totalSpentMonth >= settings.monthlyOverallBudget * 0.8
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{
                  width: `${Math.min(100, (totalSpentMonth / settings.monthlyOverallBudget) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Categories Budgets Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <h3 className="font-bold text-white text-sm">Presupuestos por Categoría</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {expenseCategories.map(cat => {
            const spent = spentPerCategory.get(cat.id) || 0;
            const limitStr = budgetLimits[cat.id] || '';
            const limitVal = parseFloat(limitStr) || 0;
            const percentage = limitVal > 0 ? (spent / limitVal) * 100 : 0;

            let badge = null;
            if (limitVal > 0) {
              if (percentage >= 100) {
                badge = (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Excedido
                  </span>
                );
              } else if (percentage >= 80) {
                badge = (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Atención (&gt;80%)
                  </span>
                );
              } else {
                badge = (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    En Meta
                  </span>
                );
              }
            }

            return (
              <div key={cat.id} className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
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
                      <h4 className="font-semibold text-slate-200 text-xs sm:text-sm">{cat.name}</h4>
                      {badge}
                    </div>
                  </div>

                  {/* Limit input */}
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-slate-400 font-bold">{settings.currencySymbol}</span>
                    <input
                      type="number"
                      min="0"
                      step="5"
                      value={limitStr}
                      onChange={(e) => handleLimitChange(cat.id, e.target.value)}
                      placeholder="Sin límite"
                      className="w-24 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Category Progress */}
                {limitVal > 0 ? (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400">
                      <span>Gastado: {formatCurrency(spent, settings.currencySymbol, settings.currency)}</span>
                      <span>Disp: {formatCurrency(Math.max(0, limitVal - spent), settings.currencySymbol, settings.currency)}</span>
                    </div>

                    <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          percentage >= 100 ? 'bg-rose-500' : percentage >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 italic">
                    Sin presupuesto asignado. Ingresa un valor arriba para monitorear.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
