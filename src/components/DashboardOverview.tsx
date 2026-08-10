import React from 'react';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  AlertTriangle, 
  ArrowRight,
  PlusCircle,
  Receipt,
  CalendarDays
} from 'lucide-react';
import { Transaction, Category, CategoryBudget, AppSettings } from '../types';
import { formatCurrency, formatDate, getPaymentMethodLabel } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface DashboardOverviewProps {
  transactions: Transaction[];
  categories: Category[];
  budgets: CategoryBudget[];
  settings: AppSettings;
  onOpenAddModal: () => void;
  onNavigateToTransactions: () => void;
  onNavigateToBudgets: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  transactions,
  categories,
  budgets,
  settings,
  onOpenAddModal,
  onNavigateToTransactions,
  onNavigateToBudgets,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const categoriesMap = new Map<string, Category>(categories.map(c => [c.id, c]));

  // Calculate current month date bounds
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Filter current month transactions
  const currentMonthTransactions = transactions.filter(tx => tx.date.startsWith(currentMonthStr));

  // Totals
  const totalIncomeAllTime = transactions
    .filter(tx => tx.type === 'income')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const totalExpenseAllTime = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const currentMonthIncome = currentMonthTransactions
    .filter(tx => tx.type === 'income')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const currentMonthExpense = currentMonthTransactions
    .filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const netBalance = totalIncomeAllTime - totalExpenseAllTime;

  const savingsRate = currentMonthIncome > 0 
    ? Math.max(0, Math.round(((currentMonthIncome - currentMonthExpense) / currentMonthIncome) * 100))
    : 0;

  // Expenses grouped by category for current month
  const categoryExpensesMap = new Map<string, number>();
  currentMonthTransactions
    .filter(tx => tx.type === 'expense')
    .forEach(tx => {
      const current = categoryExpensesMap.get(tx.categoryId) || 0;
      categoryExpensesMap.set(tx.categoryId, current + tx.amount);
    });

  // Top expense categories sorted by amount
  const sortedCategoryExpenses = Array.from(categoryExpensesMap.entries())
    .map(([catId, amount]) => ({
      category: categoriesMap.get(catId),
      amount,
      percentage: currentMonthExpense > 0 ? (amount / currentMonthExpense) * 100 : 0,
    }))
    .filter(item => item.category)
    .sort((a, b) => b.amount - a.amount);

  // Budget warnings
  const budgetAlerts = budgets.map(b => {
    const cat = categoriesMap.get(b.categoryId);
    const spent = categoryExpensesMap.get(b.categoryId) || 0;
    const percentage = b.monthlyLimit > 0 ? (spent / b.monthlyLimit) * 100 : 0;
    return {
      category: cat,
      spent,
      limit: b.monthlyLimit,
      percentage,
    };
  }).filter(alert => alert.category && alert.percentage >= 80);

  // Recent 5 transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.createdAt - a.createdAt)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Balance Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Saldo Total</span>
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white tracking-tight font-mono">
              {formatCurrency(netBalance, settings.currencySymbol, settings.currency)}
            </span>
            <p className="text-xs text-slate-400 mt-1">
              {netBalance >= 0 ? '✓ Finanzas en positivo' : '⚠️ Saldo negativo detectado'}
            </p>
          </div>
        </div>

        {/* Income Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ingresos del Mes</span>
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-emerald-400 tracking-tight font-mono">
              +{formatCurrency(currentMonthIncome, settings.currencySymbol, settings.currency)}
            </span>
            <p className="text-xs text-slate-400 mt-1 flex items-center">
              <CalendarDays className="w-3 h-3 mr-1 text-slate-500" />
              Mes actual
            </p>
          </div>
        </div>

        {/* Expenses Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gastos del Mes</span>
            <div className="p-2 bg-rose-500/10 rounded-xl text-rose-400 border border-rose-500/20">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-rose-400 tracking-tight font-mono">
              -{formatCurrency(currentMonthExpense, settings.currencySymbol, settings.currency)}
            </span>
            <p className="text-xs text-slate-400 mt-1">
              {settings.monthlyOverallBudget > 0 
                ? `Límite mensual: ${formatCurrency(settings.monthlyOverallBudget, settings.currencySymbol, settings.currency)}`
                : 'Sin presupuesto mensual global'}
            </p>
          </div>
        </div>

        {/* Savings Rate Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tasa de Ahorro</span>
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
              <PiggyBank className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-indigo-300 tracking-tight font-mono">
              {savingsRate}%
            </span>
            <p className="text-xs text-slate-400 mt-1">
              Ahorrado este mes
            </p>
          </div>
        </div>

      </div>

      {/* Budget Alerts Banner */}
      {budgetAlerts.length > 0 && (
        <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4 text-amber-200 space-y-2">
          <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <span>Alerta de Presupuestos (Límite cerca o superado)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {budgetAlerts.map(alert => (
              <div key={alert.category!.id} className="bg-slate-900/80 rounded-xl p-3 border border-amber-500/20 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <CategoryIcon name={alert.category!.icon} color={alert.category!.color} className="w-4 h-4" />
                  <span className="font-semibold text-slate-200">{alert.category!.name}</span>
                </div>
                <div className="text-right font-mono">
                  <span className={alert.percentage >= 100 ? 'text-rose-400 font-bold' : 'text-amber-400 font-bold'}>
                    {alert.percentage.toFixed(0)}%
                  </span>
                  <span className="text-slate-400 ml-1">
                    ({formatCurrency(alert.spent, settings.currencySymbol)} / {formatCurrency(alert.limit, settings.currencySymbol)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid Section: Top Categories + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 cols): Top Category Breakdown */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-100 text-sm">Gastos por Categoría (Mes)</h3>
            <button 
              onClick={onNavigateToBudgets}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 cursor-pointer"
            >
              <span>Ver presupuestos</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {sortedCategoryExpenses.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              No hay gastos registrados este mes.
            </div>
          ) : (
            <div className="space-y-3.5">
              {sortedCategoryExpenses.slice(0, 5).map(item => (
                <div key={item.category!.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <CategoryIcon name={item.category!.icon} color={item.category!.color} className="w-4 h-4" />
                      <span className="font-medium text-slate-200">{item.category!.name}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-200">
                      {formatCurrency(item.amount, settings.currencySymbol, settings.currency)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, item.percentage)}%`,
                        backgroundColor: item.category!.color || '#3b82f6',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column (2 cols): Recent Transactions */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Receipt className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-slate-100 text-sm">Últimos Movimientos</h3>
            </div>
            <button
              onClick={onNavigateToTransactions}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 cursor-pointer"
            >
              <span>Ver todos ({transactions.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-3">
              <p className="text-sm">Aún no has añadido ningún gasto o ingreso.</p>
              <button
                onClick={onOpenAddModal}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Agregar mi primer gasto</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {recentTransactions.map(tx => {
                const cat = categoriesMap.get(tx.categoryId);
                return (
                  <div key={tx.id} className="py-3 flex items-center justify-between group hover:bg-slate-850 px-2 rounded-xl transition-colors">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="p-2.5 rounded-xl border flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${cat?.color || '#6b7280'}15`,
                          borderColor: `${cat?.color || '#6b7280'}30`,
                        }}
                      >
                        <CategoryIcon name={cat?.icon || 'Tag'} color={cat?.color} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-100 text-sm flex items-center space-x-2">
                          <span>{tx.description}</span>
                          {tx.isRecurring && (
                            <span className="px-1.5 py-0.5 text-[10px] bg-slate-800 text-slate-400 rounded-md border border-slate-700">
                              Recurrente
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center space-x-2 mt-0.5">
                          <span>{cat?.name || 'Sin Categoría'}</span>
                          <span>•</span>
                          <span>{formatDate(tx.date)}</span>
                          <span>•</span>
                          <span className="text-slate-500">{getPaymentMethodLabel(tx.paymentMethod)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`font-mono font-bold text-base ${
                        tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, settings.currencySymbol, settings.currency)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
