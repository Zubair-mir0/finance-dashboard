'use client';

import { useAuth } from '@/lib/useAuth';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { subDays, format, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { getUserTransactions, deleteTransaction } from '@/lib/transactionService';
import { Transaction } from '@/lib/types';
import AddTransaction from '@/components/AddTransaction';
import TransactionList from '@/components/TransactionList';
import SummaryCards from '@/components/SummaryCards';
import { Settings, LogOut, Calendar, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { DateRange } from 'react-day-picker';

type DateRangeFilter = 'week' | 'month' | 'year' | 'custom';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('week');
  const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });

  const loadTransactions = async (filter: DateRangeFilter = 'week', range?: DateRange) => {
    if (!user) return;
    
    try {
      setLoadingTransactions(true);
      
      let dateRange: { startDate?: Date; endDate?: Date } = {};
      const today = new Date();
      
      switch (filter) {
        case 'week':
          dateRange = {
            startDate: subDays(today, 7),
            endDate: today,
          };
          break;
        case 'month':
          dateRange = {
            startDate: startOfMonth(today),
            endDate: endOfMonth(today),
          };
          break;
        case 'year':
          dateRange = {
            startDate: startOfYear(today),
            endDate: endOfYear(today),
          };
          break;
        case 'custom':
          if (range?.from && range?.to) {
            dateRange = {
              startDate: range.from,
              endDate: range.to,
            };
          }
          break;
      }
      
      const { data, error, errorMessage } = await getUserTransactions(user.uid, dateRange);
      
      if (error || !data) {
        console.error('Failed to load transactions:', errorMessage || 'Unknown error');
        return;
      }
      
      setTransactions(data);
    } catch (error) {
      console.error('Unexpected error loading transactions:', error);
    } finally {
      setLoadingTransactions(false);
    }
  };
  
  const handleDateFilterChange = (filter: DateRangeFilter) => {
    setDateFilter(filter);
    loadTransactions(filter, customDateRange);
  };
  
  const handleCustomDateRangeChange = (range: DateRange | undefined) => {
    setCustomDateRange(range);
    if (range?.from && range?.to) {
      loadTransactions('custom', range);
    }
  };

  useEffect(() => {
    loadTransactions(dateFilter, customDateRange);
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              💰 Finance Dashboard
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden sm:inline">{user.email}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => router.push('/settings')}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full"
                  title="Settings"
                >
                  <Settings className="w-5 h-5" />
                </button>
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md flex items-center gap-1"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <SummaryCards transactions={transactions} />

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Transactions</h2>
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center space-x-2">
                <select
                  value={dateFilter}
                  onChange={(e) => handleDateFilterChange(e.target.value as DateRangeFilter)}
                  className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="week">Last 7 days</option>
                  <option value="month">This month</option>
                  <option value="year">This year</option>
                  <option value="custom">Custom range</option>
                </select>
                
                {dateFilter === 'custom' && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-[240px] justify-start text-left font-normal"
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {customDateRange?.from ? (
                          customDateRange.to ? (
                            <>
                              {format(customDateRange.from, 'MMM dd, yyyy')} -{' '}
                              {format(customDateRange.to, 'MMM dd, yyyy')}
                            </>
                          ) : (
                            format(customDateRange.from, 'MMM dd, yyyy')
                          )
                        ) : (
                          <span>Pick a date range</span>
                        )}
                        <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        initialFocus
                        mode="range"
                        defaultMonth={customDateRange?.from}
                        selected={customDateRange}
                        onSelect={handleCustomDateRangeChange}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                )}
              </div>
              <AddTransaction onSuccess={() => loadTransactions(dateFilter, customDateRange)} />
            </div>
          </div>

          {loadingTransactions ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading transactions...</div>
          ) : (
            <TransactionList
              transactions={transactions}
              onDelete={async (id) => {
                if (!user) return;
                try {
                  const { success, errorMessage } = await deleteTransaction(user.uid, id);
                  if (!success) {
                    console.error('Failed to delete transaction:', errorMessage);
                    // Optionally show error to user
                    return;
                  }
                  await loadTransactions();
                } catch (error) {
                  console.error('Error deleting transaction:', error);
                }
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
}