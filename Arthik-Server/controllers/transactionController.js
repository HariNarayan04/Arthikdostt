const Transaction = require('../models/transactionSchema');
const mongoose = require('mongoose');
const XLSX = require('xlsx');
const csv = require('csv-parser');
const { Readable } = require('stream');
const pdfParse = require('pdf-parse');

// Get all transactions for the logged-in user
const getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, category, startDate, endDate, month, year } = req.query;
    
    // Build filter object
    const filter = { userId: req.userId };
    
    // Filter by type
    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }
    
    // Filter by category
    if (category) {
      filter.category = category;
    }
    
    // Date filtering
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else if (month && year) {
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0);
      filter.date = {
        $gte: startOfMonth,
        $lte: endOfMonth
      };
    } else if (year) {
      const startOfYear = new Date(year, 0, 1);
      const endOfYear = new Date(year, 11, 31);
      filter.date = {
        $gte: startOfYear,
        $lte: endOfYear
      };
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get transactions with pagination
    const transactions = await Transaction.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Get total count for pagination
    const totalTransactions = await Transaction.countDocuments(filter);
    const totalPages = Math.ceil(totalTransactions / parseInt(limit));

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalTransactions,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching transactions'
    });
  }
};

// Create new transaction
const createTransaction = async (req, res) => {
  try {
    const { date, title, category, type, amount } = req.body;

    // Normalize and validate inputs: schema now uses 'title'
    const finalTitle = (title ?? description ?? '').toString().trim();
    const parsedAmount = parseFloat(amount);

    if (!finalTitle || !category || !type || isNaN(parsedAmount)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title (or description), category, type, amount'
      });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be either "income" or "expense"'
      });
    }

    if (!isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a number greater than 0'
      });
    }

    // Create transaction. Set both 'title' and 'description' to be compatible with either schema variant
    const transaction = new Transaction({
      userId: req.userId,
      date: date ? new Date(date) : new Date(),
      title: finalTitle,
      category,
      type,
      amount: parsedAmount
    });

    await transaction.save();

    return res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: { transaction }
    });

  } catch (error) {
    console.error('Create transaction error:', error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while creating transaction'
    });
  }
};

// Update transaction
const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, description, title, category, type, amount } = req.body;

    // Validate ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID'
      });
    }

    // Find transaction
    const transaction = await Transaction.findOne({ _id: id, userId: req.userId });
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Update fields to match schema (uses 'title')
    if (date) {
      const newDate = new Date(date);
      if (!isNaN(newDate.getTime())) transaction.date = newDate;
    }

    if (title || description) {
      const finalTitle = (title ?? description ?? '').toString().trim();
      if (finalTitle) transaction.title = finalTitle;
    }

    if (category) transaction.category = category;

    if (type && ['income', 'expense'].includes(type)) transaction.type = type;

    if (amount !== undefined) {
      const parsedAmount = parseFloat(amount);
      if (isFinite(parsedAmount) && parsedAmount > 0) {
        transaction.amount = parsedAmount;
      } else {
        return res.status(400).json({
          success: false,
          message: 'Amount must be a number greater than 0'
        });
      }
    }

    await transaction.save();

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: { transaction }
    });

  } catch (error) {
    console.error('Update transaction error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating transaction'
    });
  }
};

// Delete transaction
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID'
      });
    }

    // Find and delete transaction
    const transaction = await Transaction.findOneAndDelete({ _id: id, userId: req.userId });
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });

  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting transaction'
    });
  }
};

