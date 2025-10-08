import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Wallet, LayoutDashboard, Receipt, BarChart3, LogOut } from 'lucide-react';
import { removeAuthToken } from '@/lib/auth';
import { toast } from 'sonner';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleLogout = () => {
    removeAuthToken();
    toast.success('Logged out successfully');
    navigate('/signin');
  };
  
  const isActive = (path: string) => location.pathname === path;
  
  return (
    <nav className="border-b bg-card shadow-card sticky top-0 z-50 backdrop-blur-sm bg-card/95">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-xl text-primary">
          <Wallet className="h-6 w-6" />
          <span>FinanceTrack</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-1">
          <Link to="/dashboard">
            <Button 
              variant={isActive('/dashboard') ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-2"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          <Link to="/transactions">
            <Button 
              variant={isActive('/transactions') ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-2"
            >
              <Receipt className="h-4 w-4" />
              Transactions
            </Button>
          </Link>
          <Link to="/analytics">
            <Button 
              variant={isActive('/analytics') ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Analytics
            </Button>
          </Link>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm"
          onClick={handleLogout}
          className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </nav>
  );
};

export default Navbar;
