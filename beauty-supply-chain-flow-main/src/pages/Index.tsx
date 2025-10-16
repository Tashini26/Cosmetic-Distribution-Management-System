import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuLink } from "@/components/ui/navigation-menu";
import { ShoppingCart, LogOut, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import axios from "axios";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Index = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { totalItems, addToCart } = useCart();

  const [allProducts, setAllProducts] = useState([]); // Full product list from API
  const [filteredProducts, setFilteredProducts] = useState([]); // Filtered display list
  const [searchCategory, setSearchCategory] = useState("");

  // Fetch all products once on mount
  useEffect(() => {
    axios.get("http://localhost:8000/api/v1/product/")
      .then((response) => {
        setAllProducts(response.data);
        setFilteredProducts(response.data.slice(0, 9)); // Show first 9 featured initially
      })
      .catch((error) => {
        console.error("Failed to load products", error);
      });
  }, []);

  // Live filter products as user types in category input
  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSearchCategory(value);

    if (!value.trim()) {
      // Reset to initial featured when input is empty
      setFilteredProducts(allProducts.slice(0, 9));
      return;
    }

    // Filter products by category substring match (case-insensitive)
    const filtered = allProducts.filter(product =>
      product.category.toLowerCase().includes(value.toLowerCase())
    );

    setFilteredProducts(filtered);
  };

  const handleLogin = () => navigate("/login");
  const handleSignup = () => navigate("/signup");
  const handleLogout = () => {
    logout();
    navigate("/");
  };
  const handleViewProductDetails = (productId: string) => {
    navigate(`/product/${productId}`);
  };
  const handleViewCart = () => {
    navigate("/cart");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Bar */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link to="/" className="text-xl font-semibold text-primary">
                KP DISTRIBUTING AGENCY
              </Link>
            </div>
            <NavigationMenu>
              <NavigationMenuList className="flex gap-6">
                <NavigationMenuItem>
                  <NavigationMenuLink className="text-sm font-medium hover:text-primary" href="#products">
                    Products
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink className="text-sm font-medium hover:text-primary" href="#features">
                    Features
                  </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink className="text-sm font-medium hover:text-primary" href="#about">
                    About Us
                  </NavigationMenuLink>
                </NavigationMenuItem>
                
                <NavigationMenuItem>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleViewCart}
                    className="relative"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full text-xs w-5 h-5 flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </Button>
                </NavigationMenuItem>
                
                {user ? (
                  <NavigationMenuItem>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {user.name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuLabel className="font-normal text-sm text-muted-foreground">
                          {user.email}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {user.role !== "customer" && (
                          <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                            Dashboard
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={handleLogout}>
                          <LogOut className="h-4 w-4 mr-2" />
                          Logout
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </NavigationMenuItem>
                ) : (
                  <NavigationMenuItem className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleLogin}>
                      Login
                    </Button>
                    <Button size="sm" onClick={handleSignup}>
                      Sign Up
                    </Button>
                  </NavigationMenuItem>
                )}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-b from-background to-secondary/20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary">Premium Beauty Products Distributing</h1>
              <p className="text-lg mb-6 text-muted-foreground">
                Your one-stop solution for all beauty production needs. From formulation to delivery.
              </p>
              <div className="flex gap-4">
                {!user ? (
                  <Button size="lg" onClick={handleSignup}>Get Started</Button>
                ) : (
                  <Button size="lg" onClick={() => navigate("/cart")}>View Cart</Button>
                )}
                <Button variant="outline" size="lg" asChild>
                  <a href="#products">View Products</a>
                </Button>
              </div>
            </div>
            <div className="md:w-1/2">
              <div className="rounded-lg overflow-hidden shadow-xl">
                <img 
                  src="/homepage.jpeg" 
                  alt="Beauty Production" 
                  className="w-full h-auto" 
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live category filter input */}
      <div className="flex justify-center my-6">
        <Input
  placeholder="Filter products by category..."
  value={searchCategory}
  onChange={handleCategoryChange}
  style={{ width: '500px' }}
/> </div>

      {/* Products Preview Section */}
      <section id="products" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">Our Featured Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.length === 0 ? (
              <p className="text-center col-span-full text-muted-foreground">No products found.</p>
            ) : (
              filteredProducts.map((product) => (
                <div key={product._id} className="rounded-lg overflow-hidden shadow-md border bg-card hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-muted">
                    <img
                      src={`http://localhost:8000${product.image}`}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-medium mb-1">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mb-1"><strong>Category:</strong> {product.category}</p>
                    <p className="text-sm text-muted-foreground mb-1"><strong>Stock:</strong> {product.stock}</p>
                    <p className="text-sm text-muted-foreground mb-2"><strong>Description:</strong> {product.description}</p>
                    <p className="text-primary font-semibold text-lg mb-4">${product.price.toFixed(2)}</p>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => handleViewProductDetails(product._id)}>View Details</Button>
                      <Button className="flex-1" onClick={() => addToCart(product)}>
                        <Plus className="h-4 w-4 mr-2" /> Add to Cart
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 bg-secondary/10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">Why Choose Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium mb-2">Quality Products</h3>
              <p className="text-muted-foreground">Premium quality ingredients for all our products.</p>
            </div>
            <div className="text-center p-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium mb-2">Fast Delivery</h3>
              <p className="text-muted-foreground">Quick and reliable delivery options available.</p>
            </div>
            <div className="text-center p-6">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-medium mb-2">Custom Solutions</h3>
              <p className="text-muted-foreground">Tailored beauty solutions for your specific needs.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-muted mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <h3 className="text-lg font-semibold text-primary">Beauty Production Agency</h3>
              <p className="text-sm text-muted-foreground">Your partner in beauty production</p>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" size="sm">Terms</Button>
              <Button variant="ghost" size="sm">Privacy</Button>
              <Button variant="ghost" size="sm">Contact</Button>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} KP DISTRIBUTING AGENCY. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
