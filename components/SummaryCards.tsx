'use client';

import { Transaction } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react';

type SummaryCardsProps = {
  transactions: Transaction[];
};

export default function SummaryCards({ transactions }: SummaryCardsProps) {
  // Calculate total income, expenses, and balance
  const { income, expense, balance } = transactions.reduce(
    (acc, transaction) => {
      if (transaction.amount > 0) {
        acc.income += transaction.amount;
      } else {
        acc.expense += Math.abs(transaction.amount);
      }
      acc.balance += transaction.amount;
      return acc;
    },
    { income: 0, expense: 0, balance: 0 }
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const cards = [
    {
      title: 'Balance',
      amount: balance,
      icon: <Wallet className="h-5 w-5 text-blue-500" />,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/30',
    },
    {
      title: 'Income',
      amount: income,
      icon: <ArrowUpCircle className="h-5 w-5 text-green-500" />,
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/30',
    },
    {
      title: 'Expenses',
      amount: -expense,
      icon: <ArrowDownCircle className="h-5 w-5 text-red-500" />,
      color: 'text-red-500',
      bgColor: 'bg-red-50 dark:bg-red-900/30',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`rounded-lg p-2 ${card.bgColor}`}>
              {card.icon}
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${card.color}`}>
              {formatCurrency(card.amount)}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
