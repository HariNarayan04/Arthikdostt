import TransactionModal from "./TransactionModal";
import { TrendingUp } from "lucide-react";

interface AddIncomeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function AddIncomeModal({ open, onOpenChange, onSuccess }: AddIncomeModalProps) {
  return (
    <TransactionModal
      open={open}
      onOpenChange={onOpenChange}
      type="income"
      title="Add Income"
      description="Record a new income transaction to track your earnings."
      onSuccess={onSuccess}
    />
  );
}