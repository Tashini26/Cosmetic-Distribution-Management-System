
import React from "react";
import { useAuth } from "@/context/AuthContext";
import { Sidebar, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const previewRole = queryParams.get("preview");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const exitPreview = () => {
    navigate("/login");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1">
          <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center px-4 justify-between">
              <div className="flex items-center gap-2">
                <SidebarTrigger />
                <h1 className="text-xl font-semibold text-primary">
                  Beauty Production Agency
                </h1>
              </div>

              <div className="flex items-center gap-4">
                {previewRole ? (
                  <div className="flex items-center gap-4">
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Eye className="h-3 w-3" /> Preview Mode: <span className="capitalize ml-1">{previewRole}</span>
                    </Badge>
                    <Button onClick={exitPreview} variant="outline" size="sm">
                      Exit Preview
                    </Button>
                  </div>
                ) : user ? (
                  <div className="flex items-center gap-4">
                    <div className="text-sm">
                      <span className="text-muted-foreground mr-2">Logged in as:</span>
                      <span className="font-medium capitalize">{user.role}</span>
                    </div>
                    <Button onClick={handleLogout} variant="outline" size="sm">
                      Logout
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>
          <main className="p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Layout;
