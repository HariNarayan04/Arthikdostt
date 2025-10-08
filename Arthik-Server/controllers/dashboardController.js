const Transaction = require('../models/transactionSchema');
const mongoose = require('mongoose');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.userId;
    const { period = '30' } = req.query; // Default to 30 days
    // console.log(userId, period);

    // Calculate date range based on period
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7':
        startDate.setDate(endDate.getUTCDate() - 7);
        break;
      case '30':
        startDate.setDate(endDate.getUTCDate() - 30);
        break;
      case '90':
        startDate.setDate(endDate.getUTCDate() - 90);
        break;
      case '365':
        startDate.setFullYear(endDate.getUTCFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getUTCDate() - 30);
    }

    // Build aggregation pipeline 
    const pipeline = [
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          date: {
            $gte: startDate,
            $lte: endDate
          }
        }
      },
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          totalExpenses: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          },
          totalTransactions: { $sum: 1 },
          incomeEntries: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, 1, 0]
            }
          },
          expenseEntries: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, 1, 0]
            }
          }
        }
      }
    ];

    const [stats] = await Transaction.aggregate(pipeline);

    // Get top expense category
    const topCategoryPipeline = [
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          type: 'expense',
          date: {
            $gte: startDate,
            $lte: endDate
          }
        }
      },
      {
        $group: {
          _id: '$category',
          amount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { amount: -1 }
      },
      {
        $limit: 1
      }
    ];

    const [topCategory] = await Transaction.aggregate(topCategoryPipeline);

    // Get recent transactions
    const recentTransactions = await Transaction.find({
      userId: userId,
      date: {
        $gte: startDate,
        $lte: endDate
      }
    })
      .sort({ date: -1, createdAt: -1 })
      .limit(5)
      .lean();

    // Calculate derived values
    const totalIncome = stats?.totalIncome || 0;
    const totalExpenses = stats?.totalExpenses || 0;
    const balance = totalIncome - totalExpenses;
    const totalTransactions = stats?.totalTransactions || 0;
    const incomeEntries = stats?.incomeEntries || 0;
    const expenseEntries = stats?.expenseEntries || 0;
    
    // Calculate average per day
    const daysDiff = Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)));
    const avgPerDay = totalExpenses / daysDiff;
    const savingsRate = totalIncome > 0 ? Math.round(((balance / totalIncome) * 100) * 10) / 10 : 0;

    // Format top category
    const formattedTopCategory = topCategory ? {
      name: topCategory._id,
      amount: topCategory.amount,
      percentage: totalExpenses > 0 ? Math.round((topCategory.amount / totalExpenses) * 100) : 0
    } : null;

    // Format recent transactions (map schema title -> description for frontend)
    const formattedRecentTransactions = recentTransactions.map(transaction => ({
      id: transaction._id.toString(),
      description: transaction.title || transaction.description, // compatibility
      amount: transaction.amount,
      type: transaction.type,
      date: transaction.date.toISOString().split('T')[0],
      category: transaction.category
    }));

    const dashboardData = {
      totalIncome,
      totalExpenses,
      balance,
      savingsRate,
      topCategory: formattedTopCategory,
      recentTransactions: formattedRecentTransactions,
      monthlyStats: {
        totalTransactions,
        incomeEntries,
        expenseEntries,
        avgPerDay: Math.round(avgPerDay * 100) / 100
      },
      // Add empty arrays for categoryBreakdown and monthlyTrend
      // These will be populated by separate API calls
      categoryBreakdown: [],
      monthlyTrend: []
    };

    res.json({
      success: true,
      data: dashboardData
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard statistics'
    });
  }
};

// Get category breakdown for charts
const getCategoryStats = async (req, res) => {
  try {
    const userId = req.userId;
    const { type = 'expense', period = '30' } = req.query;
    // console.log(userId, type, period);

    // Calculate date range based on period
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '365':
        startDate.setFullYear(endDate.getUTCFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    const pipeline = [
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          type: type,
          date: {
            $gte: startDate,
            $lte: endDate
          }
        }
      },
      {
        $group: {
          _id: '$category',
          amount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { amount: -1 }
      }
    ];

    const categoryStats = await Transaction.aggregate(pipeline);
    const totalAmount = categoryStats.reduce((sum, cat) => sum + cat.amount, 0);

    // Color palette for categories
    const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ec4899', '#6b7280', '#f97316', '#eab308', '#22c55e'];

    const formattedStats = categoryStats.map((stat, index) => ({
      category: stat._id,
      amount: stat.amount,
      count: stat.count,
      percentage: totalAmount > 0 ? Math.round((stat.amount / totalAmount) * 100) : 0,
      color: colors[index % colors.length]
    }));

    res.json({
      success: true,
      data: formattedStats
    });

  } catch (error) {
    console.error('Category stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching category statistics'
    });
  }
};

