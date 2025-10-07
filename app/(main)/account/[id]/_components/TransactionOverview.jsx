'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { subDays, format, startOfDay } from 'date-fns';

const dateRanges = [
  { value: '7', label: 'Last 7 Days' },
  { value: '30', label: 'Last 30 Days' },
  { value: '90', label: 'Last 3 Months' },
  { value: '365', label: 'Last Year' },
];

export const TransactionOverview = ({ transactions }) => {
  const [range, setRange] = useState('30'); // Default to last 30 days

  const { chartData, totalIncome, totalExpenses, netChange } = useMemo(() => {
    const days = parseInt(range);
    const startDate = startOfDay(subDays(new Date(), days - 1));

    const filtered = transactions.filter(t => new Date(t.date) >= startDate);

    const dataByDay = filtered.reduce((acc, t) => {
      const day = format(new Date(t.date), 'MMM d');
      if (!acc[day]) {
        acc[day] = { date: day, income: 0, expense: 0 };
      }
      if (t.type === 'INCOME') {
        acc[day].income += t.amount;
      } else {
        acc[day].expense += t.amount;
      }
      return acc;
    }, {});

    const chartData = Object.values(dataByDay).sort((a, b) => new Date(a.date) - new Date(b.date));

    const totals = filtered.reduce((acc, t) => {
        if (t.type === 'INCOME') acc.totalIncome += t.amount;
        else acc.totalExpenses += t.amount;
        return acc;
    }, { totalIncome: 0, totalExpenses: 0 });
    
    totals.netChange = totals.totalIncome - totals.totalExpenses;

    return { chartData, ...totals };
  }, [transactions, range]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Transaction Overview</CardTitle>
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select a range" />
          </SelectTrigger>
          <SelectContent>
            {dateRanges.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
            <div>
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-bold text-green-500">${totalIncome.toFixed(2)}</p>
            </div>
            <div>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold text-red-500">${totalExpenses.toFixed(2)}</p>
            </div>
            <div>
                <p className="text-sm text-muted-foreground">Net</p>
                <p className={`text-2xl font-bold ${netChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>${netChange.toFixed(2)}</p>
            </div>
        </div>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
            <Tooltip />
            <Legend />
            <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
