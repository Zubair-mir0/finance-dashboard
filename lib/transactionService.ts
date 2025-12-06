// lib/transactionService.ts
import { db } from './firebase';
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
  FirestoreError
} from 'firebase/firestore';
import { Transaction } from './types';

const getTransactionsCollection = (userId: string) => `users/${userId}/transactions`;

type ApiResponse<T = void> = {
  success: boolean;
  data?: T;
  error?: FirestoreError | Error | unknown;
  errorMessage?: string;
};

export const addTransaction = async (
  userId: string,
  transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>
): Promise<ApiResponse<{ id: string }>> => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const docRef = await addDoc(collection(db, getTransactionsCollection(userId)), {
      ...transaction,
      userId,
      createdAt: serverTimestamp()
    });
    
    return { 
      success: true, 
      data: { id: docRef.id } 
    };
  } catch (error) {
    console.error('Error adding transaction:', error);
    return { 
      success: false, 
      error,
      errorMessage: error instanceof Error ? error.message : 'Failed to add transaction'
    };
  }
};

type DateRange = {
  startDate?: Date;
  endDate?: Date;
};

export const getUserTransactions = async (
  userId: string, 
  dateRange?: DateRange
): Promise<ApiResponse<Transaction[]>> => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    let q = query(
      collection(db, getTransactionsCollection(userId)),
      orderBy('date', 'desc')
    );

    // Apply date range filter if provided
    if (dateRange) {
      const { startDate, endDate } = dateRange;
      const conditions = [];
      
      if (startDate) {
        conditions.push(where('date', '>=', startDate));
      }
      if (endDate) {
        // Set end of day for end date
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        conditions.push(where('date', '<=', endOfDay));
      }
      
      // Add all conditions to the query
      q = query(q, ...conditions);
    }
    
    const querySnapshot = await getDocs(q);
    const transactions: Transaction[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      transactions.push({
        id: doc.id,
        ...data,
        // Ensure date is properly handled
        date: data.date?.toDate ? data.date.toDate() : data.date,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt
      } as Transaction);
    });
    
    return { 
      success: true, 
      data: transactions 
    };
  } catch (error) {
    console.error('Error getting transactions:', error);
    return { 
      success: false, 
      error,
      errorMessage: error instanceof Error ? error.message : 'Failed to fetch transactions'
    };
  }
};

export const deleteTransaction = async (userId: string, transactionId: string): Promise<ApiResponse> => {
  try {
    if (!userId || !transactionId) {
      throw new Error('User ID and Transaction ID are required');
    }

    await deleteDoc(doc(db, getTransactionsCollection(userId), transactionId));
    return { 
      success: true 
    };
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return { 
      success: false, 
      error,
      errorMessage: error instanceof Error ? error.message : 'Failed to delete transaction'
    };
  }
};