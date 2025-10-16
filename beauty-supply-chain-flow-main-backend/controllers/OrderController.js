// controllers/OrderController.js
const Order = require("../models/Order");

// Place a new order
const placeOrder = async (req, res) => {
  try {
    const {
      user,
      shippingAddress,
      paymentInfo,
      items,
      subtotal,
      total,
    } = req.body;

    if (!user || !shippingAddress || !items || items.length === 0 || !subtotal || !total) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const order = new Order({
      customer: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: shippingAddress.address,
        city: shippingAddress.city,
        postalCode: shippingAddress.postalCode,
      },
      products: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      subtotal,
      status: "pending",
    });

    const savedOrder = await order.save();

    res.status(201).json({ message: "Order placed successfully", order: savedOrder });
  } catch (error) {
    console.error("Order placement error:", error);
    res.status(500).json({ message: "Failed to place order", error });
  }
};

// Get all orders for a specific customer
// controllers/OrderController.js
const getOrdersByCustomer = async (req, res) => {
  try {
    const { email } = req.params;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const orders = await Order.find({ "customer.email": email }).sort({ createdAt: -1 });

    res.status(200).json({ orders });
  } catch (error) {
    console.error("Fetching orders failed:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};


// Update a customer's shipping info in an order
const updateOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { customer } = req.body;

    if (!customer || !customer.address || !customer.city || !customer.postalCode) {
      return res.status(400).json({ message: "Incomplete customer information" });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      {
        $set: {
          "customer.address": customer.address,
          "customer.city": customer.city,
          "customer.postalCode": customer.postalCode,
        },
      },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({ message: "Order updated successfully", order: updatedOrder });
  } catch (error) {
    console.error("Order update error:", error);
    res.status(500).json({ message: "Failed to update order", error });
  }
};

// Delete an order
const deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const deletedOrder = await Order.findByIdAndDelete(orderId);

    if (!deletedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({ message: "Order deleted successfully" });
  } catch (error) {
    console.error("Order deletion error:", error);
    res.status(500).json({ message: "Failed to delete order", error });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};



module.exports = {
  placeOrder,
  getOrdersByCustomer,
  updateOrder,
  deleteOrder,
  getAllOrders,

};

