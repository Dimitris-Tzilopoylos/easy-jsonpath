import { query, values } from "../src";

const document = {
  items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  products: [
    { id: 1, name: "Product A", price: 10 },
    { id: 2, name: "Product B", price: 20 },
    { id: 3, name: "Product C", price: 30 },
    { id: 4, name: "Product D", price: 40 },
  ],
};

console.log("=== Array Operations Examples ===\n");

console.log("1. Get first 3 items (slice):");
const firstThree = values(document, "$.items[0:3]");
console.log(firstThree);
console.log();

console.log("2. Get items from index 2 onwards:");
const fromIndex2 = values(document, "$.items[2:]");
console.log(fromIndex2);
console.log();

console.log("3. Get last 3 items:");
const lastThree = values(document, "$.items[-3:]");
console.log(lastThree);
console.log();

console.log("4. Get every 2nd item (step):");
const everySecond = values(document, "$.items[0:10:2]");
console.log(everySecond);
console.log();

console.log("5. Reverse array (negative step):");
const reversed = values(document, "$.items[::-1]");
console.log(reversed);
console.log();

console.log("6. Get multiple indices (union):");
const selected = values(document, "$.items[0,2,4,6]");
console.log(selected);
console.log();

console.log("7. Get all product names:");
const productNames = values(document, "$.products[*].name");
console.log(productNames);
console.log();

console.log("8. Get products at indices 0 and 2:");
const selectedProducts = query(document, "$.products[0,2]");
console.log(selectedProducts.map((r) => r.value));
console.log();
