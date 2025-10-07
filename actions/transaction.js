'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/prisma';
import { checkUser } from '@/lib/checkUser';

import OpenAI from 'openai'; 
import { addDays, addWeeks, addMonths, addYears } from 'date-fns';

// --- CREATE A NEW TRANSACTION ---
/*const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});*/

function calculateNextRecurringDate(startDate, interval) {
  const d = new Date(startDate);
  switch (interval) {
    case 'DAILY': return addDays(d, 1);
    case 'WEEKLY': return addWeeks(d, 1);
    case 'MONTHLY': return addMonths(d, 1);
    case 'YEARLY': return addYears(d, 1);
    default: return null;
  }
}
export async function createTransaction(formData) {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  const type = formData.get('type');
  const amount = parseFloat(formData.get('amount'));
  const description = formData.get('description');
  const date = new Date(formData.get('date'));
  const category = formData.get('category');
  const accountId = formData.get('accountId');
  // --- NEW FIELDS ---
  const isRecurring = formData.get('isRecurring') === 'true';
  const recurringInterval = formData.get('recurringInterval');

  if (!type || !amount || !date || !category || !accountId) {
    return { error: 'Missing required fields.' };
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.transaction.create({
        data: {
          type,
          amount,
          description,
          date,
          category,
          userId: user.id,
          accountId,
          // --- NEW DATA ---
          isRecurring,
          recurringInterval: isRecurring ? recurringInterval : null,
          nextRecurringDate: isRecurring ? calculateNextRecurringDate(date, recurringInterval) : null,
        },
      });

      const balanceChange = type === 'EXPENSE' ? -amount : amount;
      await tx.account.update({
        where: { id: accountId, userId: user.id },
        data: { balance: { increment: balanceChange } },
      });
    });

    revalidatePath(`/account/${accountId}`);
    revalidatePath('/dashboard');

    return { message: 'Transaction created successfully.' };
  } catch (error) {
    return { error: 'Failed to create transaction.' };
  }
}


// --- DELETE ONE OR MORE TRANSACTIONS ---
export async function deleteTransaction(ids) {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  try {
    const transactionsToDelete = await db.transaction.findMany({
      where: {
        id: { in: ids },
        userId: user.id,
      },
    });

    if (transactionsToDelete.length === 0) {
      return { error: 'No transactions found to delete.' };
    }

    const accountId = transactionsToDelete[0].accountId;

    const balanceChange = transactionsToDelete.reduce((sum, transaction) => {
      const amountAsNumber = transaction.amount.toNumber();
      return sum + (transaction.type === 'EXPENSE' ? amountAsNumber : -amountAsNumber);
    }, 0);

    await db.$transaction([
      db.transaction.deleteMany({
        where: {
          id: { in: ids },
          userId: user.id,
        },
      }),
      db.account.update({
        where: { id: accountId, userId: user.id },
        data: {
          balance: {
            increment: balanceChange,
          },
        },
      }),
    ]);

    revalidatePath(`/account/${accountId}`);
    revalidatePath('/dashboard');

    return { message: `${ids.length} transaction(s) deleted successfully.` };
  } catch (error) {
    return { error: 'Failed to delete transaction(s).' };
  }
}

// --- GET A SINGLE TRANSACTION BY ID (FOR EDITING) ---
export async function getTransactionById(id) {
  const user = await checkUser();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  try {
    const transaction = await db.transaction.findUnique({
      where: { id, userId: user.id },
    });

    if (!transaction) {
      return { error: 'Transaction not found' };
    }

    return {
      transaction: {
        ...transaction,
        amount: transaction.amount.toNumber(),
      },
    };
  } catch (error) {
    return { error: 'Failed to fetch transaction.' };
  }
}

// --- UPDATE AN EXISTING TRANSACTION ---
export async function updateTransaction(id, formData) {
    const user = await checkUser();
    if (!user) {
        return { error: 'Unauthorized' };
    }

    const type = formData.get('type');
    const amount = parseFloat(formData.get('amount'));
    const description = formData.get('description');
    const date = new Date(formData.get('date'));
    const category = formData.get('category');
    const accountId = formData.get('accountId');
    // --- NEW FIELDS ---
    const isRecurring = formData.get('isRecurring') === 'true';
    const recurringInterval = formData.get('recurringInterval');

    if (!type || !amount || !date || !category || !accountId) {
        return { error: 'Missing required fields.' };
    }

    try {
        const originalTransaction = await db.transaction.findUnique({
            where: { id, userId: user.id },
        });

        if (!originalTransaction) {
            return { error: 'Transaction not found' };
        }

        const originalAmount = originalTransaction.amount.toNumber();
        const balanceCorrection = (originalTransaction.type === 'EXPENSE' ? originalAmount : -originalAmount);
        const newBalanceChange = type === 'EXPENSE' ? -amount : amount;
        const netBalanceChange = balanceCorrection + newBalanceChange;

        await db.$transaction([
            db.transaction.update({
                where: { id, userId: user.id },
                data: { 
                  type, 
                  amount, 
                  description, 
                  date, 
                  category, 
                  accountId,
                  // --- NEW DATA ---
                  isRecurring,
                  recurringInterval: isRecurring ? recurringInterval : null,
                  nextRecurringDate: isRecurring ? calculateNextRecurringDate(date, recurringInterval) : null,
                },
            }),
            db.account.update({
                where: { id: accountId, userId: user.id },
                data: {
                    balance: {
                        increment: netBalanceChange,
                    },
                },
            }),
        ]);

        revalidatePath(`/account/${accountId}`);
        revalidatePath('/dashboard');

        return { message: 'Transaction updated successfully.' };
    } catch (error) {
        return { error: 'Failed to update transaction.' };
    }
}



// --- NEW: AI RECEIPT SCANNER ---
/*export async function scanReceipt(formData) {
  const user = await checkUser();
  if (!user) {
    return { error: "Unauthorized" };
  }

  const file = formData.get("receipt");
  if (!file || file.size === 0) {
    return { error: "No receipt image provided." };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Image = buffer.toString("base64");
    const dataUrl = `data:${file.type};base64,${base64Image}`;

    const prompt = `
      Analyze this receipt image and extract the total amount, date, description/store name, and a suggested category.
      Respond with only a valid JSON object in this exact format:
      {
        "amount": number,
        "date": "YYYY-MM-DD",
        "description": "string",
        "category": "string" 
      }
      Valid categories are: Food, Transport, Housing, Entertainment, Shopping, Health, Other.
      If it's not a receipt, return an empty object.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: { url: dataUrl },
            },
          ],
        },
      ],
      max_tokens: 300,
    });

    const jsonResponse = response.choices[0].message.content;
    const data = JSON.parse(jsonResponse);

    return { data };
  } catch (error) {
    console.error("OpenAI Receipt Scan Error:", error);
    return { error: "Failed to scan receipt with AI. Please try again." };
  }
}*/

export async function scanReceipt(formData) {
  const user = await checkUser();
  if (!user) {
    return { error: "Unauthorized" };
  }

  const file = formData.get("receipt");
  if (!file || file.size === 0) {
    return { error: "No receipt image provided." };
  }

  // This simulates a successful AI scan without costing any money.
  console.log("AI SCAN MOCKED: Returning sample data because live API has quota issues.");
  const mockedData = {
    amount: 12.50,
    date: new Date().toISOString(), // Use today's date for the mock
    description: "Mocked: Coffee with a friend",
    category: "Food",
  };

  // We add a small delay to make it feel more realistic
  await new Promise(resolve => setTimeout(resolve, 1500));

  return { data: mockedData };
}



