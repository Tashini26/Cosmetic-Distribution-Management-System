import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, User } from "lucide-react";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const queryParams = new URLSearchParams(location.search);
  const redirectTo = queryParams.get("redirect");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);

    try {
      await login(email, password);

      if (redirectTo === "checkout") {
        navigate("/checkout");
      } else if (
        email === "manager@beauty.com" ||
        email === "supervisor@beauty.com" ||
        email === "driver@beauty.com"
      ) {
        navigate("/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Invalid email or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleBack = () => {
    navigate("/");
  };

  const setDemoCredentials = (role: string) => {
    if (role === "manager") {
      setEmail("manager@beauty.com");
      setPassword("password");
    } else if (role === "supervisor") {
      setEmail("supervisor@beauty.com");
      setPassword("password");
    } else if (role === "driver") {
      setEmail("driver@beauty.com");
      setPassword("password");
    } else if (role === "customer") {
      setEmail("customer@example.com");
      setPassword("password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/50">
      <div className="w-full max-w-md px-4">
        <Button variant="ghost" className="mb-4" onClick={handleBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
        <Card className="w-full shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center text-primary">
              Beauty Production Agency
            </CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoggingIn}>
                {isLoggingIn ? "Logging in..." : "Login"}
              </Button>
            </form>
          </CardContent>

          <div className="px-6">
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="flex-shrink mx-4 text-sm text-gray-500">
                Demo Accounts
              </span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>
          </div>

          <div className="px-6 pb-4 grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="flex justify-start items-center"
              onClick={() => setDemoCredentials("manager")}
            >
              <User className="h-4 w-4 mr-2" />
              <div className="text-left text-xs">
                <p className="font-medium">Manager</p>
                <p className="text-muted-foreground">manager@beauty.com</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="flex justify-start items-center"
              onClick={() => setDemoCredentials("supervisor")}
            >
              <User className="h-4 w-4 mr-2" />
              <div className="text-left text-xs">
                <p className="font-medium">Supervisor</p>
                <p className="text-muted-foreground">supervisor@beauty.com</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="flex justify-start items-center"
              onClick={() => setDemoCredentials("driver")}
            >
              <User className="h-4 w-4 mr-2" />
              <div className="text-left text-xs">
                <p className="font-medium">Driver</p>
                <p className="text-muted-foreground">driver@beauty.com</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="flex justify-start items-center"
              onClick={() => setDemoCredentials("customer")}
            >
              <User className="h-4 w-4 mr-2" />
              <div className="text-left text-xs">
                <p className="font-medium">Customer</p>
                <p className="text-muted-foreground">customer@example.com</p>
              </div>
            </Button>
          </div>

          <div className="px-6 pb-2 text-center">
            <p className="text-xs text-muted-foreground">
              All demo accounts use password: "password"
            </p>
          </div>

          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-center">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary hover:underline">
                Sign up
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Login;
