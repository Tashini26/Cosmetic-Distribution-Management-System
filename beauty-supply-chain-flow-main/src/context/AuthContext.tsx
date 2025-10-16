
import React, { createContext, useContext, useState, useEffect } from "react";

type Role = "manager" | "supervisor" | "driver" | "customer";

interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

// Mock users for demo
const MOCK_USERS: User[] = [
  {
    id: "1",
    name: "John Manager",
    role: "manager",
    email: "manager@beauty.com",
  },
  {
    id: "2",
    name: " Supervisor",
    role: "supervisor",
    email: "supervisor@beauty.com",
  },
  {
    id: "3",
    name: "David Driver",
    role: "driver",
    email: "driver@beauty.com",
  },
  // Adding a sample customer account
  {
    id: "4",
    name: "Customer User",
    role: "customer",
    email: "customer@example.com",
  }
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ 
  children 
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem("beautyUser");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const foundUser = MOCK_USERS.find(u => u.email === email);
    
    if (foundUser && password === "password") { // Simple password check
      setUser(foundUser);
      localStorage.setItem("beautyUser", JSON.stringify(foundUser));
    } else {
      throw new Error("Invalid email or password");
    }
    
    setIsLoading(false);
  };

  const signup = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const existingUser = MOCK_USERS.find(u => u.email === email);
    if (existingUser) {
      throw new Error("Email already in use");
    }
    
    // Create new user (this is a mock - in a real app, this would be a backend call)
    const newUser: User = {
      id: `${MOCK_USERS.length + 1}`,
      name,
      email,
      role: "customer"
    };
    
    // In a real app, we would save this user to the database
    // For this demo, we'll just pretend we've added them to our users array
    // Note: This is just a simulation, the new user won't persist between page reloads
    
    setUser(newUser);
    localStorage.setItem("beautyUser", JSON.stringify(newUser));
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("beautyUser");
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
