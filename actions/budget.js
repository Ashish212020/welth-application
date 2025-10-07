// actions/budget.js
'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/prisma';
import { checkUser } from '@/lib/checkUser';
import { startOfMonth, endOfMonth } from 'date-fns';

export async function getBudget(accountId) {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  try {
    // Get the budget for the user
    const budget = await db.budget.findFirst({
      where: { userId: user.id },
    });

    // Calculate current month's expenses for the given account
    const now = new Date();
    const firstDay = startOfMonth(now);
    const lastDay = endOfMonth(now);

    const expensesResult = await db.transaction.aggregate({
      where: {
        userId: user.id,
        accountId: accountId,
        type: 'EXPENSE',
        date: {
          gte: firstDay,
          lte: lastDay,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const currentExpenses = expensesResult._sum.amount?.toNumber() || 0;

    return {
      budget: budget ? { ...budget, amount: budget.amount.toNumber() } : null,
      currentExpenses,
    };
  } catch (error) {
    return { error: 'Failed to fetch budget data.' };
  }
}

export async function updateBudget(amount) {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  if (typeof amount !== 'number' || amount < 0) {
    return { error: 'Invalid budget amount.' };
  }

  try {
    // Use upsert: update if exists, insert if not.
    const budget = await db.budget.upsert({
      where: { userId: user.id },
      update: { amount },
      create: { amount, userId: user.id },
    });

    revalidatePath('/dashboard');
    return { message: 'Budget updated successfully.' };
  } catch (error) {
    return { error: 'Failed to update budget.' };
  }
}