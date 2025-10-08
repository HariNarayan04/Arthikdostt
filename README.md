# 💰 ArthikDost - Personal Finance Management System

ArthikDost is a comprehensive personal finance management application that helps users track their income, expenses, and financial goals with an intuitive interface and powerful analytics.

![ArthikDost](https://github.com/HariNarayan04/Arthikdostt/blob/main/ScreenShots/Screenshot%202025-10-08%20at%208.39.26%E2%80%AFAM.png)
![ArthikDost](https://github.com/HariNarayan04/Arthikdostt/blob/main/ScreenShots/Screenshot%202025-10-08%20at%208.39.50%E2%80%AFAM.png)
![ArthikDost](https://github.com/HariNarayan04/Arthikdostt/blob/main/ScreenShots/Screenshot%202025-10-08%20at%208.40.35%E2%80%AFAM.png)
![ArthikDost](https://github.com/HariNarayan04/Arthikdostt/blob/main/ScreenShots/Screenshot%202025-10-08%20at%208.42.17%E2%80%AFAM.png)

## 🚀 Features

### 📊 **Dashboard & Analytics**
- **Real-time Financial Overview**: Get instant insights into your financial health
- **Interactive Charts**: Visualize spending patterns, income trends, and category-wise breakdowns
- **Monthly/Yearly Reports**: Comprehensive financial reports with detailed analytics

### 💳 **Transaction Management**
- **Add Transactions**: Manual entry of income and expenses with categories
- **Bulk Upload**: Import transactions from Excel, CSV, or PDF files
- **Smart Categorization**: Automatic categorization of transactions
- **Transaction History**: Complete transaction history with search and filtering
- **Receipt Management**: Upload and store receipts for transactions

### 📁 **File Upload Support**
- **Excel Files** (`.xlsx`, `.xls`): Structured data with headers
- **CSV Files** (`.csv`): Comma-separated transaction data
- **PDF Files** (`.pdf`): Both structured tables and unstructured text extraction
- **Template Download**: Pre-formatted Excel template for easy data entry

### 🔐 **Security & Authentication**
- **JWT Authentication**: Secure user authentication and session management
- **Password Encryption**: Bcrypt hashing for secure password storage
- **Protected Routes**: Role-based access control
- **Data Privacy**: User data isolation and security

## 🏗️ Architecture

### **Frontend (React + TypeScript)**
- **Framework**: React 18 with TypeScript
- **UI Library**: Radix UI components with Tailwind CSS
- **State Management**: React Query for server state
- **Routing**: React Router DOM
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation

### **Backend (Node.js + Express)**
- **Runtime**: Node.js with Express.js framework
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with bcrypt
- **File Processing**: Support for Excel, CSV, and PDF parsing
- **API**: RESTful API with comprehensive error handling

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone https://github.com/HariNarayan04/Arthikdostt.git
cd ArthikDost
```

### 2. Backend Setup
```bash
cd Arthikdostt/Arthik-Server

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure environment variables
# Edit .env file with your MongoDB URI and JWT secret
```

**Environment Variables (.env)**
```env
MONGODB_URI=mongodb://localhost:27017/ArthikDost
JWT_SECRET=your-super-secret-jwt-key
PORT=3001
NODE_ENV=development
```

### 3. Frontend Setup
```bash
cd ../fin-ease-assist

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Configure API URL
# Edit .env.local file
```

**Frontend Environment Variables (.env.local)**
```env
VITE_API_URL=http://localhost:3001/api
```

### 4. Start the Application

**Start Backend Server**
```bash
cd Arthikdostt/Arthik-Server
npm run dev
```

**Start Frontend Development Server**
```bash
cd Arthikdostt/fin-ease-assist
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/api/health

## 📁 Project Structure

```
ArthikDost/
├── Arthikdostt/
│   ├── Arthik-Server/                 # Backend API
│   │   ├── controllers/               # Route controllers
│   │   │   ├── authController.js      # Authentication logic
│   │   │   ├── dashboardController.js # Dashboard analytics
│   │   │   └── transactionController.js # Transaction management
│   │   ├── middleware/                # Custom middleware
│   │   │   └── authMiddleware.js      # JWT authentication
│   │   ├── models/                    # Database schemas
│   │   │   ├── authSchema.js          # User schema
│   │   │   └── transactionSchema.js   # Transaction schema
│   │   ├── routes/                    # API routes
│   │   │   ├── authRoutes.js          # Authentication routes
│   │   │   ├── dashboardRoutes.js     # Dashboard routes
│   │   │   └── transactionRoutes.js   # Transaction routes
│   │   ├── app.js                     # Express app configuration
│   │   ├── server.js                  # Server entry point
│   │   └── package.json               # Backend dependencies
│   │
│   └── fin-ease-assist/               # Frontend React App
│       ├── src/
│       │   ├── components/            # React components
│       │   │   ├── ui/                # Reusable UI components
│       │   │   ├── layout/            # Layout components
│       │   │   ├── UploadTransactionModal.tsx
│       │   │   └── UploadReceiptModal.tsx
│       │   ├── pages/                 # Page components
│       │   │   ├── Dashboard.tsx      # Main dashboard
│       │   │   ├── Transactions.tsx   # Transaction management
│       │   │   ├── Analytics.tsx      # Analytics page
│       │   │   └── Settings.tsx       # User settings
│       │   ├── lib/                   # Utility libraries
│       │   │   ├── api.ts             # API client
│       │   │   ├── auth.ts            # Authentication utilities
│       │   │   └── utils.ts           # Helper functions
│       │   └── hooks/                 # Custom React hooks
│       ├── public/                    # Static assets
│       ├── package.json               # Frontend dependencies
│       └── vite.config.ts             # Vite configuration
│
└── README.md                          # Project documentation
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Token verification

### Transactions
- `GET /api/transactions` - Get user transactions (with pagination and filters)
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `POST /api/transactions/bulk` - Bulk upload transactions (Excel/CSV/PDF)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/category-stats` - Get category-wise statistics
- `GET /api/dashboard/monthly-trend` - Get monthly trends

### User Management
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile

## 📊 File Upload Formats

### Excel Template Format
| Title | Amount | Category | Date |
|-------|--------|----------|------|
| Monthly Salary | 50000 | Salary | 2024-01-01 |
| Lunch at Restaurant | -500 | Food & Dining | 2024-01-02 |
| Taxi Fare | -200 | Transportation | 2024-01-03 |

### CSV Format
```csv
Title,Amount,Category,Date
Monthly Salary,50000,Salary,2024-01-01
Lunch at Restaurant,-500,Food & Dining,2024-01-02
```

### PDF Format
- **Structured**: Tables with headers (Title, Amount, Category, Date)
- **Unstructured**: Text with amounts and descriptions

**Note**: Use positive amounts for income and negative amounts for expenses.

### Available Scripts

**Backend**
```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm test           # Run tests (to be implemented)
```

**Frontend**
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```
## Acknowledgments

- **Radix UI** for accessible component primitives
- **Tailwind CSS** for utility-first styling
- **Recharts** for beautiful data visualization
- **MongoDB** for flexible document database
- **Express.js** for robust web framework
