
import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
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
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";
import { format, parseISO, startOfDay, isSameDay } from "date-fns";

const Schedule: React.FC = () => {
  const { user } = useAuth();
  const { deliveries, orders } = useData();
  
  // Guard: Only supervisors can access this page
  if (user?.role !== "supervisor") {
    return <Navigate to="/" replace />;
  }
  
  // Group deliveries by date
  const deliveriesByDate = deliveries.reduce<Record<string, typeof deliveries>>(
    (acc, delivery) => {
      const date = format(parseISO(delivery.scheduledDate), "yyyy-MM-dd");
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(delivery);
      return acc;
    },
    {}
  );
  
  // Convert to array and sort by date
  const sortedDates = Object.entries(deliveriesByDate)
    .map(([date, deliveries]) => ({
      date,
      deliveries,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
  
  const getStatusColor = (status: string) => {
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
  
  const getOrderForDelivery = (orderId: string) => {
    return orders.find((order) => order.id === orderId);
  };
  
  const isToday = (dateString: string) => {
    const today = startOfDay(new Date());
    const date = startOfDay(new Date(dateString));
    return isSameDay(today, date);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Delivery Schedule</h1>
        <p className="text-muted-foreground">
          View and manage upcoming deliveries
        </p>
      </div>

      {sortedDates.length > 0 ? (
        sortedDates.map(({ date, deliveries }) => (
          <Card key={date} className={isToday(date) ? "border-primary" : ""}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                {format(new Date(date), "EEEE, MMMM d, yyyy")}
                {isToday(date) && (
                  <Badge className="ml-2 bg-primary">Today</Badge>
                )}
              </CardTitle>
              <CardDescription>
                {deliveries.length} {deliveries.length === 1 ? "delivery" : "deliveries"} scheduled
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deliveries.map((delivery) => {
                    const order = getOrderForDelivery(delivery.orderId);
                    return (
                      <TableRow key={delivery.id}>
                        <TableCell className="font-medium">
                          #{delivery.orderId}
                        </TableCell>
                        <TableCell>
                          {order ? order.customerName : "Unknown"}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {delivery.address}
                        </TableCell>
                        <TableCell>
                          {delivery.driverId === "3" ? "David Driver" : "Unassigned"}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(delivery.status)}>
                            {delivery.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="py-10 text-center">
            <Calendar className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground">
              No deliveries scheduled yet.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Schedule;
