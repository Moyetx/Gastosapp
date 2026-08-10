import React, { useState } from 'react';
import { PieChart, BarChart3, TrendingUp, TrendingDown, CreditCard, ShieldCheck } from 'lucide-react';
import { Transaction, Category, AppSettings } from '../types';
import { formatCurrency, getPaymentMethodLabel } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface VisualAnalyticsProps {
  transactions: Transaction[];
  categories: Category[];
  settings: AppSettings;
}

export const VisualAnalytics: React.FC<VisualAnalyticsProps> = ({
  transactions,
  categories,
  settings,
}) => {
  const [timeRange, setTimeRange] = useState<'current_month' | 'last_3_months' | 'year'>('current_month');

  const categoriesMap = new Map<string, Category>(categories.map(c => [c.id, c]));

  // Date filtering
  const now = new Date();
  const filteredTransactions = transactions.filter(tx => {
    const txDate = new Date(tx.date);
    if (timeRange === 'current_month') {
      return (
        txDate.getFullYear() === now.getFullYear() &&
        txDate.getMonth() === now.getMonth()
      );
    } else if (timeRange === 'last_3_months') {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(now.getMonth() - 3);
      return txDate >= threeMonthsAgo;
    } else {
      return txDate.getFullYear() === now.getFullYear();
    }
  });

  // Calculate Expenses per category
  const expenseTransactions = filteredTransactions.filter(tx => tx.type === 'expense');
  const totalExpense = expenseTransactions.reduce((acc, tx) => acc + tx.amount, 0);

  const categoryMap = new Map<string, number>();
  expenseTransactions.forEach(tx => {
    const current = categoryMap.get(tx.categoryId) || 0;
    categoryMap.set(tx.categoryId, current + tx.amount);
  });

  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([catId, amount]) => ({
      category: categoriesMap.get(catId),
      amount,
      percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
    }))
    .filter(item => item.category)
    .sort((a, b) => b.amount - a.amount);

  // Payment Method Breakdown
  const paymentMethodMap = new Map<string, number>();
  expenseTransactions.forEach(tx => {
    const current = paymentMethodMap.get(tx.paymentMethod) || 0;
    paymentMethodMap.set(tx.paymentMethod, current + tx.amount);
  });

  const paymentBreakdown = Array.from(paymentMethodMap.entries())
    .map(([method, amount]) => ({
      method,
      label: getPaymentMethodLabel(method as any),
      amount,
      percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Monthly Comparison (Last 6 Months)
  const last6MonthsData: { monthLabel: string; income: number; expense: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(now.getMonth() - i);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const monthName = d.toLocaleString('es-ES', { month: 'short' });

    const monthTxs = transactions.filter(tx => tx.date.startsWith(monthStr));
    const income = monthTxs.filter(tx => tx.type === 'income').reduce((a, b) => a + b.amount, 0);
    const expense = monthTxs.filter(tx => tx.type === 'expense').reduce((a, b) => a + b.amount, 0);

    last6MonthsData.push({
      monthLabel: monthName,
      income,
      expense,
    });
  }

  const maxMonthValue = Math.max(
    ...last6MonthsData.map(d => Math.max(d.income, d.expense)),
    100
  );

  return (
    <div className="space-y-6">
      
      {/* Header & Filter */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <PieChart className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Análisis Financiero Visual</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Gráficos interactivos de distribución de gastos, flujo mensual y métodos de pago.
          </p>
        </div>

        <div className="flex items-center space-x-1 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setTimeRange('current_month')}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              timeRange === 'current_month' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Este Mes
          </button>
          <button
            onClick={() => setTimeRange('last_3_months')}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              timeRange === 'last_3_months' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Últimos 3 Meses
          </button>
          <button
            onClick={() => setTimeRange('year')}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
              timeRange === 'year' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Este Año
          </button>
        </div>
      </div>

      {/* Grid: SVG Category Visualizer + Payment Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Category Expense Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-2">
            <PieChart className="w-4 h-4 text-emerald-400" />
            <span>Distribución de Gastos por Categoría</span>
          </h3>

          {categoryBreakdown.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              Sin datos de gastos para el período seleccionado.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Stacked bar visual */}
              <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                {categoryBreakdown.map((item) => (
                  <div
                    key={item.category!.id}
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.category!.color || '#3b82f6',
                    }}
                    title={`${item.category!.name}: ${item.percentage.toFixed(1)}%`}
                    className="h-full transition-all duration-300 hover:opacity-80 cursor-pointer"
                  />
                ))}
              </div>

              {/* Legend List */}
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {categoryBreakdown.map(item => (
                  <div key={item.category!.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-950/40 border border-slate-800/80">
                    <div className="flex items-center space-x-2.5">
                      <div 
                        className="w-3 h-3 rounded-full shrink-0" 
                        style={{ backgroundColor: item.category!.color }} 
                      />
                      <CategoryIcon name={item.category!.icon} color={item.category!.color} className="w-4 h-4" />
                      <span className="font-medium text-slate-200">{item.category!.name}</span>
                    </div>

                    <div className="text-right font-mono">
                      <span className="font-bold text-white">
                        {formatCurrency(item.amount, settings.currencySymbol, settings.currency)}
                      </span>
                      <span className="text-slate-400 text-[11px] ml-2">
                        ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Payment Methods Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-white text-sm flex items-center space-x-2">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            <span>Distribución por Método de Pago</span>
          </h3>

          {paymentBreakdown.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              Sin movimientos registrados.
            </div>
          ) : (
            <div className="space-y-3">
              {paymentBreakdown.map(item => (
                <div key={item.method} className="bg-slate-950/50 p-3 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-200">{item.label}</span>
                    <span className="font-mono font-bold text-white">
                      {formatCurrency(item.amount, settings.currencySymbol, settings.currency)} ({item.percentage.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Monthly Comparison Bar Chart (Last 6 Months) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white text-sm flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>Comparativa de Ingresos vs Gastos (Últimos 6 Meses)</span>
          </h3>

          <div className="flex items-center space-x-4 text-xs font-semibold">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 bg-emerald-500 rounded-xs" />
              <span className="text-slate-300">Ingresos</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 bg-rose-500 rounded-xs" />
              <span className="text-slate-300">Gastos</span>
            </div>
          </div>
        </div>

        {/* Custom Bar Chart Visual */}
        <div className="pt-6 pb-2">
          <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-48 border-b border-slate-800 pb-2 px-2">
            {last6MonthsData.map((item, idx) => {
              const incomeHeight = Math.max(4, (item.income / maxMonthValue) * 100);
              const expenseHeight = Math.max(4, (item.expense / maxMonthValue) * 100);

              return (
                <div key={idx} className="flex flex-col items-center h-full justify-end group">
                  <div className="flex items-end space-x-1 w-full justify-center h-full">
                    {/* Income Bar */}
                    <div
                      className="w-3.5 sm:w-6 bg-emerald-500/90 rounded-t-sm transition-all group-hover:bg-emerald-400 relative"
                      style={{ height: `${incomeHeight}%` }}
                      title={`Ingresos: ${formatCurrency(item.income, settings.currencySymbol)}`}
                    />
                    {/* Expense Bar */}
                    <div
                      className="w-3.5 sm:w-6 bg-rose-500/90 rounded-t-sm transition-all group-hover:bg-rose-400 relative"
                      style={{ height: `${expenseHeight}%` }}
                      title={`Gastos: ${formatCurrency(item.expense, settings.currencySymbol)}`}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 mt-2 capitalize">
                    {item.monthLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};
