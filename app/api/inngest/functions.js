// app/api/inngest/functions.js
import { inngest } from "@/lib/inngest";
import { db } from "@/lib/prisma";
import { startOfMonth, endOfMonth } from "date-fns";
import { sendEmail } from "@/actions/email";
import { BudgetAlertEmail } from "@/emails/BudgetAlertEmail";

import { MonthlyReportEmail } from "@/emails/MonthlyReportEmail";
import { subMonths, format as formatMonth } from 'date-fns';
import { revalidatePath } from "next/cache";

/*const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});*/

export const checkBudgets = inngest.createFunction(
  { id: "check-user-budgets", name: "Check User Budgets" },
  { cron: "0 21 * * *" }, // Runs at 9:00 PM UTC every day
  async ({ step }) => {
    // Step 1: Fetch all budgets and serialize the Decimal amounts immediately
    const budgets = await step.run("fetch-all-budgets", async () => {
      const budgetsFromDb = await db.budget.findMany({
        include: {
          user: {
            include: {
              accounts: { where: { isDefault: true } },
            },
          },
        },
      });

      // Convert Decimal to a plain number right after fetching
      return budgetsFromDb.map((budget) => ({
        ...budget,
        amount: budget.amount.toNumber(),
      }));
    });

    if (budgets.length === 0) {
      return { message: "No budgets to check." };
    }

    let alertsSent = 0;

    // Step 2: Loop through each budget and check expenses
    for (const budget of budgets) {
      // Use a step here to isolate each user's check.
      const result = await step.run(`check-budget-${budget.id}`, async () => {
        const user = budget.user;
        const defaultAccount = user.accounts[0];

        if (!defaultAccount) return { shouldAlert: false };

        const now = new Date();
        const firstDay = startOfMonth(now);
        const lastDay = endOfMonth(now);

        const expensesResult = await db.transaction.aggregate({
          where: {
            userId: user.id,
            accountId: defaultAccount.id,
            type: "EXPENSE",
            date: { gte: firstDay, lte: lastDay },
          },
          _sum: { amount: true },
        });

        const currentExpenses = expensesResult._sum.amount?.toNumber() || 0;
        const budgetAmount = budget.amount; // This is now a plain number

        if (budgetAmount === 0) return { shouldAlert: false };

        const percentageUsed = (currentExpenses / budgetAmount) * 100;

        // Check if user is over 80% of budget
        if (percentageUsed >= 80) {
          // We'll pass all the necessary data to the next step
          return {
            shouldAlert: true,
            user,
            percentageUsed,
            budgetAmount,
            currentExpenses,
          };
        }
        return { shouldAlert: false };
      });

      // Step 3: If an alert is needed, send the email in a separate step
      if (result.shouldAlert) {
        await step.run(`send-budget-alert-${budget.id}`, async () => {
          await sendEmail({
            to: result.user.email,
            subject: "Wealth App: Monthly Budget Alert",
            reactComponent: (
              <BudgetAlertEmail
                username={result.user.name}
                percentageUsed={result.percentageUsed}
                budgetAmount={result.budgetAmount}
                currentExpenses={result.currentExpenses}
              />
            ),
          });
        });
        alertsSent++;
      }
    }

    return { message: `Completed budget check. ${alertsSent} alerts sent.` };
  }
);

// app/api/inngest/functions.js

// ... (keep the imports and the checkBudgets function above this) ...

export const processRecurringTransactions = inngest.createFunction(
  { id: "process-recurring-transactions", name: "Process Recurring Transactions" },
  { cron: "0 0 * * *" },
  async ({ step }) => {
    const transactionsToProcess = await step.run("fetch-due-recurring-transactions", async () => {
      const now = new Date();
      const transactionsFromDb = await db.transaction.findMany({ where: { isRecurring: true, nextRecurringDate: { lte: now } } });
      
      // THIS IS THE FIX: Convert Decimal to a plain number right after fetching
      return transactionsFromDb.map(tx => ({
        ...tx,
        amount: tx.amount.toNumber(),
      }));
    });

    if (transactionsToProcess.length === 0) { return { message: "No recurring transactions to process." }; }

    for (const originalTx of transactionsToProcess) {
      await step.run(`process-transaction-${originalTx.id}`, async () => {
        const newDate = new Date();
        // THIS IS ALSO FIXED: 'originalTx.amount' is now a plain number, so we don't need .toNumber()
        const balanceChange = originalTx.type === 'EXPENSE' ? -originalTx.amount : originalTx.amount;
        
        await db.$transaction(async (tx) => {
          await tx.transaction.create({ data: { type: originalTx.type, amount: originalTx.amount, description: `(Recurring) ${originalTx.description || originalTx.category}`, date: newDate, category: originalTx.category, userId: originalTx.userId, accountId: originalTx.accountId, isRecurring: false } });
          await tx.account.update({ where: { id: originalTx.accountId }, data: { balance: { increment: balanceChange } } });
          const nextDate = calculateNextRecurringDate(newDate, originalTx.recurringInterval);
          await tx.transaction.update({ where: { id: originalTx.id }, data: { nextRecurringDate: nextDate } });
        });
        revalidatePath(`/account/${originalTx.accountId}`);
        revalidatePath('/dashboard');
      });
    }
    return { message: `Processed ${transactionsToProcess.length} recurring transaction(s).` };
  }
);

