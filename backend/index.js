import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbService } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Auth Middleware: expects "Authorization: Bearer <userId>"
async function checkAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }
  const userId = authHeader.replace("Bearer ", "").trim();
  try {
    const user = await dbService.findUserById(userId);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized: Invalid session" });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function checkAdmin(req, res, next) {
  await checkAuth(req, res, () => {
    if (req.user.vai_tro !== 'admin') {
      return res.status(403).json({ error: "Forbidden: Admin access only" });
    }
    next();
  });
}

/* AUTH ENDPOINTS */
app.post('/api/auth/register', async (req, res) => {
  const { firstName, lastName, email, password, phone } = req.body;
  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const exists = await dbService.findUserByEmail(email);
    if (exists) {
      return res.status(400).json({ error: "Email is already registered" });
    }

    const newUser = await dbService.createUser({
      firstName,
      lastName,
      email,
      password,
      phone: phone || ""
    });

    // Normalize user response format for frontend
    const userResponse = {
      id: newUser.id,
      firstName: newUser.ho_ten.split(' ')[0] || newUser.ho_ten,
      lastName: newUser.ho_ten.split(' ').slice(1).join(' ') || '',
      email: newUser.email,
      role: newUser.vai_tro,
      phone: newUser.so_dien_thoai,
      createdAt: newUser.created_at
    };

    res.json({ success: true, user: userResponse });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await dbService.findUserByEmail(email);
    if (!user || user.mat_khau !== password) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Normalize user response format for frontend
    const userResponse = {
      id: user.id,
      firstName: user.ho_ten.split(' ')[0] || user.ho_ten,
      lastName: user.ho_ten.split(' ').slice(1).join(' ') || '',
      email: user.email,
      role: user.vai_tro,
      phone: user.so_dien_thoai,
      createdAt: user.created_at
    };

    res.json({ success: true, user: userResponse });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get('/api/auth/me', checkAuth, (req, res) => {
  const user = req.user;
  const userResponse = {
    id: user.id,
    firstName: user.ho_ten.split(' ')[0] || user.ho_ten,
    lastName: user.ho_ten.split(' ').slice(1).join(' ') || '',
    email: user.email,
    role: user.vai_tro,
    phone: user.so_dien_thoai,
    createdAt: user.created_at
  };
  res.json({ success: true, user: userResponse });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) {
    return res.status(400).json({ error: "Email và mật khẩu mới là bắt buộc." });
  }

  try {
    const user = await dbService.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: "Email không tồn tại trong hệ thống." });
    }

    await dbService.updateUser(user.id, { password: newPassword });
    res.json({ success: true, message: "Mật khẩu đã được cập nhật thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lỗi hệ thống trong quá trình đặt lại mật khẩu." });
  }
});


