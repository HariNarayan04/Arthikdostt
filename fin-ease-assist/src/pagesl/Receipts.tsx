import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Upload, FileText, Download, Trash2, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "@/hooks/use-toast";

interface Receipt {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadDate: string;
  fileSize: number;
  transactionId?: string;
  extractedData?: {
    amount?: number;
    date?: string;
    merchant?: string;
  };
}

export default function Receipts() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // API: GET /api/receipts?search={searchQuery}
    // Query params: search (optional)
    // Expected response: {
    //   receipts: Array<{
    //     id: string,
    //     fileName: string,
    //     fileUrl: string,
    //     uploadDate: string (ISO format),
    //     fileSize: number (bytes),
    //     transactionId?: string,
    //     extractedData?: { amount, date, merchant }
    //   }>
    // }
    const fetchReceipts = async () => {
      try {
        setLoading(true);
        // const params = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
        // const response = await fetch(`/api/receipts${params}`);
        // const result = await response.json();
        // setReceipts(result.receipts);
      } catch (error) {
        console.error("Error fetching receipts:", error);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchReceipts, 300); // Debounce search
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

    // API: POST /api/receipts/upload
    // Headers: Content-Type: multipart/form-data
    // Body: FormData with 'receipt' field containing the file
    // Expected response: {
    //   success: boolean,
    //   receiptId: string,
    //   fileName: string,
    //   fileUrl: string,
    //   fileSize: number,
    //   uploadDate: string,
    //   extractedData?: { amount, date, merchant }
    // }
    try {
      // const formData = new FormData();
      // formData.append('receipt', file);
      // const response = await fetch('/api/receipts/upload', {
      //   method: 'POST',
      //   body: formData,
      // });
      // const result = await response.json();
      // if (result.success) {
      //   setReceipts([result, ...receipts]);
      toast({
        title: "Success",
        description: "Receipt uploaded successfully",
      });
      // }
    } catch (error) {
      console.error("Error uploading receipt:", error);
      toast({
        title: "Error",
        description: "Failed to upload receipt",
        variant: "destructive",
      });
    }

    // Reset input
    e.target.value = "";
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this receipt?")) {
      return;
    }

    // API: DELETE /api/receipts/{id}
    // Expected response: { success: boolean, message: string }
    try {
      // const response = await fetch(`/api/receipts/${id}`, {
      //   method: 'DELETE',
      // });
      // const result = await response.json();
      // if (result.success) {
      //   setReceipts(receipts.filter(r => r.id !== id));
      toast({
        title: "Success",
        description: "Receipt deleted successfully",
      });
      // }
    } catch (error) {
      console.error("Error deleting receipt:", error);
      toast({
        title: "Error",
        description: "Failed to delete receipt",
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (receipt: Receipt) => {
    // API: GET /api/receipts/{id}/download
    // Expected response: File blob (with appropriate Content-Disposition header)
    try {
      // const response = await fetch(`/api/receipts/${receipt.id}/download`);
      // const blob = await response.blob();
      // const url = window.URL.createObjectURL(blob);
      // const a = document.createElement('a');
      // a.href = url;
      // a.download = receipt.fileName;
      // document.body.appendChild(a);
      // a.click();
      // document.body.removeChild(a);
      // window.URL.revokeObjectURL(url);
      toast({
        title: "Download",
        description: `${receipt.fileName} would be downloaded`,
      });
    } catch (error) {
      console.error("Error downloading receipt:", error);
      toast({
        title: "Error",
        description: "Failed to download receipt",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Receipts & Uploads</h1>
          <p className="text-muted-foreground">Manage your uploaded receipts and documents</p>
        </div>
        <input
          type="file"
          id="receipt-upload"
          accept="image/*,.pdf"
          onChange={handleUpload}
          className="hidden"
        />
        <label htmlFor="receipt-upload">
          <Button className="bg-primary hover:bg-primary/90 gap-2" asChild>
            <span>
              <Upload className="h-4 w-4" />
              Upload Receipt
            </span>
          </Button>
        </label>
      </div>

      {/* Search */}
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search receipts..."
            className="pl-10 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      {/* Receipts Grid */}
      <Card className="p-6">
        {loading ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Loading receipts...</p>
          </div>
        ) : receipts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {receipts.map((receipt) => (
              <Card key={receipt.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate" title={receipt.fileName}>
                      {receipt.fileName}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {new Date(receipt.uploadDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(receipt.fileSize / 1024).toFixed(2)} KB
                    </p>
                  </div>
                  <FileText className="h-8 w-8 text-muted-foreground flex-shrink-0" />
                </div>

                {receipt.extractedData && (
                  <div className="mb-3 p-2 bg-muted/50 rounded text-xs space-y-1">
                    <p className="font-medium">Extracted Data:</p>
                    {receipt.extractedData.amount && (
                      <p>Amount: ${receipt.extractedData.amount.toFixed(2)}</p>
                    )}
                    {receipt.extractedData.date && (
                      <p>Date: {receipt.extractedData.date}</p>
                    )}
                    {receipt.extractedData.merchant && (
                      <p>Merchant: {receipt.extractedData.merchant}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => window.open(receipt.fileUrl, "_blank")}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(receipt)}
                  >
                    <Download className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(receipt.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-muted rounded-full mb-4">
              <FileText className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No receipts uploaded yet</h3>
            <p className="text-muted-foreground mb-6">
              Upload receipts to keep track of your expenses
            </p>
            <label htmlFor="receipt-upload">
              <Button className="bg-primary hover:bg-primary/90 gap-2" asChild>
                <span>
                  <Upload className="h-4 w-4" />
                  Upload Your First Receipt
                </span>
              </Button>
            </label>
          </div>
        )}
      </Card>
    </div>
  );
}
