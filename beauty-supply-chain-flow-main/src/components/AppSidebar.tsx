
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { 
  Package, 
  ShoppingCart, 
  Truck, 
  User, 
  Calendar,
  EyeIcon,
  LayoutDashboard
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const managerMenuItems = [
  { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { title: "Products", path: "/products", icon: Package },
  { title: "Orders", path: "/orders", icon: ShoppingCart },
];

const supervisorMenuItems = [
  { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { title: "Orders", path: "/orders", icon: ShoppingCart },
  { title: "Schedule", path: "/schedule", icon: Calendar },
];

const driverMenuItems = [
  { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { title: "Deliveries", path: "/deliveries", icon: Truck },
];

export const AppSidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  // Get preview role from query parameter
  const queryParams = new URLSearchParams(location.search);
  const previewRole = queryParams.get("preview");
  
  // Determine which menu items to show based on user role or preview role
  let menuItems;
  let roleLabel = user?.role || "Navigation";
  
  if (previewRole) {
    switch (previewRole) {
      case "manager":
        menuItems = managerMenuItems;
        roleLabel = "Manager (Preview)";
        break;
      case "supervisor":
        menuItems = supervisorMenuItems;
        roleLabel = "Supervisor (Preview)";
        break;
      case "driver":
        menuItems = driverMenuItems;
        roleLabel = "Driver (Preview)";
        break;
      default:
        menuItems = [];
    }
  } else {
    switch (user?.role) {
      case "manager":
        menuItems = managerMenuItems;
        break;
      case "supervisor":
        menuItems = supervisorMenuItems;
        break;
      case "driver":
        menuItems = driverMenuItems;
        break;
      default:
        menuItems = [];
    }
  }

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between">
            <span className="capitalize">{roleLabel}</span>
            {previewRole && (
              <Badge variant="outline" className="flex items-center gap-1">
                <EyeIcon className="h-3 w-3" /> Preview Mode
              </Badge>
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location.pathname === item.path}
                  >
                    <Link to={previewRole ? `${item.path}?preview=${previewRole}` : item.path} className="flex items-center">
                      <item.icon className="h-5 w-5 mr-2" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};
