'use client';

import { useState, useEffect } from 'react';
import { getUserIncome, updateUserIncome, resetUserIncome, IncomeData } from '@/lib/incomeService';

export default function IncomeSettings({ userId }: { userId: string }) {
  const [income, setIncome] = useState<IncomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadIncome = async () => {
      try {
        setLoading(true);
        const incomeData = await getUserIncome(userId);
        setIncome(incomeData);
        setAmount(incomeData.amount.toString());
        setCurrency(incomeData.currency);
      } catch (error) {
        console.error('Error loading income:', error);
        setMessage('Failed to load income data');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadIncome();
    }
  }, [userId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await updateUserIncome(userId, Number(amount), currency);
      setMessage('Income updated successfully!');
    } catch (error) {
      console.error('Error updating income:', error);
      setMessage('Failed to update income');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm('Are you sure you want to reset your income to 0?')) {
      try {
        setLoading(true);
        await resetUserIncome(userId);
        setAmount('0');
        setMessage('Income has been reset to 0');
      } catch (error) {
        console.error('Error resetting income:', error);
        setMessage('Failed to reset income');
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading && !income) {
    return <div>Loading income data...</div>;
  }

  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-xl font-semibold mb-4">Income Settings</h2>
      
      {message && (
        <div className={`mb-4 p-2 rounded ${message.includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
            Monthly Income
          </label>
          <div className="mt-1 flex rounded-md shadow-sm">
            <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
              {currency}
            </span>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="focus:ring-indigo-500 focus:border-indigo-500 flex-1 block w-full rounded-none rounded-r-md sm:text-sm border-gray-300"
              placeholder="Enter your monthly income"
              step="0.01"
              min="0"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
            Currency
          </label>
          <select
            id="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="JPY">JPY (¥)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Income'}
          </button>
          
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            Reset to 0
          </button>
        </div>
      </form>
    </div>
  );
}
