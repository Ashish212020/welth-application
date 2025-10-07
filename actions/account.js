// actions/account.js
'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/prisma';
import { checkUser } from '@/lib/checkUser';

// FUNCTION #1: Create a new account
export async function createAccount(formData) {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const name = formData.get('name');
  const type = formData.get('type');
  const balance = parseFloat(formData.get('balance'));
  const isDefault = formData.get('isDefault') === 'on';

  try {
    if (isDefault) {
      await db.account.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    await db.account.create({
      data: {
        name,
        type,
        balance,
        isDefault,
        userId: user.id,
      },
    });

    revalidatePath('/dashboard');
    return { message: 'Account created successfully.' };
  } catch (error) {
    return { error: 'Failed to create account.' };
  }
}

// FUNCTION #2: Get all accounts for the dashboard
export async function getAccounts() {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  try {
    const accountsFromDb = await db.account.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    const accounts = accountsFromDb.map(account => ({
      ...account,
      balance: account.balance.toNumber(),
    }));

    return { accounts };
  } catch (error) {
    return { error: 'Failed to fetch accounts.' };
  }
}

// FUNCTION #3: Update the default account
export async function updateDefaultAccount(accountId) {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  try {
    await db.$transaction([
      db.account.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      }),
      db.account.update({
        where: {
          id: accountId,
          userId: user.id,
        },
        data: { isDefault: true },
      }),
    ]);

    revalidatePath('/dashboard');
    return { message: 'Default account updated successfully.' };
  } catch (error) {
    return { error: 'Failed to update default account.' };
  }
}

// FUNCTION #4: Get details for a single account page
export async function getAccountDetails(accountId) {
    const user = await checkUser();
    if (!user) {
        return { error: 'Unauthorized' };
    }

    try {
        const account = await db.account.findUnique({
            where: { id: accountId, userId: user.id },
            include: {
                transactions: {
                    orderBy: {
                        date: 'desc',
                    },
                },
            },
        });

        if (!account) {
            return { error: 'Account not found.' };
        }

        const serializedAccount = {
            ...account,
            balance: account.balance.toNumber(),
            transactions: account.transactions.map(t => ({
                ...t,
                amount: t.amount.toNumber(),
            })),
        };

        return { account: serializedAccount };
    } catch (error) {
        return { error: 'Failed to fetch account details.' };
    }
}