import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { Timestamp } from 'firebase-admin/firestore';
import { initializeFirebaseAdmin, getAdminFirestore } from '@/lib/firebase-admin';

interface Transaction {
  id: string;
  date: Timestamp;
  type: string;
  category: string;
  amount: number;
  description?: string;
  userId: string;
}

// Initialize Firebase Admin
const adminApp = initializeFirebaseAdmin();
const db = getAdminFirestore();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      console.error('User ID is required');
      return new NextResponse('User ID is required', { status: 400 });
    }

    // Get the current user's session
    const session = await getServerSession(authOptions);
    
    // Verify the user is authenticated and matches the requested userId
    if (!session?.user?.email) {
      console.error('Unauthorized: No session or email found');
      return new NextResponse('Unauthorized', { status: 401 });
    }

    if (session.user.id !== userId) {
      console.error('Forbidden: User ID does not match session');
      return new NextResponse('Forbidden', { status: 403 });
    }

    // Fetch transactions for the user
    const transactionsRef = db.collection('transactions').where('userId', '==', userId);
    const snapshot = await transactionsRef.get().catch(error => {
      console.error('Error fetching transactions:', error);
      throw new Error('Failed to fetch transactions');
    });

    if (snapshot.empty) {
      return new NextResponse('No transactions found', { status: 404 });
    }
    
    const transactions = snapshot.docs.map(doc => {
      const data = doc.data() as Omit<Transaction, 'id'>;
      return {
        id: doc.id,
        ...data,
        // Convert Firestore Timestamp to ISO string
        date: data.date?.toDate().toISOString().split('T')[0] || '',
      };
    });

    // Convert transactions to CSV
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Description'];
    const csvRows = [];
    
    // Add header row
    csvRows.push(headers.join(','));
    
    // Add data rows
    for (const transaction of transactions) {
      const row = [
        `"${transaction.date}"`,
        `"${transaction.type}"`,
        `"${transaction.category}"`,
        transaction.amount,
        `"${transaction.description || ''}"`
      ];
      csvRows.push(row.join(','));
    }

    // Create CSV string
    const csvString = csvRows.join('\n');

    // Create response with CSV file
    return new NextResponse(csvString, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=transactions-${new Date().toISOString().split('T')[0]}.csv`,
      },
    });
  } catch (error: any) {
    console.error('Error exporting transactions:', error);
    if (error.code === 'permission-denied') {
      return new NextResponse('Permission denied. Please check your Firestore security rules.', { status: 403 });
    }
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
