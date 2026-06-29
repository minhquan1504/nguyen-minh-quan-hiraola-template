import { useEffect, useMemo, useState } from "react";
import { formatPrice, getCartItems, removeCartItem, updateCartItemQuantity, setCheckoutItems, getCurrentUser, type CartItem } from "../utils/store";

function goTo(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export const Cart = () => {
  const [items, setItems] = useState<CartItem[]>(() => getCartItems());
  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [discountRate, setDiscountRate] = useState(0);

  useEffect(() => {
    const handleCartChange = () => {
      setItems(getCartItems());
    };

    window.addEventListener("cart-count-change", handleCartChange);
    return () => window.removeEventListener("cart-count-change", handleCartChange);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * (item.quantity ?? 1), 0),
    [items]
  );
  const discount = subtotal * discountRate;
  const shipping = items.length > 0 && subtotal - discount < 100 ? 5 : 0;
  const total = Math.max(0, subtotal - discount + shipping);

  const handleRemove = (id: string) => {
    setItems(removeCartItem(id));
  };

  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    setItems(updateCartItemQuantity(id, newQuantity));
  };

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === "SALE10" || code === "JEWEL10") {
      setDiscountRate(0.1);
      setCouponMessage("Coupon applied: 10% discount.");
      return;
    }
    setDiscountRate(0);
    setCouponMessage("Invalid coupon. Try SALE10 or JEWEL10.");
  };

  const handleProceedToCheckout = () => {
    if (items.length === 0) return;
    const user = getCurrentUser();
    if (!user) {
      goTo("/login-register.html");
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("show-login-modal"));
      }, 150);
      return;
    }
    setCheckoutItems(items);
    goTo("/checkout.html");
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
          <li className="active">Cart</li>
        </ul>
      </div>
    </div>
  </div>
  {/* Hiraola's Breadcrumb Area End Here */}
  {/* Begin Hiraola's Cart Area */}
  <div className="hiraola-cart-area">
    <div className="container">
      <div className="row">
        <div className="col-12">
          <div>
            <div className="table-content table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th className="hiraola-product-remove">remove</th>
                    <th className="hiraola-product-thumbnail">images</th>
                    <th className="cart-product-name">Product</th>
                    <th className="hiraola-product-price">Unit Price</th>
                    <th className="hiraola-product-quantity">Quantity</th>
                    <th className="hiraola-product-subtotal">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-5">
                        Giỏ hàng của bạn đang trống.
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.id}>
                        <td className="hiraola-product-remove">
                          <a href="javascript:void(0)" onClick={() => handleRemove(item.id)}>
                            <i className="fa fa-trash" title="Remove" />
                          </a>
                        </td>
                        <td className="hiraola-product-thumbnail">
                          <a href="javascript:void(0)">
                            <img src={item.image} alt={item.name} style={{ width: "80px" }} />
                          </a>
                        </td>
                        <td className="hiraola-product-name">
                          <a href="javascript:void(0)">{item.name}</a>
                        </td>
                        <td className="hiraola-product-price">
                          <span className="amount">{formatPrice(item.price)}</span>
                        </td>
                        <td className="quantity">
                          <label>Quantity</label>
                          <div style={{ display: "inline-flex", border: "1px solid #e5e5e5", borderRadius: "5px", overflow: "hidden", width: "100px", height: "40px" }}>
                            <button type="button" onClick={() => handleQuantityChange(item.id, (item.quantity ?? 1) - 1)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer" }}><i className="fa fa-angle-down" /></button>
                            <input value={item.quantity ?? 1} onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)} type="text" style={{ width: "40px", border: "none", textAlign: "center", background: "transparent" }} />
                            <button type="button" onClick={() => handleQuantityChange(item.id, (item.quantity ?? 1) + 1)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer" }}><i className="fa fa-angle-up" /></button>
                          </div>
                        </td>
                        <td className="product-subtotal">
                          <span className="amount">{formatPrice(item.price * (item.quantity ?? 1))}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="row">
              <div className="col-12">
                <div className="coupon-all">
                  <div className="coupon">
                    <input
                      id="coupon_code"
                      className="input-text"
                      name="coupon_code"
                      value={couponCode}
                      onChange={(event) => setCouponCode(event.target.value)}
                      placeholder="Coupon code: SALE10"
                      type="text"
                    />
                    <input
                      className="button"
                      name="apply_coupon"
                      value="Apply coupon"
                      type="button"
                      onClick={handleApplyCoupon}
                    />
                    {couponMessage && <p className="mt-2 mb-0">{couponMessage}</p>}
                  </div>
                  <div className="coupon2">
                    <input
                      className="button"
                      name="update_cart"
                      defaultValue="Update cart"
                      type="submit"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-md-5 ml-auto">
                <div className="cart-page-total">
                  <h2>Cart totals</h2>
                  <ul>
                    <li>
                      Subtotal <span>{formatPrice(subtotal)}</span>
                    </li>
                    <li>
                      Discount <span>-{formatPrice(discount)}</span>
                    </li>
                    <li>
                      Shipping <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                    </li>
                    <li>
                      Total <span>{formatPrice(total)}</span>
                    </li>
                  </ul>
                  <a href="javascript:void(0)" onClick={handleProceedToCheckout}>Proceed to checkout</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  {/* Hiraola's Cart Area End Here */}
</>

  );
}