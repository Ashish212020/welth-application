import { getAccountDetails } from "@/actions/account";
import { notFound } from "next/navigation";
import { TransactionTable } from "./_components/TransactionTable";
import { TransactionOverview } from "./_components/TransactionOverview"; // 1. Import new component
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

const AccountPage = async ({ params }) => {
  const { account, error } = await getAccountDetails(params.id);

  if (error || !account) {
    notFound();
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold gradient-title">{account.name}</h1>
          <p className="text-muted-foreground">{account.type.toLowerCase()} account</p>
        </div>
        <Link href={`/transaction/create?accountId=${account.id}`}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Transaction
          </Button>
        </Link>
      </div>
      
      {/* Account Balance */}
      <div>
        <p className="text-sm text-muted-foreground">Current Balance</p>
        <p className="text-3xl font-bold">${account.balance.toFixed(2)}</p>
      </div>

      {/* 2. Render the new Transaction Overview Graph */}
      <TransactionOverview transactions={account.transactions} />

      {/* Transaction Table */}
      <TransactionTable transactions={account.transactions} />
    </div>
  );
};

export default AccountPage;
