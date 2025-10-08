import { useState, useCallback } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  Camera, 
  FileText, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Edit,
  Save,
  X
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface UploadReceiptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ExtractedData {
  amount: string;
  date: string;
  merchant: string;
  category: string;
  confidence: number;
}

interface OCRState {
  stage: 'upload' | 'processing' | 'preview' | 'editing';
  extractedData: ExtractedData | null;
  error: string | null;
}

const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Transportation", 
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Travel",
  "Other"
];

const PAYMENT_MODES = [
  "Cash",
  "Debit Card", 
  "Credit Card",
  "UPI",
  "Bank Transfer",
  "Digital Wallet",
  "Other"
];

export default function UploadReceiptModal({ open, onOpenChange }: UploadReceiptModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [ocrState, setOcrState] = useState<OCRState>({
    stage: 'upload',
    extractedData: null,
    error: null
  });
  const [formData, setFormData] = useState({
    amount: "",
    date: new Date().toISOString().split('T')[0],
    category: "",
    description: "",
    paymentMode: "",
    tags: [] as string[]
  });
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  }, []);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast({
        title: "Invalid File Type",
        description: "Please upload an image or PDF file",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    await processOCR(file);
  };

  const processOCR = async (file: File) => {
    setOcrState({ stage: 'processing', extractedData: null, error: null });

    try {
      // Simulate OCR processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock extracted data - in real implementation, this would come from OCR service
      const mockExtractedData: ExtractedData = {
        amount: "45.99",
        date: "2024-12-07",
        merchant: "Starbucks Coffee",
        category: "Food & Dining",
        confidence: 0.92
      };

      setOcrState({ 
        stage: 'preview', 
        extractedData: mockExtractedData, 
        error: null 
      });

      // Populate form with extracted data
      setFormData(prev => ({
        ...prev,
        amount: mockExtractedData.amount,
        date: mockExtractedData.date,
        description: mockExtractedData.merchant,
        category: mockExtractedData.category
      }));

    } catch (error) {
      console.error("OCR processing error:", error);
      setOcrState({ 
        stage: 'upload', 
        extractedData: null, 
        error: "Failed to extract data from receipt. Please try again or enter manually." 
      });
    }
  };

  const handleEdit = () => {
    setOcrState(prev => ({ ...prev, stage: 'editing' }));
  };

  const handleSave = async () => {
    if (!formData.amount || !formData.category || !formData.description) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);
      
      // Prepare form data for API
      const transactionData = new FormData();
      transactionData.append('amount', formData.amount);
      transactionData.append('type', 'expense');
      transactionData.append('date', formData.date);
      transactionData.append('category', formData.category);
      transactionData.append('description', formData.description);
      transactionData.append('paymentMode', formData.paymentMode);
      transactionData.append('tags', JSON.stringify(formData.tags));
      
      if (selectedFile) {
        transactionData.append('receipt', selectedFile);
      }

      // API call would go here
      // const response = await fetch('/api/transactions', {
      //   method: 'POST',
      //   body: transactionData,  
      // });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Success",
        description: "Receipt processed and expense added successfully",
      });

      // Reset and close
      resetModal();
      onOpenChange(false);

    } catch (error) {
      console.error("Error saving transaction:", error);
      toast({
        title: "Error",
        description: "Failed to save transaction",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const resetModal = () => {
    setSelectedFile(null);
    setOcrState({ stage: 'upload', extractedData: null, error: null });
    setFormData({
      amount: "",
      date: new Date().toISOString().split('T')[0],
      category: "",
      description: "",
      paymentMode: "",
      tags: []
    });
    setTagInput("");
  };

  const handleTagAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, tagInput.trim()]
        }));
      }
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const renderUploadStage = () => (
    <div
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
        dragActive 
          ? 'border-primary bg-primary/5' 
          : 'border-gray-300 hover:border-gray-400'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
      <p className="text-lg font-medium mb-2">Upload Receipt</p>
      <p className="text-sm text-gray-500 mb-4">
        Drag and drop your receipt here, or click to browse
      </p>
      <Button 
        onClick={() => document.getElementById('file-upload')?.click()}
        variant="outline"
      >
        Choose File
      </Button>
      <input
        id="file-upload"
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        className="hidden"
      />
      <p className="text-xs text-gray-400 mt-2">
        Supports: JPG, PNG, PDF (Max 10MB)
      </p>
    </div>
  );

  const renderProcessingStage = () => (
    <div className="text-center py-8">
      <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary mb-4" />
      <p className="text-lg font-medium mb-2">Processing Receipt</p>
      <p className="text-sm text-gray-500">
        Extracting transaction details using OCR...
      </p>
    </div>
  );

  const renderPreviewStage = () => {
    const { extractedData } = ocrState;
    if (!extractedData) return null;

    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Data Extracted Successfully
              </h3>
              <Badge variant="secondary">
                {Math.round(extractedData.confidence * 100)}% confidence
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Amount:</span>
                <span className="ml-2 font-medium">${extractedData.amount}</span>
              </div>
              <div>
                <span className="text-gray-500">Date:</span>
                <span className="ml-2 font-medium">{extractedData.date}</span>
              </div>
              <div>
                <span className="text-gray-500">Merchant:</span>
                <span className="ml-2 font-medium">{extractedData.merchant}</span>
              </div>
              <div>
                <span className="text-gray-500">Category:</span>
                <span className="ml-2 font-medium">{extractedData.category}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex gap-2">
          <Button onClick={handleEdit} variant="outline" className="flex-1">
            <Edit className="h-4 w-4 mr-2" />
            Edit Details
          </Button>
          <Button onClick={handleSave} className="flex-1" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="h-4 w-4 mr-2" />
            Save Transaction
          </Button>
        </div>
      </div>
    );
  };

  const renderEditingStage = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount *</Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date *</Label>
          <Input
            id="date"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category *</Label>
        <Select value={formData.category} onValueChange={(value) => 
          setFormData(prev => ({ ...prev, category: value }))
        }>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {EXPENSE_CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="paymentMode">Payment Mode</Label>
        <Select value={formData.paymentMode} onValueChange={(value) => 
          setFormData(prev => ({ ...prev, paymentMode: value }))
        }>
          <SelectTrigger>
            <SelectValue placeholder="Select payment mode" />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_MODES.map((mode) => (
              <SelectItem key={mode} value={mode}>
                {mode}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          rows={3}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          placeholder="Add tags and press Enter"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleTagAdd}
        />
        {formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {formData.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-4">
        <Button 
          onClick={() => setOcrState(prev => ({ ...prev, stage: 'preview' }))} 
          variant="outline" 
          className="flex-1"
        >
          Cancel
        </Button>
        <Button onClick={handleSave} className="flex-1" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Transaction
        </Button>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Upload Receipt
          </DialogTitle>
          <DialogDescription>
            Upload a receipt image or PDF to automatically extract transaction details.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {ocrState.error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center gap-2 text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">{ocrState.error}</span>
              </div>
            </div>
          )}

          {ocrState.stage === 'upload' && renderUploadStage()}
          {ocrState.stage === 'processing' && renderProcessingStage()}
          {ocrState.stage === 'preview' && renderPreviewStage()}
          {ocrState.stage === 'editing' && renderEditingStage()}
        </div>

        {ocrState.stage === 'upload' && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}