// Bulk create transactions (for CSV/Excel/PDF file upload)
const bulkCreateTransactions = async (req, res) => {
  try {
    // Check if file is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV, Excel, or PDF file'
      });
    }

    const fileExtension = req.file.originalname.split('.').pop()?.toLowerCase();
    console.log('File extension detected:', fileExtension);
    console.log('File size:', req.file.size, 'bytes');
    let rawData = [];

    if (fileExtension === 'csv') {
      console.log('Parsing CSV file...');
      // Parse CSV file
      rawData = await parseCSVFile(req.file.buffer);
    } else if (['xlsx', 'xls'].includes(fileExtension)) {
      console.log('Parsing Excel file...');
      // Parse Excel file
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    } else if (fileExtension === 'pdf') {
      console.log('Parsing PDF file...');
      // Parse PDF file
      rawData = await parsePDFFile(req.file.buffer);
    } else {
      console.log('Unsupported file type:', fileExtension);
      return res.status(400).json({
        success: false,
        message: 'Only CSV, Excel, and PDF files are supported'
      });
    }
    
    console.log('Parsed data rows:', rawData.length);
    
    // Skip header row and validate data
    if (rawData.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'File must contain at least one data row (excluding header)'
      });
    }

    const dataRows = rawData.slice(1); // Skip header row
    const transactions = [];
    const errors = [];

    // Process each row
    dataRows.forEach((row, index) => {
      try {
        const [title, amount, category, date] = row;
        
        // Validate required fields
        if (!title || !amount || !category) {
          errors.push(`Row ${index + 2}: Missing required fields (Title, Amount, Category)`);
          return;
        }

        // Parse amount and determine type
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount === 0) {
          errors.push(`Row ${index + 2}: Invalid amount value`);
          return;
        }

        // Determine type based on amount sign
        const type = parsedAmount > 0 ? 'income' : 'expense';
        const absoluteAmount = Math.abs(parsedAmount);

        // Parse date
        let transactionDate;
        if (date) {
          // Handle Excel date serial numbers or date strings
          if (typeof date === 'number') {
            // Excel date serial number
            transactionDate = new Date((date - 25569) * 86400 * 1000);
          } else if (typeof date === 'string') {
            transactionDate = new Date(date);
          } else if (date instanceof Date) {
            transactionDate = date;
          } else {
            transactionDate = new Date();
          }
        } else {
          transactionDate = new Date();
        }

        // Validate date
        if (isNaN(transactionDate.getTime())) {
          transactionDate = new Date();
        }

        transactions.push({
          userId: req.userId,
          title: title.toString().trim(),
          category: category.toString().trim(),
          type: type,
          amount: absoluteAmount,
          date: transactionDate
        });

      } catch (rowError) {
        errors.push(`Row ${index + 2}: ${rowError.message}`);
      }
    });

    if (transactions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid transactions found in the file',
        errors: errors
      });
    }

    // Insert transactions into database
    const createdTransactions = await Transaction.insertMany(transactions, {
      ordered: false // Continue inserting even if some fail
    });

    res.status(201).json({
      success: true,
      message: `${createdTransactions.length} transactions created successfully${errors.length > 0 ? `, ${errors.length} rows had errors` : ''}`,
      data: { 
        transactions: createdTransactions,
        created: createdTransactions.length,
        errors: errors.length > 0 ? errors : undefined
      }
    });

  } catch (error) {
    console.error('Bulk create transactions error:', error);
    
    if (error.name === 'BulkWriteError') {
      const successCount = error.result.insertedCount || 0;
      const failureCount = error.writeErrors?.length || 0;
      
      return res.status(207).json({
        success: true,
        message: `${successCount} transactions created, ${failureCount} failed`,
        data: {
          created: successCount,
          failed: failureCount,
          errors: error.writeErrors
        }
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while processing file'
    });
  }
};

// Helper function to parse CSV file
const parseCSVFile = (buffer) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(buffer.toString());
    
    stream
      .pipe(csv({ headers: false }))
      .on('data', (data) => {
        // Convert object to array maintaining order
        const row = Object.values(data);
        results.push(row);
      })
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

