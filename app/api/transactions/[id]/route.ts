import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeFirebaseAdmin } from '@/lib/firebase-admin';

// Initialize Firebase Admin
const adminApp = initializeFirebaseAdmin();
const db = getFirestore(adminApp);

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const transactionId = params.id;
    if (!transactionId) {
      return new NextResponse('Transaction ID is required', { status: 400 });
    }

    // Get the transaction to verify ownership
    const transactionRef = db.collection('transactions').doc(transactionId);
    const transactionDoc = await transactionRef.get();
    
    if (!transactionDoc.exists) {
      return new NextResponse('Transaction not found', { status: 404 });
    }

    const transactionData = transactionDoc.data();
    if (transactionData?.userId !== session.user.email) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    // Delete the transaction
    await transactionRef.delete();

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
