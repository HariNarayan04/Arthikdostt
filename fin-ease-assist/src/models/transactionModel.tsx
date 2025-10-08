import { api } from "@/lib/api";

export type NewTransaction = {
  title: string;
  amount: number;
  category: string;
  date: string; // ISO date string (YYYY-MM-DD)
  description?: string;
};

export async function addIncome(data: NewTransaction) {
  return api.transactions.create({
    ...data,
    type: "income",
  });
}

export async function addExpense(data: NewTransaction) {
  return api.transactions.create({
    ...data,
    type: "expense",
  });
}

export async function createTransaction(
  data: NewTransaction & { type: "income" | "expense" }
) {
  return api.transactions.create(data);
}


