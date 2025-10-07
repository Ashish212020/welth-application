// components/CreateAccountDrawer.jsx
'use client';

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Switch } from "./ui/switch";
import { createAccount } from "@/actions/account";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation"; // <-- 1. Import useRouter

const SubmitButton = () => {
    const { pending } = useFormStatus();
    return <Button type="submit" className="w-full" disabled={pending}>{pending ? "Creating..." : "Create Account"}</Button>
}

export const CreateAccountDrawer = ({ children }) => {
    const router = useRouter(); // <-- 2. Initialize the router
    const formRef = useRef(null);
    const [open, setOpen] = useState(false); // <-- 3. Add state to control the drawer

    const handleCreateAccount = async (formData) => {
        const result = await createAccount(formData);
        if(result?.error) {
            toast.error(result.error);
        } else {
            toast.success(result.message);
            formRef.current?.reset();
            router.refresh(); // <-- 4. Tell Next.js to refresh the page data
            setOpen(false); // <-- 5. Close the drawer on success
        }
    }

  return (
    <Drawer open={open} onOpenChange={setOpen}> {/* <-- 6. Control the drawer with state */}
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Create New Account</DrawerTitle>
          </DrawerHeader>
          <form ref={formRef} action={handleCreateAccount} className="p-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Account Name</Label>
              <Input id="name" name="name" placeholder="e.g., Main Savings" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Account Type</Label>
              <Select name="type" required defaultValue="SAVINGS">
                <SelectTrigger>
                  <SelectValue placeholder="Select account type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SAVINGS">Savings</SelectItem>
                  <SelectItem value="CURRENT">Current</SelectItem> {/* <-- Fix from Part 2 */}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="balance">Initial Balance</Label>
              <Input id="balance" name="balance" type="number" step="0.01" placeholder="0.00" required />
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="isDefault" name="isDefault" />
              <Label htmlFor="isDefault">Set as default account</Label>
            </div>
            <DrawerFooter>
                <SubmitButton />
                <DrawerClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DrawerClose>
            </DrawerFooter>
          </form>
        </div>
      </DrawerContent>
    </Drawer>
  );
};