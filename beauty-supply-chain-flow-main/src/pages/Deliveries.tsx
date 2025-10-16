
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useData, Delivery } from "@/context/DataContext";
import { Navigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Truck } from "lucide-react";
import { format, parseISO } from "date-fns";

const Deliveries: React.FC = () => {
  const { user } = useAuth();
  const { deliveries, orders, updateDeliveryStatus } = useData();
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Guard: Only drivers can access this page
  if (user?.role !== "driver") {
    return <Navigate to="/" replace />;
  }
  
  // Filter deliveries assigned to this driver
  const driverDeliveries = deliveries.filter(
    (delivery) => delivery.driverId === user.id
  );
  
  const getStatusColor = (status: Delivery["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
      case "in-transit":
        return "bg-blue-100 text-blue-800 hover:bg-blue-200";
      case "delivered":
        return "bg-green-100 text-green-800 hover:bg-green-200";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
  };
  
  const openDeliveryDetails = (delivery: Delivery) => {
    setSelectedDelivery(delivery);
    setIsDetailsOpen(true);
  };
  
  const getOrderForDelivery = (delivery: Delivery) => {
    return orders.find((order) => order.id === delivery.orderId);
  };
  
  const handleStartDelivery = (deliveryId: string) => {
    updateDeliveryStatus(deliveryId, "in-transit");
  };
  
  const handleCompleteDelivery = (deliveryId: string) => {
    updateDeliveryStatus(deliveryId, "delivered");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Deliveries</h1>
        <p className="text-muted-foreground">
          Manage your assigned deliveries
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Truck className="mr-2 h-5 w-5" />
            Assigned Deliveries
          </CardTitle>
          <CardDescription>
            View and update your delivery assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {driverDeliveries.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Delivery ID</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Scheduled Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {driverDeliveries.map((delivery) => {
                  const order = getOrderForDelivery(delivery);
                  return (
                    <TableRow key={delivery.id}>
                      <TableCell className="font-medium">#{delivery.id}</TableCell>
                      <TableCell>#{delivery.orderId}</TableCell>
                      <TableCell>{order ? order.customerName : "Unknown"}</TableCell>
                      <TableCell>
                        {format(parseISO(delivery.scheduledDate), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(delivery.status)}>
                          {delivery.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDeliveryDetails(delivery)}
                          >
                            Details
                          </Button>
                          {delivery.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => handleStartDelivery(delivery.id)}
                            >
                              Start Delivery
                            </Button>
                          )}
                          {delivery.status === "in-transit" && (
                            <Button
                              size="sm"
                              onClick={() => handleCompleteDelivery(delivery.id)}
                            >
                              Mark Delivered
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-6">
              <Truck className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                No deliveries assigned to you yet.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Delivery Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delivery Details</DialogTitle>
            <DialogDescription>
              Information about delivery #{selectedDelivery?.id}
            </DialogDescription>
          </DialogHeader>
          
          {selectedDelivery && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium">Delivery Status</h4>
                  <Badge className={getStatusColor(selectedDelivery.status)}>
                    {selectedDelivery.status}
                  </Badge>
                </div>
                <div>
                  <h4 className="text-sm font-medium">Order ID</h4>
                  <p>#{selectedDelivery.orderId}</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-1">Delivery Address</h4>
                <p className="text-sm">{selectedDelivery.address}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium mb-1">Scheduled Date</h4>
                  <p className="text-sm">
                    {format(parseISO(selectedDelivery.scheduledDate), "PPP")}
                  </p>
                </div>
                {selectedDelivery.completedDate && (
                  <div>
                    <h4 className="text-sm font-medium mb-1">Completed Date</h4>
                    <p className="text-sm">
                      {format(parseISO(selectedDelivery.completedDate), "PPP p")}
                    </p>
                  </div>
                )}
              </div>
              
              {/* Customer info from order */}
              {(() => {
                const order = getOrderForDelivery(selectedDelivery);
                return (
                  order && (
                    <div className="border-t pt-4 mt-4">
                      <h4 className="text-sm font-medium mb-2">Customer Information</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium">Name</p>
                          <p className="text-sm">{order.customerName}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium">Email</p>
                          <p className="text-sm">{order.customerEmail}</p>
                        </div>
                      </div>
                    </div>
                  )
                );
              })()}
            </div>
          )}
          
          <DialogFooter className="gap-2">
            {selectedDelivery?.status === "pending" && (
              <Button onClick={() => handleStartDelivery(selectedDelivery.id)}>
                Start Delivery
              </Button>
            )}
            {selectedDelivery?.status === "in-transit" && (
              <Button onClick={() => handleCompleteDelivery(selectedDelivery.id)}>
                Mark as Delivered
              </Button>
            )}
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Deliveries;
