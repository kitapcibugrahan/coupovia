export const selectors = {
  title: '[data-test-id="product-name"], h1',
  price: '[data-test-id="price-current-price"], #offering-price, [data-test-id="price"]',
  addToCartButton: '#addToBasket, [data-test-id="addToCart"], button[data-test-id="add-to-cart"]',
  stockUnavailable: '[data-test-id="out-of-stock"], .out-of-stock',
  jsonLd: 'script[type="application/ld+json"]',
  productListItem: 'li[id][class*="productListContent"]',
  productCardName: 'h3[data-test-id="product-card-name"]',
  productCardPrice: 'div[data-test-id="price-current-price"]',
  productCardLink: 'a[href*="-p-"]',
  productCardImage: "img",
};
