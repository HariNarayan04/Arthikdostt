import { ReactNode, useState, useEffect } from "react";
import { AppSidebar } from "./AppSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { storage } from "@/lib/storage";

interface DashboardLayoutProps {
  children: ReactNode;
}

import { useNavigate } from "react-router-dom";

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState<string>("user@example.com");

  // Function to fetch user email from localStorage first, then API fallback
  const fetchUserEmail = async () => {
    try {
      // First, try to get email from localStorage
      const storedProfile = storage.getUserProfile();
      if (storedProfile?.email) {
        setUserEmail(storedProfile.email);
        return;
      }

      // Fallback: fetch from API
      const token = storage.getAuthToken();
      if (!token) {
        console.log("No auth token found");
        return;
      }

      const response = await fetch('/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        const email = result.data?.user?.email || result.data?.email || result.email;
        if (email) {
          setUserEmail(email);
          // Update localStorage with fresh data
          storage.updateUserProfile({ email } as any);
        }
      }
    } catch (error) {
      console.error("Error fetching user email:", error);
      // Keep the default email if both localStorage and API fail
    }
  };

  const handleSignOut = () => {
    // Clear auth token and user session
    storage.removeAuthToken();
    storage.removeUserProfile();
    // Also clear the old auth token key for compatibility
    localStorage.removeItem("auth-token");
    localStorage.removeItem("authToken");
    navigate("/signin");
  };

  // Load user email on component mount
  useEffect(() => {
    fetchUserEmail();
  }, []);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background" style={{ backgroundColor: "rgb(253, 249, 242)" }}>
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b border-border bg-card flex items-center px-6 gap-4">
            <SidebarTrigger className="-ml-2" />
            <Input
              placeholder="Search transactions..."
              className="max-w-md bg-muted border-0"
            />
            <div className="ml-auto flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-3 border-b border-border">
                    <p className="text-sm font-medium">Account</p>
                    <p className="text-xs text-muted-foreground">{userEmail}</p>
                  </div>
                  <DropdownMenuItem onSelect={() => navigate("/settings")}>Settings</DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleSignOut}>Sign Out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
