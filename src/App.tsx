import { useEffect, useMemo, useState } from "react";
import type { ComponentType } from "react";
import { Footer } from "./Components/Footer";
import { Header } from "./Components/Header";
import { Home } from "./Pages/Home";
import { AboutUs } from "./Pages/about-us";
import { Blog2Column } from "./Pages/blog-2-column";
import { Blog3Column } from "./Pages/blog-3-column";
import { BlogaudioFormat } from "./Pages/blog-audio-format";
import { BlogdetailsLeftSidebar } from "./Pages/blog-details-left-sidebar";
import { DetailsRightSidebar } from "./Pages/blog-details-right-sidebar";
import { BloggeryFormat } from "./Pages/blog-gallery-format";
import { BlogLeftSidebar } from "./Pages/blog-left-sidebar";
import { Bloglistfullwidth } from "./Pages/blog-list-fullwidth";
import { Bloglistleftsidebar } from "./Pages/blog-list-left-sidebar";
import { BlofListRightSidebar } from "./Pages/blog-list-right-sidebar";
import { Blogrightsidebar } from "./Pages/blog-right-sidebar";
import { Blogvideoformat } from "./Pages/blog-video-format";
import { Cart } from "./Pages/cart";
import { Checkout } from "./Pages/checkout";
import { CommingSoon } from "./Pages/comming-soon";
import { Compare } from "./Pages/compare";
import { Contact } from "./Pages/contact";
import { Error404 } from "./Pages/404er";
import { faq as FAQ } from "./Pages/faq";
import { LoginRegister } from "./Pages/login-register";
import { myAccount as MyAccount } from "./Pages/my-account";
import { Shop3column } from "./Pages/shop-3-column";
import { ShopLeftSidebar } from "./Pages/shop-left-sidebar";
import { ShoplistFullwidth } from "./Pages/shop-list-fullwidth";
import { ShoplistLeftSidebar } from "./Pages/shop-list-left-sidebar";
import { ShoplistRightSidebar } from "./Pages/shop-list-right-sidebar";
import { ShopRightSidebar } from "./Pages/shop-right-sidebar";
import { singleProduct as SingleProduct } from "./Pages/single-product";
import { wishlist as Wishlist } from "./Pages/wishlist";
import { ThankYou } from "./Pages/thank-you";
import { AdminDashboard } from "./Pages/AdminDashboard";
import { LoginModal } from "./Components/LoginModal";
import { addCartItem, addWishlistItem, getCurrency } from "./utils/store";

const routes: Record<string, ComponentType> = {
  "": Home,
  "/": Home,
  "/index.html": Home,
  "/about-us.html": AboutUs,
  "/blog-2-column.html": Blog2Column,
  "/blog-3-column.html": Blog3Column,
  "/blog-audio-format.html": BlogaudioFormat,
  "/blog-details-left-sidebar.html": BlogdetailsLeftSidebar,
  "/blog-details-right-sidebar.html": DetailsRightSidebar,
  "/blog-gallery-format.html": BloggeryFormat,
  "/blog-left-sidebar.html": BlogLeftSidebar,
  "/blog-list-fullwidth.html": Bloglistfullwidth,
  "/blog-list-left-sidebar.html": Bloglistleftsidebar,
  "/blog-list-right-sidebar.html": BlofListRightSidebar,
  "/blog-right-sidebar.html": Blogrightsidebar,
  "/blog-video-format.html": Blogvideoformat,
  "/cart.html": Cart,
  "/checkout.html": Checkout,
  "/comming-soon.html": CommingSoon,
  "/compare.html": Compare,
  "/contact.html": Contact,
  "/404.html": Error404,
  "/faq.html": FAQ,
  "/login-register.html": LoginRegister,
  "/my-account.html": MyAccount,
  "/shop-3-column.html": Shop3column,
  "/shop-left-sidebar.html": ShopLeftSidebar,
  "/shop-list-fullwidth.html": ShoplistFullwidth,
  "/shop-list-left-sidebar.html": ShoplistLeftSidebar,
  "/shop-list-right-sidebar.html": ShoplistRightSidebar,
  "/shop-right-sidebar.html": ShopRightSidebar,
  "/single-product-affiliate.html": SingleProduct,
  "/single-product-gallery-left.html": SingleProduct,
  "/single-product-gallery-right.html": SingleProduct,
  "/single-product-group.html": SingleProduct,
  "/single-product-sale.html": SingleProduct,
  "/single-product-slider.html": SingleProduct,
  "/single-product-sticky-left.html": SingleProduct,
  "/single-product-sticky-right.html": SingleProduct,
  "/single-product-tab-style-left.html": SingleProduct,
  "/single-product-tab-style-right.html": SingleProduct,
  "/single-product-variable.html": SingleProduct,
  "/single-product.html": SingleProduct,
  "/wishlist.html": Wishlist,
  "/thank-you.html": ThankYou,
  "/admin.html": AdminDashboard,
};

