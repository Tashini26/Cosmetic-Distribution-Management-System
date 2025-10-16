const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
    {
       

        name: {
            type: String,
            required: true,
        },

        category: {
            type: String,
            required: true,
        },

        price: {
            type: Number,
            required: true,
        },

        stock: {
            type: Number,
            required: true,
        },

        description: {
            type: String,
            required: true,
        },

        sku: {
            type:String,
            unique : true,
        },

        publishTime: {
            type: String,
            required: true,
        },

        publishDate: {
            type: String,
            required: true,
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },

        image:{
            type:String,
            default:null,
        },
    },
    { timestamps: true } 
);

module.exports = mongoose.model("Inventory", inventorySchema);
