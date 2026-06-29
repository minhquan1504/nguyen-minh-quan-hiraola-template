import { useState, useEffect, useMemo } from "react";
import { getCurrentUser, logout, formatPrice, getCurrency, RATES, type User } from "../utils/store";
import "./AdminDashboard.css";

type Product = {
  id: string | number;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
  quantity: number;
  createdAt?: string;
};

type ContactMessage = {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  reply?: string | null;
  replyAt?: string | null;
  createdAt: string;
};

type OrderItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type Order = {
  id: string | number;
  code: string;
  customerName: string;
  email: string;
  phone: string;
  paymentMethod: string;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt: string;
};

type NotificationItem = {
  id: string;
  type: "order" | "contact";
  title: string;
  message: string;
  time: string;
  read: boolean;
};

export const AdminDashboard = () => {
  const [admin, setAdmin] = useState<User | null>(() => getCurrentUser());
  const [currency, setCurrencyState] = useState(() => getCurrency());
  const [activeTab, setActiveTab] = useState<"dashboard" | "users" | "products" | "contacts" | "orders">("dashboard");

  // Data states
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [availableImages, setAvailableImages] = useState<string[]>([]);
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string | number, boolean>>({});
  const [acknowledgedOrderIds, setAcknowledgedOrderIds] = useState<Set<string>>(new Set());
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [acknowledgedContactIds, setAcknowledgedContactIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const handleCurrencyChange = (e: Event) => {
      const customEvent = e as CustomEvent<"VND" | "USD" | "GBP">;
      setCurrencyState(customEvent.detail ?? getCurrency());
    };
    window.addEventListener("currency-change", handleCurrencyChange);
    return () => window.removeEventListener("currency-change", handleCurrencyChange);
  }, []);

  // Loading/Error states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Modals state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  const [userForm, setUserForm] = useState({ firstName: "", lastName: "", email: "", password: "", role: "user", phone: "" });

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productForm, setProductForm] = useState({ name: "", price: "", image: "", description: "", category: "Exquisite Rings", quantity: 10 });

  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<ContactMessage | null>(null);
  const [replyForm, setReplyForm] = useState({ replyText: "" });

  // Delete Confirmation Modal State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string | number;
    type: "user" | "product" | "contact" | "order";
    displayName: string;
  } | null>(null);

  // Order Detail Modal State
  const [orderDetailModalOpen, setOrderDetailModalOpen] = useState(false);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);

  // Search and Filter states
  const [usersSearch, setUsersSearch] = useState("");
  const [usersRoleFilter, setUsersRoleFilter] = useState("all");

  const [productsSearch, setProductsSearch] = useState("");
  const [productsCategoryFilter, setProductsCategoryFilter] = useState("all");

  const [ordersSearch, setOrdersSearch] = useState("");
  const [ordersStatusFilter, setOrdersStatusFilter] = useState("all");

  const [contactsSearch, setContactsSearch] = useState("");

  // Export to CSV helper
  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    const keys = Object.keys(data[0]).filter(k => typeof data[0][k] !== 'object' && typeof data[0][k] !== 'function');
    const headers = keys.join(",");
    const rows = data.map(obj => 
      keys.map(k => {
        const str = String(obj[k] ?? "").replace(/"/g, '""');
        return `"${str}"`;
      }).join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper to map English order status to Vietnamese
  const mapStatusToVi = (status: string) => {
    switch (status) {
      case "Pending": return "Chờ xử lý";
      case "Processing": return "Đang xử lý";
      case "Delivered": return "Đã giao hàng";
      case "Cancelled": return "Đã hủy";
      default: return status;
    }
  };

  // Filtered lists
  const filteredUsers = useMemo(() => {
    const list = users.filter(u => {
      const matchesSearch = `${u.firstName} ${u.lastName} ${u.email} ${u.phone || ""}`.toLowerCase().includes(usersSearch.toLowerCase());
      const matchesRole = usersRoleFilter === "all" || u.role === usersRoleFilter;
      return matchesSearch && matchesRole;
    });
    // Sort admin first
    return [...list].sort((a, b) => {
      if (a.role === "admin" && b.role !== "admin") return -1;
      if (a.role !== "admin" && b.role === "admin") return 1;
      return 0;
    });
  }, [users, usersSearch, usersRoleFilter]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(productsSearch.toLowerCase());
      const matchesCategory = productsCategoryFilter === "all" || p.category === productsCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, productsSearch, productsCategoryFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = `${o.code} ${o.customerName} ${o.phone} ${o.email}`.toLowerCase().includes(ordersSearch.toLowerCase());
      const matchesStatus = ordersStatusFilter === "all" || o.status === ordersStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, ordersSearch, ordersStatusFilter]);

  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      return `${c.name} ${c.email} ${c.phone} ${c.message}`.toLowerCase().includes(contactsSearch.toLowerCase());
    });
  }, [contacts, contactsSearch]);

  // System Logs activities feed
  const systemActivities = useMemo(() => {
    const logs: { id: string; text: string; date: Date; icon: string; type: string }[] = [];
    
    users.forEach(u => {
      if (u.createdAt) {
        logs.push({
          id: `u-${u.id}`,
          text: `Khách hàng ${u.firstName} ${u.lastName} đã đăng ký tài khoản mới.`,
          date: new Date(u.createdAt),
          icon: "fa-user-plus",
          type: "user"
        });
      }
    });

    products.forEach(p => {
      if (p.createdAt) {
        logs.push({
          id: `p-${p.id}`,
          text: `Sản phẩm '${p.name}' đã được thêm vào hệ thống.`,
          date: new Date(p.createdAt),
          icon: "fa-diamond",
          type: "product"
        });
      }
    });

    contacts.forEach(c => {
      if (c.createdAt) {
        logs.push({
          id: `c-${c.id}`,
          text: `Tin nhắn liên hệ mới từ '${c.name}' (${c.email}).`,
          date: new Date(c.createdAt),
          icon: "fa-envelope",
          type: "contact"
        });
      }
    });

    orders.forEach(o => {
      if (o.createdAt) {
        logs.push({
          id: `o-${o.id}`,
          text: `Đơn hàng mới ${o.code} trị giá ${formatPrice(o.total)} được tạo thành công.`,
          date: new Date(o.createdAt),
          icon: "fa-shopping-bag",
          type: "order"
        });
      }
    });

    return logs.sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);
  }, [users, products, contacts, orders]);

  // 7-day Sales Revenue chart points
  const last7DaysData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("vi-VN", { weekday: "short", day: "numeric" });
      
      const total = orders
        .filter(o => o.status !== "Cancelled" && o.createdAt.startsWith(dateStr))
        .reduce((sum, o) => sum + o.total, 0);
      
      data.push({ label, total });
    }
    return data;
  }, [orders]);

  // Access check
  const isAdmin = admin && admin.role === "admin";

  useEffect(() => {
    if (isAdmin) {
      fetchDashboardData();
    }
  }, [activeTab]);

  useEffect(() => {
    if (isAdmin) {
      fetch("/api/images")
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setAvailableImages(data);
          }
        })
        .catch(err => console.error("Error fetching images:", err));
    }
  }, [admin, isAdmin]);

  useEffect(() => {
    if (!isAdmin || !admin) return;

    const playNotificationSound = () => {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const playNote = (freq: number, startTime: number, duration: number) => {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.value = freq;
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          osc.start(startTime);
          osc.stop(startTime + duration);
        };
        const now = audioCtx.currentTime;
        playNote(523.25, now, 0.3); // C5
        playNote(783.99, now + 0.15, 0.4); // G5
      } catch (err) {
        console.error("Audio play failed:", err);
      }
    };

    const pollUpdates = async () => {
      try {
        const headers = {
          "Authorization": `Bearer ${admin.id}`,
          "Content-Type": "application/json"
        };
        const [oRes, cRes] = await Promise.all([
          fetch("/api/orders", { headers }),
          fetch("/api/contacts", { headers })
        ]);

        if (oRes.ok && cRes.ok) {
          const fetchedOrders: any[] = await oRes.json();
          const fetchedContacts: any[] = await cRes.json();

          let hasNew = false;
          const newNotifs: NotificationItem[] = [];

          // 1. Check new orders
          if (acknowledgedOrderIds.size > 0) {
            const newOrders = fetchedOrders.filter(o => !acknowledgedOrderIds.has(String(o.id)));
            if (newOrders.length > 0) {
              hasNew = true;
              newOrders.forEach(order => {
                const message = `Khách hàng ${order.customerName} vừa đặt đơn ${order.code} với tổng tiền ${formatPrice(Number(order.total))}`;
                newNotifs.push({
                  id: `order-${order.id}`,
                  type: "order",
                  title: "Đơn hàng mới",
                  message,
                  time: new Date(order.createdAt || new Date()).toLocaleTimeString("vi-VN"),
                  read: false
                });
                window.dispatchEvent(new CustomEvent("show-toast", { detail: { message: `🔔 Đơn hàng mới: ${message}`, type: "info" } }));
              });
              setOrders(fetchedOrders);
              setAcknowledgedOrderIds(prev => {
                const next = new Set(prev);
                newOrders.forEach(o => next.add(String(o.id)));
                return next;
              });
            }
          } else {
            setAcknowledgedOrderIds(new Set(fetchedOrders.map(o => String(o.id))));
            setOrders(fetchedOrders);
          }

          // 2. Check new contact inquiries / complaints
          if (acknowledgedContactIds.size > 0) {
            const newContacts = fetchedContacts.filter(c => !acknowledgedContactIds.has(Number(c.id)));
            if (newContacts.length > 0) {
              hasNew = true;
              newContacts.forEach(contact => {
                const message = `Khách hàng ${contact.name} gửi khiếu nại: "${contact.message.substring(0, 40)}${contact.message.length > 40 ? '...' : ''}"`;
                newNotifs.push({
                  id: `contact-${contact.id}`,
                  type: "contact",
                  title: "Khiếu nại & Liên hệ mới",
                  message,
                  time: new Date(contact.createdAt || new Date()).toLocaleTimeString("vi-VN"),
                  read: false
                });
                window.dispatchEvent(new CustomEvent("show-toast", { detail: { message: `📩 Khiếu nại/Liên hệ mới: ${message}`, type: "info" } }));
              });
              setContacts(fetchedContacts);
              setAcknowledgedContactIds(prev => {
                const next = new Set(prev);
                newContacts.forEach(c => next.add(Number(c.id)));
                return next;
              });
            }
          } else {
            setAcknowledgedContactIds(new Set(fetchedContacts.map(c => Number(c.id))));
            setContacts(fetchedContacts);
          }

          if (hasNew) {
            playNotificationSound();
            setNotifications(prev => [...newNotifs, ...prev]);
          }
        }
      } catch (err) {
        console.error("Error polling updates:", err);
      }
    };

    const intervalId = setInterval(pollUpdates, 5000);
    return () => clearInterval(intervalId);
  }, [admin, isAdmin, acknowledgedOrderIds, acknowledgedContactIds]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setErrorMsg("");
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      if (activeTab === "dashboard") {
        // Fetch all data for calculations
        const [uRes, pRes, cRes, oRes] = await Promise.all([
          fetch("/api/users", { headers }),
          fetch("/api/products"),
          fetch("/api/contacts", { headers }),
          fetch("/api/orders", { headers })
        ]);

        if (uRes.ok && pRes.ok && cRes.ok && oRes.ok) {
          setUsers(await uRes.json());
          setProducts(await pRes.json());
          setContacts(await cRes.json());
          setOrders(await oRes.json());
        }
      } else if (activeTab === "users") {
        const res = await fetch("/api/users", { headers });
        if (res.ok) setUsers(await res.json());
        else setErrorMsg("Không thể lấy danh sách người dùng.");
      } else if (activeTab === "products") {
        const res = await fetch("/api/products");
        if (res.ok) setProducts(await res.json());
        else setErrorMsg("Không thể lấy danh sách sản phẩm.");
      } else if (activeTab === "contacts") {
        const res = await fetch("/api/contacts", { headers });
        if (res.ok) setContacts(await res.json());
        else setErrorMsg("Không thể lấy danh sách liên hệ.");
      } else if (activeTab === "orders") {
        const res = await fetch("/api/orders", { headers });
        if (res.ok) setOrders(await res.json());
        else setErrorMsg("Không thể lấy danh sách đơn hàng.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Lỗi kết nối tới máy chủ backend.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string, isSuccess = true) => {
    if (isSuccess) {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(""), 3000);
    } else {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(""), 3000);
    }
  };

  /* USER CRUD */
  const handleOpenUserModal = (user: Partial<User> | null = null) => {
    setEditingUser(user);
    if (user) {
      setUserForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        password: user.password || "",
        role: user.role || "user",
        phone: user.phone || ""
      });
    } else {
      setUserForm({ firstName: "", lastName: "", email: "", password: "", role: "user", phone: "" });
    }
    setUserModalOpen(true);
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      if (editingUser?.id) {
        // Edit User
        const response = await fetch(`/api/users/${editingUser.id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(userForm)
        });
        const data = await response.json();
        if (response.ok) {
          showToast("Đã cập nhật tài khoản thành công!");
          setUserModalOpen(false);
          fetchDashboardData();
        } else {
          showToast(data.error || "Cập nhật tài khoản thất bại.", false);
        }
      } else {
        // Add User
        const response = await fetch("/api/users", {
          method: "POST",
          headers,
          body: JSON.stringify(userForm)
        });
        const data = await response.json();
        if (response.ok) {
          showToast("Đã tạo tài khoản mới thành công!");
          setUserModalOpen(false);
          fetchDashboardData();
        } else {
          showToast(data.error || "Tạo tài khoản thất bại.", false);
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  const requestDeleteUser = (id: string | number) => {
    const targetUser = users.find(u => u.id === id);
    if (targetUser && targetUser.role === "admin") {
      showToast("Không thể xóa tài khoản Quản trị viên (Admin)!", false);
      return;
    }

    if (id === admin?.id) {
      showToast("Bạn không thể tự xóa tài khoản của chính mình!", false);
      return;
    }

    setDeleteTarget({
      id,
      type: "user",
      displayName: `tài khoản ${targetUser ? `${targetUser.firstName} ${targetUser.lastName}` : `ID ${id}`}`
    });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteUser = async (id: string | number) => {
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers
      });
      if (response.ok) {
        showToast("Đã xóa tài khoản thành công!");
        fetchDashboardData();
      } else {
        const data = await response.json();
        showToast(data.error || "Xóa tài khoản thất bại.", false);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  /* PRODUCT CRUD */
  const handleOpenProductModal = (product: Partial<Product> | null = null) => {
    setEditingProduct(product);
    if (product) {
      const rate = RATES[getCurrency()];
      const displayPrice = product.price ? String(Number((product.price / rate).toFixed(2))) : "";
      setProductForm({
        name: product.name || "",
        price: displayPrice,
        image: product.image || "",
        description: product.description || "",
        category: product.category || "Exquisite Rings",
        quantity: product.quantity || 10
      });
    } else {
      setProductForm({ name: "", price: "", image: "", description: "", category: "Exquisite Rings", quantity: 10 });
    }
    setProductModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    const rate = RATES[getCurrency()];
    const basePrice = Math.round(parseFloat(productForm.price) * rate);
    const submissionBody = {
      ...productForm,
      price: basePrice
    };

    try {
      if (editingProduct?.id) {
        // Edit Product
        const response = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(submissionBody)
        });
        const data = await response.json();
        if (response.ok) {
          showToast("Đã cập nhật sản phẩm thành công!");
          setProductModalOpen(false);
          fetchDashboardData();
        } else {
          showToast(data.error || "Cập nhật sản phẩm thất bại.", false);
        }
      } else {
        // Add Product
        const response = await fetch("/api/products", {
          method: "POST",
          headers,
          body: JSON.stringify(submissionBody)
        });
        const data = await response.json();
        if (response.ok) {
          showToast("Đã thêm sản phẩm thành công!");
          setProductModalOpen(false);
          fetchDashboardData();
        } else {
          showToast(data.error || "Thêm sản phẩm thất bại.", false);
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  const requestDeleteProduct = (id: string | number) => {
    const targetProduct = products.find(p => p.id === id);
    setDeleteTarget({
      id,
      type: "product",
      displayName: `sản phẩm "${targetProduct ? targetProduct.name : `ID ${id}`}"`
    });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteProduct = async (id: string | number) => {
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers
      });
      if (response.ok) {
        showToast("Đã xóa sản phẩm thành công!");
        fetchDashboardData();
      } else {
        const data = await response.json();
        showToast(data.error || "Xóa sản phẩm thất bại.", false);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  /* CONTACT REPLY AND DELETE */
  const handleOpenReplyModal = (contact: ContactMessage) => {
    setSelectedContact(contact);
    setReplyForm({ replyText: contact.reply || "" });
    setReplyModalOpen(true);
  };

  const handleContactReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact) return;

    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      const response = await fetch(`/api/contacts/${selectedContact.id}/reply`, {
        method: "POST",
        headers,
        body: JSON.stringify({ replyText: replyForm.replyText })
      });
      const data = await response.json();
      if (response.ok) {
        showToast("Đã gửi phản hồi khiếu nại thành công!");
        setReplyModalOpen(false);
        fetchDashboardData();
      } else {
        showToast(data.error || "Gửi phản hồi thất bại.", false);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  const requestDeleteContact = (id: string | number) => {
    const targetContact = contacts.find(c => c.id === id);
    setDeleteTarget({
      id,
      type: "contact",
      displayName: `thư liên hệ của "${targetContact ? targetContact.name : `ID ${id}`}"`
    });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteContact = async (id: string | number) => {
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      const response = await fetch(`/api/contacts/${id}`, {
        method: "DELETE",
        headers
      });
      if (response.ok) {
        showToast("Đã xóa liên hệ thành công!");
        fetchDashboardData();
      } else {
        showToast("Xóa liên hệ thất bại.", false);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  /* ORDER STATUS CHANGE */
  const handleOrderStatusChange = async (id: string | number, status: string) => {
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      const response = await fetch(`/api/orders/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        showToast("Cập nhật trạng thái đơn hàng thành công!");
        fetchDashboardData();
      } else {
        showToast("Cập nhật trạng thái đơn hàng thất bại.", false);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  const requestDeleteOrder = (id: string | number) => {
    const targetOrder = orders.find(o => o.id === id);
    setDeleteTarget({
      id,
      type: "order",
      displayName: `đơn hàng "${targetOrder ? targetOrder.code : `ID ${id}`}"`
    });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteOrder = async (id: string | number) => {
    const headers = {
      "Authorization": `Bearer ${admin?.id}`,
      "Content-Type": "application/json"
    };

    try {
      const response = await fetch(`/api/orders/${id}`, {
        method: "DELETE",
        headers
      });
      if (response.ok) {
        showToast("Đã xóa đơn hàng thành công!");
        fetchDashboardData();
      } else {
        showToast("Xóa đơn hàng thất bại.", false);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi server backend.", false);
    }
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    const { id, type } = deleteTarget;
    setDeleteConfirmOpen(false);
    setDeleteTarget(null);

    if (type === "user") {
      await handleDeleteUser(id);
    } else if (type === "product") {
      await handleDeleteProduct(id);
    } else if (type === "contact") {
      await handleDeleteContact(id);
    } else if (type === "order") {
      await handleDeleteOrder(id);
    }
  };

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    logout();
    setAdmin(null);
    window.location.href = "/login-register.html";
  };

  const handleOpenOrderDetailModal = (order: Order) => {
    setSelectedOrderDetail(order);
    setOrderDetailModalOpen(true);
  };

  if (!isAdmin) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh", padding: "40px", fontFamily: "sans-serif" }}>
        <div style={{ background: "#fff", padding: "50px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.05)", textAlign: "center", maxWidth: "480px" }}>
          <i className="fa fa-lock" style={{ fontSize: "64px", color: "#fc5a5a", marginBottom: "20px" }}></i>
          <h2 style={{ fontSize: "24px", color: "#1e1e2d", marginBottom: "15px" }}>Quyền Truy Cập Bị Từ Chối</h2>
          <p style={{ color: "#6b7280", lineHeight: "1.6", marginBottom: "25px" }}>
            Trang này chỉ dành riêng cho Quản trị viên (Admin). Vui lòng đăng nhập bằng tài khoản Admin để truy cập trang này.
          </p>
          <a href="login-register.html" className="admin-btn admin-btn-primary" style={{ padding: "12px 28px", textDecoration: "none" }}>
            Đăng nhập Admin
          </a>
        </div>
      </div>
    );
  }

  // Dashboard calculations
  const totalRevenue = orders.reduce((sum, o) => o.status !== "Cancelled" ? sum + o.total : sum, 0);

  return (
    <div className="admin-dashboard-container">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <h3>Hiraola<span>Admin</span></h3>
        </div>
        <ul className="admin-sidebar-menu">
          <li className="admin-sidebar-item">
            <a href="/index.html" className="admin-sidebar-link" style={{ borderLeft: "3.5px solid #cda557" }}>
              <i className="fa fa-arrow-left" style={{ color: "#cda557" }} />
              <span style={{ color: "#ffffff", fontWeight: "bold" }}>Quay lại Shop</span>
            </a>
          </li>
          <li className={`admin-sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}>
            <a className="admin-sidebar-link" onClick={() => setActiveTab("dashboard")}>
              <i className="fa fa-tachometer" />
              <span>Tổng Quan Dashboard</span>
            </a>
          </li>
          <li className={`admin-sidebar-item ${activeTab === "users" ? "active" : ""}`}>
            <a className="admin-sidebar-link" onClick={() => setActiveTab("users")}>
              <i className="fa fa-users" />
              <span>Tài Khoản Người Dùng</span>
            </a>
          </li>
          <li className={`admin-sidebar-item ${activeTab === "products" ? "active" : ""}`}>
            <a className="admin-sidebar-link" onClick={() => setActiveTab("products")}>
              <i className="fa fa-diamond" />
              <span>Danh Sách Sản Phẩm</span>
            </a>
          </li>
          <li className={`admin-sidebar-item ${activeTab === "contacts" ? "active" : ""}`}>
            <a className="admin-sidebar-link" onClick={() => setActiveTab("contacts")} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <i className="fa fa-envelope" />
                <span>Ý Kiến & Liên Hệ</span>
              </span>
              {contacts.filter(c => !c.reply).length > 0 && (
                <span style={{
                  background: "#fc5a5a",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: "bold",
                  borderRadius: "10px",
                  padding: "2px 8px",
                  lineHeight: "1"
                }}>
                  {contacts.filter(c => !c.reply).length}
                </span>
              )}
            </a>
          </li>
          <li className={`admin-sidebar-item ${activeTab === "orders" ? "active" : ""}`}>
            <a className="admin-sidebar-link" onClick={() => setActiveTab("orders")} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <i className="fa fa-shopping-bag" />
                <span>Quản Lý Đơn Hàng</span>
              </span>
              {orders.filter(o => o.status === "Processing").length > 0 && (
                <span style={{
                  background: "#fc5a5a",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: "bold",
                  borderRadius: "10px",
                  padding: "2px 8px",
                  lineHeight: "1"
                }}>
                  {orders.filter(o => o.status === "Processing").length}
                </span>
              )}
            </a>
          </li>
        </ul>
        <div className="admin-sidebar-footer">
          <button className="admin-sidebar-btn-logout" onClick={handleLogout}>
            <i className="fa fa-sign-out" style={{ marginRight: "8px" }} />
            <span>Đăng Xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="admin-main-content">
        {successMsg && <div className="alert alert-success" style={{ position: "fixed", top: "20px", right: "20px", zIndex: 2000, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", backgroundColor: "#d4edda", color: "#155724", border: "none", borderRadius: "8px", padding: "14px 24px" }}>{successMsg}</div>}
        {errorMsg && <div className="alert alert-danger" style={{ position: "fixed", top: "20px", right: "20px", zIndex: 2000, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", backgroundColor: "#f8d7da", color: "#721c24", border: "none", borderRadius: "8px", padding: "14px 24px" }}>{errorMsg}</div>}

        <header className="admin-header">
          <div>
            <h1>Trang Quản Trị</h1>
            <p style={{ margin: "5px 0 0 0", color: "#777", fontSize: "14px" }}>
              {activeTab === "dashboard" && "Thống kê tổng quan và báo cáo mới nhất"}
              {activeTab === "users" && "Quản lý tài khoản khách hàng và nhân viên hệ thống"}
              {activeTab === "products" && "Thêm, cập nhật hoặc xóa các sản phẩm trong kho hàng"}
              {activeTab === "contacts" && "Xem tin nhắn, khiếu nại và phản hồi người dùng"}
              {activeTab === "orders" && "Theo dõi hóa đơn mua hàng và tiến độ giao hàng"}
            </p>
          </div>
          <div className="admin-header-actions" style={{ display: "flex", alignItems: "center", gap: "25px" }}>
            {/* Notification Bell */}
            <div className="admin-notifications-container" style={{ position: "relative" }}>
              <button 
                onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#333",
                  fontSize: "20px",
                  cursor: "pointer",
                  position: "relative",
                  padding: "5px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
                title="Thông Báo Mới"
              >
                <i className="fa fa-bell" style={{ color: "#cda557" }} />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span style={{
                    position: "absolute",
                    top: "0px",
                    right: "0px",
                    background: "#ff4d4f",
                    color: "white",
                    fontSize: "10px",
                    borderRadius: "50%",
                    width: "16px",
                    height: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "bold",
                    border: "2px solid white"
                  }}>
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {showNotificationsDropdown && (
                <div style={{
                  position: "absolute",
                  top: "100%",
                  right: "0",
                  width: "320px",
                  background: "white",
                  border: "1px solid #edf2f7",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  borderRadius: "8px",
                  marginTop: "12px",
                  zIndex: 2000,
                  maxHeight: "360px",
                  overflowY: "auto",
                  padding: "10px 0"
                }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 15px",
                    borderBottom: "1px solid #edf2f7"
                  }}>
                    <span style={{ fontWeight: "bold", fontSize: "14px", color: "#333" }}>Thông Báo Gần Đây</span>
                    {notifications.length > 0 && (
                      <button 
                        onClick={() => {
                          setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#cda557",
                          fontSize: "12px",
                          cursor: "pointer",
                          fontWeight: "500"
                        }}
                      >
                        Đánh dấu đã đọc
                      </button>
                    )}
                  </div>
                  <div style={{ padding: "5px 0" }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: "20px", textAlign: "center", color: "#888", fontSize: "13px" }}>
                        <i className="fa fa-bell-o" style={{ fontSize: "24px", color: "#ccc", display: "block", marginBottom: "8px" }} />
                        Không có thông báo mới nào
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          style={{
                            padding: "12px 15px",
                            borderBottom: "1px solid #f7fafc",
                            background: n.read ? "transparent" : "#fbf8f2",
                            cursor: "pointer",
                            transition: "background 0.2s"
                          }}
                          onClick={() => {
                            // Mark as read
                            setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item));
                            // Navigate to tab
                            if (n.type === "order") {
                              setActiveTab("orders");
                            } else if (n.type === "contact") {
                              setActiveTab("contacts");
                            }
                            setShowNotificationsDropdown(false);
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                            <span style={{ fontWeight: "600", fontSize: "13px", color: "#333" }}>
                              {n.type === "order" ? "🛒 " : "📩 "}
                              {n.title}
                            </span>
                            <span style={{ fontSize: "11px", color: "#999" }}>{n.time}</span>
                          </div>
                          <p style={{ margin: 0, fontSize: "12px", color: "#555", lineHeight: "1.4" }}>{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="admin-user-profile" style={{ display: "flex", alignItems: "center", gap: "10px", margin: 0 }}>
              <div className="admin-user-avatar">
                {admin.firstName.charAt(0).toUpperCase()}
              </div>
              <span className="admin-user-name">{admin.firstName} {admin.lastName}</span>
            </div>
          </div>
        </header>

        {loading && <p style={{ color: "#cda557", fontWeight: "bold" }}>Đang tải dữ liệu từ hệ thống...</p>}

        {/* Tab 1: Dashboard Overview */}
        {activeTab === "dashboard" && (
          <>
            <div className="admin-stats-grid">
              <div className="admin-stat-card blue">
                <div className="admin-stat-icon-wrapper">
                  <i className="fa fa-users" />
                </div>
                <div className="admin-stat-info">
                  <h5>Tổng Khách Hàng</h5>
                  <h2>{users.length}</h2>
                </div>
              </div>

              <div className="admin-stat-card green">
                <div className="admin-stat-icon-wrapper">
                  <i className="fa fa-diamond" />
                </div>
                <div className="admin-stat-info">
                  <h5>Sản Phẩm</h5>
                  <h2>{products.length}</h2>
                </div>
              </div>

              <div className="admin-stat-card orange">
                <div className="admin-stat-icon-wrapper">
                  <i className="fa fa-envelope" />
                </div>
                <div className="admin-stat-info">
                  <h5>Liên Hệ & Khiếu Nại</h5>
                  <h2 style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                    {contacts.length}
                    {contacts.filter(c => !c.reply).length > 0 && (
                      <span style={{ fontSize: "11px", color: "#ef4444", fontWeight: "600", textTransform: "none" }}>
                        ({contacts.filter(c => !c.reply).length} chờ)
                      </span>
                    )}
                  </h2>
                </div>
              </div>

              <div className="admin-stat-card purple">
                <div className="admin-stat-icon-wrapper">
                  <i className="fa fa-shopping-bag" />
                </div>
                <div className="admin-stat-info">
                  <h5>Tổng Doanh Thu</h5>
                  <h2>{formatPrice(totalRevenue)}</h2>
                </div>
              </div>
            </div>

            {/* Sales Chart Card */}
            <div className="admin-section-card chart-card" style={{ marginBottom: "30px" }}>
              <div className="admin-section-header">
                <h2>Doanh Thu 7 Ngày Qua (Sales Revenue)</h2>
                <span className="admin-badge admin-badge-admin" style={{ background: "rgba(201,168,117,0.1)", color: "#c9a875", border: "1px solid rgba(201,168,117,0.3)" }}>Phân Tích Trực Tiếp</span>
              </div>
              <div style={{ position: "relative", width: "100%", height: "260px", padding: "10px 0" }}>
                {orders.length === 0 ? (
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "#888" }}>
                    Chưa có dữ liệu đơn hàng.
                  </div>
                ) : (
                  <svg viewBox="0 0 600 240" style={{ width: "100%", height: "100%" }}>
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#c9a875" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#c9a875" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    
                    {/* Grid lines */}
                    <line x1="50" y1="40" x2="550" y2="40" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                    <line x1="50" y1="100" x2="550" y2="100" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                    <line x1="50" y1="160" x2="550" y2="160" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                    <line x1="50" y1="200" x2="550" y2="200" stroke="rgba(255,255,255,0.1)" />

                    {/* Chart Paths */}
                    {(() => {
                      const maxVal = Math.max(...last7DaysData.map(d => d.total), 50) * 1.15;
                      const points = last7DaysData.map((d, i) => {
                        const x = 50 + (i / 6) * 500;
                        const y = 200 - (d.total / maxVal) * 160;
                        return { x, y, val: d.total, label: d.label };
                      });
                      
                      const pathD = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
                      const areaD = `${pathD} L ${points[points.length - 1].x} 200 L ${points[0].x} 200 Z`;

                      return (
                        <>
                          {/* Gradient fill */}
                          <path d={areaD} fill="url(#chartGrad)" />
                          {/* Main Line */}
                          <path d={pathD} fill="none" stroke="#c9a875" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                          
                          {/* Dots & Values */}
                          {points.map((p, i) => (
                            <g key={i}>
                              <circle cx={p.x} cy={p.y} r="5" fill="#111" stroke="#c9a875" strokeWidth="3" />
                              <text x={p.x} y={p.y - 12} textAnchor="middle" fill="#c9a875" fontSize="11" fontWeight="bold">
                                {formatPrice(p.val)}
                              </text>
                              <text x={p.x} y="222" textAnchor="middle" fill="#888" fontSize="11">
                                {p.label}
                              </text>
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                )}
              </div>
            </div>

            <div className="row">
              {/* Column 1: System Logs */}
              <div className="col-lg-6 col-md-12">
                <div className="admin-section-card">
                  <div className="admin-section-header">
                    <h2>Nhật Ký Hoạt Động (System Logs)</h2>
                    <span className="admin-badge admin-badge-admin" style={{ background: "rgba(201,168,117,0.1)", color: "#c9a875", border: "1px solid rgba(201,168,117,0.3)" }}>Thời gian thực</span>
                  </div>
                  <div className="admin-activity-list" style={{ padding: "10px 0" }}>
                    {systemActivities.map((act) => (
                      <div key={act.id} style={{ display: "flex", alignItems: "center", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                        <div style={{ 
                          width: "38px", 
                          height: "38px", 
                          borderRadius: "50%", 
                          background: "rgba(201, 168, 117, 0.1)", 
                          color: "#c9a875",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: "15px",
                          fontSize: "14px"
                        }}>
                          <i className={`fa ${act.icon}`} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontSize: "13.5px", fontWeight: "500", color: "#e5e7eb" }}>{act.text}</p>
                          <span style={{ fontSize: "11px", color: "#888" }}>{act.date.toLocaleString("vi-VN")}</span>
                        </div>
                      </div>
                    ))}
                    {systemActivities.length === 0 && (
                      <p style={{ textAlign: "center", color: "#888", padding: "20px 0" }}>Chưa có hoạt động nào được ghi nhận.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Column 2: Latest Sales */}
              <div className="col-lg-6 col-md-12">
                <div className="admin-section-card">
                  <div className="admin-section-header">
                    <h2>Hóa Đơn Mới Nhất</h2>
                    <a onClick={() => setActiveTab("orders")} style={{ color: "#cda557", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>Xem Tất Cả</a>
                  </div>
                  <div className="admin-table-container">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Mã Đơn</th>
                          <th>Khách Hàng</th>
                          <th>Tổng Tiền</th>
                          <th>Trạng Thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 3).map((o) => (
                          <tr key={o.id}>
                            <td style={{ fontWeight: "bold" }}>{o.code}</td>
                            <td>{o.customerName}</td>
                            <td style={{ fontWeight: "600", color: "#cda557" }}>{formatPrice(o.total)}</td>
                            <td>
                              <span className={`admin-badge admin-badge-${o.status.toLowerCase()}`}>{mapStatusToVi(o.status)}</span>
                            </td>
                          </tr>
                        ))}
                        {orders.length === 0 && (
                          <tr>
                            <td colSpan={4} style={{ textAlign: "center", color: "#888" }}>Chưa có đơn hàng nào.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Tab 2: User Account Management */}
        {activeTab === "users" && (
          <div className="admin-section-card">
            <div className="admin-section-header">
              <h2>Danh Sách Tài Khoản ({filteredUsers.length})</h2>
              <button className="admin-btn admin-btn-primary" onClick={() => handleOpenUserModal()}>
                <i className="fa fa-plus" style={{ marginRight: "8px" }} /> Thêm Tài Khoản
              </button>
            </div>
            
            <div className="admin-filter-bar">
              <div className="admin-search-wrapper">
                <i className="fa fa-search" />
                <input 
                  type="text" 
                  className="admin-filter-input" 
                  placeholder="Tìm kiếm theo tên, email, sđt..." 
                  value={usersSearch} 
                  onChange={(e) => setUsersSearch(e.target.value)} 
                />
              </div>
              <select 
                className="admin-filter-select" 
                value={usersRoleFilter} 
                onChange={(e) => setUsersRoleFilter(e.target.value)}
              >
                <option value="all">Tất cả vai trò</option>
                <option value="user">User (Khách Hàng)</option>
                <option value="admin">Admin (Quản Trị Viên)</option>
              </select>
              <button className="admin-btn admin-btn-secondary" onClick={() => exportToCSV(filteredUsers, "users.csv")}>
                <i className="fa fa-download" style={{ marginRight: "6px" }} /> Xuất Excel/CSV
              </button>
            </div>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Tên Người Dùng</th>
                    <th>Email</th>
                    <th>Mật Khẩu</th>
                    <th>Số Điện Thoại</th>
                    <th>Vai Trò</th>
                    <th>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: "600" }}>{u.firstName} {u.lastName}</td>
                      <td>{u.email}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <span style={{ fontFamily: "monospace", marginRight: "8px", fontSize: "14px" }}>
                          {revealedPasswords[u.id] === false ? "••••••" : (u.password || "---")}
                        </span>
                        <button
                          type="button"
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#888",
                            padding: "2px 6px",
                            cursor: "pointer",
                            verticalAlign: "middle"
                          }}
                          onClick={() => {
                            setRevealedPasswords(prev => ({
                              ...prev,
                              [u.id]: prev[u.id] === false ? true : false
                            }));
                          }}
                          title={revealedPasswords[u.id] === false ? "Hiện mật khẩu" : "Ẩn mật khẩu"}
                        >
                          <i className={`fa ${revealedPasswords[u.id] === false ? "fa-eye" : "fa-eye-slash"}`} />
                        </button>
                      </td>
                      <td>{u.phone || "---"}</td>
                      <td>
                        <span className={`admin-badge admin-badge-${u.role}`}>{u.role === "admin" ? "Quản trị viên" : "Khách hàng"}</span>
                      </td>
                      <td>
                        <button className="admin-action-btn admin-action-edit" onClick={() => handleOpenUserModal(u)} title="Sửa">
                          <i className="fa fa-edit" />
                        </button>
                        <button className="admin-action-btn admin-action-delete" onClick={() => requestDeleteUser(u.id)} title="Xóa">
                          <i className="fa fa-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#888", padding: "30px" }}>Không tìm thấy tài khoản nào khớp.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Product Management */}
        {activeTab === "products" && (
          <div className="admin-section-card">
            <div className="admin-section-header">
              <h2>Danh Sách Sản Phẩm ({filteredProducts.length})</h2>
              <button className="admin-btn admin-btn-primary" onClick={() => handleOpenProductModal()}>
                <i className="fa fa-plus" style={{ marginRight: "8px" }} /> Thêm Sản Phẩm
              </button>
            </div>

            <div className="admin-filter-bar">
              <div className="admin-search-wrapper">
                <i className="fa fa-search" />
                <input 
                  type="text" 
                  className="admin-filter-input" 
                  placeholder="Tìm sản phẩm theo tên hoặc mô tả..." 
                  value={productsSearch} 
                  onChange={(e) => setProductsSearch(e.target.value)} 
                />
              </div>
              <select 
                className="admin-filter-select" 
                value={productsCategoryFilter} 
                onChange={(e) => setProductsCategoryFilter(e.target.value)}
              >
                <option value="all">Tất cả danh mục</option>
                <option value="Furniture">Đồ trang trí (Furniture)</option>
                <option value="Exquisite Rings">Nhẫn cao cấp (Exquisite Rings)</option>
                <option value="Necklaces">Dây chuyền (Necklaces)</option>
                <option value="Traditional Earrings">Bông tai truyền thống (Traditional Earrings)</option>
                <option value="Kada Cum Bracelet">Vòng tay Kada (Kada Cum Bracelet)</option>
              </select>
              <button className="admin-btn admin-btn-secondary" onClick={() => exportToCSV(filteredProducts, "products.csv")}>
                <i className="fa fa-download" style={{ marginRight: "6px" }} /> Xuất Excel/CSV
              </button>
            </div>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Hình ảnh</th>
                    <th>Tên Sản Phẩm</th>
                    <th>Danh Mục</th>
                    <th>Đơn Giá</th>
                    <th>Kho Hàng</th>
                    <th>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <img src={p.image} alt={p.name} style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "6px" }} />
                      </td>
                      <td style={{ fontWeight: "600", maxWidth: "250px" }}>{p.name}</td>
                      <td>{p.category}</td>
                      <td style={{ fontWeight: "bold", color: "#cda557" }}>{formatPrice(p.price)}</td>
                      <td>{p.quantity} chiếc</td>
                      <td>
                        <button className="admin-action-btn admin-action-edit" onClick={() => handleOpenProductModal(p)} title="Sửa">
                          <i className="fa fa-edit" />
                        </button>
                        <button className="admin-action-btn admin-action-delete" onClick={() => requestDeleteProduct(p.id)} title="Xóa">
                          <i className="fa fa-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#888", padding: "30px" }}>Không tìm thấy sản phẩm nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Contact submissions */}
        {activeTab === "contacts" && (
          <div className="admin-section-card">
            <div className="admin-section-header">
              <h2>Ý Kiến Liên Hệ & Khiếu Nại ({filteredContacts.length})</h2>
            </div>

            <div className="admin-filter-bar">
              <div className="admin-search-wrapper">
                <i className="fa fa-search" />
                <input 
                  type="text" 
                  className="admin-filter-input" 
                  placeholder="Tìm tin nhắn theo tên, email, sđt, nội dung..." 
                  value={contactsSearch} 
                  onChange={(e) => setContactsSearch(e.target.value)} 
                />
              </div>
              <button className="admin-btn admin-btn-secondary" onClick={() => exportToCSV(filteredContacts, "contacts.csv")}>
                <i className="fa fa-download" style={{ marginRight: "6px" }} /> Xuất Excel/CSV
              </button>
            </div>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Khách Hàng</th>
                    <th>Điện Thoại</th>
                    <th>Nội Dung Thư</th>
                    <th>Trạng Thái</th>
                    <th>Thời Gian Gửi</th>
                    <th>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContacts.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: "600" }}>{c.name}</div>
                        <span style={{ fontSize: "12px", color: "#888" }}>{c.email}</span>
                      </td>
                      <td>{c.phone}</td>
                      <td style={{ maxWidth: "350px", lineHeight: "1.4" }}>
                        <div>{c.message}</div>
                        {c.reply && (
                          <div className="admin-reply-box">
                            <strong>Phản hồi:</strong> {c.reply}
                            <span className="admin-reply-date">vào lúc {new Date(c.replyAt!).toLocaleString()}</span>
                          </div>
                        )}
                      </td>
                      <td>
                        {c.reply ? (
                          <span className="admin-badge admin-badge-replied">Đã phản hồi</span>
                        ) : (
                          <span className="admin-badge admin-badge-waiting">Chờ phản hồi</span>
                        )}
                      </td>
                      <td>{new Date(c.createdAt).toLocaleString()}</td>
                      <td>
                        <button className="admin-action-btn admin-action-reply" onClick={() => handleOpenReplyModal(c)} title="Phản hồi">
                          <i className="fa fa-reply" />
                        </button>
                        <button className="admin-action-btn admin-action-delete" onClick={() => requestDeleteContact(c.id)} title="Xóa">
                          <i className="fa fa-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredContacts.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#888", padding: "30px" }}>Chưa có tin nhắn liên hệ nào khớp.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Order management */}
        {activeTab === "orders" && (
          <div className="admin-section-card">
            <div className="admin-section-header">
              <h2>Quản Lý Đơn Hàng ({filteredOrders.length})</h2>
            </div>

            <div className="admin-filter-bar">
              <div className="admin-search-wrapper">
                <i className="fa fa-search" />
                <input 
                  type="text" 
                  className="admin-filter-input" 
                  placeholder="Tìm đơn hàng theo mã, khách hàng, sđt..." 
                  value={ordersSearch} 
                  onChange={(e) => setOrdersSearch(e.target.value)} 
                />
              </div>
              <select 
                className="admin-filter-select" 
                value={ordersStatusFilter} 
                onChange={(e) => setOrdersStatusFilter(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="Pending">Chờ xử lý (Pending)</option>
                <option value="Processing">Đang xử lý (Processing)</option>
                <option value="Delivered">Đã giao hàng (Delivered)</option>
                <option value="Cancelled">Đã hủy (Cancelled)</option>
              </select>
              <button className="admin-btn admin-btn-secondary" onClick={() => exportToCSV(filteredOrders, "orders.csv")}>
                <i className="fa fa-download" style={{ marginRight: "6px" }} /> Xuất Excel/CSV
              </button>
            </div>

            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Mã Đơn</th>
                    <th>Khách Hàng</th>
                    <th>Sản Phẩm Mua</th>
                    <th>Tổng Tiền</th>
                    <th>Trạng Thái</th>
                    <th>Hành Động</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => {
                    const isNewOrder = o.status === "Processing";
                    return (
                      <tr key={o.id} style={isNewOrder ? { backgroundColor: "#fff9eb", borderLeft: "4px solid #cda557" } : undefined}>
                        <td style={{ fontWeight: "bold" }}>
                          {o.code}
                          {isNewOrder && (
                            <span style={{
                              marginLeft: "8px",
                              backgroundColor: "#cda557",
                              color: "#ffffff",
                              fontSize: "10px",
                              padding: "2px 6px",
                              borderRadius: "10px",
                              fontWeight: "bold",
                              textTransform: "uppercase"
                            }}>
                              Đơn mới
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: "600" }}>{o.customerName}</div>
                          <span style={{ fontSize: "12px", color: "#888" }}>{o.phone} | {o.email}</span>
                        </td>
                        <td>
                          <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "13px" }}>
                            {o.items.map((it, idx) => (
                              <li key={idx}>
                                - {it.name} (x{it.quantity})
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td style={{ fontWeight: "bold", color: "#cda557" }}>{formatPrice(o.total)}</td>
                        <td>
                          <span className={`admin-badge admin-badge-${o.status.toLowerCase()}`}>{mapStatusToVi(o.status)}</span>
                        </td>
                        <td>
                          <select
                            className="admin-form-control"
                            style={{ width: "130px", padding: "6px", display: "inline-block", marginRight: "8px", fontSize: "13px" }}
                            value={o.status}
                            onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                          >
                            <option value="Pending">Chờ xử lý</option>
                            <option value="Processing">Đang xử lý</option>
                            <option value="Delivered">Đã giao hàng</option>
                            <option value="Cancelled">Đã hủy</option>
                          </select>
                          <button className="admin-action-btn admin-action-view" onClick={() => handleOpenOrderDetailModal(o)} title="Chi tiết">
                            <i className="fa fa-eye" style={{ marginRight: "4px" }} /> Chi tiết
                          </button>
                          <button className="admin-action-btn admin-action-delete" onClick={() => requestDeleteOrder(o.id)} title="Xóa">
                            <i className="fa fa-trash" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", color: "#888", padding: "30px" }}>Chưa có đơn hàng nào khớp.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* USER CREATION/EDITING MODAL */}
      {userModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>{editingUser ? "Cập Nhật Tài Khoản" : "Thêm Tài Khoản Mới"}</h3>
              <button className="admin-modal-close" onClick={() => setUserModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleUserSubmit}>
              <div className="admin-modal-body">
                <div className="row">
                  <div className="col-6 admin-form-group">
                    <label>Họ</label>
                    <input
                      type="text"
                      className="admin-form-control"
                      value={userForm.firstName}
                      onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6 admin-form-group">
                    <label>Tên</label>
                    <input
                      type="text"
                      className="admin-form-control"
                      value={userForm.lastName}
                      onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Địa chỉ Email</label>
                  <input
                    type="email"
                    className="admin-form-control"
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label>Mật Khẩu {editingUser && "(Bỏ trống nếu không đổi)"}</label>
                  <input
                    type="text"
                    className="admin-form-control"
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    required={!editingUser}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Số Điện Thoại</label>
                  <input
                    type="text"
                    className="admin-form-control"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Phân Quyền Vai Trò</label>
                  <select
                    className="admin-form-control"
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  >
                    <option value="user">User (Khách Hàng)</option>
                    <option value="admin">Admin (Quản Trị Viên)</option>
                  </select>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn" style={{ background: "#e5e7eb", color: "#4b5563" }} onClick={() => setUserModalOpen(false)}>Hủy</button>
                <button type="submit" className="admin-btn admin-btn-primary">Lưu Thay Đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCT CREATION/EDITING MODAL */}
      {productModalOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>{editingProduct ? "Cập Nhật Sản Phẩm" : "Thêm Sản Phẩm Mới"}</h3>
              <button className="admin-modal-close" onClick={() => setProductModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleProductSubmit}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Tên Sản Phẩm</label>
                  <input
                    type="text"
                    className="admin-form-control"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="row">
                  <div className="col-6 admin-form-group">
                    <label>Đơn Giá ({currency === "USD" ? "$" : currency === "GBP" ? "£" : "₫"})</label>
                    <input
                      type="number"
                      step="0.01"
                      className="admin-form-control"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6 admin-form-group">
                    <label>Số Lượng Kho</label>
                    <input
                      type="number"
                      className="admin-form-control"
                      value={productForm.quantity}
                      onChange={(e) => setProductForm({ ...productForm, quantity: parseInt(e.target.value, 10) || 0 })}
                      required
                    />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Hình Ảnh (URL hoặc Đường dẫn thư mục)</label>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "8px" }}>
                    <input
                      type="text"
                      className="admin-form-control"
                      placeholder="Ví dụ: /assets/images/product/medium-size/2-1.jpg"
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                      style={{ flex: 1 }}
                    />
                    {productForm.image && (
                      <div style={{ width: "45px", height: "45px", borderRadius: "6px", border: "1px solid #ddd", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8f9fa", flexShrink: 0 }}>
                        <img src={productForm.image} alt="Preview" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "cover" }} onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/100x100?text=No+Image'; }} />
                      </div>
                    )}
                  </div>
                  
                  {availableImages.length > 0 && (
                    <div style={{ marginTop: "12px" }}>
                      <label style={{ fontSize: "12px", color: "#6b7280", fontWeight: "600", display: "block", marginBottom: "6px" }}>
                        Chọn ảnh từ thư viện sẵn có ({availableImages.length} ảnh):
                      </label>
                      <div style={{ 
                        display: "grid", 
                        gridTemplateColumns: "repeat(auto-fill, minmax(65px, 1fr))", 
                        gap: "8px", 
                        maxHeight: "150px", 
                        overflowY: "auto", 
                        padding: "8px", 
                        border: "1px solid #e5e7eb", 
                        borderRadius: "8px",
                        background: "#f9fafb"
                      }}>
                        {availableImages.map((imgUrl) => {
                          const isSelected = productForm.image === imgUrl;
                          return (
                            <div 
                              key={imgUrl}
                              onClick={() => setProductForm({ ...productForm, image: imgUrl })}
                              style={{ 
                                width: "100%", 
                                aspectRatio: "1", 
                                borderRadius: "6px", 
                                overflow: "hidden", 
                                cursor: "pointer", 
                                border: isSelected ? "3px solid #cda557" : "1px solid #d1d5db", 
                                transform: isSelected ? "scale(0.98)" : "none",
                                transition: "all 0.2s ease",
                                boxShadow: isSelected ? "0 0 0 2px rgba(205, 165, 87, 0.2)" : "none"
                              }}
                              title={imgUrl.split('/').pop()}
                            >
                              <img src={imgUrl} alt="gallery" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <div className="admin-form-group">
                  <label>Danh Mục</label>
                  <select
                    className="admin-form-control"
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  >
                    <option value="Furniture">Đồ trang trí (Furniture)</option>
                    <option value="Exquisite Rings">Nhẫn cao cấp (Exquisite Rings)</option>
                    <option value="Necklaces">Dây chuyền (Necklaces)</option>
                    <option value="Traditional Earrings">Bông tai truyền thống (Traditional Earrings)</option>
                    <option value="Kada Cum Bracelet">Vòng tay Kada (Kada Cum Bracelet)</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label>Mô Tả Sản Phẩm</label>
                  <textarea
                    rows={4}
                    className="admin-form-control"
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn" style={{ background: "#e5e7eb", color: "#4b5563" }} onClick={() => setProductModalOpen(false)}>Hủy</button>
                <button type="submit" className="admin-btn admin-btn-primary">Lưu Sản Phẩm</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONTACT REPLY MODAL */}
      {replyModalOpen && selectedContact && (
        <div className="admin-modal-overlay">
          <div className="admin-modal" style={{ maxWidth: "580px" }}>
            <div className="admin-modal-header">
              <h3>Phản Hồi Khiếu Nại / Liên Hệ</h3>
              <button className="admin-modal-close" onClick={() => setReplyModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleContactReplySubmit}>
              <div className="admin-modal-body">
                <div style={{ marginBottom: "18px", padding: "14px", background: "rgba(205, 165, 87, 0.05)", borderLeft: "4px solid #cda557", borderRadius: "4px", fontSize: "13.5px" }}>
                  <div style={{ fontWeight: "600", color: "#1e1e2d", marginBottom: "6px" }}>
                    Khách hàng: <span style={{ color: "#cda557" }}>{selectedContact.name}</span> ({selectedContact.email})
                  </div>
                  <div style={{ color: "#4b5563", fontStyle: "italic", lineHeight: "1.4" }}>
                    "{selectedContact.message}"
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Nội dung phản hồi</label>
                  <textarea
                    rows={6}
                    className="admin-form-control"
                    placeholder="Nhập nội dung phản hồi gửi tới khách hàng..."
                    value={replyForm.replyText}
                    onChange={(e) => setReplyForm({ replyText: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn" style={{ background: "#e5e7eb", color: "#4b5563" }} onClick={() => setReplyModalOpen(false)}>Hủy</button>
                <button type="submit" className="admin-btn admin-btn-primary">Gửi Phản Hồi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmOpen && deleteTarget && (
        <div className="admin-modal-overlay">
          <div className="admin-modal admin-delete-modal" style={{ maxWidth: "450px" }}>
            <div className="admin-modal-header" style={{ borderBottom: "1px solid rgba(229, 62, 62, 0.1)" }}>
              <h3 style={{ color: "#e53e3e", display: "flex", alignItems: "center", gap: "10px" }}>
                <i className="fa fa-exclamation-triangle" style={{ fontSize: "20px" }} />
                Xác Nhận Xóa
              </h3>
              <button className="admin-modal-close" onClick={() => { setDeleteConfirmOpen(false); setDeleteTarget(null); }}>×</button>
            </div>
            <div className="admin-modal-body" style={{ textAlign: "center", padding: "30px 24px" }}>
              <div className="admin-delete-warning-icon">
                <i className="fa fa-trash-o" />
              </div>
              <h4 style={{ fontSize: "16px", fontWeight: "600", color: "#2d3748", margin: "16px 0 8px 0" }}>
                Bạn có chắc chắn muốn xóa không?
              </h4>
              <p style={{ fontSize: "14px", color: "#718096", lineHeight: "1.5", margin: 0 }}>
                Hành động này sẽ xóa vĩnh viễn <strong style={{ color: "#e53e3e" }}>{deleteTarget.displayName}</strong> khỏi hệ thống và không thể hoàn tác.
              </p>
            </div>
            <div className="admin-modal-footer" style={{ backgroundColor: "#fff5f5" }}>
              <button 
                type="button" 
                className="admin-btn" 
                style={{ background: "#e5e7eb", color: "#4b5563" }} 
                onClick={() => { setDeleteConfirmOpen(false); setDeleteTarget(null); }}
              >
                Hủy bỏ
              </button>
              <button 
                type="button" 
                className="admin-btn" 
                style={{ background: "linear-gradient(135deg, #f56565 0%, #e53e3e 100%)", color: "#ffffff", boxShadow: "0 4px 15px rgba(229, 62, 62, 0.2)" }} 
                onClick={executeDelete}
              >
                Đồng ý xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ORDER DETAIL MODAL */}
      {orderDetailModalOpen && selectedOrderDetail && (
        <div className="admin-modal-overlay">
          <div className="admin-modal" style={{ maxWidth: "650px" }}>
            <div className="admin-modal-header">
              <h3>Chi Tiết Đơn Hàng {selectedOrderDetail.code}</h3>
              <button className="admin-modal-close" onClick={() => setOrderDetailModalOpen(false)}>×</button>
            </div>
            <div className="admin-modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
              <div style={{ marginBottom: "20px", paddingBottom: "15px", borderBottom: "1px solid #edf2f7" }}>
                <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#1a1a24", marginBottom: "12px", borderLeft: "4px solid #cda557", paddingLeft: "10px" }}>
                  Thông Tin Khách Hàng
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 20px", fontSize: "14px" }}>
                  <div>
                    <span style={{ color: "#718096" }}>Họ và tên:</span>
                    <div style={{ fontWeight: "600", marginTop: "2px" }}>{selectedOrderDetail.customerName}</div>
                  </div>
                  <div>
                    <span style={{ color: "#718096" }}>Số điện thoại:</span>
                    <div style={{ fontWeight: "600", marginTop: "2px" }}>{selectedOrderDetail.phone}</div>
                  </div>
                  <div>
                    <span style={{ color: "#718096" }}>Địa chỉ Email:</span>
                    <div style={{ fontWeight: "600", marginTop: "2px", wordBreak: "break-all" }}>{selectedOrderDetail.email}</div>
                  </div>
                  <div>
                    <span style={{ color: "#718096" }}>Hình thức thanh toán:</span>
                    <div style={{ fontWeight: "600", marginTop: "2px" }}>{selectedOrderDetail.paymentMethod || "COD"}</div>
                  </div>
                  <div style={{ gridColumn: "span 2" }}>
                    <span style={{ color: "#718096" }}>Ngày đặt hàng:</span>
                    <div style={{ fontWeight: "600", marginTop: "2px" }}>{new Date(selectedOrderDetail.createdAt).toLocaleString("vi-VN")}</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#1a1a24", marginBottom: "12px", borderLeft: "4px solid #cda557", paddingLeft: "10px" }}>
                  Sản Phẩm Đã Mua
                </h4>
                <div className="admin-table-container" style={{ border: "1px solid #e2e8f0", borderRadius: "12px" }}>
                  <table className="admin-table" style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Tên sản phẩm</th>
                        <th style={{ textAlign: "center" }}>Số lượng</th>
                        <th style={{ textAlign: "right" }}>Đơn giá</th>
                        <th style={{ textAlign: "right" }}>Tổng</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrderDetail.items.map((item, idx) => (
                        <tr key={idx}>
                          <td>
                            <div style={{ fontWeight: "600" }}>{item.name}</div>
                          </td>
                          <td style={{ textAlign: "center" }}>{item.quantity}</td>
                          <td style={{ textAlign: "right" }}>{formatPrice(item.price)}</td>
                          <td style={{ textAlign: "right", fontWeight: "600" }}>{formatPrice(item.price * item.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px", padding: "14px 20px", background: "#f8f9fc", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontWeight: "700", color: "#2d3748" }}>Tổng thanh toán:</span>
                  <span style={{ fontSize: "20px", fontWeight: "800", color: "#cda557" }}>{formatPrice(selectedOrderDetail.total)}</span>
                </div>
              </div>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn admin-btn-primary" onClick={() => setOrderDetailModalOpen(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
