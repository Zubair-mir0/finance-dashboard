export type TransactionType = 'income' | 'expense';

export interface Transaction {
    id: string;
    userId: string;
    amount: number;
    type: TransactionType;
    category: string;
    description: string;
    title?: string; 
    date: string;
    createdAt: number;
}

export const EXPENSE_CATEGORIES=[
    'Food & Dining',
      'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Other'

];


export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Gift',
  'Other'
];