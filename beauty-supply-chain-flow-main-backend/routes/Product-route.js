const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");

const {
  addProduct,
  getProductById,
  deleteProduct,
  updateProduct,
  getAllProducts,
} = require("../controllers/ProductController");

// Use Multer middleware here
router.post("/", upload.single("image"), addProduct); 
router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.put("/:id", upload.single("image"), updateProduct); // Optional for update
router.delete("/:id", deleteProduct);

module.exports = router;
