import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import axios from "axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Package, ShoppingCart, Truck } from "lucide-react";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { products, orders, deliveries } = useData();

  const [notes, setNotes] = useState<{ [orderId: string]: any[] }>({});
  const [noteInputs, setNoteInputs] = useState<{ [orderId: string]: string }>({});
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>("");

  const totalProducts = products.length;
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const processingOrders = orders.filter((o) => o.status === "processing").length;
  const readyOrders = orders.filter((o) => o.status === "ready").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;

  const pendingDeliveries = deliveries.filter((d) => d.status === "pending").length;
  const inTransitDeliveries = deliveries.filter((d) => d.status === "in-transit").length;
  const completedDeliveries = deliveries.filter((d) => d.status === "delivered").length;

  const totalInventoryValue = products.reduce(
    (sum, product) => sum + product.price * product.stock,
    0
  );

  const lowStockItems = products.filter((p) => p.stock < 50).length;

  useEffect(() => {
    const fetchNotes = async () => {
      const result: { [orderId: string]: any[] } = {};
      await Promise.all(
        orders.map(async (order) => {
          try {
            const res = await axios.get(`http://localhost:8000/api/v1/orders/${order.id}/notes`);
            result[order.id] = res.data.notes;
          } catch (err) {
            console.error("Failed to load notes for", order.id);
          }
        })
      );
      setNotes(result);
    };

    if (orders.length > 0 && user?.role === "supervisor") fetchNotes();
  }, [orders, user]);

  const handleNoteChange = (orderId: string, value: string) => {
    setNoteInputs((prev) => ({ ...prev, [orderId]: value }));
  };

  const handleAddNote = async (orderId: string) => {
    const text = noteInputs[orderId]?.trim();
    if (!text) return;

    try {
      const res = await axios.post(`http://localhost:8000/api/v1/orders/${orderId}/notes`, {
        text,
        author: user?.name || "Supervisor",
      });

      setNotes((prev) => ({
        ...prev,
        [orderId]: [res.data.note, ...(prev[orderId] || [])],
      }));

      setNoteInputs((prev) => ({ ...prev, [orderId]: "" }));
    } catch (err) {
      console.error("Failed to add note", err);
    }
  };

  const handleDeleteNote = async (orderId: string, noteId: string) => {
    try {
      await axios.delete(`http://localhost:8000/api/v1/orders/${orderId}/notes/${noteId}`);
      setNotes((prev) => ({
        ...prev,
        [orderId]: prev[orderId].filter((note) => note._id !== noteId),
      }));
    } catch (err) {
      console.error("Failed to delete note", err);
    }
  };

  const handleEditNote = (noteId: string, text: string) => {
    setEditingNoteId(noteId);
    setEditingText(text);
  };

  const handleUpdateNote = async (orderId: string, noteId: string) => {
    try {
      const res = await axios.put(`http://localhost:8000/api/v1/orders/${orderId}/notes/${noteId}`, {
        text: editingText,
      });

      setNotes((prev) => ({
        ...prev,
        [orderId]: prev[orderId].map((note) =>
          note._id === noteId ? res.data.note : note
        ),
      }));

      setEditingNoteId(null);
      setEditingText("");
    } catch (err) {
      console.error("Failed to update note", err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name}! Here's an overview of your beauty production agency.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>...</Card>
        <Card>...</Card>
        <Card>...</Card>
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        {user?.role === "manager" && <Card>...</Card>}

        {(user?.role === "supervisor" || user?.role === "manager") && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>
                Latest customer orders received
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orders.slice(0, 3).map((order) => (
                  <div key={order.id} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-sm text-muted-foreground">Order #{order.id}</div>
                      </div>
                      <div className="text-right">
                        <div>${order.total.toFixed(2)}</div>
                        <div className="text-sm px-2 py-0.5 rounded-full bg-secondary capitalize">
                          {order.status}
                        </div>
                      </div>
                    </div>
                    {user?.role === "supervisor" && (
                      <div className="pl-2 border-l mt-1">
                        <div className="text-xs text-muted-foreground">Notes:</div>
                        {(notes[order.id] || []).map((note) => (
                          <div key={note._id} className="flex justify-between items-center text-sm">
                            {editingNoteId === note._id ? (
                              <>
                                <Input
                                  value={editingText}
                                  onChange={(e) => setEditingText(e.target.value)}
                                  className="mr-2"
                                />
                                <Button size="sm" onClick={() => handleUpdateNote(order.id, note._id)}>Save</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingNoteId(null)}>Cancel</Button>
                              </>
                            ) : (
                              <>
                                <span>{note.text} <span className="text-xs text-gray-400">— {note.author}</span></span>
                                <div className="flex gap-1">
                                  <Button size="sm" variant="ghost" onClick={() => handleEditNote(note._id, note.text)}>Edit</Button>
                                  <Button size="sm" variant="destructive" onClick={() => handleDeleteNote(order.id, note._id)}>Delete</Button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                        <div className="mt-2 flex gap-2">
                          <Input
                            placeholder="Add note..."
                            value={noteInputs[order.id] || ""}
                            onChange={(e) => handleNoteChange(order.id, e.target.value)}
                          />
                          <Button size="sm" onClick={() => handleAddNote(order.id)}>Add</Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {user?.role === "driver" && <Card>...</Card>}
      </div>
    </div>
  );
};

export default Dashboard;
