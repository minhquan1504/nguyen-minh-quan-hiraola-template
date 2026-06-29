import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONTACTS_FILE = path.join(__dirname, 'contacts.json');

// Initialize contacts file if not exists
if (!fs.existsSync(CONTACTS_FILE)) {
  fs.writeFileSync(CONTACTS_FILE, JSON.stringify([], null, 2), 'utf8');
}

const SUPABASE_URL = 'https://vzmeditftpmhfswylnnh.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ6bWVkaXRmdHBtaGZzd3lsbm5oIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjM4NTYxNCwiZXhwIjoyMDk3OTYxNjE0fQ.LPT5aRiU7R-AvDjU-Ivcj4SOrFzyVjDDLuMYbDV3rFw';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function readLocalContacts() {
  try {
    const raw = fs.readFileSync(CONTACTS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Local contacts read error:", err);
    return [];
  }
}

function writeLocalContacts(contacts) {
  try {
    fs.writeFileSync(CONTACTS_FILE, JSON.stringify(contacts, null, 2), 'utf8');
  } catch (err) {
    console.error("Local contacts write error:", err);
  }
}

export const dbService = {
  // --- USERS / AUTH (`nguoi_dung` table) ---
  async findUserByEmail(email) {
    const { data, error } = await supabase
      .from('nguoi_dung')
      .select('*')
      .ilike('email', email.trim())
      .maybeSingle();

    if (error) {
      console.error("Error finding user by email:", error);
      throw error;
    }
    return data;
  },

  async findUserById(id) {
    const { data, error } = await supabase
      .from('nguoi_dung')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error("Error finding user by id:", error);
      throw error;
    }
    return data;
  },

  async getAllUsers() {
    const { data, error } = await supabase
      .from('nguoi_dung')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error listing users:", error);
      throw error;
    }
    return data || [];
  },

  async createUser(userData) {
    const ho_ten = userData.ho_ten || `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'N/A';
    const payload = {
      ho_ten,
      email: userData.email,
      mat_khau: userData.password,
      so_dien_thoai: userData.phone || null,
      dia_chi: userData.address || null,
      vai_tro: userData.role || 'user'
    };

    const { data, error } = await supabase
      .from('nguoi_dung')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error("Error creating user:", error);
      throw error;
    }
    return data;
  },

  async updateUser(id, updateData) {
    const payload = {};
    if (updateData.firstName !== undefined || updateData.lastName !== undefined || updateData.ho_ten !== undefined) {
      payload.ho_ten = updateData.ho_ten || `${updateData.firstName || ''} ${updateData.lastName || ''}`.trim();
    }
    if (updateData.email !== undefined) payload.email = updateData.email;
    if (updateData.password !== undefined) payload.mat_khau = updateData.password;
    if (updateData.phone !== undefined) payload.so_dien_thoai = updateData.phone;
    if (updateData.address !== undefined) payload.dia_chi = updateData.address;
    if (updateData.role !== undefined) payload.vai_tro = updateData.role;

    const { data, error } = await supabase
      .from('nguoi_dung')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating user:", error);
      throw error;
    }
    return data;
  },

  async deleteUser(id) {
    const { error } = await supabase
      .from('nguoi_dung')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting user:", error);
      throw error;
    }
    return true;
  },

  // --- PRODUCTS (`san_pham` table, related to `danh_muc`) ---
  async getAllProducts() {
    const { data, error } = await supabase
      .from('san_pham')
      .select(`
        *,
        danh_muc:danh_muc_id (
          id,
          ten_danh_muc
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error listing products:", error);
      throw error;
    }

    // Map db columns to frontend product models
    return (data || []).map(p => ({
      id: p.id,
      name: p.ten_san_pham,
      price: p.gia_ban,
      gia_goc: p.gia_goc,
      image: p.hinh_anh,
      description: p.mo_ta,
      category: p.danh_muc ? p.danh_muc.ten_danh_muc : "Jewellery",
      category_id: p.danh_muc_id,
      quantity: p.so_luong || 0,
      createdAt: p.created_at,
      trang_thai: p.trang_thai,
      noi_bat: p.noi_bat,
      giam_gia: p.giam_gia
    }));
  },

  async createProduct(productData) {
    // Resolve category id
    let categoryId = productData.category_id || null;
    if (!categoryId && productData.category) {
      // Find matching category name or create it
      const { data: catData } = await supabase
        .from('danh_muc')
        .select('id')
        .ilike('ten_danh_muc', productData.category.trim())
        .maybeSingle();
      
      if (catData) {
        categoryId = catData.id;
      } else {
        // Create new category if not found
        const { data: newCat, error: catErr } = await supabase
          .from('danh_muc')
          .insert([{ ten_danh_muc: productData.category.trim() }])
          .select()
          .single();
        if (!catErr && newCat) {
          categoryId = newCat.id;
        }
      }
    }

    if (!categoryId) {
      // Fallback: get first available category
      const { data: firstCat } = await supabase.from('danh_muc').select('id').limit(1);
      if (firstCat && firstCat.length > 0) {
        categoryId = firstCat[0].id;
      }
    }

    const payload = {
      ten_san_pham: productData.name,
      slug: (productData.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      mo_ta: productData.description || '',
      gia_ban: Number(productData.price) || 0,
      gia_goc: Number(productData.gia_goc || productData.price) || 0,
      so_luong: Number(productData.quantity) || 0,
      hinh_anh: productData.image || '/assets/images/product/medium-size/1-9.jpg',
      danh_muc_id: categoryId,
      trang_thai: productData.trang_thai !== undefined ? productData.trang_thai : true,
      noi_bat: productData.noi_bat !== undefined ? productData.noi_bat : false,
      giam_gia: Number(productData.giam_gia) || 0
    };

    const { data, error } = await supabase
      .from('san_pham')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error("Error creating product:", error);
      throw error;
    }
    return data;
  },

  async updateProduct(id, updateData) {
    let categoryId = updateData.category_id;
    if (!categoryId && updateData.category) {
      const { data: catData } = await supabase
        .from('danh_muc')
        .select('id')
        .ilike('ten_danh_muc', updateData.category.trim())
        .maybeSingle();
      if (catData) {
        categoryId = catData.id;
      }
    }

    const payload = {};
    if (updateData.name !== undefined) {
      payload.ten_san_pham = updateData.name;
      payload.slug = updateData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (updateData.description !== undefined) payload.mo_ta = updateData.description;
    if (updateData.price !== undefined) payload.gia_ban = Number(updateData.price);
    if (updateData.gia_goc !== undefined) payload.gia_goc = Number(updateData.gia_goc);
    if (updateData.quantity !== undefined) payload.so_luong = Number(updateData.quantity);
    if (updateData.image !== undefined) payload.hinh_anh = updateData.image;
    if (categoryId !== undefined && categoryId !== null) payload.danh_muc_id = categoryId;
    if (updateData.trang_thai !== undefined) payload.trang_thai = updateData.trang_thai;
    if (updateData.noi_bat !== undefined) payload.noi_bat = updateData.noi_bat;
    if (updateData.giam_gia !== undefined) payload.giam_gia = Number(updateData.giam_gia);

    const { data, error } = await supabase
      .from('san_pham')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating product:", error);
      throw error;
    }
    return data;
  },

  async deleteProduct(id) {
    const { error } = await supabase
      .from('san_pham')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting product:", error);
      throw error;
    }
    return true;
  },

  // --- CONTACTS (Local JSON backup hybrid) ---
  async getAllContacts() {
    return readLocalContacts();
  },

  async createContact(contactData) {
    const contacts = readLocalContacts();
    const newContact = {
      id: contacts.length > 0 ? Math.max(...contacts.map(c => c.id)) + 1 : 1,
      name: contactData.name || 'N/A',
      email: contactData.email || 'N/A',
      phone: contactData.phone || '',
      message: contactData.message || '',
      reply: null,
      replyAt: null,
      createdAt: new Date().toISOString()
    };
    contacts.push(newContact);
    writeLocalContacts(contacts);
    return newContact;
  },

  async replyContact(id, replyText) {
    const contacts = readLocalContacts();
    const idx = contacts.findIndex(c => c.id === Number(id));
    if (idx !== -1) {
      contacts[idx].reply = replyText;
      contacts[idx].replyAt = new Date().toISOString();
      writeLocalContacts(contacts);
      return contacts[idx];
    }
    return null;
  },

  async deleteContact(id) {
    const contacts = readLocalContacts();
    const filtered = contacts.filter(c => c.id !== Number(id));
    writeLocalContacts(filtered);
    return true;
  },

  // --- ORDERS (`don_hang` and `chi_tiet_don_hang`) ---
  async getAllOrders() {
    const { data, error } = await supabase
      .from('don_hang')
      .select(`
        *,
        nguoi_dung:nguoi_dung_id (
          ho_ten,
          email,
          so_dien_thoai
        ),
        chi_tiet_don_hang (
          id,
          so_luong,
          don_gia,
          san_pham:san_pham_id (
            ten_san_pham,
            hinh_anh
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error listing orders:", error);
      throw error;
    }

    return (data || []).map(o => {
      const items = (o.chi_tiet_don_hang || []).map(item => ({
        id: item.id,
        name: item.san_pham ? item.san_pham.ten_san_pham : "Sản phẩm",
        price: item.don_gia,
        image: item.san_pham ? item.san_pham.hinh_anh : "",
        quantity: item.so_luong
      }));

      return {
        id: o.id,
        code: `ORD-${o.id.substring(0, 5).toUpperCase()}`,
        customerName: o.nguoi_dung ? o.nguoi_dung.ho_ten : "Ẩn danh",
        email: o.nguoi_dung ? o.nguoi_dung.email : "",
        phone: o.nguoi_dung ? o.nguoi_dung.so_dien_thoai : "",
        paymentMethod: "Cash on Delivery",
        items,
        total: o.tong_tien,
        status: o.trang_thai || "Processing",
        createdAt: o.created_at,
        userId: o.nguoi_dung_id
      };
    });
  },

  async createOrder(orderData) {
    // Update user details if userId is provided
    if (orderData.userId) {
      try {
        const updatePayload = {
          ho_ten: orderData.customerName,
          so_dien_thoai: orderData.phone
        };
        if (orderData.email) {
          updatePayload.email = orderData.email;
        }
        await supabase
          .from('nguoi_dung')
          .update(updatePayload)
          .eq('id', orderData.userId);
      } catch (userUpdErr) {
        console.error("Error updating user details during checkout:", userUpdErr);
      }
    }

    // Insert into `don_hang`
    const orderPayload = {
      nguoi_dung_id: orderData.userId,
      tong_tien: Number(orderData.total) || 0,
      trang_thai: "Processing"
    };

    const { data: newOrder, error: orderErr } = await supabase
      .from('don_hang')
      .insert([orderPayload])
      .select()
      .single();

    if (orderErr) {
      console.error("Error creating order:", orderErr);
      throw orderErr;
    }

    // Insert items into `chi_tiet_don_hang`
    const detailsPayload = [];
    for (const item of (orderData.items || [])) {
      let productId = item.id;
      // Check if product ID is a valid UUID
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId);
      if (!isUUID) {
        // Look up by name
        const { data: prodData } = await supabase
          .from('san_pham')
          .select('id')
          .ilike('ten_san_pham', item.name.trim())
          .limit(1)
          .maybeSingle();
        if (prodData) {
          productId = prodData.id;
        } else {
          // Fallback: get first available product in DB
          const { data: firstProd } = await supabase.from('san_pham').select('id').limit(1);
          if (firstProd && firstProd.length > 0) {
            productId = firstProd[0].id;
          }
        }
      }

      detailsPayload.push({
        don_hang_id: newOrder.id,
        san_pham_id: productId,
        so_luong: Number(item.quantity) || 1,
        don_gia: Number(item.price) || 0
      });

      // Update product inventory stock
      try {
        const { data: prod, error: prodErr } = await supabase
          .from('san_pham')
          .select('so_luong')
          .eq('id', productId)
          .maybeSingle();

        if (!prodErr && prod) {
          const currentQty = Number(prod.so_luong) || 0;
          const purchasedQty = Number(item.quantity) || 1;
          const newQty = Math.max(0, currentQty - purchasedQty);
          await supabase
            .from('san_pham')
            .update({ so_luong: newQty })
            .eq('id', productId);
        }
      } catch (stockErr) {
        console.error("Error updating stock for product ID:", productId, stockErr);
      }
    }

    if (detailsPayload.length > 0) {
      const { error: detailsErr } = await supabase
        .from('chi_tiet_don_hang')
        .insert(detailsPayload);

      if (detailsErr) {
        console.error("Error creating order details:", detailsErr);
      }
    }

    return newOrder;
  },

  async updateOrder(id, updateData) {
    const payload = {};
    if (updateData.status !== undefined) payload.trang_thai = updateData.status;

    const { data, error } = await supabase
      .from('don_hang')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error("Error updating order:", error);
      throw error;
    }
    return data;
  },

  async deleteOrder(id) {
    // Delete details first
    await supabase.from('chi_tiet_don_hang').delete().eq('don_hang_id', id);

    const { error } = await supabase
      .from('don_hang')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting order:", error);
      throw error;
    }
    return true;
  }
};
