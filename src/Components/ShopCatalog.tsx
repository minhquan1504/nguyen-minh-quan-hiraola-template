import { useState, useEffect, useMemo } from "react";
import { formatPrice, addCartItem, addWishlistItem, showToast } from "../utils/store";

type Product = {
  id: string | number;
  name: string;
  price: number;
  gia_goc?: number;
  image: string;
  description: string;
  category: string;
  quantity: number;
  brand?: string;
  size?: string;
  weight?: string;
};

type ShopCatalogProps = {
  layout: "left-sidebar" | "right-sidebar" | "no-sidebar";
  defaultView: "gridview-3" | "listview";
};

export const ShopCatalog = ({ layout, defaultView }: ShopCatalogProps) => {
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [viewMode, setViewMode] = useState<"gridview-3" | "listview">(defaultView);

  // Filters State
  const [activeCategory, setActiveCategory] = useState("");
  const [activeBrand, setActiveBrand] = useState("");
  const [activeSize, setActiveSize] = useState("");
  const [activeWeight, setActiveWeight] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [page, setPage] = useState(1);

  // Read URL search parameter
  const searchKeyword = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("search")?.toLowerCase().trim() || "";
  }, []);

  // Fetch products
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDbProducts(data);
        }
      })
      .catch((err) => console.error("Error fetching products:", err));
  }, []);

  // Reset to page 1 on filter changes
  useEffect(() => {
    setPage(1);
  }, [activeCategory, activeBrand, activeSize, activeWeight, priceMin, priceMax, sortBy]);

  // Extract categories dynamically
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    dbProducts.forEach((p) => {
      const cat = p.category || "Jewellery";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [dbProducts]);

  const categoriesList = useMemo(() => {
    return Object.keys(categoryCounts).sort();
  }, [categoryCounts]);

  // Extract brands dynamically
  const brandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    dbProducts.forEach((p) => {
      const brand = p.brand || "Hiraola Premium";
      counts[brand] = (counts[brand] || 0) + 1;
    });
    return counts;
  }, [dbProducts]);

  const brandsList = useMemo(() => {
    return Object.keys(brandCounts).sort();
  }, [brandCounts]);

  // Extract sizes dynamically (fallback to mock if not found)
  const sizesList = ["Size 1", "Size 2", "Size 3", "Size 4"];
  // Extract weights dynamically (fallback to mock if not found)
  const weightsList = ["Weight 1", "Weight 2", "Weight 3", "Weight 4"];

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return dbProducts
      .filter((p) => {
        // Search Keyword
        if (searchKeyword && !`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(searchKeyword)) {
          return false;
        }
        // Category
        if (activeCategory && p.category !== activeCategory) {
          return false;
        }
        // Brand
        const pBrand = p.brand || "Hiraola Premium";
        if (activeBrand && pBrand !== activeBrand) {
          return false;
        }
        // Size
        if (activeSize && p.size !== activeSize) {
          return false;
        }
        // Weight
        if (activeWeight && p.weight !== activeWeight) {
          return false;
        }
        // Price Min
        if (priceMin && p.price < Number(priceMin)) {
          return false;
        }
        // Price Max
        if (priceMax && p.price > Number(priceMax)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name-asc") return a.name.localeCompare(b.name);
        if (sortBy === "name-desc") return b.name.localeCompare(a.name);
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        return 0; // relevance
      });
  }, [dbProducts, searchKeyword, activeCategory, activeBrand, activeSize, activeWeight, priceMin, priceMax, sortBy]);

  // Pagination
  const ITEMS_PER_PAGE = 12;
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const currentPage = Math.min(page, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (pNum: number) => {
    setPage(pNum);
    window.scrollTo({ top: 150, behavior: "smooth" });
  };

  const getActiveStyle = (current: string, active: string) => ({
    color: current === active ? "#cda557" : "",
    fontWeight: current === active ? 600 : 400,
  });

  // Sidebar Layout
  const renderSidebar = () => (
    <div className="hiraola-sidebar-catagories_area">
      {/* Search keyword warning if active */}
      {searchKeyword && (
        <div style={{ marginBottom: "25px", padding: "12px", background: "rgba(201,165,87,0.1)", borderRadius: "6px", border: "1px solid #cda557" }}>
          <span style={{ fontSize: "13px", color: "#cda557" }}>
            <i className="fa fa-search" style={{ marginRight: "6px" }} />
            Đang tìm kiếm: <strong>"{searchKeyword}"</strong>
          </span>
          <a href={window.location.pathname} style={{ display: "block", fontSize: "12px", color: "#aaa", textDecoration: "underline", marginTop: "4px" }}>
            Xóa tìm kiếm
          </a>
        </div>
      )}

      {/* Price filter */}
      <div className="hiraola-sidebar_categories">
        <div className="hiraola-categories_title">
          <h5>Khoảng giá (Min - Max)</h5>
        </div>
        <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
          <input
            type="number"
            className="form-control"
            placeholder="Min"
            value={priceMin}
            onChange={(e) => setPriceMin(e.target.value)}
            style={{ width: "47%", padding: "8px", background: "#f9f9f9", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
          />
          <span style={{ alignSelf: "center", color: "#999" }}>-</span>
          <input
            type="number"
            className="form-control"
            placeholder="Max"
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
            style={{ width: "47%", padding: "8px", background: "#f9f9f9", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
          />
        </div>
        {(priceMin || priceMax) && (
          <button
            onClick={() => { setPriceMin(""); setPriceMax(""); }}
            style={{ width: "100%", marginTop: "10px", padding: "6px", background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: "4px", fontSize: "12px", cursor: "pointer" }}
          >
            Xóa bộ lọc giá
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="category-module hiraola-sidebar_categories">
        <div className="category-module_heading">
          <h5>Danh mục ({categoriesList.length})</h5>
        </div>
        <div className="module-body">
          <ul className="module-list_item" style={{ maxHeight: "250px", overflowY: "auto" }}>
            {categoriesList.map((cat) => (
              <li key={cat} style={{ marginBottom: "6px" }}>
                <a
                  href="#"
                  style={getActiveStyle(cat, activeCategory)}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveCategory(activeCategory === cat ? "" : cat);
                  }}
                >
                  {cat} ({categoryCounts[cat]})
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Brands */}
      <div className="hiraola-sidebar_categories">
        <div className="hiraola-categories_title">
          <h5>Thương hiệu</h5>
        </div>
        <ul className="sidebar-checkbox_list" style={{ maxHeight: "200px", overflowY: "auto" }}>
          {brandsList.map((brand) => (
            <li key={brand}>
              <a
                href="#"
                style={getActiveStyle(brand, activeBrand)}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveBrand(activeBrand === brand ? "" : brand);
                }}
              >
                {brand} ({brandCounts[brand]})
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Sizes */}
      <div className="hiraola-sidebar_categories">
        <div className="hiraola-categories_title">
          <h5>Kích thước (Size)</h5>
        </div>
        <ul className="sidebar-checkbox_list">
          {sizesList.map((size) => (
            <li key={size}>
              <a
                href="#"
                style={getActiveStyle(size, activeSize)}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveSize(activeSize === size ? "" : size);
                }}
              >
                {size}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Weights */}
      <div className="hiraola-sidebar_categories">
        <div className="hiraola-categories_title">
          <h5>Trọng lượng (Weight)</h5>
        </div>
        <ul className="sidebar-checkbox_list">
          {weightsList.map((weight) => (
            <li key={weight}>
              <a
                href="#"
                style={getActiveStyle(weight, activeWeight)}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveWeight(activeWeight === weight ? "" : weight);
                }}
              >
                {weight}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Banner */}
      <div className="sidebar-banner_area">
        <div className="banner-item img-hover_effect">
          <a href="javascript:void(0)">
            <img src="/assets/images/banner/1_1.jpg" alt="Shop Banner" />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        .premium-hero-banner {
          transition: all 0.3s ease;
        }
        .premium-hero-banner:hover {
          transform: translateY(-3px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35) !important;
        }
        .slide-item {
          border-radius: 12px;
          overflow: hidden;
          background: #fff;
          box-shadow: 0 5px 15px rgba(0,0,0,0.05);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          border: 1px solid #f0f0f0;
          margin-bottom: 30px;
        }
        .slide-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px rgba(0,0,0,0.12);
          border-color: #cda557;
        }
        .single_product {
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
        }
        .product-img {
          overflow: hidden;
          position: relative;
        }
        .product-img img {
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
        .slide-item:hover .product-img img {
          transform: scale(1.08);
        }
        .hiraola-product_content {
          padding: 20px 15px !important;
          text-align: center;
        }
        .product-name {
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: #222 !important;
          transition: color 0.2s ease;
          display: block;
          margin-bottom: 8px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .product-name:hover {
          color: #cda557 !important;
        }
        .new-price {
          font-size: 16px;
          font-weight: 700;
          color: #cda557 !important;
        }
        /* Paginated page styling */
        .hiraola-pagination-box li {
          margin: 0 3px !important;
        }
        .hiraola-pagination-box li a {
          width: 38px;
          height: 38px;
          display: flex !important;
          align-items: center;
          justify-content: center;
          border-radius: 50% !important;
          border: 1px solid #ddd !important;
          font-weight: 600;
          color: #555;
          transition: all 0.2s ease;
          padding: 0 !important;
        }
        .hiraola-pagination-box li.active a,
        .hiraola-pagination-box li a:hover {
          background: #cda557 !important;
          border-color: #cda557 !important;
          color: #fff !important;
        }
        /* Sidebar styling improvements */
        .hiraola-sidebar-catagories_area {
          background: #fff;
          border: 1px solid #eee;
          padding: 25px 20px;
          border-radius: 12px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.02);
        }
      `}</style>

      {/* Header Breadcrumbs */}
      <div className="breadcrumb-area">
        <div className="container">
          <div className="breadcrumb-content">
            <h2>Shop</h2>
            <ul>
              <li>
                <a href="index.html">Home</a>
              </li>
              <li className="active">Danh mục sản phẩm</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Top Premium Hero Banner */}
      <div className="container" style={{ marginBottom: "35px", marginTop: "10px" }}>
        <div 
          className="premium-hero-banner"
          style={{
            backgroundImage: "url('/assets/images/banner/luxury_jewelry_banner.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            height: "280px",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            padding: "0 50px",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.05)",
            position: "relative",
            overflow: "hidden",
            border: "1px solid rgba(0, 0, 0, 0.03)"
          }}
        >
          {/* Light Overlay to make background very bright */}
          <div 
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "linear-gradient(90deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.65) 50%, rgba(255, 255, 255, 0.1) 100%)",
              zIndex: 1
            }}
          />
          
          <div className="banner-content" style={{ position: "relative", zIndex: 2, color: "#1e1e2d", maxWidth: "500px" }}>
            <span style={{ color: "#b88e3c", textTransform: "uppercase", letterSpacing: "3px", fontSize: "12px", fontWeight: "800", display: "block", marginBottom: "8px" }}>
              Hiraola Jewelry
            </span>
            <h1 style={{ fontSize: "38px", fontWeight: "800", lineHeight: "1.2", marginBottom: "15px", fontFamily: "'Outfit', 'Inter', sans-serif", color: "#111115", letterSpacing: "-0.5px" }}>
              Kiệt Tác Trang Sức Thượng Lưu
            </h1>
            <p style={{ fontSize: "14.5px", color: "#4a5568", lineHeight: "1.6", marginBottom: "0", fontWeight: "500" }}>
              Khám phá bộ sưu tập nhẫn, dây chuyền, khuyên tai đính đá và kim cương tự nhiên được chế tác thủ công tinh xảo nhất.
            </p>
          </div>
        </div>
      </div>

      {/* Content Wrapper */}
      <div className="hiraola-content_wrapper">
        <div className="container">
          <div className="row">
            {/* LEFT SIDEBAR */}
            {layout === "left-sidebar" && (
              <div className="col-lg-3 order-2 order-lg-1">{renderSidebar()}</div>
            )}

            {/* MAIN CATALOG */}
            <div className={`${layout === "no-sidebar" ? "col-lg-12" : "col-lg-9"} order-1 order-lg-2`}>
              <div className="shop-toolbar">
                {/* View togglers */}
                <div className="product-view-mode">
                  <a
                    className={`grid-3 ${viewMode === "gridview-3" ? "active" : ""}`}
                    onClick={() => setViewMode("gridview-3")}
                    style={{ cursor: "pointer" }}
                    title="Grid View"
                  >
                    <i className="fa fa-th" />
                  </a>
                  <a
                    className={`list ${viewMode === "listview" ? "active" : ""}`}
                    onClick={() => setViewMode("listview")}
                    style={{ cursor: "pointer" }}
                    title="List View"
                  >
                    <i className="fa fa-th-list" />
                  </a>
                </div>

                {/* Status bar */}
                <div className="product-item-selection_area" style={{ display: "flex", gap: "25px", alignItems: "center" }}>
                  <div style={{ fontSize: "13px", color: "#666" }}>
                    Tìm thấy <strong>{filteredProducts.length}</strong> sản phẩm
                  </div>

                  {/* Sorter */}
                  <div className="product-short">
                    <label className="select-label">Sắp xếp:</label>
                    <select
                      className="nice-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={{ padding: "6px 12px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px", cursor: "pointer" }}
                    >
                      <option value="relevance">Mặc định</option>
                      <option value="name-asc">Tên (A &rarr; Z)</option>
                      <option value="name-desc">Tên (Z &rarr; A)</option>
                      <option value="price-asc">Giá (Thấp &rarr; Cao)</option>
                      <option value="price-desc">Giá (Cao &rarr; Thấp)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* PRODUCTS LIST */}
              <div className={`shop-product-wrap grid ${viewMode} row`}>
                {paginatedProducts.length === 0 ? (
                  <div className="col-12">
                    <div className="alert alert-warning mb-4" style={{ padding: "20px", borderRadius: "8px", borderLeft: "4px solid #cda557" }}>
                      Không tìm thấy sản phẩm nào phù hợp với bộ lọc hiện tại.
                    </div>
                  </div>
                ) : (
                  paginatedProducts.map((p) => (
                    <div className="col-lg-4 col-md-4 col-sm-6" key={p.id}>
                      {/* Grid view Card */}
                      <div className="slide-item">
                        <div className="single_product">
                          <div className="product-img">
                            <a href={`single-product.html?id=${p.id}`}>
                              <img
                                className="primary-img"
                                src={p.image}
                                alt={p.name}
                                style={{ height: "270px", width: "100%", objectFit: "cover" }}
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
                          <div className="hiraola-product_content">
                            <div className="product-desc_info">
                              <h6>
                                <a className="product-name" href={`single-product.html?id=${p.id}`}>
                                  {p.name}
                                </a>
                              </h6>
                              <div className="price-box">
                                <span className="new-price">{formatPrice(p.price)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* List view Card */}
                      <div className="list-slide_item">
                        <div className="single_product">
                          <div className="product-img">
                            <a href={`single-product.html?id=${p.id}`}>
                              <img
                                className="primary-img"
                                src={p.image}
                                alt={p.name}
                                style={{ height: "230px", width: "230px", objectFit: "cover" }}
                              />
                            </a>
                          </div>
                          <div className="hiraola-product_content">
                            <div className="product-desc_info">
                              <h6>
                                <a className="product-name" href={`single-product.html?id=${p.id}`}>
                                  {p.name}
                                </a>
                              </h6>
                              <div className="price-box">
                                <span className="new-price">{formatPrice(p.price)}</span>
                              </div>
                              <div className="product-short_desc">
                                <p style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                                  {p.description || "Mô tả sản phẩm đang được cập nhật."}
                                </p>
                              </div>
                            </div>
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
                                    Add To Cart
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
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* PAGINATION FOOTER */}
              {totalPages > 1 && (
                <div className="row">
                  <div className="col-lg-12">
                    <div className="hiraola-paginatoin-area">
                      <div className="row">
                        <div className="col-lg-6 col-md-6 col-sm-6">
                          <ul className="hiraola-pagination-box">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                              <li key={pNum} className={currentPage === pNum ? "active" : ""}>
                                <a
                                  href="#"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handlePageChange(pNum);
                                  }}
                                >
                                  {pNum}
                                </a>
                              </li>
                            ))}
                            {currentPage < totalPages && (
                              <li>
                                <a
                                  className="Next"
                                  href="#"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handlePageChange(currentPage + 1);
                                  }}
                                >
                                  <i className="ion-ios-arrow-right" />
                                </a>
                              </li>
                            )}
                          </ul>
                        </div>
                        <div className="col-lg-6 col-md-6 col-sm-6">
                          <div className="product-select-box">
                            <div className="product-short">
                              <p>
                                Hiển thị từ <strong>{(currentPage - 1) * ITEMS_PER_PAGE + 1}</strong> đến{" "}
                                <strong>{Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}</strong> trong tổng số{" "}
                                <strong>{filteredProducts.length}</strong> sản phẩm ({totalPages} trang)
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT SIDEBAR */}
            {layout === "right-sidebar" && (
              <div className="col-lg-3 order-2 order-lg-2">{renderSidebar()}</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
