import { useState } from "react";
import { getCurrentUser } from "../utils/store";

type ContactErrors = {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
};

export const Contact = () => {
  const user = getCurrentUser();
  const [errors, setErrors] = useState<ContactErrors>({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("con_name") || "").trim();
    const phone = String(formData.get("con_phone") || "").trim();
    const email = String(formData.get("con_email") || "").trim();
    const message = String(formData.get("con_message") || "").trim();

    const nextErrors: ContactErrors = {};

    if (name.length < 2) {
      nextErrors.name = "Please enter at least 2 characters.";
    }

    if (!/^(0|\+84)[0-9]{9,10}$/.test(phone.replace(/\s/g, ""))) {
      nextErrors.phone = "Please enter a valid phone number.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (message.length < 10) {
      nextErrors.message = "Message must be at least 10 characters.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSuccessMessage("");
      return;
    }

    try {
      const response = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setSuccessMessage(
          `Cảm ơn ${name}! Chúng tôi đã nhận được thông tin liên hệ của bạn qua số điện thoại ${phone}. Chúng tôi sẽ liên hệ lại sớm nhất có thể.`
        );
        form.reset();
      } else {
        setSuccessMessage(data.error || "Gửi liên hệ thất bại. Vui lòng thử lại sau.");
      }
    } catch (err) {
      console.error(err);
      setSuccessMessage("Lỗi kết nối đến server backend.");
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
              <li className="active">Contact</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="contact-main-page">
        <div className="container">
          <div className="contact-map">
            <iframe
              title="Google Map"
              src="https://www.google.com/maps?q=Hanoi,Vietnam&output=embed"
              width="100%"
              height="450"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

          <div className="row">
            <div className="col-lg-5 offset-lg-1 col-md-12 order-1 order-lg-2">
              <div className="contact-page-side-content">
                <h3 className="contact-page-title">Contact Us</h3>

                <p className="contact-page-message">
                  Send us your information. We will check your request and
                  contact you again as soon as possible.
                </p>

                <div className="single-contact-block">
                  <h4>
                    <i className="fa fa-fax" /> Address
                  </h4>
                  <p>123 Main Street, Anytown, CA 12345 – USA</p>
                </div>

                <div className="single-contact-block">
                  <h4>
                    <i className="fa fa-phone" /> Phone
                  </h4>
                  <p>Mobile: (08) 123 456 789</p>
                  <p>Hotline: 1009 678 456</p>
                </div>

                <div className="single-contact-block last-child">
                  <h4>
                    <i className="fa fa-envelope-o" /> Email
                  </h4>
                  <p>yourmail@domain.com</p>
                  <p>support@hastech.company</p>
                </div>
              </div>
            </div>

            <div className="col-lg-6 col-md-12 order-2 order-lg-1">
              <div className="contact-form-content">
                <h3 className="contact-page-title">Tell Us Your Message</h3>

                <div className="contact-form">
                  <form id="contact-form" onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                      <label>
                        Your Name <span className="required">*</span>
                      </label>
                      <input 
                        type="text" 
                        name="con_name" 
                        placeholder="Your name" 
                        defaultValue={user ? `${user.firstName} ${user.lastName}`.trim() : ""} 
                      />
                      {errors.name && <p className="form-error">{errors.name}</p>}
                    </div>

                    <div className="form-group">
                      <label>
                        Phone Number <span className="required">*</span>
                      </label>
                      <input
                        type="tel"
                        name="con_phone"
                        placeholder="Example: 0912345678"
                        defaultValue={user?.phone || ""}
                      />
                      {errors.phone && <p className="form-error">{errors.phone}</p>}
                    </div>

                    <div className="form-group">
                      <label>
                        Your Email <span className="required">*</span>
                      </label>
                      <input
                        type="email"
                        name="con_email"
                        placeholder="example@gmail.com"
                        defaultValue={user?.email || ""}
                      />
                      {errors.email && <p className="form-error">{errors.email}</p>}
                    </div>

                    <div className="form-group form-group-2">
                      <label>Your Message</label>
                      <textarea
                        name="con_message"
                        placeholder="Write your message..."
                      ></textarea>
                      {errors.message && (
                        <p className="form-error">{errors.message}</p>
                      )}
                    </div>

                    <div className="form-group">
                      <button
                        type="submit"
                        id="submit"
                        className="hiraola-contact-form_btn"
                      >
                        Send
                      </button>
                    </div>
                  </form>

                  {successMessage && (
                    <p className="form-success mt-3 mb-0">{successMessage}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
