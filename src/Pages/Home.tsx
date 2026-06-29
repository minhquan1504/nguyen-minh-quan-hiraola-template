import { useState, useEffect } from "react";
import { formatPrice, addCartItem, addWishlistItem, showToast } from "../utils/store";

export const Home = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setProducts(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching products on Home:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!loading && products.length > 0) {
      // Reload main.js to initialize carousels and categories
      window.dispatchEvent(new CustomEvent("reload-main-script"));
    }
  }, [loading, products]);

  const renderLoadingSlider = () => (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "250px", width: "100%" }}>
      <div style={{ width: "35px", height: "35px", border: "4px solid #f3f3f3", borderTop: "4px solid #cda557", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  const renderProductCard = (p: any) => (
    <div className="slide-item" key={p.id}>
      <div className="single_product" style={{ border: "1px solid #f0f0f0", borderRadius: "12px", overflow: "hidden", background: "#fff", boxShadow: "0 5px 15px rgba(0,0,0,0.02)" }}>
        <div className="product-img" style={{ overflow: "hidden", position: "relative" }}>
          <a href={`single-product.html?id=${p.id}`}>
            <img
              className="primary-img"
              src={p.image}
              alt={p.name}
              style={{ height: "220px", width: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
            />
          </a>
          <div className="add-actions">
            <ul>
              <li>
                <a
                  className="hiraola-add_cart"
                  href="cart.html"
                  data-product-id={p.id}
                  data-product-name={p.name}
                  data-product-price={p.price}
                  data-product-image={p.image}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const res = addCartItem({
                      id: String(p.id),
                      name: p.name,
                      price: p.price,
                      image: p.image,
                      quantity: 1,
                    });
                    if (res) {
                      showToast(`Đã thêm "${p.name}" vào giỏ hàng!`);
                    }
                  }}
                  title="Add To Cart"
                >
                  <i className="ion-bag" />
                </a>
              </li>
              <li>
                <a
                  className="hiraola-add_compare"
                  href="wishlist.html"
                  data-product-id={p.id}
                  data-product-name={p.name}
                  data-product-price={p.price}
                  data-product-image={p.image}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addWishlistItem({
                      id: String(p.id),
                      name: p.name,
                      price: p.price,
                      image: p.image,
                      quantity: 1,
                    });
                    showToast(`Đã thêm "${p.name}" vào danh sách yêu thích!`);
                  }}
                  title="Add To Wishlist"
                >
                  <i className="ion-android-favorite-outline" />
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="hiraola-product_content" style={{ padding: "15px", textAlign: "center" }}>
          <div className="product-desc_info">
            <h6>
              <a
                className="product-name"
                href={`single-product.html?id=${p.id}`}
                style={{ fontSize: "14px", fontWeight: "600", color: "#222", display: "block", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}
              >
                {p.name}
              </a>
            </h6>
            <div className="price-box">
              <span className="new-price" style={{ color: "#cda557", fontWeight: "700" }}>{formatPrice(p.price)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const padToFive = (list: any[], allProducts: any[]) => {
    if (list.length >= 5) return list.slice(0, 5);
    if (allProducts.length === 0) return list;
    const result = [...list];
    const usedIds = new Set(list.map(p => p.id));
    for (const p of allProducts) {
      if (result.length >= 5) break;
      if (!usedIds.has(p.id)) {
        result.push(p);
      }
    }
    let i = 0;
    while (result.length < 5 && allProducts.length > 0) {
      result.push(allProducts[i % allProducts.length]);
      i++;
    }
    return result;
  };

  // Groupings for grids (max 5 items)
  const newArrivals = padToFive(products.slice(0, 5), products);

  // Group 1: Default list
  const necklaces = products.filter((p) => p.category === "Dây chuyền");
  const earrings = products.filter((p) => p.category === "Bông tai");
  const bracelets = products.filter((p) => p.category === "Lắc tay" || p.category === "Trang sức phong thủy");
  const rings = products.filter((p) => p.category === "Nhẫn");

  const necklacesLimit = padToFive(necklaces, products);
  const earringsLimit = padToFive(earrings, products);
  const braceletsLimit = padToFive(bracelets, products);
  const ringsLimit = padToFive(rings, products);

  // Group 2: Sorted by Price descending
  const necklacesByPrice = padToFive([...necklaces].sort((a, b) => b.price - a.price), products);
  const earringsByPrice = padToFive([...earrings].sort((a, b) => b.price - a.price), products);
  const braceletsByPrice = padToFive([...bracelets].sort((a, b) => b.price - a.price), products);
  const ringsByPrice = padToFive([...rings].sort((a, b) => b.price - a.price), products);

  // Group 3: Sorted by Name A-Z
  const necklacesByName = padToFive([...necklaces].sort((a, b) => a.name.localeCompare(b.name)), products);
  const earringsByName = padToFive([...earrings].sort((a, b) => a.name.localeCompare(b.name)), products);
  const braceletsByName = padToFive([...bracelets].sort((a, b) => a.name.localeCompare(b.name)), products);
  const ringsByName = padToFive([...rings].sort((a, b) => a.name.localeCompare(b.name)), products);

  return (
    <>
      <style>{`
        .home-product-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }
        @media (max-width: 1200px) {
          .home-product-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        @media (max-width: 992px) {
          .home-product-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        @media (max-width: 768px) {
          .home-product-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
          }
        }
        @media (max-width: 480px) {
          .home-product-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }
        }
      `}</style>
      <div className="slider-with-category_menu">
        <div className="container-fluid">
          <div className="row">
            <div className="col grid-half order-md-2 order-lg-1">
              <div className="category-menu">
                <div className="category-heading">
                  <h2 className="categories-toggle">
                    <span>Danh mục sản phẩm</span>
                  </h2>
                </div>
                <div id="cate-toggle" className="category-menu-list">
                  <ul>
                    <li className="right-menu">
                      <a href="shop-left-sidebar.html">Vòng tay & Lắc tay</a>
                      <ul className="cat-mega-menu">
                        <li className="right-menu cat-mega-title">
                          <a href="shop-left-sidebar.html">Bộ sưu tập vòng tay</a>
                          <ul>
                            <li><a href="shop-left-sidebar.html">Vòng tay phong thủy</a></li>
                            <li><a href="shop-left-sidebar.html">Vòng tay đính kim cương</a></li>
                            <li><a href="shop-left-sidebar.html">Lắc tay vàng trắng</a></li>
                            <li><a href="shop-left-sidebar.html">Lắc tay bạc cao cấp</a></li>
                          </ul>
                        </li>
                      </ul>
                    </li>
                    <li><a href="shop-left-sidebar.html">Vòng tay Kada cao cấp</a></li>
                    <li><a href="shop-left-sidebar.html">Nhẫn thiết kế tinh xảo</a></li>
                    <li><a href="shop-left-sidebar.html">Dây chuyền vàng & bạc</a></li>
                    <li><a href="shop-left-sidebar.html">Lắc chân nữ thời trang</a></li>
                    <li><a href="shop-left-sidebar.html">Phụ kiện trang sức độc đáo</a></li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="col grid-full order-md-1 order-lg-2">
              <div className="hiraola-slider_area">
                <div className="main-slider">
                  <div className="single-slide animation-style-01 bg-1">
                    <div className="container">
                      <div className="slider-content">
                        <h5>Tuần lễ <span>Black Friday</span></h5>
                        <h2>Kiệt tác trang sức</h2>
                        <h3>Bộ sưu tập 2026</h3>
                        <h4>Chỉ từ <span>11,500,000₫</span></h4>
                        <div className="hiraola-btn-ps_left slide-btn">
                          <a className="hiraola-btn" href="shop-left-sidebar.html">Mua ngay</a>
                        </div>
                      </div>
                      <div className="slider-progress" />
                    </div>
                  </div>
                  <div className="single-slide animation-style-02 bg-2">
                    <div className="container">
                      <div className="slider-content">
                        <h5><span>Giảm 10%</span> Tuần này</h5>
                        <h2>Kim cương tự nhiên</h2>
                        <h3>Tỏa sáng sang trọng</h3>
                        <h4>Giá tốt nhất thị trường</h4>
                        <div className="hiraola-btn-ps_left slide-btn">
                          <a className="hiraola-btn" href="shop-left-sidebar.html">Mua ngay</a>
                        </div>
                      </div>
                      <div className="slider-progress" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col grid-half grid-md_half order-md-2 order-lg-3">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_1.jpg" alt="Banner" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hiraola-banner_area">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-4">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_2.jpg" alt="Banner" />
                </a>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_3.jpg" alt="Banner" />
                </a>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_4.jpg" alt="Banner" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NEW ARRIVAL SECTION */}
      <div className="hiraola-product_area">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="hiraola-section_title">
                <h4>Hàng mới về</h4>
              </div>
            </div>
            <div className="col-lg-12">
              <div className="home-product-grid">
                {loading ? renderLoadingSlider() : newArrivals.map(renderProductCard)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURED BANNER */}
      <div className="container-fluid" style={{ margin: "50px 0" }}>
        <div className="banner-item img-hover_effect" style={{ borderRadius: "16px", overflow: "hidden" }}>
          <a href="shop-left-sidebar.html">
            <img className="img-full" src="/assets/images/banner/1_5.jpg" alt="Promo" style={{ height: "200px", objectFit: "cover" }} />
          </a>
        </div>
      </div>

      {/* TABS SET 1: NEW PRODUCTS */}
      <div className="hiraola-product-tab_area">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="product-tab">
                <div className="hiraola-tab_title">
                  <h4>Sản phẩm mới</h4>
                </div>
                <ul className="nav product-menu">
                  <li>
                    <a className="active" data-bs-toggle="tab" href="#necklaces">
                      <span>Dây chuyền ({necklaces.length})</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#earrings">
                      <span>Bông tai ({earrings.length})</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#bracelet">
                      <span>Lắc tay & Vòng ({bracelets.length})</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#anklet">
                      <span>Nhẫn ({rings.length})</span>
                    </a>
                  </li>
                </ul>
              </div>
              <div className="tab-content hiraola-tab_content">
                <div id="necklaces" className="tab-pane active show" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : necklacesLimit.map(renderProductCard)}
                  </div>
                </div>
                <div id="earrings" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : earringsLimit.map(renderProductCard)}
                  </div>
                </div>
                <div id="bracelet" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : braceletsLimit.map(renderProductCard)}
                  </div>
                </div>
                <div id="anklet" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : ringsLimit.map(renderProductCard)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE BANNER AREA 2 */}
      <div className="hiraola-banner_area-2">
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_5.jpg" alt="Banner" />
                </a>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_6.jpg" alt="Banner" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TABS SET 2: EXPENSIVE / PREMIUM SEGMENT */}
      <div className="hiraola-product-tab_area-3">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="product-tab">
                <div className="hiraola-tab_title">
                  <h4>Trang sức cao cấp</h4>
                </div>
                <ul className="nav product-menu">
                  <li>
                    <a className="active" data-bs-toggle="tab" href="#necklaces-1">
                      <span>Dây chuyền giá cao</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#earrings-1">
                      <span>Bông tai quý phái</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#bracelet-1">
                      <span>Lắc tay & Vòng đẹp</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#anklet-1">
                      <span>Nhẫn sang trọng</span>
                    </a>
                  </li>
                </ul>
              </div>
              <div className="tab-content hiraola-tab_content">
                <div id="necklaces-1" className="tab-pane active show" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : necklacesByPrice.map(renderProductCard)}
                  </div>
                </div>
                <div id="earrings-1" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : earringsByPrice.map(renderProductCard)}
                  </div>
                </div>
                <div id="bracelet-1" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : braceletsByPrice.map(renderProductCard)}
                  </div>
                </div>
                <div id="anklet-1" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : ringsByPrice.map(renderProductCard)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE BANNER AREA 3 */}
      <div className="hiraola-banner_area-3">
        <div className="container">
          <div className="row">
            <div className="col-lg-4">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_5.jpg" alt="Banner" />
                </a>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_6.jpg" alt="Banner" />
                </a>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="banner-item img-hover_effect">
                <a href="shop-left-sidebar.html">
                  <img className="img-full" src="/assets/images/banner/1_5.jpg" alt="Banner" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TABS SET 3: TRENDING PRODUCTS */}
      <div className="hiraola-product-tab_area-4">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="product-tab">
                <div className="hiraola-tab_title">
                  <h4>Trending Products</h4>
                </div>
                <ul className="nav product-menu">
                  <li>
                    <a className="active" data-bs-toggle="tab" href="#necklaces-2">
                      <span>Dây chuyền</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#earrings-2">
                      <span>Bông tai</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#bracelet-2">
                      <span>Lắc & Vòng</span>
                    </a>
                  </li>
                  <li>
                    <a data-bs-toggle="tab" href="#anklet-2">
                      <span>Nhẫn hot</span>
                    </a>
                  </li>
                </ul>
              </div>
              <div className="tab-content hiraola-tab_content">
                <div id="necklaces-2" className="tab-pane active show" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : necklacesByName.map(renderProductCard)}
                  </div>
                </div>
                <div id="earrings-2" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : earringsByName.map(renderProductCard)}
                  </div>
                </div>
                <div id="bracelet-2" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : braceletsByName.map(renderProductCard)}
                  </div>
                </div>
                <div id="anklet-2" className="tab-pane" role="tabpanel">
                  <div className="home-product-grid">
                    {loading ? renderLoadingSlider() : ringsByName.map(renderProductCard)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SHIPPING SERVICES INFO */}
      <div className="hiraola-shipping_area">
        <div className="container">
          <div className="shipping-nav">
            <div className="row">
              <div className="col-lg-3 col-md-6">
                <div className="shipping-item">
                  <div className="shipping-icon">
                    <img src="/assets/images/shipping-icon/1.png" alt="Shipping" />
                  </div>
                  <div className="shipping-content">
                    <h6>Miễn phí giao hàng</h6>
                    <p>Cho tất cả đơn trang sức</p>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-6">
                <div className="shipping-item">
                  <div className="shipping-icon">
                    <img src="/assets/images/shipping-icon/2.png" alt="Shipping" />
                  </div>
                  <div className="shipping-content">
                    <h6>Chất lượng tuyệt hảo</h6>
                    <p>Kiểm định đá quý tự nhiên</p>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-6">
                <div className="shipping-item">
                  <div className="shipping-icon">
                    <img src="/assets/images/shipping-icon/3.png" alt="Shipping" />
                  </div>
                  <div className="shipping-content">
                    <h6>Hoàn tiền 100%</h6>
                    <p>Nếu không vừa ý trong 7 ngày</p>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-6">
                <div className="shipping-item">
                  <div className="shipping-icon">
                    <img src="/assets/images/shipping-icon/4.png" alt="Shipping" />
                  </div>
                  <div className="shipping-content">
                    <h6>Chế tác độc quyền</h6>
                    <p>Theo số đo của khách hàng</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};