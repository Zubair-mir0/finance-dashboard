import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/firebase';
import { collection, getDocs, writeBatch, doc, serverTimestamp } from 'firebase/firestore';

export const dynamic = 'force-dynamic';

export async function POST() {
  console.log('Archive endpoint called');
  
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Unauthorized',
          message: 'You must be logged in to perform this action'
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userId = session.user.email;
    console.log(`Archiving transactions for user: ${userId}`);

    // Get all transactions
    const transactionsRef = collection(db, `users/${userId}/transactions`);
    const archiveRef = collection(db, `users/${userId}/archived_transactions`);
    
    const querySnapshot = await getDocs(transactionsRef);
    
    if (querySnapshot.empty) {
      console.log('No transactions to archive');
      return new Response(
        JSON.stringify({
          success: true,
          message: 'No transactions to archive',
          count: 0
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store, max-age=0'
          }
        }
      );
    }

    // Start a batch write
    const batch = writeBatch(db);
    let archivedCount = 0;

    // Process each transaction
    querySnapshot.forEach((docSnapshot) => {
      try {
        const transactionData = docSnapshot.data();
        const archiveDoc = {
          ...transactionData,
          archivedAt: serverTimestamp(),
          originalId: docSnapshot.id
        };
        
        // Add to archive
        const newArchiveRef = doc(archiveRef, docSnapshot.id);
        batch.set(newArchiveRef, archiveDoc);
        
        // Delete from current transactions
        batch.delete(docSnapshot.ref);
        
        archivedCount++;
      } catch (error) {
        console.error(`Error processing transaction ${docSnapshot.id}:`, error);
      }
    });

    // Commit the batch
    if (archivedCount > 0) {
      await batch.commit();
      console.log(`Successfully archived ${archivedCount} transactions`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully archived ${archivedCount} transactions`,
        count: archivedCount
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, max-age=0'
        }
      }
    );

  } catch (error) {
    console.error('Archive endpoint error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Failed to archive transactions',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, max-age=0'
        }
      }
    );
  }
}
