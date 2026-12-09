import Product from "../models/ProductModel.js";

export async function getAllProducts(req, res) {
  try {
    const products = await Product.find();
    return res.status(200).json(products);
  } catch {
    return res.status(500).json({ message: "Failed to fetch products" });
  }
}

export async function getProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    return res.status(200).json(product);
  } catch (error) {
    if (error?.name === "CastError") {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    return res.status(500).json({ message: "Failed to fetch product" });
  }
}

export async function createProduct(req, res) {
  const product = req.body || {};
  if (!product.name || product.price == null || !product.image) {
    return res.status(400).json({ message: "Name, price, and image are required" });
  }

  const newProduct = new Product(product);
  try {
    const saved = await newProduct.save();
    return res.status(201).json(saved);
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid product details" });
    }
    return res.status(500).json({ message: "Failed to create product" });
  }
}

export async function updateProduct(req, res) {
  try {
    const { name, price, image } = req.body || {};
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { name, price, image },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Product not found" });
    return res.status(200).json(updated);
  } catch (error) {
    if (error?.name === "CastError" || error?.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid product update" });
    }
    return res.status(500).json({ message: "Failed to update product" });
  }
}

export async function deleteProduct(req, res) {
  const { id } = req.params;

  try {
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });
    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    if (error?.name === "CastError") {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    return res.status(500).json({ message: "Failed to delete product" });
  }
}
