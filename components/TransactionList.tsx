'use client';

import { Transaction } from '@/lib/types';
import { format } from 'date-fns';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

type TransactionListProps = {
  transactions: Transaction[];
  onDelete?: (id: string) => void;
};

export default function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Math.abs(amount));
  };

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No transactions found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Add a transaction to get started.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell className="font-medium">
                  {format(new Date(transaction.date), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell>{transaction.title}</TableCell>
                <TableCell className="capitalize">{transaction.category}</TableCell>
                <TableCell
                  className={`text-right font-medium ${
                    transaction.amount < 0 ? 'text-destructive' : 'text-green-600'
                  }`}
                >
                  <div className="flex items-center justify-end gap-1">
                    {transaction.amount < 0 ? (
                      <ArrowDownCircle className="h-4 w-4" />
                    ) : (
                      <ArrowUpCircle className="h-4 w-4" />
                    )}
                    {formatAmount(transaction.amount)}
                  </div>
                </TableCell>
                <TableCell className="w-0"></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
