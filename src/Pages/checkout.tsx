import { useMemo, useState } from "react";
import { clearCartItems, clearCheckoutItems, formatPrice, getCheckoutItems, saveLastOrder, getCurrentUser } from "../utils/store";

type CheckoutErrors = {
  firstName?: string;
  lastName?: string;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  paymentMethod?: string;
};

export const Checkout = () => {
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const checkoutItems = useMemo(() => getCheckoutItems(), []);
  const user = useMemo(() => getCurrentUser(), []);

  useState(() => {
    // If not logged in, redirect to login page
    if (!user) {
      window.history.pushState({}, "", "/login-register.html");
      window.dispatchEvent(new PopStateEvent("popstate"));
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("show-login-modal"));
      }, 150);
    }
  });

  const total = checkoutItems.reduce(
    (sum, item) => sum + item.price * (item.quantity ?? 1),
    0
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const firstName = String(formData.get("first_name") || "").trim();
    const lastName = String(formData.get("last_name") || "").trim();
    const address = String(formData.get("address") || "").trim();
    const city = String(formData.get("city") || "").trim();
    const phone = String(formData.get("phone") || "").replace(/\s/g, "");
    const email = String(formData.get("email") || "").trim();
    const paymentMethod = String(formData.get("payment_method") || "").trim();

    const nextErrors: CheckoutErrors = {};

    if (firstName.length < 2) nextErrors.firstName = "Tên phải có ít nhất 2 ký tự.";
    if (lastName.length < 2) nextErrors.lastName = "Họ phải có ít nhất 2 ký tự.";
    if (address.length < 5) nextErrors.address = "Địa chỉ cần nhập rõ hơn.";
    if (city.length < 2) nextErrors.city = "Vui lòng nhập thành phố.";
    if (!/^(0|\+84)[0-9]{9,10}$/.test(phone)) {
      nextErrors.phone = "Số điện thoại chưa đúng định dạng.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Email chưa đúng định dạng.";
    }
    if (!paymentMethod) nextErrors.paymentMethod = "Vui lòng chọn phương thức thanh toán.";
    if (checkoutItems.length === 0) nextErrors.paymentMethod = "Giỏ hàng đang trống, hãy thêm sản phẩm trước khi thanh toán.";

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const orderData = {
      customerName: `${firstName} ${lastName}`,
      email,
      phone,
      paymentMethod,
      items: checkoutItems,
      total
    };

    const user = getCurrentUser();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (user) {
      headers["Authorization"] = `Bearer ${user.id}`;
    }

    fetch("/api/orders", {
      method: "POST",
      headers,
      body: JSON.stringify(orderData)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          saveLastOrder({
            code: `ORD-${data.order.id.substring(0, 5).toUpperCase()}`,
            total: total,
            items: checkoutItems,
            customerName: `${firstName} ${lastName}`,
            phone: phone,
            paymentMethod: paymentMethod === "cod" ? "Cash on Delivery" : paymentMethod === "bank" ? "Bank Transfer" : "Credit / Debit Card",
            createdAt: new Date(data.order.created_at || data.order.createdAt || new Date()).toLocaleString("vi-VN"),
          });
          clearCheckoutItems();
          clearCartItems();

          window.history.pushState({}, "", "/thank-you.html");
          window.dispatchEvent(new PopStateEvent("popstate"));
        } else {
          alert("Đặt hàng thất bại: " + (data.error || "Lỗi không xác định"));
        }
      })
      .catch(err => {
        console.error(err);
        alert("Lỗi kết nối server khi đặt hàng.");
      });
  };


  return (
    <>
      {/* Begin Hiraola's Breadcrumb Area */}
      <div className="breadcrumb-area">
        <div className="container">
          <div className="breadcrumb-content">
            <h2>Other</h2>
            <ul>
              <li>
                <a href="index.html">Home</a>
              </li>
              <li className="active">Checkout</li>
            </ul>
          </div>
        </div>
      </div>
      {/* Hiraola's Breadcrumb Area End Here */}

      {/* checkout-area start */}
      <div className="checkout-area">
        <div className="container">
          <form onSubmit={handleSubmit} noValidate>
            <div className="row">
              <div className="col-lg-6 col-12">
                <div className="checkbox-form">
                  <h3>Billing Details</h3>
                  <div className="row">
                    <div className="col-md-6 col-12">
                      <div className="checkout-form-list">
                        <label>
                          First Name <span className="required">*</span>
                        </label>
                        <input name="first_name" type="text" placeholder="First name" />
                        {errors.firstName && <p className="form-error">{errors.firstName}</p>}
                      </div>
                    </div>

                    <div className="col-md-6 col-12">
                      <div className="checkout-form-list">
                        <label>
                          Last Name <span className="required">*</span>
                        </label>
                        <input name="last_name" type="text" placeholder="Last name" />
                        {errors.lastName && <p className="form-error">{errors.lastName}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-12 col-12">
                      <div className="checkout-form-list">
                        <label>
                          Address <span className="required">*</span>
                        </label>
                        <input name="address" type="text" placeholder="Street address" />
                        {errors.address && <p className="form-error">{errors.address}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-12 col-12">
                      <div className="checkout-form-list">
                        <label>
                          Town / City <span className="required">*</span>
                        </label>
                        <input name="city" type="text" placeholder="Town / City" />
                        {errors.city && <p className="form-error">{errors.city}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 col-12">
                      <div className="checkout-form-list">
                        <label>
                          Phone <span className="required">*</span>
                        </label>
                        <input name="phone" type="text" placeholder="0912345678" />
                        {errors.phone && <p className="form-error">{errors.phone}</p>}
                      </div>
                    </div>

                    <div className="col-md-6 col-12">
                      <div className="checkout-form-list">
                        <label>
                          Email Address <span className="required">*</span>
                        </label>
                        <input name="email" type="text" placeholder="example@gmail.com" />
                        {errors.email && <p className="form-error">{errors.email}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-12">
                      <div className="order-notes">
                        <div className="checkout-form-list checkout-form-list-2">
                          <label>Order Notes</label>
                          <textarea
                            id="checkout-mess"
                            cols={30}
                            rows={10}
                            name="order_notes"
                            placeholder="Notes about your order, delivery, etc."
                          ></textarea>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              <div className="col-lg-6 col-12">
                <div className="your-order">
                  <h3>Your order</h3>
                  <div className="your-order-table table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th className="cart-product-name">Product</th>
                          <th className="cart-product-total">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {checkoutItems.map((item) => (
                          <tr className="cart_item" key={item.id}>
                            <td className="cart-product-name">
                              {item.name}
                              <strong className="product-quantity"> × {item.quantity ?? 1}</strong>
                            </td>
                            <td className="cart-product-total">
                              <span className="amount">
                                {formatPrice(item.price * (item.quantity ?? 1))}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="cart-subtotal">
                          <th>Cart Subtotal</th>
                          <td>
                            <span className="amount">{formatPrice(total)}</span>
                          </td>
                        </tr>
                        <tr className="order-total">
                          <th>Order Total</th>
                          <td>
                            <strong>
                              <span className="amount">{formatPrice(total)}</span>
                            </strong>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="payment-method">
                    <h4>Payment Method</h4>
                    <div className="checkout-form-list">
                      <select name="payment_method" defaultValue="">
                        <option value="">-- Select payment method --</option>
                        <option value="cod">Cash on Delivery (COD)</option>
                        <option value="bank">Bank Transfer</option>
                        <option value="card">Credit / Debit Card</option>
                      </select>
                      {errors.paymentMethod && <p className="form-error">{errors.paymentMethod}</p>}
                    </div>
                    <div className="payment-accordion">
                      <div className="order-button-payment">
                        <input value="Place order" type="submit" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      {/* checkout-area end */}
    </>
  );
};
