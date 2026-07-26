export const selectors = {
  title: "#productTitle",
  price: "#corePriceDisplay_desktop_feature_div .a-offscreen, #corePrice_feature_div .a-offscreen, .a-price .a-offscreen",
  addToCartButton: "#add-to-cart-button, #submit.add-to-cart-button",
  availability: "#availability, #outOfStock",
  jsonLd: 'script[type="application/ld+json"]',
  searchResult: '[data-component-type="s-search-result"], div.s-result-item[data-asin]:not([data-asin=""])',
  searchTitleLink: 'h2 a, a.a-link-normal.s-no-outline, a[href*="/dp/"]',
  searchPrice: ".a-price .a-offscreen",
  searchImage: "img.s-image",
};
