// app/api/inngest/route.js
import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest";
import { checkBudgets, processRecurringTransactions,generateMonthlyReport  } from "./functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    checkBudgets, // The function must be in this array
    processRecurringTransactions,
    generateMonthlyReport
  ],
});