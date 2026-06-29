import { useState, useEffect } from "react";
import { getCurrentUser, logout, type User } from "../utils/store";

export const myAccount = () => {
  const [user, setUser] = useState<User | null>(() => getCurrentUser());
  const [myContacts, setMyContacts] = useState<any[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  const mapStatusToVi = (status: string) => {
    switch (status) {
      case "Pending": return "Chờ xử lý";
      case "Processing": return "Đang xử lý";
      case "Delivered": return "Đã giao hàng";
      case "Cancelled": return "Đã hủy";
      default: return status;
    }
  };

  useEffect(() => {
    if (user) {
      setLoadingOrders(true);
      fetch("/api/orders/user", {
        headers: {
          "Authorization": `Bearer ${user.id}`,
          "Content-Type": "application/json"
        }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error("Failed to fetch orders");
        })
        .then(data => {
          if (Array.isArray(data)) {
            setMyOrders(data);
          }
        })
        .catch(err => {
          console.error("Error fetching my orders:", err);
        })
        .finally(() => {
          setLoadingOrders(false);
        });
    }
  }, [user]);

  useEffect(() => {
    const handleHashCheck = () => {
      if (window.location.hash === "#orders") {
        setTimeout(() => {
          const ordersTab = document.getElementById("account-orders-tab");
          if (ordersTab) {
            ordersTab.click();
          }
        }, 150);
      }
    };
    handleHashCheck();
    window.addEventListener("hashchange", handleHashCheck);
    return () => window.removeEventListener("hashchange", handleHashCheck);
  }, []);

  useEffect(() => {
    if (user) {
      setLoadingContacts(true);
      fetch("/api/contacts/user", {
        headers: {
          "Authorization": `Bearer ${user.id}`,
          "Content-Type": "application/json"
        }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error("Failed to fetch contact inquiries");
        })
        .then(data => {
          if (Array.isArray(data)) {
            setMyContacts(data);
          }
        })
        .catch(err => {
          console.error("Error fetching my contacts:", err);
        })
        .finally(() => {
          setLoadingContacts(false);
        });
    }
  }, [user]);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    logout();
    setUser(null);
    window.location.href = "/login-register.html";
  };

  if (!user) {
    return (
      <>
        <div className="breadcrumb-area">
          <div className="container">
            <div className="breadcrumb-content">
              <h2>Other</h2>
              <ul>
                <li>
                  <a href="/">Home</a>
                </li>
                <li className="active">My Account</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="account-page-area" style={{ padding: "60px 0" }}>
          <div className="container">
            <div style={{ maxWidth: "480px", margin: "0 auto", background: "#fff", padding: "40px", borderRadius: "12px", boxShadow: "0 10px 30px rgba(0,0,0,0.05)", textAlign: "center" }}>
              <i className="fa fa-user-circle-o" style={{ fontSize: "64px", color: "#cda557", marginBottom: "20px" }}></i>
              <h2 style={{ fontSize: "22px", color: "#1e1e2d", marginBottom: "15px", fontWeight: "700" }}>Yêu Cầu Đăng Nhập</h2>
              <p style={{ color: "#666", lineHeight: "1.6", marginBottom: "25px", fontSize: "14px" }}>
                Vui lòng đăng nhập tài khoản của bạn để quản lý đơn hàng, thông tin cá nhân và xem các phản hồi khiếu nại từ Admin.
              </p>
              <a href="/login-register.html" className="hiraola-btn hiraola-btn_dark" style={{ display: "inline-block", padding: "10px 30px" }}>
                <span>Đăng Nhập / Đăng Ký</span>
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Begin Hiraola's Breadcrumb Area */}
      <div className="breadcrumb-area">
        <div className="container">
          <div className="breadcrumb-content">
            <h2>Other</h2>
            <ul>
              <li>
                <a href="/">Home</a>
              </li>
              <li className="active">My Account</li>
            </ul>
          </div>
        </div>
      </div>
      {/* Hiraola's Breadcrumb Area End Here */}
      
      {/* Begin Hiraola's Page Content Area */}
      <main className="page-content">
        {/* Begin Hiraola's Account Page Area */}
        <div className="account-page-area">
          <div className="container">
            <div className="row">
              <div className="col-lg-3">
                <ul
                  className="nav myaccount-tab-trigger"
                  id="account-page-tab"
                  role="tablist"
                >
                  <li className="nav-item">
                    <a
                      className="nav-link active"
                      id="account-dashboard-tab"
                      data-bs-toggle="tab"
                      href="#account-dashboard"
                      role="tab"
                      aria-controls="account-dashboard"
                      aria-selected="true"
                    >
                      Dashboard
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className="nav-link"
                      id="account-orders-tab"
                      data-bs-toggle="tab"
                      href="#account-orders"
                      role="tab"
                      aria-controls="account-orders"
                      aria-selected="false"
                    >
                      Orders
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className="nav-link"
                      id="account-address-tab"
                      data-bs-toggle="tab"
                      href="#account-address"
                      role="tab"
                      aria-controls="account-address"
                      aria-selected="false"
                    >
                      Addresses
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className="nav-link"
                      id="account-details-tab"
                      data-bs-toggle="tab"
                      href="#account-details"
                      role="tab"
                      aria-controls="account-details"
                      aria-selected="false"
                    >
                      Account Details
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className="nav-link"
                      id="account-feedback-tab"
                      data-bs-toggle="tab"
                      href="#account-feedback"
                      role="tab"
                      aria-controls="account-feedback"
                      aria-selected="false"
                    >
                      Khiếu nại & Phản hồi
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className="nav-link"
                      id="account-logout-tab"
                      href="#"
                      onClick={handleLogout}
                      role="tab"
                      aria-selected="false"
                    >
                      Logout
                    </a>
                  </li>
                </ul>
              </div>
              <div className="col-lg-9">
                <div
                  className="tab-content myaccount-tab-content"
                  id="account-page-tab-content"
                >
                  <div
                    className="tab-pane fade show active"
                    id="account-dashboard"
                    role="tabpanel"
                    aria-labelledby="account-dashboard-tab"
                  >
                    <div className="myaccount-dashboard">
                      <p>
                        Xin chào <b>{user.firstName} {user.lastName}</b> (không phải {user.firstName} {user.lastName}?{" "}
                        <a href="#" onClick={handleLogout}>Đăng xuất</a>)
                      </p>
                      <p>
                        Từ trang quản lý tài khoản, bạn có thể xem các đơn hàng gần đây, quản lý địa chỉ giao hàng và thanh toán, cập nhật mật khẩu/thông tin cá nhân và xem các phản hồi khiếu nại từ Ban quản trị.
                      </p>
                    </div>
                  </div>
                  <div
                    className="tab-pane fade"
                    id="account-orders"
                    role="tabpanel"
                    aria-labelledby="account-orders-tab"
                  >
                    <div className="myaccount-orders">
                      <h4 className="small-title">MY ORDERS</h4>
                      {loadingOrders ? (
                        <p style={{ color: "#cda557", fontWeight: "600" }}>Đang tải danh sách đơn hàng...</p>
                      ) : myOrders.length === 0 ? (
                        <div style={{ padding: "30px", background: "#f9f9f9", borderRadius: "12px", textAlign: "center", color: "#666", border: "1px dashed #ddd" }}>
                          <i className="fa fa-shopping-bag" style={{ fontSize: "32px", color: "#ccc", marginBottom: "12px", display: "block" }}></i>
                          Bạn chưa đặt đơn hàng nào.
                          <br />
                          <a href="/shop-left-sidebar.html" style={{ color: "#cda557", fontWeight: "600", textDecoration: "underline", marginTop: "12px", display: "inline-block" }}>Mua sắm ngay</a>
                        </div>
                      ) : (
                        <div className="table-responsive">
                          <table className="table table-bordered table-hover">
                            <thead>
                              <tr>
                                <th>ORDER</th>
                                <th>DATE</th>
                                <th>STATUS</th>
                                <th>TOTAL</th>
                                <th />
                              </tr>
                            </thead>
                            <tbody>
                              {myOrders.map((order) => (
                                <tr key={order.id}>
                                  <td>
                                    <a
                                      className="account-order-id"
                                      href="#"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        setSelectedOrder(order);
                                      }}
                                      style={{ fontWeight: "bold" }}
                                    >
                                      {order.code}
                                    </a>
                                  </td>
                                  <td>{new Date(order.createdAt).toLocaleDateString("vi-VN")}</td>
                                  <td>
                                    <span style={{
                                      padding: "3px 8px",
                                      borderRadius: "12px",
                                      fontSize: "12px",
                                      fontWeight: "600",
                                      backgroundColor: order.status === "Delivered" ? "rgba(75, 192, 192, 0.12)" : order.status === "Cancelled" ? "rgba(239, 68, 68, 0.12)" : "rgba(255, 159, 64, 0.12)",
                                      color: order.status === "Delivered" ? "#4bc0c0" : order.status === "Cancelled" ? "#ef4444" : "#ff9f40"
                                    }}>
                                      {mapStatusToVi(order.status)}
                                    </span>
                                  </td>
                                  <td>
                                    £{order.total.toFixed(2)} for {order.items.reduce((sum: number, it: any) => sum + it.quantity, 0)} item(s)
                                  </td>
                                  <td>
                                    <a
                                      href="#"
                                      className="hiraola-btn hiraola-btn_dark hiraola-btn_sm"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        setSelectedOrder(order);
                                      }}
                                    >
                                      <span>View</span>
                                    </a>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    className="tab-pane fade"
                    id="account-address"
                    role="tabpanel"
                    aria-labelledby="account-address-tab"
                  >
                    <div className="myaccount-address">
                      <p>
                        Các địa chỉ sau sẽ được sử dụng mặc định tại trang thanh toán của bạn.
                      </p>
                      <div className="row">
                        <div className="col">
                          <h4 className="small-title">BILLING ADDRESS</h4>
                          <address>
                            {user.firstName} {user.lastName}<br />
                            1234 Heaven Street, Beverly Hills<br />
                            United States
                          </address>
                        </div>
                        <div className="col">
                          <h4 className="small-title">SHIPPING ADDRESS</h4>
                          <address>
                            {user.firstName} {user.lastName}<br />
                            1234 Heaven Street, Beverly Hills<br />
                            United States
                          </address>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="tab-pane fade"
                    id="account-details"
                    role="tabpanel"
                    aria-labelledby="account-details-tab"
                  >
                    <div className="myaccount-details">
                      <form action="#" className="hiraola-form">
                        <div className="hiraola-form-inner">
                          <div className="single-input single-input-half">
                            <label htmlFor="account-details-firstname">
                              First Name*
                            </label>
                            <input type="text" id="account-details-firstname" defaultValue={user.firstName} />
                          </div>
                          <div className="single-input single-input-half">
                            <label htmlFor="account-details-lastname">
                              Last Name*
                            </label>
                            <input type="text" id="account-details-lastname" defaultValue={user.lastName} />
                          </div>
                          <div className="single-input">
                            <label htmlFor="account-details-email">Email*</label>
                            <input type="email" id="account-details-email" defaultValue={user.email} disabled />
                          </div>
                          <div className="single-input">
                            <label htmlFor="account-details-oldpass">
                              Current Password (leave blank to leave unchanged)
                            </label>
                            <input type="password" id="account-details-oldpass" />
                          </div>
                          <div className="single-input">
                            <label htmlFor="account-details-newpass">
                              New Password (leave blank to leave unchanged)
                            </label>
                            <input type="password" id="account-details-newpass" />
                          </div>
                          <div className="single-input">
                            <label htmlFor="account-details-confpass">
                              Confirm New Password
                            </label>
                            <input type="password" id="account-details-confpass" />
                          </div>
                          <div className="single-input">
                            <button
                              className="hiraola-btn hiraola-btn_dark"
                              type="submit"
                            >
                              <span>SAVE CHANGES</span>
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                  
                  {/* Tab 5: Complaints & Feedback */}
                  <div
                    className="tab-pane fade"
                    id="account-feedback"
                    role="tabpanel"
                    aria-labelledby="account-feedback-tab"
                  >
                    <div className="myaccount-feedback">
                      <h4 className="small-title" style={{ marginBottom: "20px" }}>LỊCH SỬ KHIẾU NẠI & PHẢN HỒI</h4>
                      {loadingContacts ? (
                        <p style={{ color: "#cda557", fontWeight: "600" }}>Đang tải danh sách liên hệ...</p>
                      ) : myContacts.length === 0 ? (
                        <div style={{ padding: "30px", background: "#f9f9f9", borderRadius: "12px", textAlign: "center", color: "#666", border: "1px dashed #ddd" }}>
                          <i className="fa fa-envelope-o" style={{ fontSize: "32px", color: "#ccc", marginBottom: "12px", display: "block" }}></i>
                          Bạn chưa gửi ý kiến đóng góp hoặc khiếu nại nào.
                          <br />
                          <a href="/contact.html" style={{ color: "#cda557", fontWeight: "600", textDecoration: "underline", marginTop: "12px", display: "inline-block" }}>Gửi liên hệ ngay</a>
                        </div>
                      ) : (
                        <div className="feedback-list" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                          {myContacts.map((c: any) => (
                            <div key={c.id} style={{ border: "1px solid #eaeaea", borderRadius: "10px", overflow: "hidden", boxShadow: "0 4px 15px rgba(0,0,0,0.02)" }}>
                              {/* Question section */}
                              <div style={{ padding: "16px", background: "#fafafa", borderBottom: "1px solid #eee" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
                                  <span style={{ fontSize: "12px", color: "#888", fontWeight: "500" }}>
                                    <i className="fa fa-calendar" style={{ marginRight: "6px" }} />
                                    {new Date(c.createdAt).toLocaleString("vi-VN")}
                                  </span>
                                  <span style={{ 
                                    fontSize: "11px", 
                                    fontWeight: "600", 
                                    padding: "4px 10px", 
                                    borderRadius: "12px", 
                                    backgroundColor: c.reply ? "rgba(75, 192, 192, 0.12)" : "rgba(255, 159, 64, 0.12)",
                                    color: c.reply ? "#4bc0c0" : "#ff9f40",
                                    border: c.reply ? "1px solid rgba(75, 192, 192, 0.2)" : "1px solid rgba(255, 159, 64, 0.2)"
                                  }}>
                                    {c.reply ? "Đã phản hồi" : "Chờ phản hồi"}
                                  </span>
                                </div>
                                <div style={{ fontWeight: "600", fontSize: "14px", color: "#1e1e2d", marginBottom: "6px" }}>Ý kiến / Khiếu nại của bạn:</div>
                                <div style={{ color: "#4b5563", fontSize: "13.5px", lineHeight: "1.6", whiteSpace: "pre-line", background: "#fff", padding: "12px", borderRadius: "8px", border: "1px solid #f0f0f0" }}>{c.message}</div>
                              </div>

                              {/* Admin response section */}
                              {c.reply ? (
                                <div style={{ padding: "16px", background: "rgba(205, 165, 87, 0.04)", borderLeft: "4px solid #cda557" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                                    <span style={{ fontWeight: "bold", fontSize: "13.5px", color: "#cda557" }}>
                                      <i className="fa fa-comments" style={{ marginRight: "6px" }} />
                                      Phản hồi từ Ban Quản Trị:
                                    </span>
                                    <span style={{ fontSize: "11px", color: "#888" }}>
                                      {new Date(c.replyAt).toLocaleString("vi-VN")}
                                    </span>
                                  </div>
                                  <div style={{ color: "#2d3748", fontSize: "13.5px", lineHeight: "1.6", whiteSpace: "pre-line" }}>{c.reply}</div>
                                </div>
                              ) : (
                                <div style={{ padding: "12px 16px", background: "#fff", borderLeft: "4px solid #d1d5db", fontSize: "13px", color: "#6b7280", fontStyle: "italic" }}>
                                  <i className="fa fa-clock-o" style={{ marginRight: "6px" }} />
                                  Ý kiến của bạn đang được xử lý. Admin sẽ phản hồi bạn trong thời gian sớm nhất.
                                </div>
                              )}
                            </div>
                          ))}
                          <p style={{ fontSize: "12px", color: "#9ca3af", fontStyle: "italic", textAlign: "center", marginTop: "10px" }}>
                            <i className="fa fa-info-circle" style={{ marginRight: "6px" }} />
                            Khách hàng chỉ có quyền xem phản hồi từ Admin. Để khiếu nại nội dung khác, vui lòng gửi qua mục <a href="/contact.html" style={{ color: "#cda557", textDecoration: "underline", fontWeight: "600" }}>Liên hệ</a>.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Hiraola's Account Page Area End Here */}
      </main>
      {/* Hiraola's Page Content Area End Here */}
      {selectedOrder && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999,
          padding: "20px"
        }} onClick={() => setSelectedOrder(null)}>
          <div style={{
            backgroundColor: "#fff",
            borderRadius: "12px",
            width: "100%",
            maxWidth: "600px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
            display: "flex",
            flexDirection: "column",
            maxHeight: "90vh"
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              padding: "20px",
              borderBottom: "1px solid #eaeaea",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700" }}>Chi Tiết Đơn Hàng {selectedOrder.code}</h3>
              <button style={{
                background: "none",
                border: "none",
                fontSize: "24px",
                cursor: "pointer",
                color: "#888",
                padding: "0 5px",
                lineHeight: 1
              }} onClick={() => setSelectedOrder(null)}>&times;</button>
            </div>
            
            <div style={{ padding: "20px", overflowY: "auto", flex: 1 }}>
              <div style={{ marginBottom: "20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "14px" }}>
                <div>
                  <strong>Mã đơn hàng:</strong> {selectedOrder.code}
                </div>
                <div>
                  <strong>Ngày đặt:</strong> {new Date(selectedOrder.createdAt).toLocaleDateString("vi-VN")}
                </div>
                <div>
                  <strong>Trạng thái:</strong> <span style={{
                    padding: "3px 8px",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontWeight: "600",
                    backgroundColor: selectedOrder.status === "Delivered" ? "rgba(75, 192, 192, 0.12)" : selectedOrder.status === "Cancelled" ? "rgba(239, 68, 68, 0.12)" : "rgba(255, 159, 64, 0.12)",
                    color: selectedOrder.status === "Delivered" ? "#4bc0c0" : selectedOrder.status === "Cancelled" ? "#ef4444" : "#ff9f40"
                  }}>{mapStatusToVi(selectedOrder.status)}</span>
                </div>
                <div>
                  <strong>Tổng thanh toán:</strong> <span style={{ color: "#cda557", fontWeight: "bold" }}>£{selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <h4 style={{ fontSize: "15px", fontWeight: "600", marginBottom: "12px" }}>Danh sách sản phẩm:</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {selectedOrder.items.map((item: any, idx: number) => (
                  <div key={idx} style={{ display: "flex", gap: "12px", borderBottom: "1px solid #f0f0f0", paddingBottom: "12px" }}>
                    <img src={item.image} alt={item.name} style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "6px" }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: "600", fontSize: "14px" }}>{item.name}</div>
                      <div style={{ fontSize: "13px", color: "#666", marginTop: "4px" }}>
                        £{item.price.toFixed(2)} x {item.quantity}
                      </div>
                    </div>
                    <div style={{ fontWeight: "bold", fontSize: "14px", alignSelf: "center" }}>
                      £{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div style={{ padding: "15px 20px", borderTop: "1px solid #eaeaea", textAlign: "right" }}>
              <button className="hiraola-btn hiraola-btn_dark hiraola-btn_sm" onClick={() => setSelectedOrder(null)}>
                <span>Đóng</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};