import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { Label } from "@/components/ui/label";
import { DollarSign, TrendingUp, TrendingDown, Wallet, Calendar, PieChart, Loader2, Search, Filter, Edit, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { storage, formatCurrency } from "@/lib/storage";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

// --- UPDATED AND MORE RELIABLE GREETING FUNCTION ---
const getGreeting = () => {
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    hour12: false, // Use 24-hour format for easier logic
    timeZone: 'Asia/Kolkata',
  };
  
  // Get the current hour in IST as a string and convert it to a number
  const hour = parseInt(new Intl.DateTimeFormat('en-US', options).format(new Date()), 10);
  
  if (hour >= 5 && hour < 12) {
    return "Good morning! 🌅";
  } else if (hour >= 12 && hour < 17) {
    return "Good afternoon! ☀️";
  } else {
    return "Good evening! 🌆";
  }
};

// --- UPDATED AND MORE RELIABLE DATE FUNCTION ---
const getCurrentDate = () => {
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    timeZone: 'Asia/Kolkata', // Specify IST timezone
  };
  return new Intl.DateTimeFormat('en-US', options).format(new Date());
};

interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  topCategory: { name: string; amount: number; percentage: number } | null;
  recentTransactions: Array<{
    id: string;
    description: string;
    amount: number;
    type: "income" | "expense";
    date: string;
    category: string;
  }>;
  monthlyStats: {
    totalTransactions: number;
    incomeEntries: number;
    expenseEntries: number;
    avgPerDay: number;
  };
}

