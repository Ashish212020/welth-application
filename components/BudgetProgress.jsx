// components/BudgetProgress.jsx
'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from './ui/button';
import { Check, Edit, X } from 'lucide-react';
import { Input } from './ui/input';
import { updateBudget } from '@/actions/budget';
import { toast } from 'sonner';

export const BudgetProgress = ({ initialBudget, currentExpenses }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newAmount, setNewAmount] = useState(initialBudget?.amount || 0);
  const [isPending, startTransition] = useTransition();

  const percentageUsed = initialBudget ? (currentExpenses / initialBudget.amount) * 100 : 0;
  const progressColor = percentageUsed > 90 ? 'bg-red-500' : percentageUsed > 75 ? 'bg-yellow-500' : 'bg-green-500';

  const handleUpdate = () => {
    startTransition(async () => {
      const result = await updateBudget(parseFloat(newAmount));
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message);
        setIsEditing(false);
      }
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Monthly Budget</CardTitle>
        {!isEditing && (
          <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
            <Edit className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="Enter budget amount"
              disabled={isPending}
            />
            <Button size="icon" onClick={handleUpdate} disabled={isPending}><Check className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)} disabled={isPending}><X className="h-4 w-4" /></Button>
          </div>
        ) : initialBudget ? (
          <div className="space-y-2">
            <p className="text-2xl font-bold">${currentExpenses.toFixed(2)} / ${initialBudget.amount.toFixed(2)}</p>
            <Progress value={percentageUsed} className="h-2 [&>*]:bg-green-500" />
            <style>{`.progress-value { background-color: ${progressColor} !important; }`}</style>
            <Progress value={percentageUsed} className={`h-2 progress-value`} />
            <p className="text-sm text-muted-foreground text-right">{percentageUsed.toFixed(1)}% used</p>
          </div>
        ) : (
          <p className="text-muted-foreground">No budget set. Click the edit icon to set one.</p>
        )}
      </CardContent>
    </Card>
  );
};