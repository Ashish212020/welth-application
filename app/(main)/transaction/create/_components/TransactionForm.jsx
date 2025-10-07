'use client';

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

import { createTransaction, updateTransaction } from "@/actions/transaction";
import { formSchema } from "@/lib/schemas";

import { ReceiptScanner } from "./ReceiptScanner";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";

const categories = {
    INCOME: ["Salary", "Freelance", "Investment", "Bonus", "Other"],
    EXPENSE: ["Food", "Transport", "Housing", "Entertainment", "Shopping", "Health", "Other"],
};

export const TransactionForm = ({ accounts, defaultAccountId, transactionToEdit }) => {
    const router = useRouter();
    const isEditing = !!transactionToEdit;

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            accountId: transactionToEdit?.accountId || defaultAccountId || "",
            type: transactionToEdit?.type || "EXPENSE",
            // THIS IS THE FIX: Default to an empty string instead of undefined
            amount: transactionToEdit?.amount || "",
            category: transactionToEdit?.category || "",
            date: transactionToEdit?.date ? new Date(transactionToEdit.date) : new Date(),
            description: transactionToEdit?.description || "",
            isRecurring: transactionToEdit?.isRecurring || false,
            recurringInterval: transactionToEdit?.recurringInterval || undefined,
        },
    });

    const selectedType = form.watch("type");
    const isRecurring = form.watch("isRecurring");
    const isPending = form.formState.isSubmitting;

    const handleScanComplete = (data) => {
        if (data.amount) form.setValue("amount", data.amount);
        if (data.date) form.setValue("date", new Date(data.date));
        if (data.description) form.setValue("description", data.description);
        if (data.category) {
            const validCategories = categories[selectedType];
            if (validCategories.includes(data.category)) {
                form.setValue("category", data.category);
            }
        }
        toast.info("Form has been pre-filled by the AI. Please review and submit.");
    };

    const onSubmit = async (values) => {
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                 if (key === 'isRecurring') {
                    formData.append(key, value.toString());
                 } else if (value instanceof Date) {
                    formData.append(key, value.toISOString());
                 } else {
                    formData.append(key, String(value));
                 }
            }
        });
        
        let result;
        if (isEditing) {
            result = await updateTransaction(transactionToEdit.id, formData);
        } else {
            result = await createTransaction(formData);
        }

        if (result?.error) {
            toast.error(result.error);
        } else {
            toast.success(result.message);
            router.push(`/account/${values.accountId}`);
        }
    };

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>{isEditing ? 'Edit Details' : 'New Transaction Details'}</CardTitle>
            </CardHeader>
            <CardContent>
                {!isEditing && <ReceiptScanner onScanComplete={handleScanComplete} />}
                
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                        <FormField control={form.control} name="accountId" render={({ field }) => (
                            <FormItem><FormLabel>Account</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select an account" /></SelectTrigger></FormControl><SelectContent>{accounts.map(acc => <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
                        )}/>
                        
                        <FormField control={form.control} name="type" render={({ field }) => (
                            <FormItem><FormLabel>Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger></FormControl><SelectContent><SelectItem value="INCOME">Income</SelectItem><SelectItem value="EXPENSE">Expense</SelectItem></SelectContent></Select><FormMessage /></FormItem>
                        )}/>
                        
                        <FormField control={form.control} name="amount" render={({ field }) => (
                            <FormItem><FormLabel>Amount</FormLabel><FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>

                        <FormField control={form.control} name="category" render={({ field }) => (
                             <FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl><SelectContent>{categories[selectedType].map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
                        )}/>

                        <FormField control={form.control} name="date" render={({ field }) => (
                            <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" value={field.value ? format(field.value, 'yyyy-MM-dd') : ''} onChange={(e) => field.onChange(new Date(e.target.value))} /></FormControl><FormMessage /></FormItem>
                        )}/>

                        <FormField control={form.control} name="description" render={({ field }) => (
                            <FormItem><FormLabel>Description</FormLabel><FormControl><Input placeholder="e.g., Monthly Salary" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        
                        <FormField control={form.control} name="isRecurring" render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Recurring Transaction</FormLabel>
                                </div>
                                <FormControl>
                                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                            </FormItem>
                        )}/>

                        {isRecurring && (
                            <FormField control={form.control} name="recurringInterval" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Recurring Interval</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Select an interval" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="DAILY">Daily</SelectItem>
                                            <SelectItem value="WEEKLY">Weekly</SelectItem>
                                            <SelectItem value="MONTHLY">Monthly</SelectItem>
                                            <SelectItem value="YEARLY">Yearly</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                        )}
                        
                        <Button type="submit" className="w-full" disabled={isPending}>{isPending ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Transaction' : 'Create Transaction')}</Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};