// Helper function to calculate the next date
function calculateNextRecurringDate(startDate, interval) {
  const { addDays, addWeeks, addMonths, addYears } = require('date-fns');
  const d = new Date(startDate);
  switch (interval) {
    case 'DAILY': return addDays(d, 1);
    case 'WEEKLY': return addWeeks(d, 1);
    case 'MONTHLY': return addMonths(d, 1);
    case 'YEARLY': return addYears(d, 1);
    default: return null;
  }
}

/*export const generateMonthlyReport = inngest.createFunction(
  { id: "generate-monthly-report", name: "Generate Monthly AI Report" },
  { cron: "0 9 1 * *" },
  async ({ step }) => {
    // ... (fetching users and calculating stats remains the same)

    for (const user of users) {
      const result = await step.run(`generate-report-for-user-${user.id}`, async () => {
        // ... (data fetching and stats calculation logic)

        let insights = ["Could not generate AI insights at this time."];
        try {
          const prompt = `
            Analyze the following financial data for ${monthName} and provide three concise, friendly, and actionable insights.
            - Total Income: $${stats.totalIncome.toFixed(2)}
            - Total Expenses: $${stats.totalExpenses.toFixed(2)}
            - Expense Breakdown: ${JSON.stringify(stats.expensesByCategory)}
            Respond with a valid JSON array of three strings, like ["Insight 1", "Insight 2", "Insight 3"].
          `;

          const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
          });

          const jsonResponse = JSON.parse(response.choices[0].message.content);
          // Assuming the AI returns an object like { "insights": ["...", "...", "..."] }
          insights = jsonResponse.insights || jsonResponse;
        } catch (error) {
          console.error(`OpenAI Insight Error for user ${user.id}:`, error);
        }

        return { shouldSend: true, user, monthName, stats, insights };
      });
      
      // ... (email sending logic remains the same)
    }
    // ...
  }
);*/

export const generateMonthlyReport = inngest.createFunction(
  { id: "generate-monthly-report", name: "Generate Monthly AI Report" },
  { cron: "0 9 1 * *" },
  async ({ step }) => {
    const users = await step.run("fetch-all-users", async () => {
      return await db.user.findMany();
    });
    if (users.length === 0) { return { message: "No users to generate reports for." }; }

    let reportsGenerated = 0;
    for (const user of users) {
      const result = await step.run(`generate-report-for-user-${user.id}`, async () => {
        const now = new Date();
        const lastMonth = subMonths(now, 1);
        const monthName = formatMonth(lastMonth, 'MMMM yyyy');
        const firstDay = startOfMonth(lastMonth);
        const lastDay = endOfMonth(lastMonth);
        const transactions = await db.transaction.findMany({ where: { userId: user.id, date: { gte: firstDay, lte: lastDay } } });
        if (transactions.length === 0) { return { shouldSend: false, message: "No transactions last month." }; }
        const stats = transactions.reduce((acc, t) => {
          const amount = t.amount.toNumber();
          if (t.type === 'INCOME') { acc.totalIncome += amount; } else { acc.totalExpenses += amount; acc.expensesByCategory[t.category] = (acc.expensesByCategory[t.category] || 0) + amount; }
          return acc;
        }, { totalIncome: 0, totalExpenses: 0, expensesByCategory: {} });
        stats.netChange = stats.totalIncome - stats.totalExpenses;

        // --- MOCKED AI INSIGHTS ---
        console.log("AI INSIGHTS MOCKED: Returning sample insights for monthly report.");
        const insights = [
          "Great job with your savings this month!",
          "Your biggest expense category was 'Shopping'. Consider setting a budget for it.",
          "You had several small 'Food' transactions. Packing a lunch could save you money.",
        ];

        return { shouldSend: true, user, monthName, stats, insights };
      });

      if (result.shouldSend) {
        await step.run(`send-report-to-user-${user.id}`, async () => {
          await sendEmail({ to: result.user.email, subject: `Your Wealth App Financial Report for ${result.monthName}`, reactComponent: <MonthlyReportEmail username={result.user.name} monthName={result.monthName} stats={result.stats} insights={result.insights} /> });
        });
        reportsGenerated++;
      }
    }
    return { message: `Generated ${reportsGenerated} mocked monthly reports.` };
  }
);