const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");
const morgan = require("morgan");
const startServer = require("./config/db");


process.env.TZ = "Asia/Colombo";

// Existing routes
const productRoute = require("./routes/Product-route");
const signupRoute = require("./routes/Signup-route");
const orderRoute = require("./routes/order-route");

const app = express();

// Existing middleware
app.use(cors());
app.use(morgan("combined"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const path = require("path");
app.use("/uploads", express.static("uploads"));


// Existing routes
app.use("/api/v1/product", productRoute);
app.use("/api/v1/signup", signupRoute);
app.use("/api/v1/orders", orderRoute);


const PORT = process.env.PORT || 8000;

startServer(app, PORT);