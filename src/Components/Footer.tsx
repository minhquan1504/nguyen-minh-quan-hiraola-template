export const Footer = () => {
  return (
<>
 
  {/* Begin Hiraola's Footer Area */}
  <div className="hiraola-footer_area">
    <div className="footer-top_area">
      <div className="container">
        <div className="row">
          <div className="col-lg-4">
            <div className="footer-widgets_info">
              <div className="footer-widgets_logo">
                <a href="#">
                  <img
                    src="/assets/images/footer/logo/1.png"
                    alt="Hiraola's Footer Logo"
                  />
                </a>
              </div>
              <div className="widget-short_desc">
                <p>
                  Chúng tôi chuyên cung cấp các mẫu trang sức thiết kế cao cấp, được chế tác thủ công tinh xảo nhất, đem lại sự sang trọng và quý phái.
                </p>
              </div>
              <div className="hiraola-social_link">
                <ul>
                  <li className="facebook">
                    <a
                      href="https://www.facebook.com"
                      data-bs-toggle="tooltip"
                      target="_blank"
                      title="Facebook"
                    >
                      <i className="fab fa-facebook" />
                    </a>
                  </li>
                  <li className="twitter">
                    <a
                      href="https://twitter.com"
                      data-bs-toggle="tooltip"
                      target="_blank"
                      title="Twitter"
                    >
                      <i className="fab fa-twitter-square" />
                    </a>
                  </li>
                  <li className="google-plus">
                    <a
                      href="https://www.plus.google.com/discover"
                      data-bs-toggle="tooltip"
                      target="_blank"
                      title="Google Plus"
                    >
                      <i className="fab fa-google-plus" />
                    </a>
                  </li>
                  <li className="instagram">
                    <a
                      href="https://rss.com"
                      data-bs-toggle="tooltip"
                      target="_blank"
                      title="Instagram"
                    >
                      <i className="fab fa-instagram" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-lg-8">
            <div className="footer-widgets_area">
              <div className="row">
                <div className="col-lg-3">
                  <div className="footer-widgets_title">
                    <h6>Sản phẩm</h6>
                  </div>
                  <div className="footer-widgets">
                    <ul>
                      <li>
                        <a href="#">Sản phẩm giảm giá</a>
                      </li>
                      <li>
                        <a href="#">Sản phẩm mới nhất</a>
                      </li>
                      <li>
                        <a href="#">Bán chạy nhất</a>
                      </li>
                      <li>
                        <a href="#">Liên hệ với chúng tôi</a>
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="col-lg-5">
                  <div className="footer-widgets_info">
                    <div className="footer-widgets_title">
                      <h6>Về chúng tôi</h6>
                    </div>
                    <div className="widgets-essential_stuff">
                      <ul>
                        <li className="hiraola-address">
                          <i className="ion-ios-location" />
                          <span>Địa chỉ:</span> Số 123 Đường Cầu Giấy, Quận Cầu Giấy, Hà Nội, Việt Nam
                        </li>
                        <li className="hiraola-phone">
                          <i className="ion-ios-telephone" />
                          <span>Điện thoại:</span>{" "}
                          <a href="tel://+123123321345">+123 321 345</a>
                        </li>
                        <li className="hiraola-email">
                          <i className="ion-android-mail" />
                          <span>Email:</span>{" "}
                          <a href="mailto://info@yourdomain.com">
                            info@yourdomain.com
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  <div className="instagram-container footer-widgets_area">
                    <div className="footer-widgets_title">
                      <h6>Đăng ký nhận ưu đãi</h6>
                    </div>
                    <div className="widget-short_desc">
                      <p>
                        Hãy đăng ký nhận tin của chúng tôi để cập nhật những mẫu trang sức mới nhất và sớm nhất.
                      </p>
                    </div>
                    <div className="newsletter-form_wrap">
                      <form className="subscribe-form" id="mc-form" action="#">
                        <input
                          className="newsletter-input"
                          id="mc-email"
                          type="email"
                          autoComplete="off"
                          name="Nhập email của bạn"
                          placeholder="Nhập email của bạn..."
                         />
                        <button className="newsletter-btn" id="mc-submit">
                          <i className="ion-android-mail" />
                        </button>
                      </form>
                      {/* Mailchimp Alerts */}
                      <div className="mailchimp-alerts mt-3">
                        <div className="mailchimp-submitting" />
                        <div className="mailchimp-success" />
                        <div className="mailchimp-error" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="footer-bottom_area">
      <div className="container">
        <div className="footer-bottom_nav">
          <div className="row">
            <div className="col-lg-12">
              <div className="footer-links">
                <ul>
                  <li>
                    <a href="#">Mua sắm trực tuyến</a>
                  </li>
                  <li>
                    <a href="#">Khuyến mãi</a>
                  </li>
                  <li>
                    <a href="#">Đơn hàng của tôi</a>
                  </li>
                  <li>
                    <a href="#">Trợ giúp</a>
                  </li>
                  <li>
                    <a href="#">Chăm sóc khách hàng</a>
                  </li>
                  <li>
                    <a href="#">Hỗ trợ</a>
                  </li>
                  <li>
                    <a href="#">Phổ biến nhất</a>
                  </li>
                  <li>
                    <a href="#">Hàng mới về</a>
                  </li>
                  <li>
                    <a href="#">Sản phẩm đặc biệt</a>
                  </li>
                  <li>
                    <a href="#">Nhà sản xuất</a>
                  </li>
                  <li>
                    <a href="#">Cửa hàng của chúng tôi</a>
                  </li>
                  <li>
                    <a href="#">Giao hàng</a>
                  </li>
                  <li>
                    <a href="#">Thanh toán</a>
                  </li>
                  <li>
                    <a href="#">Bảo hành</a>
                  </li>
                  <li>
                    <a href="#">Hoàn tiền</a>
                  </li>
                  <li>
                    <a href="#">Thanh toán</a>
                  </li>
                  <li>
                    <a href="#">Chiết khấu</a>
                  </li>
                  <li>
                    <a href="#">Hoàn trả</a>
                  </li>
                  <li>
                    <a href="#">Chính sách vận chuyển</a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="col-lg-12">
              <div className="payment">
                <a href="#">
                  <img
                    src="/assets/images/footer/payment/1.png"
                    alt="Hiraola's Payment Method"
                  />
                </a>
              </div>
            </div>
            <div className="col-lg-12">
              <div className="copyright">
                <span>
                  Bản quyền © 2026 <a href="index.html">Hiraola.</a> Bảo lưu mọi quyền.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  {/* Hiraola's Footer Area End Here */}
  {/* Begin Hiraola's Modal Area */}
  <div className="modal fade modal-wrapper" id="exampleModalCenter">
    <div className="modal-dialog modal-dialog-centered" role="document">
      <div className="modal-content">
        <div className="modal-body">
          <button
            type="button"
            className="close"
            data-bs-dismiss="modal"
            aria-label="Close"
          >
            <span aria-hidden="true">×</span>
          </button>
          <div className="modal-inner-area sp-area row">
            <div className="col-lg-5 col-md-5">
              <div className="sp-img_area">
                <div
                  className="sp-img_slider-2 slick-img-slider hiraola-slick-slider arrow-type-two"
                  data-slick-options='{
                              "slidesToShow": 1,
                              "arrows": false,
                              "fade": true,
                              "draggable": false,
                              "swipe": false,
                              "asNavFor": ".sp-img_slider-nav"
                          }'
                >
                  <div className="single-slide red">
                    <img
                      src="/assets/images/single-product/large-size/1.jpg"
                      alt="Hiraola's Product Image"
                    />
                  </div>
                  <div className="single-slide orange">
                    <img
                      src="/assets/images/single-product/large-size/2.jpg"
                      alt="Hiraola's Product Image"
                    />
                  </div>
                  <div className="single-slide brown">
                    <img
                      src="/assets/images/single-product/large-size/3.jpg"
                      alt="Hiraola's Product Image"
                    />
                  </div>
                  <div className="single-slide umber">
                    <img
                      src="/assets/images/single-product/large-size/4.jpg"
                      alt="Hiraola's Product Image"
                    />
                  </div>
                </div>
                <div
                  className="sp-img_slider-nav slick-slider-nav hiraola-slick-slider arrow-type-two"
                  data-slick-options='{
                             "slidesToShow": 4,
                              "asNavFor": ".sp-img_slider-2",
                             "focusOnSelect": true
                            }'
                  data-slick-responsive='[
                                  {"breakpoint":1201, "settings": {"slidesToShow": 2}},
                                  {"breakpoint":768, "settings": {"slidesToShow": 3}},
                                  {"breakpoint":577, "settings": {"slidesToShow": 3}},
                                  {"breakpoint":481, "settings": {"slidesToShow": 2}},
                                  {"breakpoint":321, "settings": {"slidesToShow": 2}}
                              ]'
                >
                  <div className="single-slide red">
                    <img
                      src="/assets/images/single-product/small-size/1.jpg"
                      alt="Hiraola's Product Thumnail"
                    />
                  </div>
                  <div className="single-slide orange">
                    <img
                      src="/assets/images/single-product/small-size/2.jpg"
                      alt="Hiraola's Product Thumnail"
                    />
                  </div>
                  <div className="single-slide brown">
                    <img
                      src="/assets/images/single-product/small-size/3.jpg"
                      alt="Hiraola's Product Thumnail"
                    />
                  </div>
                  <div className="single-slide umber">
                    <img
                      src="/assets/images/single-product/small-size/4.jpg"
                      alt="Hiraola's Product Thumnail"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-xl-7 col-lg-6 col-md-6">
              <div className="sp-content">
                <div className="sp-heading">
                  <h5>
                    <a href="#">
                      Light Inverted Pendant Quis Justo Condimentum
                    </a>
                  </h5>
                </div>
                <div className="rating-box">
                  <ul>
                    <li>
                      <i className="fa fa-star-of-david" />
                    </li>
                    <li>
                      <i className="fa fa-star-of-david" />
                    </li>
                    <li>
                      <i className="fa fa-star-of-david" />
                    </li>
                    <li>
                      <i className="fa fa-star-of-david" />
                    </li>
                    <li>
                      <i className="fa fa-star-of-david" />
                    </li>
                  </ul>
                </div>
                <div className="price-box">
                  <span className="new-price">£82.84</span>
                  <span className="old-price">£93.68</span>
                </div>
                <div className="essential_stuff">
                  <ul>
                    <li>
                      EX Tax:<span>£453.35</span>
                    </li>
                    <li>
                      Price in reward points:<span>400</span>
                    </li>
                  </ul>
                </div>
                <div className="list-item">
                  <ul>
                    <li>10 or more £81.03</li>
                    <li>20 or more £71.09</li>
                    <li>30 or more £61.15</li>
                  </ul>
                </div>
                <div className="list-item last-child">
                  <ul>
                    <li>
                      Brand<a href="javascript:void(0)">Buxton</a>
                    </li>
                    <li>Product Code: Product 15</li>
                    <li>Reward Points: 100</li>
                    <li>Availability: In Stock</li>
                  </ul>
                </div>
                <div className="color-list_area">
                  <div className="color-list_heading">
                    <h4>Available Options</h4>
                  </div>
                  <span className="sub-title">Color</span>
                  <div className="color-list">
                    <a
                      href="javascript:void(0)"
                      className="single-color active"
                      data-swatch-color="red"
                    >
                      <span className="bg-red_color" />
                      <span className="color-text">Red (+£3.61)</span>
                    </a>
                    <a
                      href="javascript:void(0)"
                      className="single-color"
                      data-swatch-color="orange"
                    >
                      <span className="burnt-orange_color" />
                      <span className="color-text">Orange (+£2.71)</span>
                    </a>
                    <a
                      href="javascript:void(0)"
                      className="single-color"
                      data-swatch-color="brown"
                    >
                      <span className="brown_color" />
                      <span className="color-text">Brown (+£0.90)</span>
                    </a>
                    <a
                      href="javascript:void(0)"
                      className="single-color"
                      data-swatch-color="umber"
                    >
                      <span className="raw-umber_color" />
                      <span className="color-text">Umber (+£1.81)</span>
                    </a>
                  </div>
                </div>
                <div className="quantity">
                  <label>Quantity</label>
                  <div className="cart-plus-minus">
                    <input
                      className="cart-plus-minus-box"
                      defaultValue={1}
                      type="text"
                    />
                    <div className="dec qtybutton">
                      <i className="fa fa-angle-down" />
                    </div>
                    <div className="inc qtybutton">
                      <i className="fa fa-angle-up" />
                    </div>
                  </div>
                </div>
                <div className="hiraola-group_btn">
                  <ul>
                    <li>
                      <a href="cart.html" className="add-to_cart">
                        Cart To Cart
                      </a>
                    </li>
                    <li>
                      <a href="cart.html">
                        <i className="ion-android-favorite-outline" />
                      </a>
                    </li>
                    <li>
                      <a href="cart.html">
                        <i className="ion-ios-shuffle-strong" />
                      </a>
                    </li>
                  </ul>
                </div>
                <div className="hiraola-tag-line">
                  <h6>Tags:</h6>
                  <a href="javascript:void(0)">Ring</a>,
                  <a href="javascript:void(0)">Necklaces</a>,
                  <a href="javascript:void(0)">Braid</a>
                </div>
                <div className="hiraola-social_link">
                  <ul>
                    <li className="facebook">
                      <a
                        href="https://www.facebook.com"
                        data-bs-toggle="tooltip"
                        target="_blank"
                        title="Facebook"
                      >
                        <i className="fab fa-facebook" />
                      </a>
                    </li>
                    <li className="twitter">
                      <a
                        href="https://twitter.com"
                        data-bs-toggle="tooltip"
                        target="_blank"
                        title="Twitter"
                      >
                        <i className="fab fa-twitter-square" />
                      </a>
                    </li>
                    <li className="youtube">
                      <a
                        href="https://www.youtube.com"
                        data-bs-toggle="tooltip"
                        target="_blank"
                        title="Youtube"
                      >
                        <i className="fab fa-youtube" />
                      </a>
                    </li>
                    <li className="google-plus">
                      <a
                        href="https://www.plus.google.com/discover"
                        data-bs-toggle="tooltip"
                        target="_blank"
                        title="Google Plus"
                      >
                        <i className="fab fa-google-plus" />
                      </a>
                    </li>
                    <li className="instagram">
                      <a
                        href="https://rss.com"
                        data-bs-toggle="tooltip"
                        target="_blank"
                        title="Instagram"
                      >
                        <i className="fab fa-instagram" />
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  {/* Hiraola's Modal Area End Here */}
</>

  )
}