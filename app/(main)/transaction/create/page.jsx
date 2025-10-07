// app/(main)/transaction/create/page.jsx
import { getAccounts } from "@/actions/account";
import { getTransactionById } from "@/actions/transaction";
import { notFound } from "next/navigation";
import { TransactionForm } from "./_components/TransactionForm";

const CreateTransactionPage = async ({ searchParams }) => {
  const { accounts, error: accountsError } = await getAccounts();
  const { accountId, edit: editId } = searchParams;

  if (accountsError || !accounts) {
    notFound();
  }

  let transactionToEdit = null;
  if (editId) {
    const { transaction, error: transactionError } = await getTransactionById(editId);
    if (transactionError || !transaction) {
      notFound();
    }
    transactionToEdit = transaction;
  }

  return (
    <div>
      <h1 className="text-4xl font-bold gradient-title mb-8">
        {transactionToEdit ? 'Edit Transaction' : 'Add Transaction'}
      </h1>
      <TransactionForm
        accounts={accounts}
        defaultAccountId={accountId}
        transactionToEdit={transactionToEdit}
      />
    </div>
  );
};

export default CreateTransactionPage;