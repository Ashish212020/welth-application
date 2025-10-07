'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { updateDefaultAccount } from "@/actions/account";
import { useTransition } from "react";
import { toast } from "sonner";
import Link from "next/link";

export const AccountCard = ({ account }) => {
  const [isPending, startTransition] = useTransition();
  const accountType = account.type.charAt(0) + account.type.slice(1).toLowerCase();

  const handleSetDefault = () => {
    startTransition(async () => {
      const result = await updateDefaultAccount(account.id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message);
      }
    });
  };

  return (
    <Link href={`/account/${account.id}`} className="block">
      {/* Added subtle background, border, and smoother transitions */}
      <Card className="h-full bg-muted/20 hover:bg-muted/50 hover:shadow-lg transition-all duration-300 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="font-semibold">{account.name}</span>
            <div className="flex items-center gap-2" onClick={(e) => e.preventDefault()}>
              <Label htmlFor={`default-switch-${account.id}`} className="text-sm font-normal cursor-pointer text-muted-foreground">Default</Label>
              <Switch
                id={`default-switch-${account.id}`}
                checked={account.isDefault}
                onCheckedChange={handleSetDefault}
                disabled={isPending || account.isDefault}
              />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">${account.balance.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">{accountType} Account</p>
        </CardContent>
      </Card>
    </Link>
  );
};
