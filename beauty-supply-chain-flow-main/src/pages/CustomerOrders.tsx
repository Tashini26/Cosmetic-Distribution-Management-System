// src/pages/CustomerOrders.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";


const CustomerOrders = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editForm, setEditForm] = useState({
    address: "",
    city: "",
    postalCode: "",
  });

 const fetchOrders = async () => {
  try {
    if (!user?.email) return;

    const res = await axios.get(`http://localhost:8000/api/v1/orders/customer-email/${encodeURIComponent(user.email)}`);
    setOrders(res.data.orders);
  } catch (error) {
    toast({ title: "Error", description: "Failed to load orders", variant: "destructive" });
    console.error("Fetch orders error:", error);
  }
};


  useEffect(() => {

     console.log("CustomerOrders.jsx - user:", user);
    if (user?.id) {
      fetchOrders();
    }
  }, [user]);

  const handleDelete = async (orderId) => {
    try {
      await axios.delete(`http://localhost:8000/api/v1/orders/${orderId}`);
      toast({ title: "Deleted", description: "Order removed successfully" });
      fetchOrders();
    } catch {
      toast({ title: "Error", description: "Could not delete order", variant: "destructive" });
    }
  };

  const handleEditClick = (order) => {
    setEditingOrderId(order._id);
    setEditForm({
      address: order.customer.address,
      city: order.customer.city,
      postalCode: order.customer.postalCode,
    });
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`http://localhost:8000/api/v1/orders/${editingOrderId}`, {
        customer: {
          address: editForm.address,
          city: editForm.city,
          postalCode: editForm.postalCode,
        },
      });
      toast({ title: "Updated", description: "Order updated successfully" });
      setEditingOrderId(null);
      fetchOrders();
    } catch {
      toast({ title: "Error", description: "Could not update order", variant: "destructive" });
    }
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <p className="text-muted-foreground">No orders found.</p>
      ) : (
        orders.map((order) => (
          <Card key={order._id} className="mb-6 p-4">
            {editingOrderId === order._id ? (
              <>
                <Label>Address</Label>
                <Input
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                />
                <Label>City</Label>
                <Input
                  value={editForm.city}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                />
                <Label>Postal Code</Label>
                <Input
                  value={editForm.postalCode}
                  onChange={(e) => setEditForm({ ...editForm, postalCode: e.target.value })}
                />
                <div className="mt-4 flex gap-2">
                  <Button onClick={handleUpdate}>Save</Button>
                  <Button variant="ghost" onClick={() => setEditingOrderId(null)}>
                    Cancel
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p><strong>Order ID:</strong> {order._id}</p>
                <p><strong>Address:</strong> {order.customer.address}</p>
                <p><strong>City:</strong> {order.customer.city}</p>
                <p><strong>Status:</strong> {order.status}</p>
                <p><strong>Total:</strong> ${order.subtotal.toFixed(2)}</p>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" onClick={() => handleEditClick(order)}>Edit</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(order._id)}>
                    Delete
                  </Button>
                </div>
              </>
            )}
          </Card>
        ))
      )}
    </div>
  );
};

export default CustomerOrders;
