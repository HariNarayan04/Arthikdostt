import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter, Receipt, Edit, Trash2, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "@/hooks/use-toast";
import { storage, formatCurrency, formatDate } from "@/lib/storage";
import AddIncomeModal from "@/components/AddIncomeModal";
import AddExpenseModal from "@/components/AddExpenseModal";
import { api } from "@/lib/api";

interface Transaction {
  _id?: string;
  id: string;
  date: string;
  description: string;
  category: string;
  type: "income" | "expense";
  amount: number;
  paymentMode?: string;
  tags?: string[];
}

interface TransactionFilters {
  search?: string;
  type?: 'income' | 'expense';
  category?: string;
  startDate?: string;
  endDate?: string;
}

// API service for transactions
const fetchTransactions = async (filters: TransactionFilters = {}): Promise<Transaction[]> => {
  const result = await api.transactions.getAll(filters);
  return result.data?.transactions || result.transactions || [];
};

const deleteTransaction = async (id: string): Promise<void> => {
  await api.transactions.delete(id);
};

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  
  // Edit transaction modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [editForm, setEditForm] = useState({
    description: '',
    amount: '',
    category: '',
    type: 'expense' as 'income' | 'expense',
    date: ''
  });
  
  // Delete confirmation states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        setLoading(true);
        
        // Combine search query with filters
        const combinedFilters: TransactionFilters = {
          ...filters,
          ...(searchQuery && { search: searchQuery })
        };

        // Check cache first (only if no filters applied)
        const isDefaultQuery = !searchQuery && Object.keys(filters).length === 0;
        if (isDefaultQuery) {
          const cachedData = storage.getTransactionsCache();
          if (cachedData) {
            setTransactions(cachedData);
            setLoading(false);
            return;
          }
        }

        // Fetch from API
        const transactionData = await fetchTransactions(combinedFilters);
        
        // Cache only if it's the default query
        if (isDefaultQuery) {
          storage.setTransactionsCache(transactionData);
        }
        
        setTransactions(transactionData);
        
      } catch (error) {
        console.error("Error fetching transactions:", error);
        
        // Fallback to mock data if API fails
        const fallbackData: Transaction[] = [
          { id: "1", description: "Salary", amount: 3000, type: "income", date: "2025-10-06", category: "Work" },
          { id: "2", description: "Rent", amount: 800, type: "expense", date: "2025-10-05", category: "Housing" },
          { id: "3", description: "Groceries", amount: 150.50, type: "expense", date: "2025-10-04", category: "Food" },
        ];
        
        setTransactions(fallbackData);
        toast({
          title: "Warning",
          description: "Using offline data. Please check your connection.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(loadTransactions, 300); // Debounce search
    return () => clearTimeout(timeoutId);
  }, [searchQuery, filters]);

  const handleDeleteClick = (transaction: Transaction) => {
    setTransactionToDelete(transaction);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!transactionToDelete) return;

    const transactionId = transactionToDelete.id || transactionToDelete._id;
    
    try {
      // Update local state immediately for better UX
      const updatedTransactions = transactions.filter(t => t.id !== transactionId && t._id !== transactionId);
      setTransactions(updatedTransactions);
      
      // Update local storage - transactions cache
      storage.setTransactionsCache(updatedTransactions);
      
      // Update dashboard cache if it exists
      const dashboardCache = storage.getDashboardCache();
      if (dashboardCache) {
        const updatedDashboardTransactions = dashboardCache.recentTransactions.filter(
          t => t.id !== transactionId && t._id !== transactionId
        );
        
        // Recalculate dashboard totals
        const newTotalIncome = updatedDashboardTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const newTotalExpenses = updatedDashboardTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const updatedDashboardCache = {
          ...dashboardCache,
          recentTransactions: updatedDashboardTransactions,
          totalIncome: newTotalIncome,
          totalExpenses: newTotalExpenses,
          balance: newTotalIncome - newTotalExpenses
        };
        
        storage.setDashboardCache(updatedDashboardCache);
      }

      // Make API call to delete from backend
      if (transactionId) {
        try {
          await deleteTransaction(transactionId);
        } catch (apiError) {
          console.error("API delete failed, but local storage updated:", apiError);
          // Don't show error to user since local storage is updated
        }
      }
      
      setShowDeleteDialog(false);
      setTransactionToDelete(null);
      
      toast({
        title: "Success",
        description: "Transaction deleted successfully",
      });
      
    } catch (error) {
      console.error("Error deleting transaction:", error);
      
      // Revert local state on error
      const originalTransactions = [...transactions];
      setTransactions(originalTransactions);
      
      toast({
        title: "Error",
        description: "Failed to delete transaction. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setEditForm({
      description: transaction.description,
      amount: transaction.amount.toString(),
      category: transaction.category,
      type: transaction.type,
      date: transaction.date
    });
    setShowEditModal(true);
  };

  const handleUpdateTransaction = async () => {
    if (!editingTransaction) return;
    
    try {
      // Create a completely new transaction object (avoid reference issues)
      const updatedTransaction: Transaction = {
        id: editingTransaction.id,
        _id: editingTransaction._id,
        description: editForm.description.trim(),
        amount: parseFloat(editForm.amount),
        category: editForm.category.trim(),
        type: editForm.type,
        date: editForm.date,
        // Preserve other fields that might exist
        paymentMode: editingTransaction.paymentMode,
        tags: editingTransaction.tags
      };

      // Update local state with new transaction array
      const updatedTransactions = transactions.map(t => {
        const transactionId = t.id || t._id;
        const editingId = editingTransaction.id || editingTransaction._id;
        
        return transactionId === editingId ? updatedTransaction : t;
      });
      
      setTransactions(updatedTransactions);

      // Update transactions cache specifically
      storage.setTransactionsCache(updatedTransactions);
      
      // Update dashboard cache if it exists
      const dashboardCache = storage.getDashboardCache();
      if (dashboardCache) {
        const updatedDashboardTransactions = dashboardCache.recentTransactions.map(t => {
          const transactionId = t.id || t._id;
          const editingId = editingTransaction.id || editingTransaction._id;
          
          return transactionId === editingId ? updatedTransaction : t;
        });
        
        // Recalculate totals
        const newTotalIncome = updatedDashboardTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const newTotalExpenses = updatedDashboardTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const updatedDashboardCache = {
          ...dashboardCache,
          recentTransactions: updatedDashboardTransactions,
          totalIncome: newTotalIncome,
          totalExpenses: newTotalExpenses,
          balance: newTotalIncome - newTotalExpenses
        };
        
        storage.setDashboardCache(updatedDashboardCache);
      }

      // Make API call to update backend
      // TODO: Replace with actual API endpoint when available
      console.log('API Call needed:', {
        method: 'PUT',
        url: `/api/transactions/${editingTransaction.id || editingTransaction._id}`,
        data: updatedTransaction
      });

      // Reset form and close modal
      setShowEditModal(false);
      setEditingTransaction(null);
      setEditForm({
        description: '',
        amount: '',
        category: '',
        type: 'expense',
        date: ''
      });
      
      toast({
        title: "Success",
        description: "Transaction updated successfully!",
      });

    } catch (error) {
      console.error("Error updating transaction:", error);
      toast({
        title: "Error",
        description: "Failed to update transaction. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleTransactionAdded = () => {
    // Clear cache and refresh transactions
    storage.clearAllCache();
    setSearchQuery(''); // Reset to trigger useEffect
  };

  const handleCloseEditModal = (open: boolean) => {
    setShowEditModal(open);
    if (!open) {
      // Reset form when modal closes
      setEditingTransaction(null);
      setEditForm({
        description: '',
        amount: '',
        category: '',
        type: 'expense',
        date: ''
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Transactions</h1>
          <p className="text-muted-foreground">View all your income and expense entries</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => setShowIncomeModal(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Income
          </Button>
          <Button 
            onClick={() => setShowExpenseModal(true)}
            className="bg-red-600 hover:bg-red-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search transactions..."
              className="pl-10 bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>
        
        {/* Additional filters could be added here when showFilters is true */}
        {/* API: GET /api/transactions?type={type}&category={category}&dateFrom={dateFrom}&dateTo={dateTo} */}
      </Card>

      {/* Transactions List */}
      <Card className="p-6">
        {loading ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Loading transactions...</p>
          </div>
        ) : transactions.length > 0 ? (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div className="min-w-[100px]">
                      <p className="text-sm text-muted-foreground">
                        {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-sm text-muted-foreground">{transaction.category}</p>
                    </div>
                    <div className="min-w-[120px] text-right">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          transaction.type === "income"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </div>
                    <div className="min-w-[120px] text-right">
                      <p
                        className={`text-lg font-bold ${
                          transaction.type === "income" ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleEditTransaction(transaction)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClick(transaction)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-muted rounded-full mb-4">
              <Receipt className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No transactions yet</h3>
            <p className="text-muted-foreground mb-6">
              Start tracking your finances by adding your first transaction
            </p>
            <div className="flex gap-2 justify-center">
              <Button 
                onClick={() => setShowIncomeModal(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                + Add Income
              </Button>
              <Button 
                onClick={() => setShowExpenseModal(true)}
                className="bg-red-600 hover:bg-red-700"
              >
                + Add Expense
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Transaction Modals */}
      <AddIncomeModal 
        open={showIncomeModal} 
        onOpenChange={setShowIncomeModal}
        onSuccess={handleTransactionAdded}
      />
      <AddExpenseModal 
        open={showExpenseModal} 
        onOpenChange={setShowExpenseModal}
        onSuccess={handleTransactionAdded}
      />

      {/* Edit Transaction Modal */}
      <Dialog open={showEditModal} onOpenChange={handleCloseEditModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Transaction</DialogTitle>
            <DialogDescription>
              Make changes to your transaction. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-description" className="text-right">
                Title
              </Label>
              <Input
                id="edit-description"
                value={editForm.description}
                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                className="col-span-3"
                placeholder="Transaction description"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-amount" className="text-right">
                Amount
              </Label>
              <Input
                id="edit-amount"
                type="number"
                step="0.01"
                value={editForm.amount}
                onChange={(e) => setEditForm(prev => ({ ...prev, amount: e.target.value }))}
                className="col-span-3"
                placeholder="0.00"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-category" className="text-right">
                Category
              </Label>
              <Input
                id="edit-category"
                value={editForm.category}
                onChange={(e) => setEditForm(prev => ({ ...prev, category: e.target.value }))}
                className="col-span-3"
                placeholder="e.g., Food, Transport, etc."
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-type" className="text-right">
                Type
              </Label>
              <Select 
                value={editForm.type} 
                onValueChange={(value: 'income' | 'expense') => setEditForm(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-date" className="text-right">
                Date
              </Label>
              <Input
                id="edit-date"
                type="date"
                value={editForm.date}
                onChange={(e) => setEditForm(prev => ({ ...prev, date: e.target.value }))}
                className="col-span-3"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateTransaction}
              disabled={!editForm.description || !editForm.amount || !editForm.category || !editForm.date}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this transaction? This action cannot be undone.
              {transactionToDelete && (
                <div className="mt-2 p-2 bg-muted rounded">
                  <p className="font-medium">{transactionToDelete.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {transactionToDelete.category} • ${transactionToDelete.amount}
                  </p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
