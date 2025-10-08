import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar, 
  PieChart, 
  Loader2,
  BarChart3,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Upload,
  Camera
} from "lucide-react";
import { useEffect, useState } from "react";
import AddIncomeModal from "@/components/AddIncomeModal";
import AddExpenseModal from "@/components/AddExpenseModal";
import UploadReceiptModal from "@/components/UploadReceiptModal";

interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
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
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
    color: string;
  }>;
  monthlyTrend: Array<{
    month: string;
    income: number;
    expenses: number;
  }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    savingsRate: 0,
    topCategory: null,
    recentTransactions: [],
    monthlyStats: {
      totalTransactions: 0,
      incomeEntries: 0,
      expenseEntries: 0,
      avgPerDay: 0,
    },
    categoryBreakdown: [],
    monthlyTrend: [],
  });
  const [loading, setLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState("30");
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Simulating API call
        setTimeout(() => {
          const mockData: DashboardData = {
            totalIncome: 5500.00,
            totalExpenses: 2850.75,
            balance: 2649.25,
            savingsRate: 48.2,
            topCategory: { name: "Food & Dining", amount: 890.50, percentage: 31.2 },
            recentTransactions: [
              { id: "1", description: "Salary Payment", amount: 4500, type: "income", date: "2025-10-07", category: "Salary" },
              { id: "2", description: "Rent Payment", amount: 1200, type: "expense", date: "2025-10-06", category: "Bills & Utilities" },
              { id: "3", description: "Grocery Shopping", amount: 185.50, type: "expense", date: "2025-10-05", category: "Food & Dining" },
              { id: "4", description: "Freelance Project", amount: 800, type: "income", date: "2025-10-04", category: "Business" },
              { id: "5", description: "Gas Station", amount: 65.25, type: "expense", date: "2025-10-03", category: "Transportation" },
            ],
            monthlyStats: {
              totalTransactions: 28,
              incomeEntries: 8,
              expenseEntries: 20,
              avgPerDay: 95.36,
            },
            categoryBreakdown: [
              { category: "Food & Dining", amount: 890.50, percentage: 31.2, color: "#FF6B6B" },
              { category: "Bills & Utilities", amount: 680.00, percentage: 23.9, color: "#4ECDC4" },
              { category: "Transportation", amount: 450.25, percentage: 15.8, color: "#45B7D1" },
              { category: "Shopping", amount: 380.00, percentage: 13.3, color: "#96CEB4" },
              { category: "Entertainment", amount: 280.00, percentage: 9.8, color: "#FFEAA7" },
              { category: "Healthcare", amount: 170.00, percentage: 6.0, color: "#DDA0DD" },
            ],
            monthlyTrend: [
              { month: "Jul", income: 4800, expenses: 2200 },
              { month: "Aug", income: 5200, expenses: 2680 },
              { month: "Sep", income: 5100, expenses: 2950 },
              { month: "Oct", income: 5500, expenses: 2850 },
            ]
          };
          setData(mockData);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [timePeriod]);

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
    <>
      <div className="space-y-6" style={{ backgroundColor: "rgb(253, 249, 242)" }}>
        
        {/* Header with Time Period Filter */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Financial Dashboard</h1>
            <p className="text-muted-foreground">Track your income, expenses, and savings</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={timePeriod} onValueChange={setTimePeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card 
            className="p-4 cursor-pointer hover:shadow-lg transition-all border-green-200 bg-green-50/50"
            onClick={() => setShowIncomeModal(true)}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <ArrowUpRight className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium">Add Income</p>
                <p className="text-sm text-muted-foreground">Record earnings</p>
              </div>
            </div>
          </Card>

          <Card 
            className="p-4 cursor-pointer hover:shadow-lg transition-all border-red-200 bg-red-50/50"
            onClick={() => setShowExpenseModal(true)}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <ArrowDownRight className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="font-medium">Add Expense</p>
                <p className="text-sm text-muted-foreground">Track spending</p>
              </div>
            </div>
          </Card>

          <Card 
            className="p-4 cursor-pointer hover:shadow-lg transition-all border-blue-200 bg-blue-50/50"
            onClick={() => setShowReceiptModal(true)}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Camera className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">Upload Receipt</p>
                <p className="text-sm text-muted-foreground">Auto-extract data</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className={`${cardClassName} bg-gradient-to-br from-green-50 to-green-100`}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-200 rounded-xl">
                <TrendingUp className="h-6 w-6 text-green-700" />
              </div>
              <span className="text-sm text-green-600 font-medium">+12.5%</span>
            </div>
            <h3 className="text-2xl font-bold mb-1 text-green-800">${data.totalIncome.toFixed(2)}</h3>
            <p className="text-sm text-green-600">Total Income</p>
          </Card>

          <Card className={`${cardClassName} bg-gradient-to-br from-red-50 to-red-100`}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-200 rounded-xl">
                <TrendingDown className="h-6 w-6 text-red-700" />
              </div>
              <span className="text-sm text-red-600 font-medium">-8.3%</span>
            </div>
            <h3 className="text-2xl font-bold mb-1 text-red-800">${data.totalExpenses.toFixed(2)}</h3>
            <p className="text-sm text-red-600">Total Expenses</p>
          </Card>

          <Card className={`${cardClassName} bg-gradient-to-br from-blue-50 to-blue-100`}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-200 rounded-xl">
                <Wallet className="h-6 w-6 text-blue-700" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-1 text-blue-800">${data.balance.toFixed(2)}</h3>
            <p className="text-sm text-blue-600">Current Balance</p>
          </Card>

          <Card className={`${cardClassName} bg-gradient-to-br from-purple-50 to-purple-100`}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-200 rounded-xl">
                <Target className="h-6 w-6 text-purple-700" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-1 text-purple-800">{data.savingsRate.toFixed(1)}%</h3>
            <p className="text-sm text-purple-600">Savings Rate</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending by Category */}
          <Card className={cardClassName}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <PieChart className="h-5 w-5 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">Spending by Category</h3>
              </div>
            </div>
            <div className="space-y-4">
              {data.categoryBreakdown.map((category) => (
                <div key={category.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-sm font-medium">{category.category}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">${category.amount.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{category.percentage}%</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Transactions */}
          <Card className={cardClassName}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Recent Transactions</h3>
              <Button variant="outline" size="sm">View All</Button>
            </div>
            <div className="space-y-4">
              {data.recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      transaction.type === 'income' 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {transaction.type === 'income' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">{transaction.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${
                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">{transaction.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Monthly Trend */}
        <Card className={cardClassName}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">Income vs Expenses Trend</h3>
            </div>
          </div>
          <div className="space-y-4">
            {data.monthlyTrend.map((month) => (
              <div key={month.month} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{month.month}</span>
                  <div className="flex gap-4">
                    <span className="text-green-600">Income: ${month.income}</span>
                    <span className="text-red-600">Expenses: ${month.expenses}</span>
                  </div>
                </div>
                <div className="flex gap-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="bg-green-500 h-full" 
                    style={{ width: `${(month.income / (month.income + month.expenses)) * 100}%` }}
                  />
                  <div 
                    className="bg-red-500 h-full" 
                    style={{ width: `${(month.expenses / (month.income + month.expenses)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Monthly Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className={cardClassName}>
            <div className="text-center">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <h3 className="text-2xl font-bold">{data.monthlyStats.totalTransactions}</h3>
              <p className="text-sm text-muted-foreground">Total Transactions</p>
            </div>
          </Card>
          <Card className={cardClassName}>
            <div className="text-center">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <h3 className="text-2xl font-bold">{data.monthlyStats.incomeEntries}</h3>
              <p className="text-sm text-muted-foreground">Income Entries</p>
            </div>
          </Card>
          <Card className={cardClassName}>
            <div className="text-center">
              <TrendingDown className="h-8 w-8 mx-auto mb-2 text-red-600" />
              <h3 className="text-2xl font-bold">{data.monthlyStats.expenseEntries}</h3>
              <p className="text-sm text-muted-foreground">Expense Entries</p>
            </div>
          </Card>
          <Card className={cardClassName}>
            <div className="text-center">
              <DollarSign className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <h3 className="text-2xl font-bold">${data.monthlyStats.avgPerDay.toFixed(2)}</h3>
              <p className="text-sm text-muted-foreground">Avg Per Day</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <AddIncomeModal open={showIncomeModal} onOpenChange={setShowIncomeModal} />
      <AddExpenseModal open={showExpenseModal} onOpenChange={setShowExpenseModal} />
      <UploadReceiptModal open={showReceiptModal} onOpenChange={setShowReceiptModal} />
    </>
  );
}