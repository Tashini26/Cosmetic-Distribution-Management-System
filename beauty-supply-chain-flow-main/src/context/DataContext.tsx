import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import axios from "axios";

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  image: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  status: "pending" | "processing" | "ready" | "delivered" | "cancelled";
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  total: number;
  createdAt: string;
  assignedTo?: string;
}

export interface Delivery {
  id: string;
  orderId: string;
  driverId: string;
  status: "pending" | "in-transit" | "delivered";
  address: string;
  scheduledDate: string;
  completedDate?: string;
}

interface DataContextType {
  products: Product[];
  orders: Order[];
  deliveries: Delivery[];
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  assignDelivery: (orderId: string, driverId: string) => void;
  updateDeliveryStatus: (id: string, status: Delivery["status"]) => void;
}

// Initial mock data for products and deliveries only
const initialProducts: Product[] = [
  {
    id: "p1",
    name: "Hydrating Face Cream",
    category: "Skincare",
    price: 29.99,
    stock: 120,
    description: "Deeply moisturizing face cream with hyaluronic acid",
    image: "/placeholder.svg",
  },
  {
    id: "p2",
    name: "Vitamin C Serum",
    category: "Skincare",
    price: 39.99,
    stock: 85,
    description: "Brightening serum with 15% Vitamin C and antioxidants",
    image: "/placeholder.svg",
  },
  {
    id: "p3",
    name: "Volumizing Mascara",
    category: "Makeup",
    price: 24.99,
    stock: 200,
    description: "Long-lasting mascara for dramatic volume and length",
    image: "/placeholder.svg",
  },
  {
    id: "p4",
    name: "Satin Lipstick",
    category: "Makeup",
    price: 19.99,
    stock: 150,
    description: "Creamy satin finish lipstick in 12 shades",
    image: "/placeholder.svg",
  },
  {
    id: "p5",
    name: "Cleansing Oil",
    category: "Skincare",
    price: 34.99,
    stock: 100,
    description: "Gentle cleansing oil that removes makeup and impurities",
    image: "/placeholder.svg",
  },
];

const initialDeliveries: Delivery[] = [
  {
    id: "d1",
    orderId: "o3", // Note: This will stay unless you fetch deliveries from backend as well
    driverId: "3",
    status: "pending",
    address: "123 Main St, New York, NY 10001",
    scheduledDate: "2023-08-18T09:00:00Z",
  },
];

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setProducts(initialProducts);
    setDeliveries(initialDeliveries);

    const fetchOrders = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/v1/orders");

        interface BackendOrderProduct {
          productId: string;
          quantity: number;
        }

        const fetchedOrders: Order[] = res.data.orders.map(
          (order: {
            _id: string;
            customer: { name: string; email: string };
            status: Order["status"];
            products: BackendOrderProduct[];
            subtotal: number;
            createdAt: string;
            assignedTo?: string;
          }) => ({
            id: order._id,
            customerName: order.customer.name,
            customerEmail: order.customer.email,
            status: order.status,
            items: order.products.map((p: BackendOrderProduct) => ({
              productId: p.productId,
              quantity: p.quantity,
            })),
            total: order.subtotal,
            createdAt: order.createdAt,
            assignedTo: order.assignedTo || undefined,
          })
        );

        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
      }
    };

    fetchOrders();
  }, []);

  const addProduct = (product: Omit<Product, "id">) => {
    const newProduct = {
      ...product,
      id: `p${products.length + 1}`,
    };
    setProducts([...products, newProduct]);
    toast({
      title: "Product added",
      description: `${newProduct.name} has been added to inventory.`,
    });
  };

  const updateProduct = (id: string, product: Partial<Product>) => {
    setProducts(products.map((p) => (p.id === id ? { ...p, ...product } : p)));
    toast({
      title: "Product updated",
      description: "The product has been updated successfully.",
    });
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    toast({
      title: "Product deleted",
      description: "The product has been removed from inventory.",
    });
  };

  const updateOrderStatus = (id: string, status: Order["status"]) => {
    setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
    toast({
      title: "Order status updated",
      description: `Order #${id} is now ${status}.`,
    });
  };

  const assignDelivery = (orderId: string, driverId: string) => {
    const existingDeliveryIndex = deliveries.findIndex(
      (d) => d.orderId === orderId
    );

    if (existingDeliveryIndex >= 0) {
      const updatedDeliveries = [...deliveries];
      updatedDeliveries[existingDeliveryIndex] = {
        ...updatedDeliveries[existingDeliveryIndex],
        driverId,
      };
      setDeliveries(updatedDeliveries);
    } else {
      const newDelivery: Delivery = {
        id: `d${deliveries.length + 1}`,
        orderId,
        driverId,
        status: "pending",
        address: "Customer address", // Ideally from order data or backend
        scheduledDate: new Date().toISOString(),
      };
      setDeliveries([...deliveries, newDelivery]);
    }

    toast({
      title: "Delivery assigned",
      description: `Order #${orderId} has been assigned for delivery.`,
    });
  };

  const updateDeliveryStatus = (id: string, status: Delivery["status"]) => {
    const updatedDeliveries = deliveries.map((d) => {
      if (d.id === id) {
        const updated = { ...d, status };
        if (status === "delivered") {
          updated.completedDate = new Date().toISOString();

          setOrders(
            orders.map((o) =>
              o.id === d.orderId ? { ...o, status: "delivered" } : o
            )
          );
        }
        return updated;
      }
      return d;
    });

    setDeliveries(updatedDeliveries);

    toast({
      title: "Delivery status updated",
      description: `Delivery #${id} is now ${status}.`,
    });
  };

  return (
    <DataContext.Provider
      value={{
        products,
        orders,
        deliveries,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        assignDelivery,
        updateDeliveryStatus,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export default DataContext;
