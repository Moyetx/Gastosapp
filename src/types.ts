export type TransactionType = 'expense' | 'income';

export type PaymentMethod = 'cash' | 'debit_card' | 'credit_card' | 'transfer' | 'other';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string; // Tailwind color class or hex
  type: TransactionType;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  createdAt: number;
}

export interface CategoryBudget {
  categoryId: string;
  monthlyLimit: number;
}

export interface AppSettings {
  currency: string; // e.g. 'EUR', 'USD', 'MXN', 'COP'
  currencySymbol: string; // e.g. '€', '$'
  monthlyOverallBudget: number;
}

export interface BankAccountDetails {
  holderName: string;
  bankName: string;
  clabe: string;
  accountNumber: string;
  concept?: string;
  cardTheme?: 'emerald' | 'indigo' | 'slate' | 'amber';
}

export interface TransactionFilter {
  searchQuery: string;
  type: 'all' | 'expense' | 'income';
  categoryId: string;
  paymentMethod: string;
  startDate: string;
  endDate: string;
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';
}
