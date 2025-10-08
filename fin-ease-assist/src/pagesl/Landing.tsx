import React from 'react';
import { ArrowRight, Play, Monitor, Star, Trash2, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

function Navigation() {
  return (
    <nav
      className="fixed top-4 inset-x-4 max-w-6xl mx-auto z-50 
                 bg-white/20 backdrop-blur-lg 
                 border border-white/30 
                 rounded-2xl shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <div
          className="text-2xl font-bold text-gray-800"
          style={{ fontFamily: "'Dancing Script', cursive" }}
        >
          ArthikDost
        </div>
        <div className="hidden md:flex items-center md:gap-10 lg:gap-12">
          <a href="#features" className="text-gray-700 font-medium hover:text-gray-900 transition-colors">
            Features
          </a>
          <a href="#benefits" className="text-gray-700 font-medium hover:text-gray-900 transition-colors">
            Insights
          </a>
          <a href="#demo" className="text-gray-700 font-medium hover:text-gray-900 transition-colors">
            Demo
          </a>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/signin"
            className="text-gray-700 font-medium hover:text-gray-900 transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className="bg-gradient-to-r from-purple-600 to-purple-500 text-white px-6 py-2 rounded-lg hover:from-purple-700 hover:to-purple-600 transition-all flex items-center gap-2"
          >
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </nav>
  );
}

function HeroSection() {
  return (
    <section
      className="pt-40 h-screen py-7 px-6 relative overflow-hidden"
      style={{
        backgroundImage: 'url(/background.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col items-start justify-center text-left">
          {/* DECREASED: from text-6xl to text-5xl (and made responsive) */}
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
            Take Control of Your <br /> Finances with Confidence
          </h1>
          {/* DECREASED: Set to text-lg and constrained width for readability */}
          <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-2xl">
            Track income, manage expenses and visualize trends
            <br />
            ArthikDost helps you make smarter financial decisions, effortlessly.
          </p>
          <div className="flex items-center gap-4 justify-start">
            <Link
              to="/signup"
              // DECREASED: from text-lg to text-base
              className="bg-gradient-to-r from-purple-600 to-purple-500 text-white px-8 py-3 rounded-full hover:from-purple-700 hover:to-purple-600 transition-all flex items-center gap-2 text-base font-medium shadow-lg"
            >
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
        
      </div>
    </section>
  );
}

function ProductWalkthrough() {
  return (
    <section className="py-20 px-6 bg-gradient-to-b from-purple-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold mb-6">What is ArthikDost?</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your personal finance assistant that helps you track income, manage
            expenses, extract data from receipts, and understand your financial habits.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start mt-16">
          <div>
            <div className="bg-purple-50 rounded-2xl p-6 mb-8">
              <span className="text-purple-700 font-medium">Expense Tracking</span>
            </div>
            <h3 className="text-4xl font-bold mb-6">Smart Income & Expense Management</h3>
            <p className="text-lg text-gray-600 mb-8">
              Easily record, categorize, and analyze your daily financial activities.
              Let ArthikDost give you a clear snapshot of where your money goes.
            </p>
            <div className="space-y-4">
              <div className="font-semibold text-gray-900 mb-4">KEY FEATURES</div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                <span className="text-gray-700">Add and categorize expenses or income</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                <span className="text-gray-700">Filter transactions by time range</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                <span className="text-gray-700">Visualize spending via charts & graphs</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 text-sm font-semibold text-gray-600">
                    CATEGORY
                  </th>
                  <th className="text-left py-4 text-sm font-semibold text-gray-600">
                    DESCRIPTION
                  </th>
                  <th className="text-right py-4 text-sm font-semibold text-gray-600">
                    AMOUNT
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-6 text-gray-600">Food</td>
                  <td className="py-6">Lunch at Cafe</td>
                  <td className="py-6 text-right font-semibold">₹350</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-6 text-gray-600">Transport</td>
                  <td className="py-6">Cab to Office</td>
                  <td className="py-6 text-right font-semibold">₹180</td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="py-6 text-gray-600">Salary</td>
                  <td className="py-6">Monthly Credit</td>
                  <td className="py-6 text-right font-semibold text-green-600">
                    +₹75,000
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const [currentSlide, setCurrentSlide] = React.useState(0);
  
  const features = [
    {
      title: "Smart Dashboard",
      description: "Get a comprehensive overview of your finances at a glance",
      image: "/garden.jpg",
      color: "from-blue-500 to-cyan-500"
    },
    {
      title: "Receipt Scanner",
      description: "Upload receipts and let AI extract transaction data automatically",
      image: "/hero-bg.jpg", 
      color: "from-green-500 to-emerald-500"
    },
    {
      title: "Expense Analytics",
      description: "Visualize spending patterns with beautiful charts and insights",
      image: "/welcome.jpg",
      color: "from-purple-500 to-pink-500"
    },
    {
      title: "Budget Tracking",
      description: "Set budgets and track your progress with real-time notifications",
      image: "/background.jpg",
      color: "from-orange-500 to-red-500"
    }
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="features" className="py-20 px-6 bg-gradient-to-br from-slate-50 to-blue-50 relative overflow-hidden">
      {/* Floating 3D Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl shadow-2xl transform rotate-12 opacity-60 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full shadow-2xl transform -rotate-12 opacity-50 animate-bounce"></div>
      <div className="absolute bottom-40 left-20 w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-400 rounded-xl shadow-xl transform rotate-45 opacity-70"></div>
      
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center relative z-10">
        <div>
          <h2 className="text-5xl font-bold mb-6 leading-tight">
            Track. Visualize. <span className="text-purple-600 relative">
              Grow.
              <div className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full transform scale-x-0 animate-pulse"></div>
            </span>
          </h2>
          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            ArthikDost helps you stay on top of your finances with smart charts,
            AI-powered receipt scanning, and real-time insights into where your money
            flows every month.
          </p>
          <div className="space-y-6">
            <div className="pb-6 border-b border-gray-200 group hover:border-purple-300 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-3 h-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full shadow-lg"></div>
                <h3 className="text-xl font-semibold group-hover:text-purple-600 transition-colors">Receipt Scanner</h3>
              </div>
              <p className="text-gray-600 pl-6">
                Upload an image or PDF of your receipt, and let ArthikDost automatically
                extract and categorize your expenses.
              </p>
            </div>
            <div className="pb-6 border-b border-gray-200 group hover:border-purple-300 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-3 h-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full shadow-lg"></div>
                <h3 className="text-xl font-semibold group-hover:text-purple-600 transition-colors">Expense Graphs</h3>
              </div>
              <p className="text-gray-600 pl-6">
                Get intuitive charts showing your spending trends by category, date, or
                merchant.
              </p>
            </div>
          </div>
          <Link 
            to="/signup"
            className="mt-8 bg-gradient-to-r from-purple-600 to-purple-500 text-white px-8 py-4 rounded-full hover:from-purple-700 hover:to-purple-600 transition-all flex items-center gap-2 text-lg font-medium shadow-2xl hover:shadow-purple-300/50 transform hover:scale-105 inline-flex"
          >
            Start Tracking <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        {/* Enhanced 3D Carousel */}
        <div className="relative">
          <div className="bg-white rounded-3xl shadow-2xl p-8 transform perspective-1000 hover:shadow-3xl transition-all duration-500 border border-gray-100">
            {/* Carousel Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">App Features</h3>
              <div className="flex gap-2">
                {features.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentSlide 
                        ? 'bg-purple-600 shadow-lg scale-125' 
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Carousel Content */}
            <div className="relative h-80 rounded-2xl overflow-hidden">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 transition-all duration-700 transform ${
                    index === currentSlide 
                      ? 'translate-x-0 opacity-100 scale-100' 
                      : index < currentSlide 
                        ? '-translate-x-full opacity-0 scale-95'
                        : 'translate-x-full opacity-0 scale-95'
                  }`}
                >
                  <div className={`h-full bg-gradient-to-br ${feature.color} rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden`}>
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-20">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -translate-y-16 translate-x-16"></div>
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/20 rounded-full translate-y-12 -translate-x-12"></div>
                    </div>
                    
                    {/* Feature Image */}
                    <div className="relative z-10 mb-4">
                      <div className="w-full h-32 bg-white/20 rounded-xl backdrop-blur-sm border border-white/30 shadow-xl transform hover:scale-105 transition-transform duration-300 flex items-center justify-center">
                        <img 
                          src={feature.image} 
                          alt={feature.title}
                          className="w-full h-full object-cover rounded-xl shadow-inner"
                        />
                      </div>
                    </div>
                    
                    {/* Feature Content */}
                    <div className="relative z-10 text-white">
                      <h4 className="text-2xl font-bold mb-2 drop-shadow-lg">{feature.title}</h4>
                      <p className="text-white/90 leading-relaxed drop-shadow-sm">{feature.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Navigation Arrows */}
            <div className="flex justify-between mt-6">
              <button
                onClick={() => setCurrentSlide(currentSlide === 0 ? features.length - 1 : currentSlide - 1)}
                className="p-3 bg-gray-100 hover:bg-purple-100 rounded-full transition-colors shadow-lg hover:shadow-xl transform hover:scale-110"
              >
                <svg className="w-5 h-5 text-gray-600 hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={() => setCurrentSlide((currentSlide + 1) % features.length)}
                className="p-3 bg-gray-100 hover:bg-purple-100 rounded-full transition-colors shadow-lg hover:shadow-xl transform hover:scale-110"
              >
                <svg className="w-5 h-5 text-gray-600 hover:text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* 3D Shadow Effect */}
          <div className="absolute -bottom-6 -right-6 w-full h-full bg-gradient-to-br from-purple-200 to-purple-300 rounded-3xl -z-10 blur-sm opacity-50"></div>
        </div>
      </div>
    </section>
  );
}

function BenefitsSection() {
  const [hoveredCard, setHoveredCard] = React.useState(null);

  const benefits = [
    {
      icon: "💡",
      title: "Personalized Insights",
      description: "Receive AI-driven insights on saving opportunities and recurring expenses.",
      color: "from-amber-400 to-orange-500",
      bgColor: "bg-amber-50"
    },
    {
      icon: "📊", 
      title: "Budget Overview",
      description: "View monthly summaries and understand where most of your money goes.",
      color: "from-blue-400 to-indigo-500",
      bgColor: "bg-blue-50"
    },
    {
      icon: "🎯",
      title: "Smart Categorization", 
      description: "Automatically group transactions into relevant categories to save your time.",
      color: "from-purple-400 to-pink-500",
      bgColor: "bg-purple-50"
    }
  ];

  return (
    <section id="benefits" className="py-20 px-6 bg-gradient-to-br from-white via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Floating 3D Money Elements */}
      <div className="absolute top-20 right-10 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl shadow-2xl transform rotate-12 opacity-30 animate-pulse">
        <div className="w-full h-full flex items-center justify-center text-2xl">₹</div>
      </div>
      <div className="absolute bottom-20 left-10 w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full shadow-2xl transform -rotate-12 opacity-40 animate-bounce">
        <div className="w-full h-full flex items-center justify-center text-xl text-white">💰</div>
      </div>
      <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl shadow-xl transform rotate-45 opacity-20 animate-spin" style={{animationDuration: '8s'}}></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16">
          <h2 className="text-6xl font-bold mb-6 leading-tight">
            Make Every <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 relative">
              Rupee
              <div className="absolute -bottom-2 left-0 w-full h-2 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full transform scale-x-110 -z-10"></div>
            </span> Count
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            ArthikDost gives you clarity on how you spend and where to optimize.
            Discover insights that help you plan, save, and invest smarter with our AI-powered analysis.
          </p>
        </div>

        {/* Enhanced Benefits Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              className={`${benefit.bgColor} rounded-3xl p-8 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 cursor-pointer group shadow-xl hover:shadow-2xl border border-white/50`}
              style={{
                boxShadow: hoveredCard === index 
                  ? '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.5)' 
                  : '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
              }}
            >
              {/* 3D Icon Container */}
              <div className={`w-20 h-20 bg-gradient-to-br ${benefit.color} rounded-2xl shadow-2xl mb-6 flex items-center justify-center text-3xl transform group-hover:rotate-12 transition-transform duration-500 relative`}>
                <div className="absolute inset-0 bg-white/20 rounded-2xl backdrop-blur-sm"></div>
                <span className="relative z-10 drop-shadow-lg">{benefit.icon}</span>
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold mb-4 text-gray-800 group-hover:text-purple-700 transition-colors">
                {benefit.title}
              </h3>
              <p className="text-gray-600 leading-relaxed text-lg">
                {benefit.description}
              </p>

              {/* Hover Effect Border */}
              <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${benefit.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 -z-10`}></div>
            </div>
          ))}
        </div>

        {/* Enhanced Visual Dashboard Mockup */}
        <div className="relative">
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100 transform perspective-1000 hover:shadow-3xl transition-all duration-500">
            {/* Dashboard Header */}
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-3xl font-bold text-gray-800">Your Financial Dashboard</h3>
              <div className="flex gap-3">
                <div className="w-4 h-4 bg-red-400 rounded-full shadow-sm"></div>
                <div className="w-4 h-4 bg-yellow-400 rounded-full shadow-sm"></div>
                <div className="w-4 h-4 bg-green-400 rounded-full shadow-sm"></div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-transform">
                <div className="text-3xl mb-2">💰</div>
                <div className="text-2xl font-bold">₹45,230</div>
                <div className="text-green-100">Total Income</div>
              </div>
              <div className="bg-gradient-to-br from-red-400 to-pink-500 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-transform">
                <div className="text-3xl mb-2">💸</div>
                <div className="text-2xl font-bold">₹32,180</div>
                <div className="text-red-100">Total Expenses</div>
              </div>
              <div className="bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl p-6 text-white shadow-xl transform hover:scale-105 transition-transform">
                <div className="text-3xl mb-2">🎯</div>
                <div className="text-2xl font-bold">₹13,050</div>
                <div className="text-blue-100">Savings</div>
              </div>
            </div>

            {/* Chart Visualization */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-6 shadow-inner">
              <h4 className="text-xl font-semibold mb-4 text-gray-700">Spending Breakdown</h4>
              <div className="flex items-end gap-4 h-32">
                {[60, 80, 45, 90, 35, 70, 55].map((height, i) => (
                  <div
                    key={i}
                    className={`bg-gradient-to-t from-purple-500 to-purple-300 rounded-t-lg shadow-lg hover:from-purple-600 hover:to-purple-400 transition-all duration-300 cursor-pointer flex-1`}
                    style={{ height: `${height}%` }}
                  ></div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-sm text-gray-500">
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
              </div>
            </div>
          </div>

          {/* Multiple 3D Shadow Layers */}
          <div className="absolute -bottom-8 -right-8 w-full h-full bg-gradient-to-br from-purple-200 to-pink-200 rounded-3xl -z-10 blur-sm opacity-60"></div>
          <div className="absolute -bottom-12 -right-12 w-full h-full bg-gradient-to-br from-purple-300 to-pink-300 rounded-3xl -z-20 blur-md opacity-30"></div>
        </div>

        {/* Enhanced CTA Section */}
        <div className="text-center mt-16">
          <Link 
            to="/signup"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 text-white px-12 py-5 rounded-full hover:from-purple-700 hover:via-pink-600 hover:to-purple-700 transition-all text-xl font-medium shadow-2xl hover:shadow-purple-300/50 transform hover:scale-105 relative overflow-hidden group"
          >
            <span className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></span>
            <span className="relative z-10">Explore Insights</span>
            <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function DemoSection() {
  const [activeDemo, setActiveDemo] = React.useState(0);

  const demoSteps = [
    {
      title: "Add Transactions",
      description: "Quickly log your income and expenses with smart categorization",
      icon: "➕",
      color: "from-blue-400 to-blue-600"
    },
    {
      title: "Upload Receipts", 
      description: "Scan receipts with AI to automatically extract transaction data",
      icon: "📄",
      color: "from-green-400 to-green-600"
    },
    {
      title: "View Analytics",
      description: "Get instant insights with beautiful charts and spending analysis",
      icon: "📊",
      color: "from-purple-400 to-purple-600"
    }
  ];

  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveDemo((prev) => (prev + 1) % demoSteps.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="demo" className="py-20 px-6 bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-purple-200 to-purple-300 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-24 h-24 bg-gradient-to-br from-blue-200 to-blue-300 rounded-xl opacity-30 animate-bounce"></div>
        <div className="absolute top-1/2 left-1/4 w-20 h-20 bg-gradient-to-br from-pink-200 to-pink-300 rounded-2xl opacity-25 transform rotate-45"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-6xl font-bold mb-6">
            Try <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">ArthikDost</span> Now
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Add income or expenses, upload a receipt, and instantly visualize your
            financial summary — no sign-up required. Experience the power of AI-driven financial management.
          </p>
        </div>

        {/* Interactive Demo Steps */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {demoSteps.map((step, index) => (
            <div
              key={index}
              onClick={() => setActiveDemo(index)}
              className={`group cursor-pointer transform transition-all duration-500 ${
                activeDemo === index 
                  ? 'scale-105 -translate-y-2' 
                  : 'hover:scale-102 hover:-translate-y-1'
              }`}
            >
              <div className={`bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 border-2 ${
                activeDemo === index 
                  ? 'border-purple-300 shadow-purple-200/50' 
                  : 'border-gray-100 hover:border-purple-200'
              }`}>
                {/* Icon */}
                <div className={`w-20 h-20 bg-gradient-to-br ${step.color} rounded-2xl shadow-2xl mb-6 flex items-center justify-center text-3xl transform group-hover:rotate-6 transition-all duration-500 relative`}>
                  <div className="absolute inset-0 bg-white/20 rounded-2xl backdrop-blur-sm"></div>
                  <span className="relative z-10 drop-shadow-lg">{step.icon}</span>
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold mb-4 text-gray-800 group-hover:text-purple-700 transition-colors">
                  {step.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {step.description}
                </p>

                {/* Active Indicator */}
                {activeDemo === index && (
                  <div className="mt-4 w-full h-1 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"></div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Live Demo Preview */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100 relative overflow-hidden">
          {/* Demo Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-3xl font-bold text-gray-800 mb-2">Live Demo Preview</h3>
              <p className="text-gray-600">Step {activeDemo + 1}: {demoSteps[activeDemo].title}</p>
            </div>
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            </div>
          </div>

          {/* Demo Content Based on Active Step */}
          <div className="h-64 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-6 flex items-center justify-center relative overflow-hidden">
            {activeDemo === 0 && (
              <div className="text-center">
                <div className="text-6xl mb-4 animate-bounce">➕</div>
                <p className="text-xl text-gray-700 font-medium">Add Your First Transaction</p>
                <p className="text-gray-500 mt-2">Quick and intuitive transaction entry</p>
              </div>
            )}
            {activeDemo === 1 && (
              <div className="text-center">
                <div className="text-6xl mb-4 animate-pulse">📄</div>
                <p className="text-xl text-gray-700 font-medium">Upload & Scan Receipts</p>
                <p className="text-gray-500 mt-2">AI extracts data automatically</p>
              </div>
            )}
            {activeDemo === 2 && (
              <div className="text-center">
                <div className="text-6xl mb-4 animate-spin" style={{animationDuration: '3s'}}>📊</div>
                <p className="text-xl text-gray-700 font-medium">Beautiful Analytics</p>
                <p className="text-gray-500 mt-2">Instant insights and visualizations</p>
              </div>
            )}
            
            {/* Animated Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-400 rounded-full -translate-y-16 translate-x-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-400 rounded-full translate-y-12 -translate-x-12"></div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="flex gap-2 mt-6">
            {demoSteps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full flex-1 transition-all duration-500 ${
                  index === activeDemo 
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500' 
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4">
            <Link
              to="/signup"
              className="group bg-gradient-to-r from-purple-600 via-blue-500 to-purple-600 text-white px-10 py-4 rounded-full hover:from-purple-700 hover:via-blue-600 hover:to-purple-700 transition-all flex items-center gap-3 text-lg font-medium shadow-2xl hover:shadow-purple-300/50 transform hover:scale-105 relative overflow-hidden"
            >
              <span className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></span>
              <span className="relative z-10">Start Free Trial</span>
              <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative bg-gray-900 text-white overflow-hidden min-h-[400px] flex flex-col">
      <div
        className="absolute inset-0 z-0 bg-no-repeat bg-center bg-cover opacity-50"
        style={{ backgroundImage: "url('/teams2.png')" }}
      ></div>
      <div className="max-w-7xl mx-auto px-8 py-12 relative z-10 flex items-start justify-between w-full h-full">
        <div className="ml-auto w-full flex flex-col items-end">
          <div className="flex gap-8 mt-2">
            <a
              href="https://twitter.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white text-lg font-semibold hover:underline"
            >
              Twitter
            </a>
            <a
              href="https://github.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white text-lg font-semibold hover:underline"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white text-lg font-semibold hover:underline"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <HeroSection />
      <ProductWalkthrough />
      <FeaturesSection />
      <BenefitsSection />
      <DemoSection />
      <Footer />
    </div>
  );
}

export default Landing;
