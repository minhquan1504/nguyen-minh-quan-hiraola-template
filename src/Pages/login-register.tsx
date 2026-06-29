import { useState } from "react";
import { setCurrentUser } from "../utils/store";

type LoginErrors = {
  email?: string;
  password?: string;
};

type RegisterErrors = {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export const LoginRegister = () => {
  const [loginErrors, setLoginErrors] = useState<LoginErrors>({});
  const [registerErrors, setRegisterErrors] = useState<RegisterErrors>({});
  const [message, setMessage] = useState("");
  const [view, setView] = useState<"auth" | "forgot">("auth");

  const handleForgotPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("forgot_email") || "").trim();
    const newPassword = String(formData.get("forgot_password") || "").trim();
    const confirmPassword = String(formData.get("forgot_confirm") || "").trim();

    if (!emailIsValid(email)) {
      setMessage("Vui lòng nhập một địa chỉ email hợp lệ.");
      return;
    }

    if (newPassword.length < 6) {
      setMessage("Mật khẩu mới phải từ 6 ký tự trở lên.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Mật khẩu xác nhận không khớp.");
      return;
    }

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessage("Đặt lại mật khẩu thành công! Đang chuyển về trang đăng nhập...");
        form.reset();
        setTimeout(() => {
          setView("auth");
          setMessage("");
        }, 2000);
      } else {
        setMessage(data.error || "Không thể đặt lại mật khẩu. Vui lòng thử lại.");
      }
    } catch (err) {
      console.error(err);
      setMessage("Lỗi kết nối đến server backend.");
    }
  };

  const emailIsValid = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("login_email") || "").trim();
    const password = String(formData.get("login_password") || "").trim();

    const nextErrors: LoginErrors = {};

    if (!emailIsValid(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setLoginErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (response.ok && data.success) {
          setCurrentUser(data.user);
          setMessage("Đăng nhập thành công! Đang chuyển hướng...");
          form.reset();
          setTimeout(() => {
            if (data.user.role === "admin") {
              window.location.href = "/admin.html";
            } else {
              window.location.href = "/index.html";
            }
          }, 1000);
        } else {
          setMessage(data.error || "Email hoặc mật khẩu không chính xác.");
        }
      } catch (err) {
        console.error(err);
        setMessage("Lỗi kết nối đến server backend.");
      }
    } else {
      setMessage("");
    }
  };

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const firstName = String(formData.get("first_name") || "").trim();
    const lastName = String(formData.get("last_name") || "").trim();
    const email = String(formData.get("register_email") || "").trim();
    const password = String(formData.get("register_password") || "").trim();
    const confirmPassword = String(formData.get("confirm_password") || "").trim();

    const nextErrors: RegisterErrors = {};

    if (firstName.length < 2) {
      nextErrors.firstName = "First name must be at least 2 characters.";
    }

    if (lastName.length < 2) {
      nextErrors.lastName = "Last name must be at least 2 characters.";
    }

    if (!emailIsValid(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Confirm password does not match.";
    }

    setRegisterErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ firstName, lastName, email, password })
        });
        const data = await response.json();
        if (response.ok && data.success) {
          setMessage("Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.");
          form.reset();
        } else {
          setMessage(data.error || "Đăng ký thất bại. Email có thể đã được sử dụng.");
        }
      } catch (err) {
        console.error(err);
        setMessage("Lỗi kết nối đến server backend.");
      }
    } else {
      setMessage("");
    }
  };


  return (
    <>
      <div className="breadcrumb-area">
        <div className="container">
          <div className="breadcrumb-content">
            <h2>Other</h2>
            <ul>
              <li>
                <a href="index.html">Home</a>
              </li>
              <li className="active">Login &amp; Register</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="hiraola-login-register_area">
        <div className="container">
          {message && <p className="form-success mb-4">{message}</p>}

          <div className="row">
          {view === "forgot" ? (
            <div className="row justify-content-center">
              <div className="col-sm-12 col-md-8 col-lg-6">
                <form onSubmit={handleForgotPassword} noValidate>
                  <div className="login-form">
                    <h4 className="login-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>Khôi phục mật khẩu</span>
                      <a href="#" style={{ fontSize: "14px", color: "#cda557", textDecoration: "underline" }} onClick={(e) => { e.preventDefault(); setView("auth"); setMessage(""); }}>Quay lại Đăng nhập</a>
                    </h4>

                    <div className="row">
                      <div className="col-md-12 col-12 mb--20">
                        <label>Địa chỉ Email*</label>
                        <input
                          type="email"
                          name="forgot_email"
                          placeholder="Nhập địa chỉ email của bạn"
                          required
                        />
                      </div>

                      <div className="col-md-12 col-12 mb--20">
                        <label>Mật khẩu mới*</label>
                        <input
                          type="password"
                          name="forgot_password"
                          placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                          required
                        />
                      </div>

                      <div className="col-md-12 col-12 mb--20">
                        <label>Xác nhận mật khẩu mới*</label>
                        <input
                          type="password"
                          name="forgot_confirm"
                          placeholder="Xác nhận mật khẩu mới"
                          required
                        />
                      </div>

                      <div className="col-md-12">
                        <button type="submit" className="hiraola-login_btn" style={{ width: "100%" }}>
                          Đặt lại mật khẩu
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="row">
              <div className="col-sm-12 col-md-12 col-xs-12 col-lg-6">
                <form onSubmit={handleLogin} noValidate>
                  <div className="login-form">
                    <h4 className="login-title">Login</h4>

                    <div className="row">
                      <div className="col-md-12 col-12">
                        <label>Email Address*</label>
                        <input
                          type="email"
                          name="login_email"
                          placeholder="Email Address"
                        />
                        {loginErrors.email && (
                          <p className="form-error">{loginErrors.email}</p>
                        )}
                      </div>

                      <div className="col-12 mb--20">
                        <label>Password</label>
                        <input
                          type="password"
                          name="login_password"
                          placeholder="Password"
                        />
                        {loginErrors.password && (
                          <p className="form-error">{loginErrors.password}</p>
                        )}
                      </div>

                      <div className="col-md-8">
                        <div className="check-box">
                          <input type="checkbox" id="remember_me" />
                          <label htmlFor="remember_me">Remember me</label>
                        </div>
                      </div>

                      <div className="col-md-4">
                        <div className="forgotton-password_info">
                          <a href="#" onClick={(e) => { e.preventDefault(); setView("forgot"); setMessage(""); }}>Forgotten password?</a>
                        </div>
                      </div>

                      <div className="col-md-12">
                        <button type="submit" className="hiraola-login_btn">
                          Login
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>

              <div className="col-sm-12 col-md-12 col-lg-6 col-xs-12">
                <form onSubmit={handleRegister} noValidate>
                  <div className="login-form">
                    <h4 className="login-title">Register</h4>

                    <div className="row">
                      <div className="col-md-6 col-12 mb--20">
                        <label>First Name</label>
                        <input
                          type="text"
                          name="first_name"
                          placeholder="First Name"
                        />
                        {registerErrors.firstName && (
                          <p className="form-error">{registerErrors.firstName}</p>
                        )}
                      </div>

                      <div className="col-md-6 col-12 mb--20">
                        <label>Last Name</label>
                        <input
                          type="text"
                          name="last_name"
                          placeholder="Last Name"
                        />
                        {registerErrors.lastName && (
                          <p className="form-error">{registerErrors.lastName}</p>
                        )}
                      </div>

                      <div className="col-md-12">
                        <label>Email Address*</label>
                        <input
                          type="email"
                          name="register_email"
                          placeholder="Email Address"
                        />
                        {registerErrors.email && (
                          <p className="form-error">{registerErrors.email}</p>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label>Password</label>
                        <input
                          type="password"
                          name="register_password"
                          placeholder="Password"
                        />
                        {registerErrors.password && (
                          <p className="form-error">{registerErrors.password}</p>
                        )}
                      </div>

                      <div className="col-md-6">
                        <label>Confirm Password</label>
                        <input
                          type="password"
                          name="confirm_password"
                          placeholder="Confirm Password"
                        />
                        {registerErrors.confirmPassword && (
                          <p className="form-error">
                            {registerErrors.confirmPassword}
                          </p>
                        )}
                      </div>

                      <div className="col-12">
                        <button type="submit" className="hiraola-register_btn">
                          Register
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </>
  );
};
