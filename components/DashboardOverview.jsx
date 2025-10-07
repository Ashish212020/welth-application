// components/DashboardOverview.jsx
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ff4d4d'];

export const DashboardOverview = ({ accounts, transactions }) => {
  const defaultAccount = accounts.find(acc => acc.isDefault) || accounts[0];
  const [selectedAccountId, setSelectedAccountId] = useState(defaultAccount?.id);

  const { recentTransactions, pieChartData } = useMemo(() => {
    if (!selectedAccountId) return { recentTransactions: [], pieChartData: [] };

    const accountTransactions = transactions.filter(t => t.accountId === selectedAccountId);
    const recent = accountTransactions.slice(0, 5);

    const currentMonthExpenses = accountTransactions.filter(t => {
      const transactionDate = new Date(t.date);
      const today = new Date();
      return t.type === 'EXPENSE' && transactionDate.getMonth() === today.getMonth() && transactionDate.getFullYear() === today.getFullYear();
    });

    const expensesByCategory = currentMonthExpenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});

    const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));

    return { recentTransactions: recent, pieChartData: pieData };
  }, [selectedAccountId, transactions]);

  if (!defaultAccount) {
    return null; // Don't render if there are no accounts
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 mb-8">
      {/* Recent Transactions Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Transactions</CardTitle>
          <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map(acc => <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {recentTransactions.length > 0 ? (
            <div className="space-y-4">
              {recentTransactions.map(t => (
                <div key={t.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t.description || t.category}</p>
                    <p className="text-sm text-muted-foreground">{format(new Date(t.date), 'MMM d, yyyy')}</p>
                  </div>
                  <p className={`font-semibold ${t.type === 'EXPENSE' ? 'text-red-500' : 'text-green-500'}`}>
                    {t.type === 'EXPENSE' ? '-' : '+'}${t.amount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground">No recent transactions for this account.</p>
          )}
        </CardContent>
      </Card>

      {/* Monthly Expense Breakdown Card */}
      <Card>
        <CardHeader><CardTitle>Monthly Expense Breakdown</CardTitle></CardHeader>
        <CardContent>
          {pieChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center">
              <p className="text-center text-muted-foreground">No expenses recorded this month.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};