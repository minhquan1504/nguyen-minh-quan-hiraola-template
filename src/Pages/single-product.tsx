import { useState, useEffect } from "react";
import { formatPrice, addCartItem, addWishlistItem, showToast } from "../utils/store";

type Product = {
  id: string;
  name: string;
  price: number;
  gia_goc?: number;
  image: string;
  description: string;
  category: string;
  quantity: number;
};

export const singleProduct = () => {
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const found = data.find((p) => String(p.id) === id);
          // Fallback to first product if no ID matches or is missing
          const currentProduct = found || data[0] || null;
          setProduct(currentProduct);

          if (currentProduct) {
            // Find products of same category, exclude the current product, and show top 6
            const related = data
              .filter((p) => p.category === currentProduct.category && String(p.id) !== String(currentProduct.id))
              .slice(0, 6);
            setRelatedProducts(related);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching product details:", err);
        setLoading(false);
      });
  }, [window.location.search]);

  useEffect(() => {
    if (!loading && product) {
      // Reload main.js to initialize elevateZoom and Related Products slick carousel
      window.dispatchEvent(new CustomEvent("reload-main-script"));
    }
  }, [loading, product]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "450px", flexDirection: "column", gap: "15px" }}>
        <div style={{ width: "50px", height: "50px", border: "5px solid #f3f3f3", borderTop: "5px solid #cda557", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        <span style={{ fontSize: "16px", color: "#666", fontWeight: "600", fontFamily: "'Outfit', sans-serif" }}>Đang tải chi tiết sản phẩm...</span>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: "80px 0", textAlign: "center", fontFamily: "'Outfit', sans-serif" }}>
        <h3 style={{ fontWeight: "700" }}>Không tìm thấy sản phẩm</h3>
        <p style={{ color: "#666", marginTop: "10px" }}>Sản phẩm bạn đang tìm kiếm không tồn tại hoặc đã bị xóa khỏi cơ sở dữ liệu.</p>
        <a href="shop-left-sidebar.html" style={{ background: "#cda557", color: "#fff", padding: "10px 25px", display: "inline-block", marginTop: "20px", borderRadius: "4px", fontWeight: "600" }}>
          Quay lại cửa hàng
        </a>
      </div>
    );
  }

  return (
    <>
      {/* Begin Hiraola's Breadcrumb Area */}
      <div className="breadcrumb-area">
        <div className="container">
          <div className="breadcrumb-content">
            <h2>Chi tiết sản phẩm</h2>
            <ul>
              <li>
                <a href="index.html">Trang chủ</a>
              </li>
              <li className="active">{product.category}</li>
            </ul>
          </div>
        </div>
      </div>
      {/* Hiraola's Breadcrumb Area End Here */}

      {/* Begin Hiraola's Single Product Area */}
      <div className="sp-area">
        <div className="container">
          <div className="sp-nav">
            <div className="row">
              <div className="col-lg-5 col-md-5">
                <div className="sp-img_area">
                  <div className="zoompro-border" style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid #eaeaea" }}>
                    <img
                      className="zoompro"
                      src={product.image}
                      data-zoom-image={product.image}
                      alt={product.name}
                      style={{ width: "100%", height: "450px", objectFit: "cover" }}
                    />
                  </div>
                  <div id="gallery" className="sp-img_slider" style={{ marginTop: "15px" }}>
                    <a
                      className="active"
                      data-image={product.image}
                      data-zoom-image={product.image}
                      style={{ cursor: "pointer", border: "1px solid #ddd", borderRadius: "6px", overflow: "hidden", display: "inline-block", marginRight: "10px" }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: "80px", height: "80px", objectFit: "cover" }}
                      />
                    </a>
                    <a
                      data-image={product.image}
                      data-zoom-image={product.image}
                      style={{ cursor: "pointer", border: "1px solid #ddd", borderRadius: "6px", overflow: "hidden", display: "inline-block", marginRight: "10px" }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: "80px", height: "80px", objectFit: "cover" }}
                      />
                    </a>
                    <a
                      data-image={product.image}
                      data-zoom-image={product.image}
                      style={{ cursor: "pointer", border: "1px solid #ddd", borderRadius: "6px", overflow: "hidden", display: "inline-block" }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: "80px", height: "80px", objectFit: "cover" }}
                      />
                    </a>
                  </div>
                </div>
              </div>
              <div className="col-lg-7 col-md-7">
                <div className="sp-content" style={{ paddingLeft: "15px" }}>
                  <div className="sp-heading">
                    <h5 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "26px", fontWeight: "700", color: "#222" }}>
                      <a href="#">{product.name}</a>
                    </h5>
                  </div>
                  <span className="reference" style={{ display: "block", margin: "10px 0", color: "#888", fontSize: "13px" }}>
                    Mã sản phẩm: <strong>{product.id.substring(0, 8).toUpperCase()}</strong>
                  </span>
                  
                  <div className="rating-box" style={{ marginBottom: "15px" }}>
                    <ul>
                      <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                      <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                      <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                      <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                      <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                    </ul>
                  </div>

                  <div className="price-box" style={{ margin: "20px 0", borderBottom: "1px solid #eee", paddingBottom: "20px" }}>
                    <span className="new-price" style={{ fontSize: "32px", color: "#cda557", fontWeight: "700", fontFamily: "'Outfit', sans-serif" }}>
                      {formatPrice(product.price)}
                    </span>
                    {product.gia_goc && product.gia_goc > product.price && (
                      <span className="old-price" style={{ textDecoration: "line-through", color: "#aaa", marginLeft: "15px", fontSize: "18px" }}>
                        {formatPrice(product.gia_goc)}
                      </span>
                    )}
                  </div>

                  <div className="sp-essential_stuff" style={{ marginBottom: "25px" }}>
                    <ul style={{ listStyle: "none", padding: 0 }}>
                      <li style={{ marginBottom: "8px", fontSize: "14px" }}>
                        Thương hiệu: <a href="javascript:void(0)" style={{ color: "#cda557", fontWeight: "600" }}>Hiraola Premium</a>
                      </li>
                      <li style={{ marginBottom: "8px", fontSize: "14px" }}>
                        Danh mục: <a href="javascript:void(0)" style={{ color: "#cda557", fontWeight: "600" }}>{product.category}</a>
                      </li>
                      <li style={{ marginBottom: "8px", fontSize: "14px" }}>
                        Số lượng còn: <span style={{ fontWeight: "600", color: product.quantity > 0 ? "#28a745" : "#dc3545" }}>{product.quantity} sản phẩm</span>
                      </li>
                      <li style={{ marginBottom: "8px", fontSize: "14px" }}>
                        Tình trạng: <span style={{ fontWeight: "600", color: product.quantity > 0 ? "#28a745" : "#dc3545" }}>{product.quantity > 0 ? "Còn hàng" : "Hết hàng"}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="product-size_box" style={{ marginBottom: "25px" }}>
                    <span style={{ fontSize: "14px", fontWeight: "600" }}>Kích cỡ (Size)</span>
                    <select className="form-control" style={{ width: "120px", display: "inline-block", marginLeft: "15px", borderRadius: "4px" }}>
                      <option value="S">S (Nhỏ)</option>
                      <option value="M">M (Trung bình)</option>
                      <option value="L">L (Lớn)</option>
                    </select>
                  </div>

                  <div className="quantity" style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                    <label style={{ fontSize: "14px", fontWeight: "600", margin: 0 }}>Số lượng</label>
                    <div className="cart-plus-minus-react" style={{ display: "flex", alignItems: "center", border: "1px solid #ddd", borderRadius: "4px", overflow: "hidden", width: "120px" }}>
                      <button
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        style={{ border: "none", background: "#f5f5f5", width: "35px", height: "40px", fontSize: "18px", cursor: "pointer", fontWeight: "bold" }}
                      >
                        -
                      </button>
                      <input
                        className="cart-plus-minus-box"
                        type="text"
                        value={quantity}
                        readOnly
                        style={{ width: "50px", textAlign: "center", border: "none", height: "40px", fontSize: "15px", fontWeight: "600" }}
                      />
                      <button
                        onClick={() => setQuantity(q => q + 1)}
                        style={{ border: "none", background: "#f5f5f5", width: "35px", height: "40px", fontSize: "18px", cursor: "pointer", fontWeight: "bold" }}
                      >
                        +
                      </button>
                    </div>
                    
                    <div className="hiraola-group_btn" style={{ display: "flex", gap: "10px" }}>
                      <a
                        className="qty-cart_btn"
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const res = addCartItem({
                            id: String(product.id),
                            name: product.name,
                            price: product.price,
                            image: product.image,
                            quantity: quantity,
                          });
                          if (res) {
                            showToast(`Đã thêm "${product.name}" vào giỏ hàng!`);
                          }
                        }}
                        style={{
                          background: "#cda557",
                          color: "#fff",
                          padding: "12px 30px",
                          borderRadius: "4px",
                          fontWeight: "600",
                          display: "inline-block",
                          border: "1px solid #cda557",
                          transition: "all 0.2s ease"
                        }}
                      >
                        Thêm vào giỏ hàng
                      </a>
                      <a
                        className="hiraola-add_compare"
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addWishlistItem({
                            id: String(product.id),
                            name: product.name,
                            price: product.price,
                            image: product.image,
                            quantity: 1,
                          });
                          showToast(`Đã thêm "${product.name}" vào danh sách yêu thích!`);
                        }}
                        style={{
                          background: "#fff",
                          border: "1px solid #ddd",
                          padding: "12px 15px",
                          borderRadius: "4px",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer"
                        }}
                        title="Thêm vào yêu thích"
                      >
                        <i className="ion-android-favorite-outline" style={{ fontSize: "20px", color: "#333" }} />
                      </a>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Hiraola's Single Product Area End Here */}

      {/* Begin Hiraola's Single Product Tab Area */}
      <div className="hiraola-product-tab_area-2 sp-product-tab_area" style={{ marginTop: "50px", borderTop: "1px solid #eee", paddingTop: "50px" }}>
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="sp-product-tab_nav">
                <div className="product-tab">
                  <ul className="nav product-menu">
                    <li>
                      <a className="active" data-bs-toggle="tab" href="#description">
                        <span>Mô tả sản phẩm</span>
                      </a>
                    </li>
                    <li>
                      <a data-bs-toggle="tab" href="#specification">
                        <span>Thông số kỹ thuật</span>
                      </a>
                    </li>
                    <li>
                      <a data-bs-toggle="tab" href="#reviews">
                        <span>Đánh giá (1)</span>
                      </a>
                    </li>
                  </ul>
                </div>
                <div className="tab-content hiraola-tab_content" style={{ marginTop: "25px" }}>
                  <div id="description" className="tab-pane active show" role="tabpanel">
                    <div className="product-description" style={{ fontSize: "15px", lineHeight: "1.8", color: "#555" }}>
                      <p style={{ whiteSpace: "pre-line" }}>
                        {product.description || "Mô tả sản phẩm đang được cập nhật. Sản phẩm trang sức cao cấp chế tác thủ công tinh xảo của thương hiệu Hiraola."}
                      </p>
                    </div>
                  </div>
                  
                  <div id="specification" className="tab-pane" role="tabpanel">
                    <table className="table table-bordered specification-inner_stuff" style={{ fontSize: "14px" }}>
                      <tbody>
                        <tr>
                          <td style={{ width: "30%", fontWeight: "600" }}>Chất liệu</td>
                          <td>Vàng / Bạc / Đá quý tự nhiên cao cấp</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: "600" }}>Xuất xứ</td>
                          <td>Chế tác thủ công Việt Nam (Hiraola Premium)</td>
                        </tr>
                        <tr>
                          <td style={{ fontWeight: "600" }}>Kích cỡ có sẵn</td>
                          <td>S, M, L</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div id="reviews" className="tab-pane" role="tabpanel">
                    <div className="tab-pane active" id="tab-review">
                      <div id="review">
                        <table className="table table-striped table-bordered" style={{ fontSize: "14px" }}>
                          <tbody>
                            <tr>
                              <td style={{ width: "50%" }}>
                                <strong>Minh Quân (Khách hàng)</strong>
                              </td>
                              <td className="text-right">25/06/2026</td>
                            </tr>
                            <tr>
                              <td colSpan={2}>
                                <p>Sản phẩm rất đẹp và sáng lấp lánh, giao hàng nhanh đóng gói cẩn thận tinh xảo. Rất hài lòng!</p>
                                <div className="rating-box">
                                  <ul>
                                    <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                                    <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                                    <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                                    <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                                    <li><i className="fa fa-star-of-david" style={{ color: "#cda557" }} /></li>
                                  </ul>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Hiraola's Single Product Tab Area End Here */}

      {/* Begin Hiraola's Product Area Two (Related Products) */}
      <div className="hiraola-product_area hiraola-product_area-2 section-space_add" style={{ borderTop: "1px solid #eee", marginTop: "50px", paddingTop: "50px" }}>
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="hiraola-section_title">
                <h4 style={{ fontFamily: "'Outfit', sans-serif", fontWeight: "700" }}>Sản phẩm liên quan</h4>
              </div>
            </div>
            <div className="col-lg-12">
              <div className="hiraola-product_slider-3">
                {relatedProducts.length === 0 ? (
                  <p style={{ paddingLeft: "15px", color: "#666" }}>Không có sản phẩm liên quan nào khác trong danh mục này.</p>
                ) : (
                  relatedProducts.map((rp) => (
                    <div className="slide-item" key={rp.id} style={{ padding: "0 10px" }}>
                      <div className="single_product" style={{ border: "1px solid #f0f0f0", borderRadius: "12px", overflow: "hidden", background: "#fff", boxShadow: "0 5px 15px rgba(0,0,0,0.03)" }}>
                        <div className="product-img" style={{ overflow: "hidden", position: "relative" }}>
                          <a href={`single-product.html?id=${rp.id}`}>
                            <img
                              className="primary-img"
                              src={rp.image}
                              alt={rp.name}
                              style={{ height: "230px", width: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
                            />
                          </a>
                          <div className="add-actions">
                            <ul>
                              <li>
                                <a
                                  className="hiraola-add_cart"
                                  href="cart.html"
                                  data-product-id={rp.id}
                                  data-product-name={rp.name}
                                  data-product-price={rp.price}
                                  data-product-image={rp.image}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const res = addCartItem({
                                      id: String(rp.id),
                                      name: rp.name,
                                      price: rp.price,
                                      image: rp.image,
                                      quantity: 1,
                                    });
                                    if (res) {
                                      showToast(`Đã thêm "${rp.name}" vào giỏ hàng!`);
                                    }
                                  }}
                                  title="Thêm vào giỏ"
                                >
                                  <i className="ion-bag" />
                                </a>
                              </li>
                              <li>
                                <a
                                  className="hiraola-add_compare"
                                  href="wishlist.html"
                                  data-product-id={rp.id}
                                  data-product-name={rp.name}
                                  data-product-price={rp.price}
                                  data-product-image={rp.image}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    addWishlistItem({
                                      id: String(rp.id),
                                      name: rp.name,
                                      price: rp.price,
                                      image: rp.image,
                                      quantity: 1,
                                    });
                                    showToast(`Đã thêm "${rp.name}" vào danh sách yêu thích!`);
                                  }}
                                  title="Yêu thích"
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
                                href={`single-product.html?id=${rp.id}`}
                                style={{ display: "block", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", fontSize: "14px", fontWeight: "600", color: "#222" }}
                              >
                                {rp.name}
                              </a>
                            </h6>
                            <div className="price-box" style={{ marginTop: "5px" }}>
                              <span className="new-price" style={{ color: "#cda557", fontWeight: "700" }}>{formatPrice(rp.price)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Hiraola's Product Area Two End Here */}
    </>
  );
};