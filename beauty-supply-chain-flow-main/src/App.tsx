
import React, { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { CartProvider } from "@/context/CartContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/Layout";
import Preloader from "@/components/Preloader";

// Pages
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Products from "@/pages/Products";
import Orders from "@/pages/Orders";
import Deliveries from "@/pages/Deliveries";
import Schedule from "@/pages/Schedule";
import NotFound from "@/pages/NotFound";
import Index from "@/pages/Index";
import ProductDetails from "@/pages/ProductDetails";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Signup from "@/pages/Signup";
import CustomerOrders from "./pages/CustomerOrders";


// Create a new QueryClient instance
const queryClient = new QueryClient();

function App() {
  const [loading, setLoading] = useState(true);

  // Simulate checking if the site is ready
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500); // Allow a little extra time after preloader animation

    return () => clearTimeout(timer);
  }, []);

  const handleLoadingComplete = () => {
    // This can be used for any actions needed after preloader completes
    console.log("Loading complete");
  };

  return (
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <DataProvider>
              <CartProvider>
                <Toaster />
                <Sonner />
                {loading && <Preloader onLoadingComplete={handleLoadingComplete} />}
                <BrowserRouter>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/" element={<Index />} />
                    <Route path="/product/:productId" element={<ProductDetails />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    
                    {/* Dashboard route accessible by all staff roles */}
                    <Route
                      path="/customer-orders"
                      element={
                        <ProtectedRoute allowedRoles={["customer"]}>
                          <Layout>
                            <CustomerOrders />
                          </Layout>
                        </ProtectedRoute>
                      }
                       />

                    <Route 
                      path="/dashboard" 
                      element={
                        <ProtectedRoute allowedRoles={["manager", "supervisor", "driver"]}>
                          <Layout>
                            <Dashboard />
                          </Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path="/products" 
                      element={
                        <ProtectedRoute allowedRoles={["manager"]}>
                          <Layout>
                            <Products />
                          </Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path="/orders" 
                      element={
                        <ProtectedRoute allowedRoles={["manager", "supervisor"]}>
                          <Layout>
                            <Orders />
                          </Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path="/deliveries" 
                      element={
                        <ProtectedRoute allowedRoles={["driver"]}>
                          <Layout>
                            <Deliveries />
                          </Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path="/schedule" 
                      element={
                        <ProtectedRoute allowedRoles={["supervisor"]}>
                          <Layout>
                            <Schedule />
                          </Layout>
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </BrowserRouter>
              </CartProvider>
            </DataProvider>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </React.StrictMode>
  );
}

export default App;
