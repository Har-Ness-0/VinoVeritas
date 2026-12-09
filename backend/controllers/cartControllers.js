import Cart from "../models/cartModel.js";

const isValidQuantity = (value) => Number.isInteger(value) && value >= 1 && value <= 99;

export async function addItem(req, res) {
  const userId = req.user.id;
  const { productId, quantity = 1 } = req.body || {};
  const qty = Number(quantity);
  if (!productId || !isValidQuantity(qty)) {
    return res.status(400).json({ message: "Valid productId and quantity (1-99) are required" });
  }

  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({
        userId,
        items: [{ product: productId, quantity: qty }],
      });
    } else {
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productId
      );
      if (existingItem) {
        existingItem.quantity = Math.min(99, existingItem.quantity + qty);
      } else {
        cart.items.push({ product: productId, quantity: qty });
      }
    }
    await cart.save();
    return res.status(200).json({ message: "Product added to cart", cart });
  } catch {
    return res.status(500).json({ message: "Server error" });
  }
}

export async function UpdateItem(req, res) {
  try {
    const { quantity, productId } = req.body || {};
    const qty = Number(quantity);
    if (!productId || !isValidQuantity(qty)) {
      return res.status(400).json({ message: "Valid productId and quantity (1-99) are required" });
    }
    const userId = req.user.id;
    const cart = await Cart.findOne({ userId });

    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find(
      (entry) => entry.product.toString() === productId
    );

    if (!item) return res.status(404).json({ message: "Item not found" });

    item.quantity = qty;

    await cart.save();

    return res.status(200).json({ message: "Quantity updated successfully", cart });
  } catch {
    return res.status(500).json({ message: "Error in updating the product" });
  }
}

export async function getAllItems(req, res) {
  const userID = req.user.id;

  try {
    const cart = await Cart.findOne({ userId: userID });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    return res.status(200).json(cart);
  } catch {
    return res.status(500).json({ message: "Error in fetching cart items" });
  }
}

export async function deleteItem(req, res) {
  const { productId } = req.body || {};
  const userId = req.user.id;
  if (!productId) {
    return res.status(400).json({ message: "productId is required" });
  }
  try {
    const cart = await Cart.findOne({ userId });

    if (!cart) return res.status(404).json({ message: "User cart not found" });
    if (!cart.items.length) {
      return res.status(404).json({ message: "Cart is empty" });
    }

    const before = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );
    if (cart.items.length === before) {
      return res.status(404).json({ message: "Item not found" });
    }

    await cart.save();
    return res.status(200).json({ message: "Item deleted from cart", cart });
  } catch {
    return res.status(500).json({ message: "Server error" });
  }
}
