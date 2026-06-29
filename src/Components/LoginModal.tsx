import { useState } from "react";
import { setCurrentUser, addCartItem } from "../utils/store";
import "./LoginModal.css";

type LoginModalProps = {
  isOpen: boolean;
  onClose: () => void;
  pendingItem: any;
  onSuccess: () => void;
};

export const LoginModal = ({ isOpen, onClose, pendingItem, onSuccess }: LoginModalProps) => {
  const [view, setView] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Register fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setCurrentUser(data.user);
        setSuccess("Đăng nhập thành công! Đang xử lý...");
        
        // Add pending item to cart if exists
        if (pendingItem) {
          addCartItem(pendingItem);
        }

        setTimeout(() => {
          onSuccess();
          onClose();
          // Reset fields
          setPassword("");
          setError("");
          setSuccess("");
        }, 1200);
      } else {
        setError(data.error || "Email hoặc mật khẩu không chính xác.");
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối đến server backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Mật khẩu và xác nhận mật khẩu không khớp.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
          phone
        }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess("Đăng ký thành công! Đang chuyển sang đăng nhập...");
        
        // Clear registration fields except email
        setFirstName("");
        setLastName("");
        setPhone("");
        setPassword("");
        setConfirmPassword("");

        setTimeout(() => {
          setView("login");
          setSuccess("");
          setError("");
        }, 1500);
      } else {
        setError(data.error || "Có lỗi xảy ra trong quá trình đăng ký.");
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối đến server backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Mật khẩu và xác nhận mật khẩu không khớp.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword: password }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess("Đặt lại mật khẩu thành công! Đang quay lại đăng nhập...");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          setView("login");
          setSuccess("");
          setError("");
        }, 2000);
      } else {
        setError(data.error || "Có lỗi xảy ra khi khôi phục mật khẩu.");
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối đến server backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchView = (newView: "login" | "register" | "forgot") => {
    setError("");
    setSuccess("");
    setView(newView);
  };

  return (
    <div className="login-modal-overlay" onClick={onClose}>
      <div className="login-modal-container" onClick={(e) => e.stopPropagation()}>
        <button className="login-modal-close-btn" onClick={onClose} aria-label="Close modal">
          &times;
        </button>
        <div className="login-modal-header">
          <div className="login-modal-logo">Hiraola</div>
          <p className="login-modal-title">
            {view === "login" 
              ? "Vui lòng đăng nhập để tiếp tục" 
              : view === "register"
              ? "Đăng ký tài khoản mới"
              : "Khôi phục mật khẩu"}
          </p>
        </div>

        {error && <div className="login-modal-error">{error}</div>}
        {success && <div className="login-modal-success">{success}</div>}

        {view === "login" ? (
          <form onSubmit={handleLoginSubmit}>
            <div className="login-modal-form-group">
              <label>Địa chỉ Email</label>
              <input
                type="email"
                className="login-modal-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hiraola.com"
                required
              />
            </div>

            <div className="login-modal-form-group">
              <label>Mật khẩu</label>
              <input
                type="password"
                className="login-modal-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <div style={{ textAlign: "right", marginTop: "-10px", marginBottom: "15px" }}>
              <a
                href="#"
                style={{ fontSize: "13px", color: "#cda557", textDecoration: "underline" }}
                onClick={(e) => {
                  e.preventDefault();
                  handleSwitchView("forgot");
                }}
              >
                Quên mật khẩu?
              </a>
            </div>

            <button type="submit" className="login-modal-btn" disabled={loading}>
              {loading ? "Đang xử lý..." : "Đăng Nhập"}
            </button>
          </form>
        ) : view === "forgot" ? (
          <form onSubmit={handleForgotSubmit}>
            <div className="login-modal-form-group">
              <label>Địa chỉ Email</label>
              <input
                type="email"
                className="login-modal-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
              />
            </div>

            <div className="login-modal-form-group">
              <label>Mật khẩu mới</label>
              <input
                type="password"
                className="login-modal-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="login-modal-form-group">
              <label>Xác nhận mật khẩu mới</label>
              <input
                type="password"
                className="login-modal-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="login-modal-btn" disabled={loading}>
              {loading ? "Đang xử lý..." : "Đặt Lại Mật Khẩu"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit}>
            <div className="login-modal-row">
              <div className="login-modal-form-group half-width">
                <label>Họ</label>
                <input
                  type="text"
                  className="login-modal-input"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Nguyễn"
                  required
                />
              </div>
              <div className="login-modal-form-group half-width">
                <label>Tên</label>
                <input
                  type="text"
                  className="login-modal-input"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Văn A"
                  required
                />
              </div>
            </div>

            <div className="login-modal-form-group">
              <label>Địa chỉ Email</label>
              <input
                type="email"
                className="login-modal-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
              />
            </div>

            <div className="login-modal-form-group">
              <label>Số điện thoại</label>
              <input
                type="tel"
                className="login-modal-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0987654321"
              />
            </div>

            <div className="login-modal-row">
              <div className="login-modal-form-group half-width">
                <label>Mật khẩu</label>
                <input
                  type="password"
                  className="login-modal-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <div className="login-modal-form-group half-width">
                <label>Xác nhận</label>
                <input
                  type="password"
                  className="login-modal-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button type="submit" className="login-modal-btn" disabled={loading}>
              {loading ? "Đang xử lý..." : "Đăng Ký"}
            </button>
          </form>
        )}

        <div className="login-modal-footer">
          {view === "login" ? (
            <>
              Chưa có tài khoản?{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleSwitchView("register");
                }}
              >
                Đăng ký ngay
              </a>
            </>
          ) : view === "forgot" ? (
            <>
              Quay lại?{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleSwitchView("login");
                }}
              >
                Đăng nhập ngay
              </a>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleSwitchView("login");
                }}
              >
                Đăng nhập ngay
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
