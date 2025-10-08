import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  TrendingUp,
  TrendingDown,
  Camera,
  Settings,
  Upload,
  Download,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Wallet } from "lucide-react";
import { useState } from "react";
import AddIncomeModal from "@/components/AddIncomeModal";
import AddExpenseModal from "@/components/AddExpenseModal";
import UploadReceiptModal from "@/components/UploadReceiptModal";
import UploadTransactionModal from "@/components/UploadTransactionModal";
import { storage } from "@/lib/storage";

const navigationItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Transactions", url: "/transactions", icon: Receipt },
  { title: "Settings", url: "/settings", icon: Settings },
];

const actionItems = [
  { title: "Add Income", action: "income", icon: TrendingUp },
  { title: "Add Expense", action: "expense", icon: TrendingDown },
  { title: "Upload Receipt", action: "receipt", icon: Camera },
  { title: "Upload Transaction", action: "upload", icon: Upload },
];

export function AppSidebar() {
  const { open } = useSidebar();
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleActionClick = (action: string) => {
    switch (action) {
      case "income":
        setShowIncomeModal(true);
        break;
      case "expense":
        setShowExpenseModal(true);
        break;
      case "receipt":
        setShowReceiptModal(true);
        break;
      case "upload":
        setShowUploadModal(true);
        break;
      default:
        break;
    }
  };

  const downloadTemplate = () => {
    // Create a CSV template for transactions
    const csvContent = `Date,Type,Category,Description,Amount,Payment Mode
2024-10-07,Income,Salary,Monthly Salary,50000,Bank Transfer
2024-10-07,Expense,Food & Dining,Lunch at Restaurant,500,UPI
2024-10-07,Expense,Transportation,Taxi Fare,200,Cash
2024-10-07,Income,Freelance,Web Development Project,15000,Bank Transfer`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "transaction_template.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUploadClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.pdf';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // Here you would process the uploaded file
        alert(`File "${file.name}" uploaded! Processing feature coming soon...`);
      }
    };
    input.click();
  };

  return (
    <>
      <Sidebar collapsible="none" className="border-r border-border/60 bg-background">
        <SidebarContent>
          {/* Updated Header/Logo section */}
          <div className="flex items-center gap-3 px-4 py-6">
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <Wallet className="h-6 w-6" />
            </div>
            <span
              className="text-xl font-bold"
              style={{ fontFamily: "'Dancing Script', cursive" }}
            >
              ArthikDost
            </span>
          </div>

          {/* Navigation Section */}
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigationItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === "/dashboard"}
                        className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-200 ease-in-out text-muted-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer"
                           
                         
                        
                      >
                        <item.icon className="h-5 w-5 flex-shrink-0" />
                        <span className="min-w-0">{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Quick Actions Section */}
          <SidebarGroup>
            <SidebarGroupLabel>Quick Actions</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {actionItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      onClick={() => handleActionClick(item.action)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-200 ease-in-out text-muted-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer"
                    >
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      <span className="min-w-0">{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>


        </SidebarContent>
      </Sidebar>

      {/* Transaction Modals */}
      <AddIncomeModal 
        open={showIncomeModal} 
        onOpenChange={setShowIncomeModal}
        onSuccess={() => {
          // Clear storage cache to force refresh on any page that shows transactions
          storage.clearAllCache();
        }}
      />
      <AddExpenseModal 
        open={showExpenseModal} 
        onOpenChange={setShowExpenseModal}
        onSuccess={() => {
          // Clear storage cache to force refresh on any page that shows transactions
          storage.clearAllCache();
        }}
      />
      <UploadReceiptModal open={showReceiptModal} onOpenChange={setShowReceiptModal} />
      <UploadTransactionModal 
        open={showUploadModal} 
        onOpenChange={setShowUploadModal}
        onSuccess={() => {
          // Clear storage cache to force refresh on any page that shows transactions
          storage.clearAllCache();
        }}
      />
    </>
  );
}