// API service for dashboard
const fetchDashboardStats = async (): Promise<DashboardData> => {
  const result = await api.dashboard.getStats();
  return result.data;
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    topCategory: null,
    recentTransactions: [],
    monthlyStats: {
      totalTransactions: 0,
      incomeEntries: 0,
      expenseEntries: 0,
      avgPerDay: 0,
    },
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all"); // "day", "month", "year", "all"
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  // Chart-specific date range selection
  const [chartDateRange, setChartDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0], // Start of current month
    endDate: new Date().toISOString().split('T')[0] // Today
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Edit transaction modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    description: '',
    amount: '',
    category: '',
    type: 'expense' as 'income' | 'expense',
    date: ''
  });

  // Filter transactions based on search query and date filters
  const filteredTransactions = data.recentTransactions.filter(transaction => {
    // Search query filter
    const matchesSearch = searchQuery === "" || 
      transaction.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.amount.toString().includes(searchQuery) ||
      transaction.type.toLowerCase().includes(searchQuery.toLowerCase());

    // Date filter
    const transactionDate = new Date(transaction.date);
    let matchesDate = true;

    if (filterType === "day") {
      const filterDate = new Date(selectedDate);
      matchesDate = transactionDate.toDateString() === filterDate.toDateString();
    } else if (filterType === "month") {
      matchesDate = transactionDate.getMonth() + 1 === selectedMonth && 
                   transactionDate.getFullYear() === selectedYear;
    } else if (filterType === "year") {
      matchesDate = transactionDate.getFullYear() === selectedYear;
    }

    return matchesSearch && matchesDate;
  });

  // Process expense transactions for pie chart with date filtering
  const expenseChartData = React.useMemo(() => {
    const startDate = new Date(chartDateRange.startDate);
    const endDate = new Date(chartDateRange.endDate);
    endDate.setHours(23, 59, 59, 999); // Include the entire end date
    
    const filteredExpenseTransactions = data.recentTransactions.filter(t => {
      const transactionDate = new Date(t.date);
      return t.type === 'expense' && 
             transactionDate >= startDate && 
             transactionDate <= endDate;
    });
    
    const categoryTotals: { [key: string]: number } = {};
    filteredExpenseTransactions.forEach(transaction => {
      categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
    });

    const totalFilteredExpenses = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

    return Object.entries(categoryTotals).map(([category, amount]) => ({
      name: category,
      value: amount,
      percentage: totalFilteredExpenses > 0 ? ((amount / totalFilteredExpenses) * 100).toFixed(1) : '0'
    })).sort((a, b) => b.value - a.value);
  }, [data.recentTransactions, chartDateRange]);

  // Colors for pie chart
  const chartColors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#6b7280'];

  // Process transactions for bar charts
  const barChartData = React.useMemo(() => {
    const startDate = new Date(chartDateRange.startDate);
    const endDate = new Date(chartDateRange.endDate);
    
    // Create array of dates in the range
    const dates = [];
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Initialize daily totals
    const dailyData = dates.map(date => ({
      date: date.toISOString().split('T')[0],
      displayDate: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      income: 0,
      expense: 0
    }));

    // Group transactions by date
    data.recentTransactions.forEach(transaction => {
      const transactionDate = new Date(transaction.date);
      if (transactionDate >= startDate && transactionDate <= endDate) {
        const dateKey = transactionDate.toISOString().split('T')[0];
        const dayData = dailyData.find(d => d.date === dateKey);
        if (dayData) {
          if (transaction.type === 'income') {
            dayData.income += transaction.amount;
          } else {
            dayData.expense += transaction.amount;
          }
        }
      }
    });

    return dailyData;
  }, [data.recentTransactions, chartDateRange]);

  // Transaction management functions
  const handleEditTransaction = (transactionId: string) => {
    const transaction = data.recentTransactions.find(t => t.id === transactionId);
    if (transaction) {
      setEditingTransaction(transaction);
      setEditForm({
        description: transaction.description,
        amount: transaction.amount.toString(),
        category: transaction.category,
        type: transaction.type,
        date: transaction.date
      });
      setShowEditModal(true);
    }
  };

  const handleUpdateTransaction = async () => {
    if (!editingTransaction) return;
    
    try {
      const updatedTransaction = {
        ...editingTransaction,
        description: editForm.description,
        amount: parseFloat(editForm.amount),
        category: editForm.category,
        type: editForm.type,
        date: editForm.date
      };

      // Update local state immediately for better UX
      const updatedTransactions = data.recentTransactions.map(t => 
        t.id === editingTransaction.id ? updatedTransaction : t
      );
      
      setData(prev => ({
        ...prev,
        recentTransactions: updatedTransactions,
        // Recalculate totals
        totalIncome: updatedTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
        totalExpenses: updatedTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
      }));

      // Update local storage
      const updatedDashboardData = {
        ...data,
        recentTransactions: updatedTransactions
      };
      storage.setDashboardCache(updatedDashboardData);

      // Make API call to update backend
      // TODO: Replace with actual API endpoint
      // await api.transactions.update(editingTransaction.id, updatedTransaction);
      
      console.log('API Call needed:', {
        method: 'PUT',
        url: `/api/transactions/${editingTransaction.id}`,
        data: updatedTransaction
      });

      setShowEditModal(false);
      setEditingTransaction(null);
      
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

  const handleDeleteTransaction = async (transactionId: string) => {
    try {
      // TODO: Replace with actual API call
      // await api.transactions.delete(transactionId);
      
      // For now, just show a confirmation toast
      toast({
        title: "Delete Transaction",
        description: `Transaction ${transactionId} would be deleted. API integration pending.`,
        variant: "destructive",
      });
      
      // TODO: Refresh dashboard data after successful deletion
      // fetchDashboardData();
      
    } catch (error) {
      console.error("Error deleting transaction:", error);
      toast({
        title: "Error",
        description: "Failed to delete transaction. Please try again.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Check cache first
        const cachedData = storage.getDashboardCache();
        if (cachedData) {
          setData(cachedData);
          setLoading(false);
          return;
        }

        // Fetch from API
        const dashboardData = await fetchDashboardStats();
        
        // Cache the data
        storage.setDashboardCache(dashboardData);
        setData(dashboardData);
        
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        
        // Fallback to mock data if API fails
        const fallbackData = {
          totalIncome: 3500.00,
          totalExpenses: 1200.50,
          balance: 2300.50,
          topCategory: { name: "Groceries", amount: 450.00, percentage: 37.5 },
          recentTransactions: [
            { id: "1", description: "Salary", amount: 3000, type: "income" as const, date: "2025-10-06", category: "Work" },
            { id: "2", description: "Rent", amount: 800, type: "expense" as const, date: "2025-10-05", category: "Housing" },
            { id: "3", description: "Groceries", amount: 150.50, type: "expense" as const, date: "2025-10-04", category: "Food" },
            { id: "4", description: "Freelance Project", amount: 500, type: "income" as const, date: "2025-10-03", category: "Work" },
            { id: "5", description: "Internet Bill", amount: 60, type: "expense" as const, date: "2025-10-02", category: "Utilities" },
          ],
          monthlyStats: {
            totalTransactions: 15,
            incomeEntries: 5,
            expenseEntries: 10,
            avgPerDay: 75.25,
          },
        };
        
        setData(fallbackData);
        toast({
          title: "Warning",
          description: "Using offline data. Please check your connection.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Common Tailwind classes for standard cards
  const cardClassName = "p-6 rounded-xl shadow-md border-none hover:shadow-lg transition-all";

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="sr-only">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 "  style={{ backgroundColor: "rgb(253, 249, 242)" }}>
      
      {/* 1. TOP: Greeting Card (Full Width) */}
      <Card className="relative flex flex-col md:flex-row items-center justify-between p-0 rounded-xl shadow-md border-none overflow-hidden hover:shadow-lg transition-all">
        <div className="p-8 space-y-2">
          <h1 className="text-3xl font-bold">{getGreeting()}</h1>
          <p className="text-muted-foreground">Here's your financial overview for {getCurrentDate()}</p>
        </div>
        <div className="w-full h-32 md:w-64 md:h-full flex-shrink-0">
           <img
            src="/garden.jpg" // Your image path
            alt="Greeting"
            className="w-full h-full object-cover" // object-cover is key for perfect fitting
          />
        </div>
      </Card>

      {/* 2. SECOND ROW: Pie Chart (Left) + Recent Transactions (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expense Categories Pie Chart - LEFT SIDE */}
        <Card className={cardClassName}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg">
                <PieChart className="h-5 w-5 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold">Expense Categories</h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDatePicker(!showDatePicker)}
              className="h-8 w-8 p-0"
            >
              <Filter className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>

          {/* Collapsible Date Picker */}
          {showDatePicker && (
            <div className="mb-4 p-3 bg-muted/30 rounded-lg border">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Calendar className="h-4 w-4" />
                  Date Range Filter
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-sm">From:</label>
                    <Input
                      type="date"
                      value={chartDateRange.startDate}
                      onChange={(e) => setChartDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                      className="w-36 h-8"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm">To:</label>
                    <Input
                      type="date"
                      value={chartDateRange.endDate}
                      onChange={(e) => setChartDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                      className="w-36 h-8"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setChartDateRange({
                        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
                        endDate: new Date().toISOString().split('T')[0]
                      });
                    }}
                    className="text-xs h-8"
                  >
                    This Month
                  </Button>
                </div>
              </div>
            </div>
          )}
          {expenseChartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={expenseChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({name, percentage}) => `${name}: ${percentage}%`}
                  >
                    {expenseChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip 
                    content={({ payload }) => {
                      if (payload && payload.length > 0) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-background p-3 rounded-lg border shadow-lg">
                            <p className="font-medium">{data.name}</p>
                            <p className="text-primary">${data.value.toFixed(2)}</p>
                            <p className="text-muted-foreground text-sm">{data.percentage}% of expenses</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-center">
              <div>
                <PieChart className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No expense data available</p>
                <p className="text-sm text-muted-foreground">Add some expense transactions to see the breakdown</p>
              </div>
            </div>
          )}
        </Card>

        {/* Recent Transactions - RIGHT SIDE */}
        <Card className={cardClassName}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg">
                <Calendar className="h-5 w-5 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold">Recent Transactions</h2>
            </div>
            <a href="/transactions" className="text-sm text-primary hover:underline">
              View All →
            </a>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search transactions by description, category, amount, or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-none focus:bg-background"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap gap-3 mb-4 p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filter by:</span>
            </div>
            
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="day">Day</SelectItem>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="year">Year</SelectItem>
              </SelectContent>
            </Select>

            {filterType === "day" && (
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-40"
              />
            )}

            {filterType === "month" && (
              <div className="flex gap-2">
                <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">January</SelectItem>
                    <SelectItem value="2">February</SelectItem>
                    <SelectItem value="3">March</SelectItem>
                    <SelectItem value="4">April</SelectItem>
                    <SelectItem value="5">May</SelectItem>
                    <SelectItem value="6">June</SelectItem>
                    <SelectItem value="7">July</SelectItem>
                    <SelectItem value="8">August</SelectItem>
                    <SelectItem value="9">September</SelectItem>
                    <SelectItem value="10">October</SelectItem>
                    <SelectItem value="11">November</SelectItem>
                    <SelectItem value="12">December</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[2024, 2023, 2022, 2021, 2020].map(year => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {filterType === "year" && (
              <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2024, 2023, 2022, 2021, 2020].map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {filterType !== "all" && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setFilterType("all")}
                className="text-xs"
              >
                Clear Filter
              </Button>
            )}
          </div>
          {filteredTransactions.length > 0 ? (
            <div className="space-y-3">
              {filteredTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors group">
                  <div className="flex-1">
                    <p className="font-medium">{transaction.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(transaction.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })} • {transaction.category}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <p className={`font-bold ${transaction.type === "income" ? "text-green-600" : "text-red-600"}`}>
                      {transaction.type === "income" ? "+" : "-"}${transaction.amount.toFixed(2)}
                    </p>
                    
                    {/* Edit and Delete buttons - initially hidden, show on hover */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditTransaction(transaction.id)}
                        className="h-8 w-8 p-0 hover:bg-blue-100"
                      >
                        <Edit className="h-4 w-4 text-blue-600" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteTransaction(transaction.id)}
                        className="h-8 w-8 p-0 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-muted rounded-full mb-4">
                {searchQuery ? (
                  <Search className="h-8 w-8 text-muted-foreground" />
                ) : (
                  <Calendar className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <p className="text-muted-foreground">
                {searchQuery ? `No transactions found for "${searchQuery}"` : "No transactions yet"}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {searchQuery 
                  ? "Try a different search term or clear the filter" 
                  : "Add your first transaction to get started"
                }
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* 3. THIRD ROW: Income Bar Chart (Left) + Expenses Bar Chart (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Income Bar Chart */}
        <Card className={cardClassName}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-muted rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Daily Income</h2>
              <p className="text-sm text-muted-foreground">Income trends over selected period</p>
            </div>
          </div>
          {barChartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="displayDate" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <ChartTooltip 
                    content={({ payload, label }) => {
                      if (payload && payload.length > 0) {
                        return (
                          <div className="bg-background p-3 rounded-lg border shadow-lg">
                            <p className="font-medium">{label}</p>
                            <p className="text-green-600">Income: ${typeof payload[0]?.value === 'number' ? payload[0].value.toFixed(2) : '0.00'}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-center">
              <div>
                <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No income data for selected period</p>
              </div>
            </div>
          )}
        </Card>

        {/* Expense Bar Chart */}
        <Card className={cardClassName}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-muted rounded-lg">
              <TrendingDown className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Daily Expenses</h2>
              <p className="text-sm text-muted-foreground">Expense trends over selected period</p>
            </div>
          </div>
          {barChartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="displayDate" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <ChartTooltip 
                    content={({ payload, label }) => {
                      if (payload && payload.length > 0) {
                        return (
                          <div className="bg-background p-3 rounded-lg border shadow-lg">
                            <p className="font-medium">{label}</p>
                            <p className="text-red-600">Expenses: ${typeof payload[0]?.value === 'number' ? payload[0].value.toFixed(2) : '0.00'}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-center">
              <div>
                <TrendingDown className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No expense data for selected period</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* 4. BOTTOM: Monthly Expenses Card (Full Width) */}
      <Card className={cardClassName}>
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 bg-red-100 rounded-xl">
            <TrendingDown className="h-6 w-6 text-red-600" />
          </div>
          <span className="text-sm text-muted-foreground">This month</span>
        </div>
        <h3 className="text-2xl font-bold mb-1">{formatCurrency(data.totalExpenses)}</h3>
        <p className="text-sm text-muted-foreground">Total Monthly Expenses</p>
        <div className="mt-4 pt-4 border-t border-muted">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-lg font-semibold">{data.monthlyStats.totalTransactions}</p>
              <p className="text-xs text-muted-foreground">Total Transactions</p>
            </div>
            <div>
              <p className="text-lg font-semibold">{data.monthlyStats.expenseEntries}</p>
              <p className="text-xs text-muted-foreground">Expense Entries</p>
            </div>
            <div>
              <p className="text-lg font-semibold">{data.monthlyStats.incomeEntries}</p>
              <p className="text-xs text-muted-foreground">Income Entries</p>
            </div>
            <div>
              <p className="text-lg font-semibold">${data.monthlyStats.avgPerDay.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">Avg per Day</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Transaction Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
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

    </div>
  );
}