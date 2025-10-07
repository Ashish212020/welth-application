import { CreateAccountDrawer } from "@/components/CreateAccountDrawer";
import { AccountCard } from "@/components/AccountCard";
import { getAccounts } from "@/actions/account";
import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { getDashboardData } from "@/actions/dashboard";
import { DashboardOverview } from "@/components/DashboardOverview";
import { notFound } from "next/navigation";
import { getBudget } from "@/actions/budget";
import { BudgetProgress } from "@/components/BudgetProgress";

const DashboardPage = async () => {
  const [
    { accounts, error: accountsError },
    { transactions, error: transactionsError }
  ] = await Promise.all([
    getAccounts(),
    getDashboardData(),
  ]);

  if (accountsError || transactionsError || !accounts) {
    notFound();
  }

  const defaultAccount = accounts.find(acc => acc.isDefault);
  let budgetData = null;
  if(defaultAccount) {
    budgetData = await getBudget(defaultAccount.id);
  }

  return (
    <div>
      <h1 className="text-4xl font-bold gradient-title mb-8 text-center">Dashboard</h1>
      
      {defaultAccount && budgetData && (
        <div className="mb-8">
          <BudgetProgress 
            initialBudget={budgetData.budget} 
            currentExpenses={budgetData.currentExpenses} 
          />
        </div>
      )}

      <DashboardOverview accounts={accounts} transactions={transactions} />

      <h2 className="text-2xl font-bold mb-4 mt-8">Your Accounts</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account) => (
          <AccountCard key={account.id} account={account} />
        ))}
        <CreateAccountDrawer>
          <Card className="border-dashed h-full flex items-center justify-center cursor-pointer hover:border-primary hover:bg-muted/50 transition-colors">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-2">
                <Plus className="w-8 h-8 text-muted-foreground" />
                <p className="text-muted-foreground">Add New Account</p>
              </div>
            </CardContent>
          </Card>
        </CreateAccountDrawer>
      </div>
    </div>
  );
};

export default DashboardPage;

