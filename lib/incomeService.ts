import { db } from './firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export interface IncomeData {
  amount: number;
  currency: string;
  lastUpdated: Date;
}

export const DEFAULT_INCOME: IncomeData = {
  amount: 0,
  currency: 'USD',
  lastUpdated: new Date(),
};

export const getUserIncome = async (userId: string): Promise<IncomeData> => {
  if (!userId) throw new Error('User ID is required');
  
  const incomeDoc = await getDoc(doc(db, 'users', userId, 'settings', 'income'));
  return incomeDoc.exists() ? incomeDoc.data() as IncomeData : { ...DEFAULT_INCOME };
};

export const updateUserIncome = async (userId: string, amount: number, currency: string = 'USD'): Promise<void> => {
  if (!userId) throw new Error('User ID is required');
  
  const incomeData: IncomeData = {
    amount: Number(amount),
    currency,
    lastUpdated: new Date(),
  };
  
  await setDoc(doc(db, 'users', userId, 'settings', 'income'), incomeData, { merge: true });
};

export const resetUserIncome = async (userId: string): Promise<void> => {
  if (!userId) throw new Error('User ID is required');
  
  await updateUserIncome(userId, 0);
};
