import React, { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

const API_URL = "http://localhost:8000/api/v1/product/";

const Products = () => {
  const { toast } = useToast();

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchCategory, setSearchCategory] = useState("");

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "",
    price: 0,
    stock: 0,
    description: "",
    image: null,
  });

  const [editedProduct, setEditedProduct] = useState(null);

  // Fetch products from backend
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = () => {
    axios
      .get(API_URL)
      .then((response) => {
        setProducts(response.data);
        setFilteredProducts(response.data);
      })
      .catch((error) => {
        toast({
          title: "Error fetching products",
          description: error.message,
          variant: "destructive",
        });
      });
  };

  // Live filter as user types category
  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSearchCategory(value);

    const filtered = products.filter((product) =>
      product.category.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  // Add product
  const handleAddProduct = () => {
    const formData = new FormData();
    formData.append("name", newProduct.name);
    formData.append("category", newProduct.category);
    formData.append("price", newProduct.price.toString());
    formData.append("stock", newProduct.stock.toString());
    formData.append("description", newProduct.description);

    if (newProduct.image) {
      formData.append("image", newProduct.image);
    }

    axios
      .post(API_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then(() => {
        fetchProducts();
        setIsAddDialogOpen(false);
        setNewProduct({
          name: "",
          category: "",
          price: 0,
          stock: 0,
          description: "",
          image: null,
        });
        toast({ title: "Product added successfully" });
      })
      .catch((error) => {
        toast({
          title: "Error adding product",
          description: error.message,
          variant: "destructive",
        });
      });
  };

  // Update product
  const handleUpdateProduct = () => {
    if (!editedProduct || !editedProduct._id) return;

    const updateUrl = `${API_URL}${editedProduct._id}/`.replace(/\/+$/, "/");
    const formData = new FormData();
    formData.append("name", editedProduct.name);
    formData.append("category", editedProduct.category);
    formData.append("price", editedProduct.price);
    formData.append("stock", editedProduct.stock);
    formData.append("description", editedProduct.description);
    if (editedProduct.imageFile) {
      formData.append("image", editedProduct.imageFile);
    }

    axios
      .put(updateUrl, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then(() => {
        fetchProducts();
        setIsEditDialogOpen(false);
        toast({ title: "Product updated successfully" });
      })
      .catch((error) => {
        toast({
          title: "Error updating product",
          description: error.message,
          variant: "destructive",
        });
      });
  };

  // Delete product
  const handleDeleteProduct = () => {
    if (!selectedProduct || !selectedProduct._id) {
      toast({ title: "Error", description: "Invalid product ID", variant: "destructive" });
      return;
    }

    const deleteUrl = `${API_URL}${selectedProduct._id}/`.replace(/\/+$/, "/");

    axios
      .delete(deleteUrl)
      .then(() => {
        fetchProducts();
        setIsDeleteDialogOpen(false);
        toast({ title: "Product deleted successfully" });
      })
      .catch((error) => {
        toast({ title: "Error deleting product", description: error.message, variant: "destructive" });
      });
  };

  // Open edit dialog with a copy of the product
  const openEditDialog = (product) => {
    setEditedProduct({ ...product, imageFile: null });
    setIsEditDialogOpen(true);
  };

  // Open delete dialog
  const openDeleteDialog = (product) => {
    setSelectedProduct(product);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Products</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>Add Product</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <Label>Name</Label>
            <Input
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            />
            <Label>Category</Label>
            <Input
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            />
            <Label>Price</Label>
            <Input
              type="number"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })}
            />
            <Label>Stock</Label>
            <Input
              type="number"
              value={newProduct.stock}
              onChange={(e) => setNewProduct({ ...newProduct, stock: parseInt(e.target.value) })}
            />
            <Label>Description</Label>
            <Textarea
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            />
            <Label>Image</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setNewProduct({ ...newProduct, image: e.target.files[0] })}
            />

            <DialogFooter>
              <Button onClick={handleAddProduct}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Live Category Filter Input */}
      <div className="mb-6">
        <Input
          placeholder="Filter products by category..."
          value={searchCategory}
          onChange={handleCategoryChange}
          className="w-72"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => (
          <Card key={product._id}>
            <CardHeader>
              <CardTitle>{product.name}</CardTitle>
            </CardHeader>

            <CardContent>
              {product.image && (
                <div className="mb-2">
                  <img
                    src={`http://localhost:8000${product.image}`}
                    alt={product.name}
                    className="w-full h-40 object-cover rounded"
                  />
                </div>
              )}
              <p>Category: {product.category}</p>
              <p>Price: ${product.price}</p>
              <p>Stock: {product.stock} in stock</p>
              {product.description && <p>Description: {product.description}</p>}
            </CardContent>

            <CardFooter className="gap-2">
              <Button onClick={() => openEditDialog(product)}>Edit</Button>
              <Button variant="destructive" onClick={() => openDeleteDialog(product)}>
                Delete
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Edit Product Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>
          {editedProduct && (
            <>
              <Label>Name</Label>
              <Input
                value={editedProduct.name}
                onChange={(e) => setEditedProduct({ ...editedProduct, name: e.target.value })}
              />
              <Label>Category</Label>
              <Input
                value={editedProduct.category}
                onChange={(e) => setEditedProduct({ ...editedProduct, category: e.target.value })}
              />
              <Label>Price</Label>
              <Input
                type="number"
                value={editedProduct.price}
                onChange={(e) => setEditedProduct({ ...editedProduct, price: parseFloat(e.target.value) })}
              />
              <Label>Stock</Label>
              <Input
                type="number"
                value={editedProduct.stock}
                onChange={(e) => setEditedProduct({ ...editedProduct, stock: parseInt(e.target.value) })}
              />
              <Label>Description</Label>
              <Textarea
                value={editedProduct.description || ""}
                onChange={(e) => setEditedProduct({ ...editedProduct, description: e.target.value })}
              />
              <DialogFooter>
                <Button onClick={handleUpdateProduct}>Update</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Product Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <>
              <p>Are you sure you want to delete "{selectedProduct.name}"?</p>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDeleteProduct}>
                  Delete
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Products;
