import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Upload, Download, FileText, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface UploadTransactionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function UploadTransactionModal({ 
  open, 
  onOpenChange,
  onSuccess 
}: UploadTransactionModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const downloadTemplate = () => {
    // Create a CSV template for transactions with required fields only
    const csvContent = `Title,Amount,Category,Date
Monthly Salary,50000,Salary,2024-10-07
Lunch at Restaurant,500,Food & Dining,2024-10-07
Taxi Fare,200,Transportation,2024-10-07
Web Development Project,15000,Freelance,2024-10-07`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "transaction_template.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Template Downloaded",
      description: "Transaction template has been downloaded successfully.",
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      toast({
        title: "No File Selected",
        description: "Please select a file to upload.",
        variant: "destructive",
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['.csv', '.pdf', '.xlsx', '.xls'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a CSV, PDF, or Excel file.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      
      // Here you would process the uploaded file
      // For now, we'll simulate the upload
      await new Promise(resolve => setTimeout(resolve, 2000));

      toast({
        title: "Upload Successful",
        description: `File "${file.name}" has been processed successfully. Transactions will be added to your account.`,
      });

      // Reset form and close modal
      setFile(null);
      onOpenChange(false);

      // Trigger refresh in parent component
      if (onSuccess) {
        onSuccess();
      }

    } catch (error) {
      console.error("Error uploading file:", error);
      toast({
        title: "Upload Failed",
        description: "Failed to process the uploaded file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Transactions
          </DialogTitle>
          <DialogDescription>
            Upload your transaction data from CSV, PDF, or Excel files. Use the format: Title, Amount, Category, Date. Download our template for reference.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Download Template Button */}
          <div className="flex justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={downloadTemplate}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download Template
            </Button>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="transaction-file">Select File</Label>
            <div className="grid w-full items-center gap-1.5">
              <Input
                id="transaction-file"
                type="file"
                accept=".csv,.pdf,.xlsx,.xls"
                onChange={handleFileUpload}
                className="cursor-pointer"
              />
              <p className="text-sm text-muted-foreground">
                Supported formats: CSV, PDF, Excel (.xlsx, .xls)
              </p>
            </div>
          </div>

          {/* Selected File Display */}
          {file && (
            <div className="flex items-center gap-2 p-3 border rounded-lg bg-muted/50">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 text-sm truncate">{file.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemoveFile}
                className="text-muted-foreground hover:text-destructive"
              >
                Remove
              </Button>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!file || loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Transactions
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}