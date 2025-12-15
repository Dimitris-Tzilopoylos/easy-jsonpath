import { query, values, parse } from "../src";

const document = {
  data: {
    categories: [
      {
        name: "Electronics",
        products: [
          { name: "Laptop", price: 999, inStock: true },
          { name: "Phone", price: 699, inStock: false },
          { name: "Tablet", price: 399, inStock: true },
        ],
      },
      {
        name: "Books",
        products: [
          { name: "Novel", price: 15, inStock: true },
          { name: "Textbook", price: 89, inStock: true },
        ],
      },
    ],
  },
};

console.log("=== Advanced Features Examples ===\n");

console.log("1. Parse a JSONPath expression:");
const parsed = parse("$.data.categories[*].products[?(@.price > 50)]");
console.log("Parsed selectors:", parsed.selectors.length);
console.log();

console.log("2. Complex nested query - products in stock:");
const inStockProducts = query(
  document,
  "$.data.categories[*].products[?(@.inStock == true)]"
);
console.log(inStockProducts.map((r) => r.value));
console.log();

console.log("3. Products with price between 50 and 500:");
const midRangeProducts = query(
  document,
  "$.data.categories[*].products[?(@.price >= 50 && @.price <= 500)]"
);
console.log(midRangeProducts.map((r) => r.value));
console.log();

console.log("4. Using bracket notation with special characters:");
const dataWithSpecialKeys = {
  "my-property": "value1",
  "another.property": "value2",
  normal: "value3",
};

const specialValue = values(dataWithSpecialKeys, "$['my-property']");
console.log("Special key value:", specialValue);
console.log();

console.log("5. Union selector with multiple categories:");
const selectedCategories = query(document, "$.data.categories[0,1]");
console.log(
  selectedCategories.map((r) =>
    r.value && typeof r.value === "object" && "name" in r.value
      ? (r.value as { name: string }).name
      : null
  )
);
console.log();

console.log("6. Descendant selector to find all prices:");
const allPrices = values(document, "$..price");
console.log("All prices:", allPrices);
console.log();

console.log("7. Wildcard on object properties:");
const allCategoryNames = values(document, "$.data.categories[*].name");
console.log("All category names:", allCategoryNames);
console.log();

console.log("8. Complex filter with nested path:");
const expensiveInStock = query(
  document,
  "$.data.categories[*].products[?(@.price > 100 && @.inStock == true)]"
);
console.log(
  "Expensive in-stock products:",
  expensiveInStock.map((r) => r.value)
);
console.log();
