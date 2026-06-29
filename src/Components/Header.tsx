import { useEffect, useMemo, useState } from "react";
import { formatPrice, getCartItems, getWishlistCount, removeCartItem, type CartItem, getCurrentUser, logout, type User, getCurrency, setCurrency } from "../utils/store";

export const Header = () => {
  const [wishlistCount, setWishlistCount] = useState(() => getWishlistCount());
  const [cartItems, setCartItems] = useState<CartItem[]>(() => getCartItems());
  const [searchText, setSearchText] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(() => getCurrentUser());
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [currency, setCurrencyState] = useState(() => getCurrency());

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    logout();
    alert("Đăng xuất thành công!");
    window.location.href = "/index.html";
  };


  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + (item.quantity ?? 1), 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * (item.quantity ?? 1), 0),
    [cartItems]
  );

  useEffect(() => {
    const handleWishlistChange = (event: Event) => {
      const customEvent = event as CustomEvent<number>;
      setWishlistCount(customEvent.detail ?? getWishlistCount());
    };

    const handleCartChange = () => {
      setCartItems(getCartItems());
    };

    const handleUserChange = (event: Event) => {
      const customEvent = event as CustomEvent<User | null>;
      setCurrentUser(customEvent.detail ?? getCurrentUser());
    };

    const handleCloseDropdown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".header-user-dropdown-container")) {
        setUserDropdownOpen(false);
      }
    };

    const handleCurrencyChange = (event: Event) => {
      const customEvent = event as CustomEvent<"VND" | "USD" | "GBP">;
      setCurrencyState(customEvent.detail ?? getCurrency());
    };

    window.addEventListener("wishlist-count-change", handleWishlistChange);
    window.addEventListener("cart-count-change", handleCartChange);
    window.addEventListener("storage", handleCartChange);
    window.addEventListener("user-state-change", handleUserChange);
    window.addEventListener("currency-change", handleCurrencyChange);
    document.addEventListener("click", handleCloseDropdown);
    return () => {
      window.removeEventListener("wishlist-count-change", handleWishlistChange);
      window.removeEventListener("cart-count-change", handleCartChange);
      window.removeEventListener("storage", handleCartChange);
      window.removeEventListener("user-state-change", handleUserChange);
      window.removeEventListener("currency-change", handleCurrencyChange);
      document.removeEventListener("click", handleCloseDropdown);
    };
  }, []);


  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const keyword = searchText.trim();
    const nextPath = keyword
      ? `/shop-right-sidebar.html?search=${encodeURIComponent(keyword)}`
      : "/shop-right-sidebar.html";
    window.location.href = nextPath;
  };

  const handleRemoveMiniCart = (id: string) => {
    setCartItems(removeCartItem(id));
  };

  return (
<>
  
  {/* Begin Hiraola's Header Main Area */}
  <header className="header-main_area">
    <div className="header-top_area">
      <div className="container">
        <div className="row">
          <div className="col-lg-5">
            <div className="ht-left_area">
              <div className="header-shipping_area">
                <ul>
                  <li>
                    <span>Hotline hỗ trợ:</span>
                    <a href="callto://+123123321345">(+123) 123 321 345</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-lg-7">
            <div className="ht-right_area">
              <div className="ht-menu">
                <ul>
                  <li>
                    <a href="javascript:void(0)">
                      Tiền tệ ({currency})
                      <i className="fa fa-chevron-down" />
                    </a>
                    <ul className="ht-dropdown ht-currency">
                      <li className={currency === "VND" ? "active" : ""}>
                        <a href="javascript:void(0)" onClick={() => setCurrency("VND")}>₫ VND</a>
                      </li>
                      <li className={currency === "USD" ? "active" : ""}>
                        <a href="javascript:void(0)" onClick={() => setCurrency("USD")}>$ USD</a>
                      </li>
                      <li className={currency === "GBP" ? "active" : ""}>
                        <a href="javascript:void(0)" onClick={() => setCurrency("GBP")}>£ GBP</a>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <a href="javascript:void(0)">
                      Ngôn ngữ <i className="fa fa-chevron-down" />
                    </a>
                    <ul className="ht-dropdown">
                      <li className="active">
                        <a href="javascript:void(0)">
                          <img
                            src="/assets/images/menu/icon/1.jpg"
                            alt="JB's Language Icon"
                          />
                          English
                        </a>
                      </li>
                      <li>
                        <a href="javascript:void(0)">
                          <img
                            src="/assets/images/menu/icon/2.jpg"
                            alt="JB's Language Icon"
                          />
                          Français
                        </a>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <a href="javascript:void(0)">
                      {currentUser ? `Xin chào, ${currentUser.firstName}` : "Tài khoản của tôi"}
                      <i className="fa fa-chevron-down" />
                    </a>
                    <ul className="ht-dropdown ht-my_account">
                      {currentUser ? (
                        <>
                          {currentUser.role === "admin" && (
                            <li>
                              <a href="admin.html" style={{ fontWeight: "bold", color: "#cda557" }}>Admin Panel</a>
                            </li>
                          )}
                          <li>
                            <a href="my-account.html">Tài khoản</a>
                          </li>
                          <li>
                            <a href="#" onClick={handleLogout}>Đăng xuất</a>
                          </li>
                        </>
                      ) : (
                        <>
                          <li>
                            <a
                              href="login-register.html"
                              onClick={(e) => {
                                e.preventDefault();
                                window.dispatchEvent(new CustomEvent("show-login-modal"));
                              }}
                            >
                              Đăng ký / Đăng nhập
                            </a>
                          </li>
                        </>
                      )}
                    </ul>
                  </li>

                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="header-middle_area d-none d-lg-block">
      <div className="container">
        <div className="row">
          <div className="col-lg-3">
            <div className="header-logo">
              <a href="index.html">
                <img
                  src="/assets/images/menu/logo/1.png"
                  alt="Hiraola's Header Logo"
                />
              </a>
            </div>
          </div>
          <div className="col-lg-9">
            <div className="hm-form_area">
              <form className="hm-searchbox" onSubmit={handleSearchSubmit}>
                <select className="nice-select select-search-category">
                  <option value={0}>Tất cả danh mục</option>
                  <option value={10}>Laptops</option>
                  <option value={17}>- - Prime Video</option>
                  <option value={20}>- - - - All Videos</option>
                  <option value={21}>- - - - Blouses</option>
                  <option value={22}>- - - - Evening Dresses</option>
                  <option value={23}>- - - - Summer Dresses</option>
                  <option value={24}>- - - - T-shirts</option>
                  <option value={25}>- - - - Rent or Buy</option>
                  <option value={26}>- - - - Your Watchlist</option>
                  <option value={27}>- - - - Watch Anywhere</option>
                  <option value={28}>- - - - Getting Started</option>
                  <option value={18}>- - - - Computers</option>
                  <option value={29}>- - - - More to Explore</option>
                  <option value={30}>- - - - TV &amp; Video</option>
                  <option value={31}>- - - - Audio &amp; Theater</option>
                  <option value={32}>- - - - Camera, Photo </option>
                  <option value={33}>- - - - Cell Phones</option>
                  <option value={34}>- - - - Headphones</option>
                  <option value={35}>- - - - Video Games</option>
                  <option value={36}>- - - - Wireless Speakers</option>
                  <option value={19}>- - - - Electronics</option>
                  <option value={37}>- - - - Amazon Home</option>
                  <option value={38}>- - - - Kitchen &amp; Dining</option>
                  <option value={39}>- - - - Furniture</option>
                  <option value={40}>- - - - Bed &amp; Bath</option>
                  <option value={41}>- - - - Appliances</option>
                  <option value={11}>TV &amp; Audio</option>
                  <option value={42}>- - Chamcham</option>
                  <option value={45}>- - - - Office</option>
                  <option value={47}>- - - - Gaming</option>
                  <option value={48}>- - - - Chromebook</option>
                  <option value={49}>- - - - Refurbished</option>
                  <option value={50}>- - - - Touchscreen</option>
                  <option value={51}>- - - - Ultrabooks</option>
                  <option value={52}>- - - - Blouses</option>
                  <option value={43}>- - Sanai</option>
                  <option value={53}>- - - - Hard Drives</option>
                  <option value={54}>- - - - Graphic Cards</option>
                  <option value={55}>- - - - Processors (CPU)</option>
                  <option value={56}>- - - - Memory</option>
                  <option value={57}>- - - - Motherboards</option>
                  <option value={58}>- - - - Fans &amp; Cooling</option>
                  <option value={59}>- - - - CD/DVD Drives</option>
                  <option value={44}>- - Meito</option>
                  <option value={60}>- - - - Sound Cards</option>
                  <option value={61}>- - - - Cases &amp; Towers</option>
                  <option value={62}>- - - - Casual Dresses</option>
                  <option value={63}>- - - - Evening Dresses</option>
                  <option value={64}>- - - - T-shirts</option>
                  <option value={65}>- - - - Tops</option>
                  <option value={12}>Smartphone</option>
                  <option value={66}>- - Camera Accessories</option>
                  <option value={68}>- - - - Octa Core</option>
                  <option value={69}>- - - - Quad Core</option>
                  <option value={70}>- - - - Dual Core</option>
                  <option value={71}>- - - - 7.0 Screen</option>
                  <option value={72}>- - - - 9.0 Screen</option>
                  <option value={73}>- - - - Bags &amp; Cases</option>
                  <option value={67}>- - XailStation</option>
                  <option value={74}>- - - - Batteries</option>
                  <option value={75}>- - - - Microphones</option>
                  <option value={76}>- - - - Stabilizers</option>
                  <option value={77}>- - - - Video Tapes</option>
                  <option value={78}>- - - - Memory Card Readers</option>
                  <option value={79}>- - - - Tripods</option>
                  <option value={13}>Cameras</option>
                  <option value={14}>headphone</option>
                  <option value={15}>Smartwatch</option>
                  <option value={16}>Accessories</option>
                </select>
                <input type="text" placeholder="Tìm kiếm trang sức..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
                <button className="li-btn" type="submit">
                  <i className="fa fa-search" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="header-bottom_area header-sticky stick">
      <div className="container">
        <div className="row">
          <div className="col-md-4 col-sm-4 d-lg-none d-block">
            <div className="header-logo">
              <a href="index.html">
                <img
                  src="/assets/images/menu/logo/2.png"
                  alt="Hiraola's Header Logo"
                />
              </a>
            </div>
          </div>
          <div className="col-lg-9 d-none d-lg-block position-static">
            <div className="main-menu_area">
              <nav>
                <ul>
                  <li className="dropdown-holder">
                    <a href="index.html">Trang chủ</a>
                    <ul className="hm-dropdown">
                      <li className="active">
                        <a href="index.html">Trang chủ 1</a>
                      </li>
                      <li>
                        <a href="index-2.html">Trang chủ 2</a>
                      </li>
                      <li>
                        <a href="index-3.html">Trang chủ 3</a>
                      </li>
                    </ul>
                  </li>
                  <li className="megamenu-holder">
                    <a href="shop-left-sidebar.html">Cửa hàng</a>
                    <ul className="hm-megamenu">
                      <li>
                        <span className="megamenu-title">Bố cục trang sản phẩm</span>
                        <ul>
                          <li>
                            <a href="shop-3-column.html">Lưới 3 cột</a>
                          </li>
                          <li>
                            <a href="shop-left-sidebar.html">Thanh bên trái</a>
                          </li>
                          <li>
                            <a href="shop-right-sidebar.html">Thanh bên phải</a>
                          </li>
                          <li>
                            <a href="shop-list-fullwidth.html">
                              Danh sách rộng
                            </a>
                          </li>
                          <li>
                            <a href="shop-list-left-sidebar.html">
                              Danh sách thanh trái
                            </a>
                          </li>
                          <li>
                            <a href="shop-list-right-sidebar.html">
                              Danh sách thanh phải
                            </a>
                          </li>
                        </ul>
                      </li>
                      <li>
                        <span className="megamenu-title">
                          Kiểu trang chi tiết
                        </span>
                        <ul>
                          <li>
                            <a href="single-product-gallery-left.html">
                              Thư viện ảnh bên trái
                            </a>
                          </li>
                          <li>
                            <a href="single-product-gallery-right.html">
                              Thư viện ảnh bên phải
                            </a>
                          </li>
                          <li>
                            <a href="single-product-tab-style-left.html">
                              Dạng Tab bên trái
                            </a>
                          </li>
                          <li>
                            <a href="single-product-tab-style-right.html">
                              Dạng Tab bên phải
                            </a>
                          </li>
                          <li>
                            <a href="single-product-sticky-left.html">
                              Cố định ảnh bên trái
                            </a>
                          </li>
                          <li>
                            <a href="single-product-sticky-right.html">
                              Cố định ảnh bên phải
                            </a>
                          </li>
                        </ul>
                      </li>
                      <li>
                        <span className="megamenu-title">
                          Loại chi tiết sản phẩm
                        </span>
                        <ul>
                          <li>
                            <a href="single-product.html">Sản phẩm tiêu chuẩn</a>
                          </li>
                          <li>
                            <a href="single-product-sale.html">
                              Sản phẩm giảm giá
                            </a>
                          </li>
                          <li>
                            <a href="single-product-group.html">
                              Nhóm sản phẩm
                            </a>
                          </li>
                          <li>
                            <a href="single-product-variable.html">
                              Sản phẩm nhiều tùy chọn
                            </a>
                          </li>
                          <li>
                            <a href="single-product-affiliate.html">
                              Sản phẩm tiếp thị liên kết
                            </a>
                          </li>
                          <li>
                            <a href="single-product-slider.html">
                              Sản phẩm dạng slider
                            </a>
                          </li>
                        </ul>
                      </li>
                      <li className="menu-item_img" />
                    </ul>
                  </li>
                  <li>
                    <a href="blog-left-sidebar.html">Bài viết</a>
                    <ul className="hm-dropdown">
                      <li>
                        <a href="blog-left-sidebar.html">Dạng lưới</a>
                        <ul className="hm-dropdown hm-sub_dropdown">
                          <li>
                            <a href="blog-2-column.html">2 cột</a>
                          </li>
                          <li>
                            <a href="blog-3-column.html">3 cột</a>
                          </li>
                          <li>
                            <a href="blog-left-sidebar.html">Thanh bên trái</a>
                          </li>
                          <li>
                            <a href="blog-right-sidebar.html">Thanh bên phải</a>
                          </li>
                        </ul>
                      </li>
                      <li>
                        <a href="blog-list-left-sidebar.html">Dạng danh sách</a>
                        <ul className="hm-dropdown hm-sub_dropdown">
                          <li>
                            <a href="blog-list-fullwidth.html">
                              Danh sách rộng
                            </a>
                          </li>
                          <li>
                            <a href="blog-list-left-sidebar.html">
                              Danh sách thanh trái
                            </a>
                          </li>
                          <li>
                            <a href="blog-list-right-sidebar.html">
                              Danh sách thanh phải
                            </a>
                          </li>
                        </ul>
                      </li>
                      <li>
                        <a href="blog-details-left-sidebar.html">
                          Chi tiết bài viết
                        </a>
                        <ul className="hm-dropdown hm-sub_dropdown">
                          <li>
                            <a href="blog-details-left-sidebar.html">
                              Thanh bên trái
                            </a>
                          </li>
                          <li>
                            <a href="blog-details-right-sidebar.html">
                              Thanh bên phải
                            </a>
                          </li>
                        </ul>
                      </li>
                      <li>
                        <a href="blog-gallery-format.html">Định dạng bài viết</a>
                        <ul className="hm-dropdown hm-sub_dropdown">
                          <li>
                            <a href="blog-gallery-format.html">
                              Dạng thư viện ảnh
                            </a>
                          </li>
                          <li>
                            <a href="blog-audio-format.html">Dạng âm thanh</a>
                          </li>
                          <li>
                            <a href="blog-video-format.html">Dạng video</a>
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <a href="index.html">Trang</a>
                    <ul className="hm-dropdown">
                      {currentUser?.role === "admin" && (
                        <li>
                          <a href="admin.html" style={{ fontWeight: "bold", color: "#cda557" }}>Trang quản trị</a>
                        </li>
                      )}
                      <li>
                        <a href="my-account.html">Tài khoản của tôi</a>
                      </li>
                      <li>
                        <a href="login-register.html">Đăng nhập | Đăng ký</a>
                      </li>

                      <li>
                        <a href="wishlist.html">Sản phẩm yêu thích</a>
                      </li>
                      <li>
                        <a href="cart.html">Giỏ hàng</a>
                      </li>
                      <li>
                        <a href="checkout.html">Thanh toán</a>
                      </li>
                      <li>
                        <a href="compare.html">So sánh sản phẩm</a>
                      </li>
                      <li>
                        <a href="faq.html">Hỏi đáp (FAQ)</a>
                      </li>
                      <li>
                        <a href="404.html">Lỗi 404</a>
                      </li>
                      <li>
                        <a href="coming-soon_page.html">Sắp ra mắt</a>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <a href="about-us.html">Giới thiệu</a>
                  </li>
                  <li>
                    <a href="contact.html">Liên hệ</a>
                  </li>
                  <li>
                    <a href="shop-left-sidebar.html">Trang sức</a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
          <div className="col-lg-3 col-md-8 col-sm-8">
            <style>{`
              .header-user-dropdown-container {
                position: relative;
              }
              .header-user-dropdown {
                position: absolute;
                top: 100%;
                right: 0;
                width: 210px;
                background: #ffffff;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                border: 1px solid #edf2f7;
                border-radius: 8px;
                padding: 18px 15px;
                z-index: 1000;
                display: flex;
                flex-direction: column;
                gap: 12px;
                margin-top: 12px;
                text-align: left;
              }
              .header-user-dropdown::before {
                content: '';
                position: absolute;
                bottom: 100%;
                right: 15px;
                border-width: 8px;
                border-style: solid;
                border-color: transparent transparent #ffffff transparent;
              }
              .header-user-dropdown-name {
                font-size: 14px;
                font-weight: 600;
                color: #333333;
                border-bottom: 1px solid #edf2f7;
                padding-bottom: 8px;
                word-break: break-all;
              }
              .header-user-dropdown-btn {
                background: #cda557;
                color: #ffffff;
                border: none;
                border-radius: 6px;
                padding: 10px 12px;
                font-size: 13px;
                font-weight: 600;
                cursor: pointer;
                text-align: center;
                transition: all 0.2s ease;
                text-decoration: none;
                display: block;
              }
              .header-user-dropdown-btn:hover {
                background: #bfa052;
                color: #ffffff;
              }
              .header-user-dropdown-btn-secondary {
                background: #f3f4f6;
                color: #4b5563;
              }
              .header-user-dropdown-btn-secondary:hover {
                background: #e5e7eb;
                color: #1f2937;
              }
            `}</style>
            <div className="header-right_area">
              <ul>
                <li>
                  <a href="wishlist.html" className="wishlist-btn header-action-btn">
                    <i className="ion-android-favorite-outline" />
                    <span className="header-action-count">{wishlistCount}</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#mobileMenu"
                    className="mobile-menu_btn toolbar-btn color--white d-lg-none d-block"
                  >
                    <i className="ion-navicon" />
                  </a>
                </li>
                <li>
                  <a href="#miniCart" className="minicart-btn toolbar-btn header-action-btn">
                    <i className="ion-bag" />
                    <span className="header-action-count">{cartCount}</span>
                  </a>
                </li>
                <li className="header-user-dropdown-container">
                  <a 
                    href="javascript:void(0)" 
                    className="header-action-btn"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    style={{ position: "relative" }}
                    title="User Profile"
                  >
                    <i className="ion-android-person" style={{ fontSize: "24px" }} />
                  </a>
                  {userDropdownOpen && (
                    <div className="header-user-dropdown">
                      {currentUser ? (
                        <>
                          <div className="header-user-dropdown-name">
                            Xin chào, {currentUser.firstName}
                          </div>
                          {currentUser.role === "admin" && (
                            <a 
                              href="/admin.html" 
                              className="header-user-dropdown-btn"
                              onClick={() => setUserDropdownOpen(false)}
                            >
                              Admin Panel
                            </a>
                          )}
                          <a 
                            href="/my-account.html" 
                            className="header-user-dropdown-btn header-user-dropdown-btn-secondary"
                            onClick={() => setUserDropdownOpen(false)}
                          >
                            Tài khoản
                          </a>
                          <button 
                            className="header-user-dropdown-btn" 
                            style={{ background: "#fc5a5a" }}
                            onClick={(e) => {
                              setUserDropdownOpen(false);
                              handleLogout(e);
                            }}
                          >
                            Đăng xuất
                          </button>
                        </>
                      ) : (
                        <>
                          <a 
                            href="/login-register.html" 
                            className="header-user-dropdown-btn"
                            onClick={(e) => {
                              e.preventDefault();
                              setUserDropdownOpen(false);
                              window.dispatchEvent(new CustomEvent("show-login-modal"));
                            }}
                          >
                            Đăng nhập / Đăng ký
                          </a>
                        </>
                      )}
                    </div>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="offcanvas-minicart_wrapper" id="miniCart">
      <div className="offcanvas-menu-inner">
        <a href="#" className="btn-close">
          <i className="ion-android-close" />
        </a>
        <div className="minicart-content">
          <div className="minicart-heading">
            <h4>Giỏ hàng của bạn</h4>
          </div>
          <ul className="minicart-list">
            {cartItems.length === 0 ? (
              <li style={{ padding: "20px 10px", textAlign: "center", listStyle: "none", width: "100%" }}>
                <i className="ion-bag" style={{ fontSize: "36px", display: "block", marginBottom: "10px", color: "#ccc" }} />
                <span style={{ display: "block", fontSize: "14px", fontWeight: "600", color: "#555" }}>Giỏ hàng của bạn đang trống</span>
                <span style={{ display: "block", fontSize: "12px", marginTop: "4px", color: "#888" }}>Vui lòng thêm sản phẩm để thanh toán.</span>
              </li>
            ) : (
              cartItems.slice(0, 4).map((item) => (
                <li className="minicart-product" key={item.id}>
                  <a className="product-item_remove" href="javascript:void(0)" onClick={() => handleRemoveMiniCart(item.id)}>
                    <i className="ion-android-close" />
                  </a>
                  <div className="product-item_img">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="product-item_content">
                    <a className="product-item_title" href="cart.html">{item.name}</a>
                    <span className="product-item_quantity">{item.quantity ?? 1} x {formatPrice(item.price)}</span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="minicart-item_total">
          <span>Tạm tính</span>
          <span className="ammount">{formatPrice(cartTotal)}</span>
        </div>
        <div className="minicart-btn_area">
          <a
            href="cart.html"
            className="hiraola-btn hiraola-btn_dark hiraola-btn_fullwidth"
          >
            Xem Giỏ Hàng
          </a>
        </div>
        <div className="minicart-btn_area">
          <a
            href={currentUser ? "checkout.html" : "/login-register.html"}
            className="hiraola-btn hiraola-btn_dark hiraola-btn_fullwidth"
            onClick={(e) => {
              if (!currentUser) {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent("show-login-modal"));
              }
            }}
          >
            Thanh Toán
          </a>
        </div>
        <div className="minicart-btn_area" style={{ marginTop: "10px" }}>
          <a
            href={currentUser ? "/my-account.html#orders" : "/login-register.html"}
            className="hiraola-btn hiraola-btn_dark hiraola-btn_fullwidth"
            style={{ background: "#cda557", borderColor: "#cda557" }}
            onClick={(e) => {
              if (!currentUser) {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent("show-login-modal"));
              }
            }}
          >
            Xem Đơn Hàng Đã Mua
          </a>
        </div>
      </div>
    </div>
    <div className="mobile-menu_wrapper" id="mobileMenu">
      <div className="offcanvas-menu-inner">
        <div className="container">
          <a href="#" className="btn-close">
            <i className="ion-android-close" />
          </a>
          <div className="offcanvas-inner_search">
            <form action="#" className="hm-searchbox">
              <input type="text" placeholder="Search for item..." />
              <button className="search_btn" type="submit">
                <i className="ion-ios-search-strong" />
              </button>
            </form>
          </div>
          <nav className="offcanvas-navigation">
            <ul className="mobile-menu">
              <li className="menu-item-has-children active">
                <a href="#">
                  <span className="mm-text">Home</span>
                </a>
                <ul className="sub-menu">
                  <li>
                    <a href="index.html">
                      <span className="mm-text">Home One</span>
                    </a>
                  </li>
                  <li>
                    <a href="index-2.html">
                      <span className="mm-text">Home Two</span>
                    </a>
                  </li>
                  <li>
                    <a href="index-3.html">
                      <span className="mm-text">Home Three</span>
                    </a>
                  </li>
                </ul>
              </li>
              <li className="menu-item-has-children">
                <a href="#">
                  <span className="mm-text">Shop</span>
                </a>
                <ul className="sub-menu">
                  <li className="menu-item-has-children">
                    <a href="#">
                      <span className="mm-text">Grid View</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="shop-3-column.html">
                          <span className="mm-text">Column Three</span>
                        </a>
                      </li>
                      <li>
                        <a href="shop-4-column.html">
                          <span className="mm-text">Column Four</span>
                        </a>
                      </li>
                      <li>
                        <a href="shop-left-sidebar.html">
                          <span className="mm-text">Left Sidebar</span>
                        </a>
                      </li>
                      <li>
                        <a href="shop-right-sidebar.html">
                          <span className="mm-text">Right Sidebar</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                  <li className="menu-item-has-children">
                    <a href="#">
                      <span className="mm-text">Shop List</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="shop-list-fullwidth.html">
                          <span className="mm-text">Full Width</span>
                        </a>
                      </li>
                      <li>
                        <a href="shop-list-left-sidebar.html">
                          <span className="mm-text">Left Sidebar</span>
                        </a>
                      </li>
                      <li>
                        <a href="shop-list-right-sidebar.html">
                          <span className="mm-text">Right Sidebar</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                  <li className="menu-item-has-children">
                    <a href="#">
                      <span className="mm-text">Single Product Style</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="single-product-gallery-left.html">
                          <span className="mm-text">Gallery Left</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-gallery-right.html">
                          <span className="mm-text">Gallery Right</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-tab-style-left.html">
                          <span className="mm-text">Tab Style Left</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-tab-style-right.html">
                          <span className="mm-text">Tab Style Right</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-sticky-left.html">
                          <span className="mm-text">Sticky Left</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-sticky-right.html">
                          <span className="mm-text">Sticky Right</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                  <li className="menu-item-has-children">
                    <a href="#">
                      <span className="mm-text">Single Product Type</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="single-product.html">
                          <span className="mm-text">Single Product</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-sale.html">
                          <span className="mm-text">Single Product Sale</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-group.html">
                          <span className="mm-text">Single Product Group</span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-variable.html">
                          <span className="mm-text">
                            Single Product Variable
                          </span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-affiliate.html">
                          <span className="mm-text">
                            Single Product Affiliate
                          </span>
                        </a>
                      </li>
                      <li>
                        <a href="single-product-slider.html">
                          <span className="mm-text">Single Product Slider</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                </ul>
              </li>
              <li className="menu-item-has-children">
                <a href="#">
                  <span className="mm-text">Blog</span>
                </a>
                <ul className="sub-menu">
                  <li className="menu-item-has-children has-children">
                    <a href="#">
                      <span className="mm-text">Grid View</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="blog-2-column.html">
                          <span className="mm-text">Column Two</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-3-column.html">
                          <span className="mm-text">Column Three</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-left-sidebar.html">
                          <span className="mm-text">Left Sidebar</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-right-sidebar.html">
                          <span className="mm-text">Right Sidebar</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                  <li className="menu-item-has-children has-children">
                    <a href="#">
                      <span className="mm-text">List View</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="blog-list-fullwidth.html">
                          <span className="mm-text">List Fullwidth</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-list-left-sidebar.html">
                          <span className="mm-text">List Left Sidebar</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-list-right-sidebar.html">
                          <span className="mm-text">List Right Sidebar</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                  <li className="menu-item-has-children has-children">
                    <a href="#">
                      <span className="mm-text">Blog Details</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="blog-details-left-sidebar.html">
                          <span className="mm-text">Left Sidebar</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-details-right-sidebar.html">
                          <span className="mm-text">Right Sidebar</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                  <li className="menu-item-has-children has-children">
                    <a href="#">
                      <span className="mm-text">Blog Format</span>
                    </a>
                    <ul className="sub-menu">
                      <li>
                        <a href="blog-gallery-format.html">
                          <span className="mm-text">Gallery Format</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-audio-format.html">
                          <span className="mm-text">Audio Format</span>
                        </a>
                      </li>
                      <li>
                        <a href="blog-video-format.html">
                          <span className="mm-text">Video Format</span>
                        </a>
                      </li>
                    </ul>
                  </li>
                </ul>
              </li>
              <li className="menu-item-has-children">
                <a href="#">
                  <span className="mm-text">Pages</span>
                </a>
                <ul className="sub-menu">
                  <li>
                    <a href="my-account.html">
                      <span className="mm-text">My Account</span>
                    </a>
                  </li>
                  <li>
                    <a href="login-register.html">
                      <span className="mm-text">Login | Register</span>
                    </a>
                  </li>
                  <li>
                    <a href="wishlist.html">
                      <span className="mm-text">Wishlist</span>
                    </a>
                  </li>
                  <li>
                    <a href="cart.html">
                      <span className="mm-text">Cart</span>
                    </a>
                  </li>
                  <li>
                    <a href="checkout.html">
                      <span className="mm-text">Checkout</span>
                    </a>
                  </li>
                  <li>
                    <a href="compare.html">
                      <span className="mm-text">Compare</span>
                    </a>
                  </li>
                  <li>
                    <a href="faq.html">
                      <span className="mm-text">FAQ</span>
                    </a>
                  </li>
                  <li>
                    <a href="404.html">
                      <span className="mm-text">Error 404</span>
                    </a>
                  </li>
                  <li>
                    <a href="coming-soon_page.html">
                      <span className="mm-text">Comming Soon</span>
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>
          <nav className="offcanvas-navigation user-setting_area">
            <ul className="mobile-menu">
              <li className="menu-item-has-children active">
                <a href="#">
                  <span className="mm-text">{currentUser ? `Hi, ${currentUser.firstName}` : "User Setting"}</span>
                </a>
                <ul className="sub-menu">
                  {currentUser ? (
                    <>
                      {currentUser.role === "admin" && (
                        <li>
                          <a href="admin.html">
                            <span className="mm-text" style={{ fontWeight: "bold", color: "#cda557" }}>Admin Panel</span>
                          </a>
                        </li>
                      )}
                      <li>
                        <a href="my-account.html">
                          <span className="mm-text">My Account</span>
                        </a>
                      </li>
                      <li>
                        <a href="#" onClick={handleLogout}>
                          <span className="mm-text">Logout</span>
                        </a>
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <a href="login-register.html">
                          <span className="mm-text">Login | Register</span>
                        </a>
                      </li>
                    </>
                  )}
                </ul>
              </li>

              <li className="menu-item-has-children">
                <a href="#">
                  <span className="mm-text">Tiền tệ ({currency})</span>
                </a>
                <ul className="sub-menu">
                  <li>
                    <a href="javascript:void(0)" onClick={() => setCurrency("VND")}>
                      <span className="mm-text">₫ VND</span>
                    </a>
                  </li>
                  <li>
                    <a href="javascript:void(0)" onClick={() => setCurrency("USD")}>
                      <span className="mm-text">$ USD</span>
                    </a>
                  </li>
                  <li>
                    <a href="javascript:void(0)" onClick={() => setCurrency("GBP")}>
                      <span className="mm-text">£ GBP</span>
                    </a>
                  </li>
                </ul>
              </li>
              <li className="menu-item-has-children">
                <a href="#">
                  <span className="mm-text">Language</span>
                </a>
                <ul className="sub-menu">
                  <li>
                    <a href="javascript:void(0)">
                      <span className="mm-text">English</span>
                    </a>
                  </li>
                  <li>
                    <a href="javascript:void(0)">
                      <span className="mm-text">Français</span>
                    </a>
                  </li>
                  <li>
                    <a href="javascript:void(0)">
                      <span className="mm-text">Romanian</span>
                    </a>
                  </li>
                  <li>
                    <a href="javascript:void(0)">
                      <span className="mm-text">Japanese</span>
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  </header>
  {/* Hiraola's Header Main Area End Here */}
</>

  )
}