// Get monthly trend data
const getMonthlyTrend = async (req, res) => {
  try {
    const userId = req.userId;
    const { months = 6 } = req.query;
    // console.log(userId, months);

    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(endDate.getUTCMonth() - parseInt(months));

    const pipeline = [
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          date: {
            $gte: startDate,
            $lte: endDate
          }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          income: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          expenses: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ];

    const monthlyData = await Transaction.aggregate(pipeline);

    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const formattedData = monthlyData.map(data => ({
      month: monthNames[data._id.month - 1],
      income: data.income,
      expenses: data.expenses
    }));

    res.json({
      success: true,
      data: formattedData
    });

  } catch (error) {
    console.error('Monthly trend error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching monthly trend'
    });
  }
};

// Get complete dashboard data in one call
const getCompleteDashboardData = async (req, res) => {
  try {
    const userId = req.userId;
    const { period = '30' } = req.query;

    // console.log('getCompleteDashboardData - userId:', userId, 'period:', period);

    // Calculate date range based on period - fix date calculation
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999); // End of today
    const startDate = new Date();
    
    switch (period) {
      case '7':
        startDate.setDate(endDate.getUTCDate() - 6); // Include today, so go back 6 days
        break;
      case '30':
        startDate.setDate(endDate.getUTCDate() - 30);
        break;
      case '90':
        startDate.setDate(endDate.getUTCDate() - 90);
        break;
      case '365':
        startDate.setFullYear(endDate.getUTCFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getUTCDate() - 30);
    }
    
    startDate.setHours(0, 0, 0, 0); // Start of the day

    console.log('getCompleteDashboardData - Date range for period', period, ':');
    console.log('Start date:', startDate.toISOString());
    console.log('End date:', endDate.toISOString());

    // Build filter object similar to getTransactions - use the exact same approach
    const filter = { 
      userId: new mongoose.Types.ObjectId(userId),
      date: {
        $gte: startDate,
        $lte: endDate
      }
    };

    // console.log('getCompleteDashboardData - Filter:', filter);

    // Debug: Check what transactions exist for this user
    const allUserTransactions = await Transaction.find({ userId: new mongoose.Types.ObjectId(userId) })
      .sort({ date: -1 })
      .limit(10)
      .lean();
    // console.log('getCompleteDashboardData - All user transactions (last 10):', allUserTransactions.map(t => ({
    //   id: t._id.toString(),
    //   title: t.title,
    //   amount: t.amount,
    //   type: t.type,
    //   date: t.date,
    //   category: t.category
    // })));

    // Debug: Check transactions in the date range
    const transactionsInRange = await Transaction.find(filter).lean();
    // console.log('getCompleteDashboardData - Transactions in date range:', transactionsInRange.length);
    // console.log('getCompleteDashboardData - Sample transactions in range:', transactionsInRange.slice(0, 3).map(t => ({
    //   id: t._id.toString(),
    //   title: t.title,
    //   amount: t.amount,
    //   type: t.type,
    //   date: t.date,
    //   category: t.category
    // })));

    // Debug: Try without date filter to see if that's the issue
    const filterWithoutDate = { userId: new mongoose.Types.ObjectId(userId) };
    const allTransactionsForUser = await Transaction.find(filterWithoutDate).lean();
    // console.log('getCompleteDashboardData - All transactions for user (no date filter):', allTransactionsForUser.length);

    // Use the properly calculated date range
    const testFilter = filter; // Use the same filter that was calculated above
    console.log('getCompleteDashboardData - Using calculated date range filter');

    // Get all data in parallel using the same filter approach as getTransactions
    const [
      statsResult,
      categoryResult,
      trendResult,
      recentTransactionsResult,
      allTransactionsResult
    ] = await Promise.all([
      // Get basic stats - use test filter temporarily
      Transaction.aggregate([
        { $match: testFilter },
        {
          $group: {
            _id: null,
            totalIncome: {
              $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] }
            },
            totalExpenses: {
              $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] }
            },
            totalTransactions: { $sum: 1 },
            incomeEntries: {
              $sum: { $cond: [{ $eq: ['$type', 'income'] }, 1, 0] }
            },
            expenseEntries: {
              $sum: { $cond: [{ $eq: ['$type', 'expense'] }, 1, 0] }
            }
          }
        }
      ]),
      
      // Get category stats for expenses - use test filter
      Transaction.aggregate([
        { 
          $match: { 
            ...testFilter,
            type: 'expense'
          }
        },
        {
          $group: {
            _id: '$category',
            amount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { amount: -1 } }
      ]),
      
      // Get monthly trend - use a longer period for better trend data
      Transaction.aggregate([
        { 
          $match: { 
            userId: new mongoose.Types.ObjectId(userId),
            date: { $gte: new Date(endDate.getUTCFullYear(), endDate.getUTCMonth() - 5, 1) }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' }
            },
            income: {
              $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] }
            },
            expenses: {
              $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] }
            }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),

      // Get recent transactions using the same approach as getTransactions - use test filter
      Transaction.find(testFilter)
        .sort({ date: -1, createdAt: -1 })
        .limit(5)
        .lean(),
      
      // Get all transactions for the period (for bar charts)
      Transaction.find(testFilter)
        .sort({ date: -1, createdAt: -1 })
        .lean()
    ]);

    // console.log('getCompleteDashboardData - Results:');
    // console.log('Stats:', statsResult);
    // console.log('Categories:', categoryResult);
    // console.log('Trend:', trendResult);
    // console.log('Recent transactions:', recentTransactionsResult);

    const [stats] = statsResult;
    const totalIncome = stats?.totalIncome || 0;
    const totalExpenses = stats?.totalExpenses || 0;
    const balance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Math.round(((balance / totalIncome) * 100) * 10) / 10 : 0;
    
    // Calculate average per day
    const daysDiff = Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)));
    const avgPerDay = totalExpenses / daysDiff;

    // Format category breakdown with colors
    const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#ec4899', '#6b7280', '#f97316', '#eab308', '#22c55e'];
    const totalCategoryAmount = categoryResult.reduce((sum, cat) => sum + cat.amount, 0);
    const categoryBreakdown = categoryResult.map((stat, index) => ({
      category: stat._id,
      amount: stat.amount,
      percentage: totalCategoryAmount > 0 ? Math.round((stat.amount / totalCategoryAmount) * 100) : 0,
      color: colors[index % colors.length]
    }));

    // Format monthly trend
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrend = trendResult.map(data => ({
      month: monthNames[data._id.month - 1],
      income: data.income,
      expenses: data.expenses
    }));

    // Format recent transactions - brute force fix: subtract one day
    const formattedRecentTransactions = recentTransactionsResult.map(transaction => {
      const date = new Date(transaction.date);
      // Subtract one day to fix the offset
      date.setUTCDate(date.getUTCDate() - 1);
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const day = String(date.getUTCDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;
      
      return {
        id: transaction._id.toString(),
        description: transaction.title || transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        date: dateString,
        category: transaction.category
      };
    });

    // Format all transactions for bar charts - brute force fix: subtract one day
    const formattedAllTransactions = allTransactionsResult.map(transaction => {
      const date = new Date(transaction.date);
      // Subtract one day to fix the offset
      date.setUTCDate(date.getUTCDate() - 1);
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const day = String(date.getUTCDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;
      
      return {
        id: transaction._id.toString(),
        description: transaction.title || transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        date: dateString,
        category: transaction.category
      };
    });

    console.log('getCompleteDashboardData - All transactions for bar charts:', formattedAllTransactions.length);
    console.log('getCompleteDashboardData - Sample transactions:', formattedAllTransactions.slice(0, 3).map(t => ({
      date: t.date,
      amount: t.amount,
      type: t.type,
      description: t.description
    })));
    
    // Debug: Show original vs formatted dates
    if (allTransactionsResult.length > 0) {
      console.log('getCompleteDashboardData - Date formatting debug:');
      allTransactionsResult.slice(0, 3).forEach((transaction, index) => {
        const originalDate = transaction.date;
        const formattedDate = formattedAllTransactions[index].date;
        console.log(`Transaction ${index + 1}: Original=${originalDate}, Formatted=${formattedDate}`);
      });
    }

    // Get top category
    const topCategory = categoryResult.length > 0 ? {
      name: categoryResult[0]._id,
      amount: categoryResult[0].amount,
      percentage: totalCategoryAmount > 0 ? Math.round((categoryResult[0].amount / totalCategoryAmount) * 100) : 0
    } : null;

    const completeData = {
      totalIncome,
      totalExpenses,
      balance,
      savingsRate,
      topCategory,
      recentTransactions: formattedRecentTransactions,
      allTransactions: formattedAllTransactions, // Add all transactions for bar charts
      monthlyStats: {
        totalTransactions: stats?.totalTransactions || 0,
        incomeEntries: stats?.incomeEntries || 0,
        expenseEntries: stats?.expenseEntries || 0,
        avgPerDay: Math.round(avgPerDay * 100) / 100
      },
      categoryBreakdown,
      monthlyTrend
    };

    res.json({
      success: true,
      data: completeData
    });

  } catch (error) {
    console.error('Complete dashboard data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching complete dashboard data'
    });
  }
};

module.exports = {
  getDashboardStats,
  getCategoryStats,
  getMonthlyTrend,
  getCompleteDashboardData
};