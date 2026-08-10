import { PaymentMethod } from '../types';

export const formatCurrency = (amount: number, symbol: string = '€', currencyCode: string = 'EUR'): string => {
  try {
    const formatted = new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    
    // Check if symbol comes before or after
    if (currencyCode === 'USD' || currencyCode === 'MXN' || currencyCode === 'COP' || currencyCode === 'ARS') {
      return `${symbol}${formatted}`;
    }
    return `${formatted} ${symbol}`;
  } catch (e) {
    return `${amount.toFixed(2)} ${symbol}`;
  }
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '';
  try {
    const [year, month, day] = dateString.split('-');
    if (!year || !month || !day) return dateString;
    
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch (e) {
    return dateString;
  }
};

export const getPaymentMethodLabel = (method: PaymentMethod): string => {
  switch (method) {
    case 'cash':
      return 'Efectivo';
    case 'debit_card':
      return 'Tarjeta de Débito';
    case 'credit_card':
      return 'Tarjeta de Crédito';
    case 'transfer':
      return 'Transferencia';
    case 'other':
    default:
      return 'Otro Método';
  }
};

export const CURRENCY_OPTIONS = [
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Euro' },
  { code: 'USD', symbol: '$', label: 'USD ($) - Dólar US' },
  { code: 'MXN', symbol: '$', label: 'MXN ($) - Peso Mexicano' },
  { code: 'COP', symbol: '$', label: 'COP ($) - Peso Colombiano' },
  { code: 'ARS', symbol: '$', label: 'ARS ($) - Peso Argentino' },
  { code: 'CLP', symbol: '$', label: 'CLP ($) - Peso Chileno' },
  { code: 'PEN', symbol: 'S/', label: 'PEN (S/) - Sol Peruano' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - Libra Esterlina' },
];
