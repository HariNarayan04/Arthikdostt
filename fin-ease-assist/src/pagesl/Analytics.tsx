import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DollarSign, TrendingUp, BarChart3, PieChart } from "lucide-react";
import { useEffect, useState } from "react";

interface AnalyticsData {
  monthlySpending: number;
  yearlyEquivalent: number;
  avgPerService: number;
  activeTransactions: number;
  spendingAnalysis: {
    high: number; // percentage
    medium: number;
    low: number;
  };
  avgRating: number;
  valueScore: number;
  valueAssessment: {
    highValue: number;
    lowValue: number;
    potentialMonthlySavings: number;
    potentialAnnualSavings: number;
  };
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
}

export default function Analytics() {
  const [timePeriod, setTimePeriod] = useState("90");
  const [data, setData] = useState<AnalyticsData>({
    monthlySpending: 0,
    yearlyEquivalent: 0,
    avgPerService: 0,
    activeTransactions: 0,
    spendingAnalysis: { high: 0, medium: 0, low: 0 },
    avgRating: 0,
    valueScore: 0,
    valueAssessment: {
      highValue: 0,
      lowValue: 0,
      potentialMonthlySavings: 0,
      potentialAnnualSavings: 0,
    },
    categoryBreakdown: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // API: GET /api/analytics?period={timePeriod}
    // Query params: period = '7' | '30' | '90' | '365' (days)
    // Expected response: {
    //   monthlySpending: number,
    //   yearlyEquivalent: number,
    //   avgPerService: number,
    //   activeTransactions: number,
    //   spendingAnalysis: { high: number, medium: number, low: number },
    //   avgRating: number,
    //   valueScore: number,
    //   valueAssessment: {
    //     highValue: number,
    //     lowValue: number,
    //     potentialMonthlySavings: number,
    //     potentialAnnualSavings: number
    //   },
    //   categoryBreakdown: Array<{ category: string, amount: number, percentage: number }>
    // }
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        // const response = await fetch(`/api/analytics?period=${timePeriod}`);
        // const result = await response.json();
        // setData(result);
      } catch (error) {
        console.error("Error fetching analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [timePeriod]);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Analytics</h1>
          <p className="text-muted-foreground">Understand your spending habits and trends</p>
        </div>
        <Select value={timePeriod} onValueChange={setTimePeriod}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 Days</SelectItem>
            <SelectItem value="30">Last 30 Days</SelectItem>
            <SelectItem value="90">Last 90 Days</SelectItem>
            <SelectItem value="365">Last Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Monthly Spending */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-muted rounded-lg">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold">Monthly Spending</h2>
        </div>
        <h3 className="text-4xl font-bold mb-4">${data.monthlySpending.toFixed(2)}</h3>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Yearly Equivalent</p>
            <p className="text-2xl font-bold">${data.yearlyEquivalent.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Avg per Service</p>
            <p className="text-2xl font-bold">${data.avgPerService.toFixed(2)}</p>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Active transactions</p>
            <p className="text-lg font-semibold">{data.activeTransactions}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Analysis */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-muted rounded-lg">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">Spending Analysis</h2>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">High Spending (&gt;$100)</p>
                <p className="text-sm font-bold">{data.spendingAnalysis.high}%</p>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-red-500" style={{ width: `${data.spendingAnalysis.high}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">Medium Spending ($50-$100)</p>
                <p className="text-sm font-bold">{data.spendingAnalysis.medium}%</p>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500" style={{ width: `${data.spendingAnalysis.medium}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">Low Spending (&lt;$50)</p>
                <p className="text-sm font-bold">{data.spendingAnalysis.low}%</p>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: `${data.spendingAnalysis.low}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="text-center p-4 bg-muted rounded-xl">
              <p className="text-3xl font-bold mb-1">{data.avgRating.toFixed(1)}/10</p>
              <p className="text-xs text-muted-foreground">Avg. Rating</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-xl">
              <p className="text-3xl font-bold mb-1">{data.valueScore.toFixed(1)}/5</p>
              <p className="text-xs text-muted-foreground">Value Score</p>
            </div>
          </div>
        </Card>

        {/* Value Assessment */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-muted rounded-lg">
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">Value Assessment</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Getting the most from your spending
          </p>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">High Value</h3>
                <span className="text-2xl font-bold">{data.valueAssessment.highValue}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Expenses with good value ratio
              </p>
            </div>

            <div className="h-px bg-border" />

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Low Value</h3>
                <span className="text-2xl font-bold">{data.valueAssessment.lowValue}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Expenses that may not be worth the cost
              </p>
            </div>

            <div className="p-4 bg-muted rounded-xl">
              <p className="text-sm font-medium mb-2">Potential Monthly Savings</p>
              <p className="text-3xl font-bold">${data.valueAssessment.potentialMonthlySavings.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-2">
                ${data.valueAssessment.potentialAnnualSavings.toFixed(2)} potential annual savings
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Spending by Category */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-muted rounded-lg">
            <PieChart className="h-5 w-5 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold">Spending by Category</h2>
        </div>
        {data.categoryBreakdown.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.categoryBreakdown.map((category) => (
              <div key={category.category} className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium">{category.category}</p>
                  <p className="text-sm text-muted-foreground">{category.percentage}%</p>
                </div>
                <p className="text-2xl font-bold">${category.amount.toFixed(2)}</p>
                <div className="h-2 bg-background rounded-full overflow-hidden mt-3">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-muted rounded-full mb-4">
              <PieChart className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No category data available</p>
            <p className="text-sm text-muted-foreground mt-2">
              Add transactions to see category breakdown
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
