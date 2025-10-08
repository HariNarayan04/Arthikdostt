import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";

export default function AddTransaction() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: "",
    type: "",
    date: "",
    category: "",
    description: "",
  });
  const [receipt, setReceipt] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.amount || !formData.type || !formData.date || !formData.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // API: POST /api/transactions
    // Headers: Content-Type: multipart/form-data (if receipt included) or application/json
    // Body: {
    //   amount: number,
    //   type: 'income' | 'expense',
    //   date: string (ISO format),
    //   category: string,
    //   description: string,
    //   receipt?: File
    // }
    // Expected response: {
    //   success: boolean,
    //   transactionId: string,
    //   message: string
    // }

    try {
      setLoading(true);
      
      // const formDataToSend = new FormData();
      // formDataToSend.append('amount', formData.amount);
      // formDataToSend.append('type', formData.type);
      // formDataToSend.append('date', formData.date);
      // formDataToSend.append('category', formData.category);
      // formDataToSend.append('description', formData.description);
      // if (receipt) {
      //   formDataToSend.append('receipt', receipt);
      // }

      // const response = await fetch('/api/transactions', {
      //   method: 'POST',
      //   body: formDataToSend,
      // });

      // const result = await response.json();

      // if (result.success) {
      toast({
        title: "Success",
        description: "Transaction added successfully",
      });
      navigate("/transactions");
      // }
    } catch (error) {
      console.error("Error adding transaction:", error);
      toast({
        title: "Error",
        description: "Failed to add transaction",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    setReceipt(file);

    // API: POST /api/receipts/parse (Optional OCR/AI parsing)
    // Headers: Content-Type: multipart/form-data
    // Body: { receipt: File }
    // Expected response: {
    //   success: boolean,
    //   extractedData?: {
    //     amount?: number,
    //     date?: string,
    //     description?: string,
    //     category?: string
    //   }
    // }

    // If you have OCR/AI parsing capability, auto-fill form:
    // try {
    //   const formData = new FormData();
    //   formData.append('receipt', file);
    //   const response = await fetch('/api/receipts/parse', {
    //     method: 'POST',
    //     body: formData,
    //   });
    //   const result = await response.json();
    //   if (result.success && result.extractedData) {
    //     setFormData(prev => ({
    //       ...prev,
    //       ...result.extractedData
    //     }));
    //     toast({
    //       title: "Receipt parsed",
    //       description: "Form auto-filled with extracted data",
    //     });
    //   }
    // } catch (error) {
    //   console.error('Error parsing receipt:', error);
    // }
  };
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Add Transaction</h1>
        <p className="text-muted-foreground">Create a new income or expense entry</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                className="text-lg"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })} required>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })} required>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="food">Food & Dining</SelectItem>
                  <SelectItem value="transport">Transportation</SelectItem>
                  <SelectItem value="utilities">Utilities</SelectItem>
                  <SelectItem value="entertainment">Entertainment</SelectItem>
                  <SelectItem value="shopping">Shopping</SelectItem>
                  <SelectItem value="salary">Salary</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Add notes about this transaction..."
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="receipt">Receipt (Optional)</Label>
            <input
              id="receipt"
              type="file"
              accept="image/*,.pdf"
              onChange={handleReceiptUpload}
              className="hidden"
            />
            <label
              htmlFor="receipt"
              className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer block"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
                <Upload className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-1">
                {receipt ? receipt.name : "Click to upload or drag and drop"}
              </p>
              <p className="text-xs text-muted-foreground">
                Image or PDF (max 5MB)
              </p>
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90" disabled={loading}>
              {loading ? "Adding..." : "Add Transaction"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => navigate("/transactions")}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
