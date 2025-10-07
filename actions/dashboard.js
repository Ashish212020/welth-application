// actions/dashboard.js
'use server';

import { db } from '@/lib/prisma';
import { checkUser } from '@/lib/checkUser';

export async function getDashboardData() {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  try {
    const transactionsFromDb = await db.transaction.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
    });

    const transactions = transactionsFromDb.map(t => ({
        ...t,
        amount: t.amount.toNumber(),
    }));

    return { transactions };
  } catch (error) {
    return { error: 'Failed to fetch dashboard data.' };
  }
}