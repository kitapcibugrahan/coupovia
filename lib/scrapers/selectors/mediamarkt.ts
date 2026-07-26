export const selectors = {
  title: "h1",
  priceWhole: '[data-test="branded-price-whole-value"]',
  priceDecimal: '[data-test="branded-price-decimal-value"]',
  priceBlock: '[data-test="cofr-price mms-price"]',
  stock: '[data-test="mms-cofr-delivery_AVAILABLE"]',
  stockNotAvailable: '[data-test="mms-cofr-delivery_NOT_AVAILABLE"]',
  stockAddToBasket: '[data-test="cofr-add-to-basket-button a2c-Button"]',
  jsonLd: 'script[type="application/ld+json"]',
  productLink: '[data-test="mms-router-link-product-list-item-link"]',
  productImageLink: '[data-test="mms-router-link-product-image-wrapper"]',
};