/* USER CRUD - ADMIN ONLY */
app.get('/api/users', checkAdmin, async (req, res) => {
  try {
    const users = await dbService.getAllUsers();
    // Normalize users output
    const response = users.map(u => ({
      id: u.id,
      firstName: u.ho_ten.split(' ')[0] || u.ho_ten,
      lastName: u.ho_ten.split(' ').slice(1).join(' ') || '',
      email: u.email,
      role: u.vai_tro,
      phone: u.so_dien_thoai || "",
      createdAt: u.created_at,
      password: u.mat_khau
    }));
    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post('/api/users', checkAdmin, async (req, res) => {
  const { firstName, lastName, email, password, role, phone } = req.body;
  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const exists = await dbService.findUserByEmail(email);
    if (exists) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const newUser = await dbService.createUser({
      firstName,
      lastName,
      email,
      password,
      role: role || "user",
      phone: phone || ""
    });

    const response = {
      id: newUser.id,
      firstName: newUser.ho_ten.split(' ')[0] || newUser.ho_ten,
      lastName: newUser.ho_ten.split(' ').slice(1).join(' ') || '',
      email: newUser.email,
      role: newUser.vai_tro,
      phone: newUser.so_dien_thoai || "",
      createdAt: newUser.created_at,
      password: newUser.mat_khau
    };
    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put('/api/users/:id', checkAdmin, async (req, res) => {
  const id = req.params.id;
  const { firstName, lastName, email, password, role, phone } = req.body;

  try {
    const user = await dbService.findUserById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (email && email.toLowerCase() !== user.email.toLowerCase()) {
      const emailExists = await dbService.findUserByEmail(email);
      if (emailExists) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }

    const updated = await dbService.updateUser(id, {
      firstName,
      lastName,
      email,
      password,
      role,
      phone,
    });

    const response = {
      id: updated.id,
      firstName: updated.ho_ten.split(' ')[0] || updated.ho_ten,
      lastName: updated.ho_ten.split(' ').slice(1).join(' ') || '',
      email: updated.email,
      role: updated.vai_tro,
      phone: updated.so_dien_thoai || "",
      createdAt: updated.created_at,
      password: updated.mat_khau
    };
    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete('/api/users/:id', checkAdmin, async (req, res) => {
  const id = req.params.id;
  if (id === req.user.id) {
    return res.status(400).json({ error: "You cannot delete your own admin account" });
  }

  try {
    const user = await dbService.findUserById(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (user.vai_tro === 'admin') {
      return res.status(400).json({ error: "Cannot delete admin accounts" });
    }

    await dbService.deleteUser(id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


/* PRODUCT ENDPOINTS */
app.get('/api/products', async (req, res) => {
  try {
    const products = await dbService.getAllProducts();
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post('/api/products', checkAdmin, async (req, res) => {
  const { name, price, image, description, category, quantity } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: "Product name and price are required" });
  }

  try {
    const newProduct = await dbService.createProduct({
      name,
      price: parseFloat(price),
      image: image || "/assets/images/product/medium-size/2-1.jpg",
      description: description || "",
      category: category || "Jewellery",
      quantity: quantity !== undefined ? parseInt(quantity, 10) : 10
    });
    res.json(newProduct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put('/api/products/:id', checkAdmin, async (req, res) => {
  const id = req.params.id;
  const { name, price, image, description, category, quantity } = req.body;

  try {
    const products = await dbService.getAllProducts();
    const exists = products.find(p => p.id === id);
    if (!exists) {
      return res.status(404).json({ error: "Product not found" });
    }

    const updated = await dbService.updateProduct(id, {
      name,
      price: price !== undefined ? parseFloat(price) : undefined,
      image,
      description,
      category,
      quantity: quantity !== undefined ? parseInt(quantity, 10) : undefined,
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete('/api/products/:id', checkAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    const products = await dbService.getAllProducts();
    const exists = products.some(p => p.id === id);
    if (!exists) {
      return res.status(404).json({ error: "Product not found" });
    }

    await dbService.deleteProduct(id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


app.get('/api/images', async (req, res) => {
  try {
    const productImagesDir = path.join(__dirname, '../public/assets/images/product');
    const getFiles = (dir, prefix = '/assets/images/product') => {
      let results = [];
      if (!fs.existsSync(dir)) return results;
      const list = fs.readdirSync(dir);
      list.forEach((file) => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat && stat.isDirectory()) {
          results = results.concat(getFiles(filePath, `${prefix}/${file}`));
        } else {
          if (/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(file)) {
            results.push(`${prefix}/${file}`);
          }
        }
      });
      return results;
    };
    const images = getFiles(productImagesDir);
    res.json(images);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


/* CONTACT ENDPOINTS */
app.post('/api/contacts', async (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const newContact = await dbService.createContact({ name, email, phone, message });
    res.json({ success: true, contact: newContact });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get('/api/contacts', checkAdmin, async (req, res) => {
  try {
    const contacts = await dbService.getAllContacts();
    res.json(contacts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete('/api/contacts/:id', checkAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  try {
    await dbService.deleteContact(id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get('/api/contacts/user', checkAuth, async (req, res) => {
  try {
    const email = req.user.email;
    const contacts = await dbService.getAllContacts();
    // Filter contacts where email matches current logged-in user
    const userContacts = contacts.filter(
      c => c.email && c.email.toLowerCase() === email.toLowerCase()
    );
    res.json(userContacts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post('/api/contacts/:id/reply', checkAdmin, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { replyText } = req.body;
  if (!replyText || !replyText.trim()) {
    return res.status(400).json({ error: "Reply text is required" });
  }

  try {
    const updated = await dbService.replyContact(id, replyText);
    if (!updated) {
      return res.status(404).json({ error: "Contact inquiry not found" });
    }
    res.json({ success: true, contact: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


/* ORDER ENDPOINTS */
app.get('/api/orders/user', checkAuth, async (req, res) => {
  try {
    const email = req.user.email;
    const userId = req.user.id;
    console.log("[DEBUG] Fetching orders for user:", { userId, email });
    const orders = await dbService.getAllOrders();
    console.log("[DEBUG] All orders count:", orders.length);
    
    // Filter orders where userId matches req.user.id or email matches req.user.email
    const userOrders = orders.filter(
      o => {
        const idMatch = String(o.userId || "") === String(userId || "");
        const emailMatch = Boolean(o.email && email && String(o.email).toLowerCase() === String(email).toLowerCase());
        console.log(`[DEBUG] Order ${o.id} comparison: idMatch=${idMatch} (o.userId=${o.userId}, userId=${userId}), emailMatch=${emailMatch} (o.email=${o.email}, email=${email})`);
        return idMatch || emailMatch;
      }
    );
    console.log("[DEBUG] Filtered user orders count:", userOrders.length);
    res.json(userOrders);
  } catch (err) {
    console.error("[DEBUG] Error fetching user orders:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get('/api/orders', checkAdmin, async (req, res) => {
  try {
    const orders = await dbService.getAllOrders();
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post('/api/orders', async (req, res) => {
  const { customerName, email, phone, paymentMethod, items, total } = req.body;
  if (!customerName || !phone || !items || items.length === 0) {
    return res.status(400).json({ error: "Missing checkout parameters" });
  }

  try {
    // Attempt to extract authorization header to get user UUID if available
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader) {
      userId = authHeader.replace("Bearer ", "").trim();
    }

    const newOrder = await dbService.createOrder({
      userId,
      customerName,
      email: email || "",
      phone,
      paymentMethod: paymentMethod || "Cash on Delivery",
      items,
      total: parseFloat(total)
    });
    res.json({ success: true, order: newOrder });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put('/api/orders/:id', checkAdmin, async (req, res) => {
  const id = req.params.id;
  const { status } = req.body;

  try {
    const updated = await dbService.updateOrder(id, { status });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete('/api/orders/:id', checkAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    await dbService.deleteOrder(id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Serve React build files if in production
const buildPath = path.join(__dirname, '../dist');
if (fs.existsSync(buildPath)) {
  app.use(express.static(buildPath));
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
