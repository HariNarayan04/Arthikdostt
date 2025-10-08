import TransactionModal from "./TransactionModal";
import { TrendingDown } from "lucide-react";

interface AddExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function AddExpenseModal({ open, onOpenChange, onSuccess }: AddExpenseModalProps) {
  return (
    <TransactionModal
      open={open}
      onOpenChange={onOpenChange}
      type="expense"
      title="Add Expense"
      description="Record a new expense transaction to track your spending."
      onSuccess={onSuccess}
    />
  );
}