function normalizePath(pathname: string) {
  if (!pathname || pathname === "/") return "/index.html";
  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname) + window.location.search);
  const [currency, setCurrencyState] = useState(() => getCurrency());
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [pendingCartItem, setPendingCartItem] = useState<any>(null);
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "success" | "error" | "info" }[]>([]);

  const pathname = useMemo(() => path.split("?")[0], [path]);
  const Page = useMemo(() => routes[pathname] ?? Error404, [pathname]);

  useEffect(() => {
    const handleCurrencyChange = (e: Event) => {
      const customEvent = e as CustomEvent<"VND" | "USD" | "GBP">;
      setCurrencyState(customEvent.detail ?? getCurrency());
    };
    window.addEventListener("currency-change", handleCurrencyChange);
    return () => window.removeEventListener("currency-change", handleCurrencyChange);
  }, []);

  const addToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 3.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  useEffect(() => {
    const handleShowToast = (event: Event) => {
      const customEvent = event as CustomEvent<{ message: string; type?: "success" | "error" | "info" }>;
      addToast(customEvent.detail.message, customEvent.detail.type || "success");
    };
    window.addEventListener("show-toast", handleShowToast);
    return () => window.removeEventListener("show-toast", handleShowToast);
  }, []);

  useEffect(() => {
    const handleShowLoginModal = (event: Event) => {
      const customEvent = event as CustomEvent;
      setPendingCartItem(customEvent.detail);
      setLoginModalOpen(true);
    };
    window.addEventListener("show-login-modal", handleShowLoginModal);
    return () => window.removeEventListener("show-login-modal", handleShowLoginModal);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPath(normalizePath(window.location.pathname) + window.location.search);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Close any open overlays from jQuery main.js when path changes
  useEffect(() => {
    document.querySelectorAll(".open").forEach((el) => {
      el.classList.remove("open");
    });
  }, [path]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest("a") as HTMLAnchorElement | null;

      if (!link) return;

      if (link.classList.contains("hiraola-add_cart")) {
        event.preventDefault();
        const id = link.getAttribute("data-product-id");
        const name = link.getAttribute("data-product-name");
        const priceStr = link.getAttribute("data-product-price");
        const image = link.getAttribute("data-product-image");

        if (id && name && priceStr && image) {
          const price = parseFloat(priceStr);
          const res = addCartItem({
            id,
            name,
            price,
            image,
            quantity: 1,
          });
          if (res) {
            addToast(`Đã thêm "${name}" vào giỏ hàng!`);
          }
        }
        return;
      }

      if (link.classList.contains("hiraola-add_compare")) {
        event.preventDefault();
        const id = link.getAttribute("data-product-id");
        const name = link.getAttribute("data-product-name");
        const priceStr = link.getAttribute("data-product-price");
        const image = link.getAttribute("data-product-image");

        if (id && name && priceStr && image) {
          const price = parseFloat(priceStr);
          addWishlistItem({
            id,
            name,
            price,
            image,
            quantity: 1,
          });
          addToast(`Đã thêm "${name}" vào danh sách yêu thích!`);
        }
        return;
      }

      if (link.classList.contains("qty-cart_btn")) {
        event.preventDefault();
        return;
      }

      const href = link.getAttribute("href");
      if (!href) return;

      // Xử lý khi nhấn vào icon giỏ hàng trên Header (tránh đụng độ main.js)
      const isCartIconClick = link.classList.contains("hm-minicart-trigger") || link.closest(".hm-minicart-trigger") || link.closest(".minicart-item_area");
      if (isCartIconClick) {
        event.preventDefault();
        window.history.pushState({}, "", "/cart.html");
        setPath("/cart.html");
        return;
      }

      const isSidebarAction = Boolean(
        link.closest(".sidebar-checkbox_list") ||
          link.closest(".module-list_item") ||
          link.closest(".category-module")
      );

      if (href.startsWith("javascript:") && isSidebarAction) {
        event.preventDefault();

        const sidebar = link.closest(".hiraola-sidebar-catagories_area");
        sidebar?.querySelectorAll("a.active").forEach((item) => {
          item.classList.remove("active");
        });

        link.classList.add("active");

        const productWrap = document.querySelector(".shop-product-wrap");
        productWrap?.setAttribute("data-filter", link.textContent?.trim() || "all");
        return;
      }

      if (href.startsWith("#")) return;
      if (href.startsWith("javascript:")) return;
      if (href.startsWith("mailto:")) return;
      if (href.startsWith("callto:")) return;
      if (href.startsWith("tel:")) return;
      if (link.target === "_blank") return;

      const url = new URL(href, window.location.origin);
      if (url.origin !== window.location.origin) return;

      const nextPathname = normalizePath(url.pathname);
      if (!routes[nextPathname]) return;

      event.preventDefault();
      const nextPathWithSearchAndHash = nextPathname + url.search + url.hash;
      window.history.pushState({}, "", nextPathWithSearchAndHash);
      setPath(nextPathname + url.search);
      if (nextPathname === "/my-account.html" && url.hash === "#orders") {
        setTimeout(() => {
          const ordersTab = document.getElementById("account-orders-tab");
          if (ordersTab) {
            ordersTab.click();
          }
        }, 150);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  // Listen to custom script reload event
  useEffect(() => {
    const handleReload = () => {
      const oldScript = document.getElementById("main-script");
      oldScript?.remove();

      // Wait a brief moment for dynamic elements to compile in DOM
      setTimeout(() => {
        const script = document.createElement("script");
        script.id = "main-script";
        script.src = "/assets/js/main.js";
        script.async = true;
        document.body.appendChild(script);
      }, 50);
    };

    window.addEventListener("reload-main-script", handleReload);
    return () => window.removeEventListener("reload-main-script", handleReload);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);

    const asyncDataPaths = [
      "/",
      "/index.html",
      "/single-product.html",
      "/single-product-affiliate.html",
      "/single-product-gallery-left.html",
      "/single-product-gallery-right.html",
      "/single-product-group.html",
      "/single-product-sale.html",
      "/single-product-slider.html",
      "/single-product-sticky-left.html",
      "/single-product-sticky-right.html",
      "/single-product-tab-style-left.html",
      "/single-product-tab-style-right.html",
      "/single-product-variable.html"
    ];

    const oldScript = document.getElementById("main-script");
    oldScript?.remove();

    if (asyncDataPaths.includes(pathname)) {
      // Dynamic pages handle script mounting after state resolves
      return;
    }

    const timer = window.setTimeout(() => {
      const script = document.createElement("script");
      script.id = "main-script";
      script.src = "/assets/js/main.js";
      script.async = true;
      document.body.appendChild(script);
    }, 80);

    return () => {
      window.clearTimeout(timer);
      document.getElementById("main-script")?.remove();
    };
  }, [path]);

  const isAdminPage = pathname === "/admin.html";

  return (
    <div className="main-wrapper">
      {!isAdminPage && <Header />}
      <Page key={`${path}-${currency}`} />
      {!isAdminPage && <Footer />}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => {
          setLoginModalOpen(false);
          setPendingCartItem(null);
        }}
        pendingItem={pendingCartItem}
        onSuccess={() => {
          // Trigger header & minicart refresh
          window.dispatchEvent(new CustomEvent("cart-count-change", { detail: localStorage.getItem("cartCount") }));
          addToast("Đăng nhập và thêm vào giỏ hàng thành công!");
        }}
      />

      {/* Custom Premium Toast Notifications */}
      <div className="custom-toast-container">
        {toasts.map((t) => (
          <div key={t.id} className="custom-toast">
            <div className="custom-toast-content">
              <span className="custom-toast-icon">✓</span>
              <span className="custom-toast-message">{t.message}</span>
            </div>
            <button
              className="custom-toast-close"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
            >
              &times;
            </button>
            <div className="custom-toast-progress" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
