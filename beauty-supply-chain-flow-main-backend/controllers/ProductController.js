const Product = require("../models/Product");
const moment= require("moment-timezone");




const handleErrors = (res, error)=>{
    return res.status(500).json(error);
};

const generateSKU = ()=>{
    return `INV${Date.now()}${Math.floor(1000 + Math.random()* 9000)}`;
};

const addProduct = async(req, res)=> {
    const{
        name,
        category,
        price,
        stock,
        description,
        status,
        
    }=req.body;

    const image = req.file ? `/uploads/${req.file.filename}` : null;

if(status && !["active","inactive"].includes(status)){
    return res.status(400).json({
        message:"Status must be either 'active' or 'inactive'",
    });
}

const now = moment().tz("Asia/Colombo");
const publishDate=now.format("YYYY-MM-DD");
const publishTime=now.format("HH:mm:ss");

const sku = generateSKU();

try {
    const missingFields = [];
    if(!name) missingFields.push("name");
    if(!category) missingFields.push("category");
    if(!price) missingFields.push("price");
    if(!stock) missingFields.push("stock");
    if(!description) missingFields.push("description");

    if(missingFields.length > 0){
        return res.status(400).json({
            message:`Missing required fields: ${missingFields}`,
        });
    }

    const newProduct = new Product({
        name,
        category,
        price,
        stock,
        description,
        sku,
        status,
        publishDate,
        publishTime,
        image:image,

    });

    await newProduct.save();
    res.status(201).json({
        message: "Product added successfully!",
         product: newProduct,
    });
} catch (error) {
    res.status(400).json({
        message: "Adding Product Failed",
        error:error.message,
    });
}
};

const getAllProducts = async (req, res) => {
  try {
    const { status, category } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = new RegExp(category, 'i'); // case-insensitive partial match

    const products = await Product.find(filter).select("-createdAt -updatedAt -__v");
    res.status(200).json(products);
  } catch (error) {
    return handleErrors(res, error);
  }
};


const getProductById = async(req,res) =>{
    const productId = req.params.id;

    try{
        const product = await Product.findById(productId)
        .select("-createdAt -updatedAt -___v");
        if(!product){
            return res.status(404).json({message:"Product not found!"});
        }

     return res.status(200).json(product);
    }catch(error){
        return handleErrors(res,error, "Fetching product details failed !");
    }
};

const deleteProduct = async (req, res) => {
    const productId = req.params.id;

    try {
        const existingProduct = await Product.findById(productId);
        if (!existingProduct) {
            return res.status(404).json({ message: "Product not found!" });
        }

        await Product.findByIdAndDelete(productId);
        return res.status(200).json({ message: "Product deleted successfully!" });

    } catch (error) {
        console.error("Deleting product failed:", error);
        return res.status(500).json({ message: "Deleting product failed", error: error.message });
    }
};


    const updateProduct = async(req, res) => {
        const productId = req.params.id;
        const { name,category,price,stock,description,status,image } =
          req.body;
      
        try {
          const existingProduct = await Product.findById(productId);
          if (!existingProduct) {
            return res.status(404).json({ message: "Product not found!" });
          }
      
          if (status && !["active", "inactive"].includes(status)) {
            return res.status(400).json({
              message: "Status must be either 'active' or 'inactive'",});
          }

          if (req.file) {
             updatedFields.image = `/uploads/${req.file.filename}`;
          }

      const updatedFields = {};
        if (name) updatedFields.name = name;
        if (category) updatedFields.category = category;
        if (price) updatedFields.price = price;
        if (stock) updatedFields.stock = stock;
        if (description) updatedFields.description = description;
        if (status) updatedFields.status = status;
        if (image) updatedFields.image = image;
        
      

      
      const updatedProduct = await Product.findByIdAndUpdate(
        productId,
        updatedFields,
        { new: true, runValidators: true }
      );
  
      res.status(200).json({
        message: "Product updated successfully!",
        updatedProduct,
      });
    } catch (error) {
        console.error("Updating product failed:", error);
        return res.status(500).json({ message: "Updating product failed", error: error.message });
      
    }
};
  

  module.exports = {
    addProduct,
    getAllProducts,
    getProductById,
    deleteProduct,
    updateProduct,
  }