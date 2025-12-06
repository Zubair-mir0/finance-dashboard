import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { addTransaction, getUserTransactions, deleteTransaction } from '../lib/transactionService';
import { firebaseConfig } from '../lib/firebase';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Test user credentials (replace with your test user)
const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'testpassword123';

async function testTransactions() {
  try {
    console.log('🔐 Signing in test user...');
    const { user } = await signInWithEmailAndPassword(auth, TEST_EMAIL, TEST_PASSWORD);
    console.log('✅ Signed in as:', user.email);

    // Test adding a transaction
    console.log('\n💳 Testing add transaction...');
    const testTransaction = {
      title: 'Test Transaction',
      amount: 29.99,
      category: 'food',
      date: new Date(),
      type: 'expense' as const,
    };

    const addResult = await addTransaction(user.uid, testTransaction);
    if (!addResult.success) {
      throw new Error(`Failed to add transaction: ${addResult.errorMessage}`);
    }
    console.log('✅ Transaction added successfully! ID:', addResult.data?.id);

    // Test getting transactions
    console.log('\n📋 Testing get transactions...');
    const { data: transactions, error: getError } = await getUserTransactions(user.uid);
    
    if (getError || !transactions) {
      throw new Error(`Failed to get transactions: ${getError?.message || 'Unknown error'}`);
    }
    
    console.log(`✅ Found ${transactions.length} transactions`);
    console.log('Latest transaction:', JSON.stringify(transactions[0], null, 2));

    // Test deleting the test transaction
    if (addResult.data?.id) {
      console.log('\n🗑️ Testing delete transaction...');
      const deleteResult = await deleteTransaction(addResult.data.id);
      if (!deleteResult.success) {
        console.warn('⚠️ Failed to delete test transaction:', deleteResult.errorMessage);
      } else {
        console.log('✅ Test transaction deleted successfully');
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

testTransactions();
