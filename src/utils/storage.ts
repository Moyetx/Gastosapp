import { Transaction, Category, CategoryBudget, AppSettings, BankAccountDetails } from '../types';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, DEFAULT_BUDGETS, SAMPLE_TRANSACTIONS } from '../data/initialData';

const KEYS = {
  TRANSACTIONS: 'gastos_offline_transactions',
  CATEGORIES: 'gastos_offline_categories',
  BUDGETS: 'gastos_offline_budgets',
  SETTINGS: 'gastos_offline_settings',
  BANK_DETAILS: 'gastos_offline_bank_details',
};

export const DEFAULT_BANK_DETAILS: BankAccountDetails = {
  holderName: 'Carlos Mendoza',
  bankName: 'BBVA México',
  clabe: '012180015489201823',
  accountNumber: '1548920182',
  concept: 'Pago o Depósito',
  cardTheme: 'emerald',
};

export const loadBankDetails = (): BankAccountDetails => {
  try {
    const data = localStorage.getItem(KEYS.BANK_DETAILS);
    if (!data) {
      saveBankDetails(DEFAULT_BANK_DETAILS);
      return DEFAULT_BANK_DETAILS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading bank details:', error);
    return DEFAULT_BANK_DETAILS;
  }
};

export const saveBankDetails = (details: BankAccountDetails): void => {
  try {
    localStorage.setItem(KEYS.BANK_DETAILS, JSON.stringify(details));
  } catch (error) {
    console.error('Error saving bank details:', error);
  }
};

export const loadTransactions = (): Transaction[] => {
  try {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    if (!data) {
      // First time initialization with sample transactions
      saveTransactions(SAMPLE_TRANSACTIONS);
      return SAMPLE_TRANSACTIONS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading transactions from localStorage:', error);
    return SAMPLE_TRANSACTIONS;
  }
};

export const saveTransactions = (transactions: Transaction[]): void => {
  try {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (error) {
    console.error('Error saving transactions to localStorage:', error);
  }
};

export const loadCategories = (): Category[] => {
  try {
    const data = localStorage.getItem(KEYS.CATEGORIES);
    if (!data) {
      saveCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading categories from localStorage:', error);
    return DEFAULT_CATEGORIES;
  }
};

export const saveCategories = (categories: Category[]): void => {
  try {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (error) {
    console.error('Error saving categories to localStorage:', error);
  }
};

export const loadBudgets = (): CategoryBudget[] => {
  try {
    const data = localStorage.getItem(KEYS.BUDGETS);
    if (!data) {
      saveBudgets(DEFAULT_BUDGETS);
      return DEFAULT_BUDGETS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading budgets from localStorage:', error);
    return DEFAULT_BUDGETS;
  }
};

export const saveBudgets = (budgets: CategoryBudget[]): void => {
  try {
    localStorage.setItem(KEYS.BUDGETS, JSON.stringify(budgets));
  } catch (error) {
    console.error('Error saving budgets to localStorage:', error);
  }
};

export const loadSettings = (): AppSettings => {
  try {
    const data = localStorage.getItem(KEYS.SETTINGS);
    if (!data) {
      saveSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading settings from localStorage:', error);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: AppSettings): void => {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings to localStorage:', error);
  }
};

// Export all data to JSON file
export const exportDataToJSON = (): void => {
  const exportObject = {
    app: 'Gastos Offline',
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    transactions: loadTransactions(),
    categories: loadCategories(),
    budgets: loadBudgets(),
    settings: loadSettings(),
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObject, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `gastos_offline_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};

// Export transactions to CSV
export const exportTransactionsToCSV = (categoriesMap: Map<string, Category>, currencySymbol: string = '€'): void => {
  const transactions = loadTransactions();
  const headers = ['ID', 'Fecha', 'Tipo', 'Monto (' + currencySymbol + ')', 'Categoría', 'Método de Pago', 'Descripción', 'Notas'];

  const rows = transactions.map(tx => {
    const categoryName = categoriesMap.get(tx.categoryId)?.name || 'Sin Categoría';
    const typeLabel = tx.type === 'income' ? 'Ingreso' : 'Gasto';
    return [
      tx.id,
      tx.date,
      typeLabel,
      tx.amount.toFixed(2),
      `"${categoryName.replace(/"/g, '""')}"`,
      tx.paymentMethod,
      `"${tx.description.replace(/"/g, '""')}"`,
      `"${(tx.notes || '').replace(/"/g, '""')}"`,
    ].join(',');
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `gastos_offline_reporte_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

// Import backup JSON
export const importDataFromJSON = (jsonString: string): boolean => {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.transactions && Array.isArray(parsed.transactions)) {
      saveTransactions(parsed.transactions);
    }
    if (parsed.categories && Array.isArray(parsed.categories)) {
      saveCategories(parsed.categories);
    }
    if (parsed.budgets && Array.isArray(parsed.budgets)) {
      saveBudgets(parsed.budgets);
    }
    if (parsed.settings && typeof parsed.settings === 'object') {
      saveSettings(parsed.settings);
    }
    return true;
  } catch (error) {
    console.error('Failed to import JSON data:', error);
    return false;
  }
};

// Reset all data to default sample state
export const resetToDefaultData = (): void => {
  saveTransactions(SAMPLE_TRANSACTIONS);
  saveCategories(DEFAULT_CATEGORIES);
  saveBudgets(DEFAULT_BUDGETS);
  saveSettings(DEFAULT_SETTINGS);
};

// Clear all data completely
export const clearAllData = (): void => {
  saveTransactions([]);
  saveCategories(DEFAULT_CATEGORIES);
  saveBudgets([]);
};