// Helper function to parse PDF file
const parsePDFFile = async (buffer) => {
  try {
    console.log('Starting PDF parsing...');
    const data = await pdfParse(buffer);
    const text = data.text;
    console.log('PDF text length:', text.length);
    console.log('First 500 characters:', text.substring(0, 500));
    
    // Split text into lines and filter out empty lines
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    console.log('Number of non-empty lines:', lines.length);
    
    // First, try to find structured data (CSV-like format in PDF)
    const structuredResults = [];
    let headerFound = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Look for header row (contains Title, Amount, Category, Date)
      if (!headerFound && (
        line.toLowerCase().includes('title') && 
        line.toLowerCase().includes('amount') && 
        line.toLowerCase().includes('category')
      )) {
        headerFound = true;
        console.log('Header found:', line);
        // Parse header row
        const headerRow = parseTableRow(line);
        if (headerRow.length >= 3) {
          structuredResults.push(headerRow);
        }
        continue;
      }
      
      // If header found, try to parse data rows
      if (headerFound) {
        const row = parseTableRow(line);
        if (row.length >= 3 && row[0] && row[1] && row[2]) {
          // Validate if this looks like a transaction row
          const amount = parseFloat(row[1]);
          if (!isNaN(amount) && amount !== 0) {
            console.log('Valid transaction row found:', row);
            structuredResults.push(row);
          }
        }
      }
    }
    
    // If we found structured data, return it
    if (structuredResults.length > 1) {
      console.log('Structured data found:', structuredResults.length, 'rows');
      return structuredResults;
    }
    
    // If no structured data found, try to extract transactions from text
    console.log('No structured data found, trying to extract from unstructured text...');
    const unstructuredResults = extractTransactionsFromText(lines);
    console.log('Unstructured extraction results:', unstructuredResults.length, 'rows');
    return unstructuredResults;
    
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file: ' + error.message);
  }
};

// Helper function to parse a table row from text
const parseTableRow = (line) => {
  // Try different delimiters: comma, tab, multiple spaces
  let parts = [];
  
  if (line.includes('\t')) {
    parts = line.split('\t');
  } else if (line.includes(',')) {
    parts = line.split(',');
  } else {
    // Split by multiple spaces
    parts = line.split(/\s{2,}/);
  }
  
  return parts.map(part => part.trim()).filter(part => part.length > 0);
};

// Helper function to extract transactions from unstructured text
const extractTransactionsFromText = (lines) => {
  const results = [['Title', 'Amount', 'Category', 'Date']]; // Header
  const transactions = [];
  
  console.log('Extracting transactions from unstructured text...');
  
  // Look for patterns that might indicate transactions
  for (const line of lines) {
    // Look for lines with numbers (potential amounts)
    const amountMatch = line.match(/([+-]?\d+\.?\d*)/);
    if (amountMatch) {
      const amount = parseFloat(amountMatch[1]);
      if (Math.abs(amount) > 0) {
        console.log('Found potential transaction line:', line);
        // Try to extract other information from the line
        const parts = line.split(/\s+/);
        const amountIndex = parts.findIndex(part => part.includes(amountMatch[1]));
        
        if (amountIndex > 0) {
          const title = parts.slice(0, amountIndex).join(' ').trim();
          const category = parts.slice(amountIndex + 1).join(' ').trim() || 'Other';
          
          if (title.length > 0) {
            console.log('Extracted transaction:', [title, amount, category]);
            transactions.push([title, amount, category, new Date().toISOString().split('T')[0]]);
          }
        }
      }
    }
  }
  
  console.log('Total transactions extracted:', transactions.length);
  return results.concat(transactions);
};

// Get transaction statistics
const getStatistics = async (req, res) => {
  try {
    const { month, year } = req.query;
    
    // Build date filter
    let dateFilter = {};
    if (month && year) {
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0);
      dateFilter = {
        date: { $gte: startOfMonth, $lte: endOfMonth }
      };
    } else if (year) {
      const startOfYear = new Date(year, 0, 1);
      const endOfYear = new Date(year, 11, 31);
      dateFilter = {
        date: { $gte: startOfYear, $lte: endOfYear }
      };
    }

    // Aggregate statistics
    const stats = await Transaction.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.userId), ...dateFilter } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Format response
    const result = {
      totalIncome: 0,
      totalExpense: 0,
      incomeCount: 0,
      expenseCount: 0,
      netAmount: 0
    };

    stats.forEach(stat => {
      if (stat._id === 'income') {
        result.totalIncome = stat.total;
        result.incomeCount = stat.count;
      } else if (stat._id === 'expense') {
        result.totalExpense = stat.total;
        result.expenseCount = stat.count;
      }
    });

    result.netAmount = result.totalIncome - result.totalExpense;

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  bulkCreateTransactions,
  getStatistics
};
