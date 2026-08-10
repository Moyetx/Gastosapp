import { Category, Transaction, CategoryBudget, AppSettings } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  // Expenses
  { id: 'cat_food', name: 'Alimentación y Supermercado', icon: 'ShoppingBag', color: '#f97316', type: 'expense' },
  { id: 'cat_housing', name: 'Vivienda y Alquiler', icon: 'Home', color: '#3b82f6', type: 'expense' },
  { id: 'cat_transport', name: 'Transporte y Gasolina', icon: 'Car', color: '#eab308', type: 'expense' },
  { id: 'cat_services', name: 'Servicios y Facturas', icon: 'Zap', color: '#06b6d4', type: 'expense' },
  { id: 'cat_entertainment', name: 'Ocio y Entretenimiento', icon: 'Film', color: '#a855f7', type: 'expense' },
  { id: 'cat_health', name: 'Salud y Farmacia', icon: 'Heart', color: '#ef4444', type: 'expense' },
  { id: 'cat_education', name: 'Educación y Cursos', icon: 'BookOpen', color: '#10b981', type: 'expense' },
  { id: 'cat_shopping', name: 'Ropa y Compras', icon: 'Tag', color: '#ec4899', type: 'expense' },
  { id: 'cat_other_exp', name: 'Otros Gastos', icon: 'MoreHorizontal', color: '#6b7280', type: 'expense' },

  // Income
  { id: 'cat_salary', name: 'Sueldo / Salario', icon: 'Briefcase', color: '#22c55e', type: 'income' },
  { id: 'cat_freelance', name: 'Trabajo Independiente', icon: 'Laptop', color: '#14b8a6', type: 'income' },
  { id: 'cat_investments', name: 'Inversiones y Dividendos', icon: 'TrendingUp', color: '#6366f1', type: 'income' },
  { id: 'cat_gifts', name: 'Regalos y Varios', icon: 'Gift', color: '#8b5cf6', type: 'income' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'EUR',
  currencySymbol: '€',
  monthlyOverallBudget: 1800,
};

export const DEFAULT_BUDGETS: CategoryBudget[] = [
  { categoryId: 'cat_food', monthlyLimit: 400 },
  { categoryId: 'cat_housing', monthlyLimit: 750 },
  { categoryId: 'cat_transport', monthlyLimit: 150 },
  { categoryId: 'cat_services', monthlyLimit: 120 },
  { categoryId: 'cat_entertainment', monthlyLimit: 150 },
  { categoryId: 'cat_health', monthlyLimit: 100 },
  { categoryId: 'cat_shopping', monthlyLimit: 150 },
];

// Helper to get current month formatted YYYY-MM
const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = String(now.getMonth() + 1).padStart(2, '0');

export const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_1',
    amount: 1850.00,
    type: 'income',
    categoryId: 'cat_salary',
    description: 'Nómina mensual',
    date: `${currentYear}-${currentMonth}-01`,
    paymentMethod: 'transfer',
    notes: 'Ingreso mensual principal',
    createdAt: Date.now() - 86400000 * 8,
  },
  {
    id: 'tx_2',
    amount: 720.00,
    type: 'expense',
    categoryId: 'cat_housing',
    description: 'Alquiler del piso',
    date: `${currentYear}-${currentMonth}-02`,
    paymentMethod: 'transfer',
    notes: 'Pago mensual alquiler',
    createdAt: Date.now() - 86400000 * 7,
  },
  {
    id: 'tx_3',
    amount: 85.40,
    type: 'expense',
    categoryId: 'cat_food',
    description: 'Compra semanal Mercadona',
    date: `${currentYear}-${currentMonth}-03`,
    paymentMethod: 'credit_card',
    notes: 'Frutas, verduras, lácteos',
    createdAt: Date.now() - 86400000 * 6,
  },
  {
    id: 'tx_4',
    amount: 45.00,
    type: 'expense',
    categoryId: 'cat_transport',
    description: 'Gasolina',
    date: `${currentYear}-${currentMonth}-04`,
    paymentMethod: 'debit_card',
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: 'tx_5',
    amount: 320.00,
    type: 'income',
    categoryId: 'cat_freelance',
    description: 'Diseño web cliente',
    date: `${currentYear}-${currentMonth}-05`,
    paymentMethod: 'transfer',
    notes: 'Proyecto freelance en remoto',
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 'tx_6',
    amount: 62.30,
    type: 'expense',
    categoryId: 'cat_services',
    description: 'Luz y Gas',
    date: `${currentYear}-${currentMonth}-06`,
    paymentMethod: 'debit_card',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'tx_7',
    amount: 38.50,
    type: 'expense',
    categoryId: 'cat_food',
    description: 'Cena con amigos',
    date: `${currentYear}-${currentMonth}-07`,
    paymentMethod: 'cash',
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'tx_8',
    amount: 15.99,
    type: 'expense',
    categoryId: 'cat_entertainment',
    description: 'Suscripción Streaming',
    date: `${currentYear}-${currentMonth}-08`,
    paymentMethod: 'credit_card',
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'tx_9',
    amount: 24.50,
    type: 'expense',
    categoryId: 'cat_health',
    description: 'Farmacia - Medicamentos',
    date: `${currentYear}-${currentMonth}-${String(now.getDate()).padStart(2, '0')}`,
    paymentMethod: 'debit_card',
    createdAt: Date.now(),
  },
];
