import React, { useState, useEffect } from 'react';
import { 
  loadTransactions, 
  saveTransactions, 
  loadCategories, 
  saveCategories, 
  loadBudgets, 
  saveBudgets, 
  loadSettings, 
  saveSettings,
  loadBankDetails,
  saveBankDetails,
  exportTransactionsToCSV 
} from './utils/storage';
import { Transaction, Category, CategoryBudget, AppSettings, BankAccountDetails } from './types';
import { Navbar } from './components/Navbar';
import { DashboardOverview } from './components/DashboardOverview';
import { TransactionList } from './components/TransactionList';
import { BudgetTracker } from './components/BudgetTracker';
import { VisualAnalytics } from './components/VisualAnalytics';
import { DataManagement } from './components/DataManagement';
import { TransactionFormModal } from './components/TransactionFormModal';
import { BankShareModal } from './components/BankShareModal';
import { HardDrive, ShieldCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'budgets' | 'analytics' | 'settings'>('overview');
  
  // Storage State
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    currency: 'EUR',
    currencySymbol: '€',
    monthlyOverallBudget: 1800,
  });
  const [bankDetails, setBankDetails] = useState<BankAccountDetails>({
    holderName: 'Carlos Mendoza',
    bankName: 'BBVA México',
    clabe: '012180015489201823',
    accountNumber: '1548920182',
    concept: 'Pago o Depósito',
    cardTheme: 'emerald',
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isBankModalOpen, setIsBankModalOpen] = useState<boolean>(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Initialize data from localStorage
  useEffect(() => {
    setTransactions(loadTransactions());
    setCategories(loadCategories());
    setBudgets(loadBudgets());
    setSettings(loadSettings());
    setBankDetails(loadBankDetails());
  }, []);

  // Save changes to localStorage on state changes
  const handleSaveTransaction = (
    data: Omit<Transaction, 'id' | 'createdAt'>, 
    id?: string
  ) => {
    let updated: Transaction[];
    if (id) {
      // Edit existing
      updated = transactions.map(t => 
        t.id === id ? { ...t, ...data } : t
      );
    } else {
      // Create new
      const newTx: Transaction = {
        ...data,
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        createdAt: Date.now(),
      };
      updated = [newTx, ...transactions];
    }

    setTransactions(updated);
    saveTransactions(updated);
  };

  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    setTransactions(updated);
    saveTransactions(updated);
  };

  const handleSaveBudgets = (updatedBudgets: CategoryBudget[]) => {
    setBudgets(updatedBudgets);
    saveBudgets(updatedBudgets);
  };

  const handleSaveCategories = (updatedCategories: Category[]) => {
    setCategories(updatedCategories);
    saveCategories(updatedCategories);
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleUpdateBankDetails = (newDetails: BankAccountDetails) => {
    setBankDetails(newDetails);
    saveBankDetails(newDetails);
  };

  const handleRefreshData = () => {
    setTransactions(loadTransactions());
    setCategories(loadCategories());
    setBudgets(loadBudgets());
    setSettings(loadSettings());
    setBankDetails(loadBankDetails());
  };

  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const categoriesMap = new Map<string, Category>(categories.map(c => [c.id, c]));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={handleOpenAddModal}
        onOpenBankModal={() => setIsBankModalOpen(true)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {activeTab === 'overview' && (
          <DashboardOverview
            transactions={transactions}
            categories={categories}
            budgets={budgets}
            settings={settings}
            onOpenAddModal={handleOpenAddModal}
            onNavigateToTransactions={() => setActiveTab('transactions')}
            onNavigateToBudgets={() => setActiveTab('budgets')}
            onEditTransaction={handleOpenEditModal}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionList
            transactions={transactions}
            categories={categories}
            settings={settings}
            onOpenAddModal={handleOpenAddModal}
            onEditTransaction={handleOpenEditModal}
            onDeleteTransaction={handleDeleteTransaction}
            onExportCSV={() => exportTransactionsToCSV(categoriesMap, settings.currencySymbol)}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetTracker
            budgets={budgets}
            categories={categories}
            transactions={transactions}
            settings={settings}
            onSaveBudgets={handleSaveBudgets}
            onUpdateSettings={handleUpdateSettings}
          />
        )}

        {activeTab === 'analytics' && (
          <VisualAnalytics
            transactions={transactions}
            categories={categories}
            settings={settings}
          />
        )}

        {activeTab === 'settings' && (
          <DataManagement
            categories={categories}
            transactions={transactions}
            settings={settings}
            onRefreshData={handleRefreshData}
            onSaveCategories={handleSaveCategories}
            onUpdateSettings={handleUpdateSettings}
            onOpenBankModal={() => setIsBankModalOpen(true)}
          />
        )}

      </main>

      {/* Transaction Modal */}
      <TransactionFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTransaction}
        editingTransaction={editingTransaction}
        categories={categories}
        settings={settings}
      />

      {/* Bank Share Modal */}
      <BankShareModal
        isOpen={isBankModalOpen}
        onClose={() => setIsBankModalOpen(false)}
        bankDetails={bankDetails}
        onUpdateBankDetails={handleUpdateBankDetails}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <HardDrive className="w-4 h-4 text-emerald-500/80" />
            <span>Gastos Offline • Almacenamiento local privado en navegador</span>
          </div>

          <div className="flex items-center space-x-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Tus datos financieros nunca salen de tu dispositivo</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
