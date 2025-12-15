import { query, values, JsonValue } from "../src";

console.log("=== Aggregation Functions Examples ===\n");

const ecommerceData: JsonValue = {
  orders: [
    {
      id: "ORD-001",
      items: [
        { product: "Laptop", quantity: 1, price: 999.99 },
        { product: "Mouse", quantity: 2, price: 29.99 },
      ],
      status: "completed",
    },
    {
      id: "ORD-002",
      items: [
        { product: "Keyboard", quantity: 1, price: 79.99 },
        { product: "Monitor", quantity: 1, price: 249.99 },
        { product: "Stand", quantity: 2, price: 49.99 },
      ],
      status: "completed",
    },
    {
      id: "ORD-003",
      items: [{ product: "USB Cable", quantity: 5, price: 9.99 }],
      status: "pending",
    },
  ],
};

console.log("1. Find orders with total sum greater than 300:");
const highValueOrders = query(
  ecommerceData,
  "$.orders[?(sum(@.items[*].price) > 300)]"
);
console.log(
  highValueOrders
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const order = r.value as { id: string };
        return order.id;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("2. Find orders with average item price greater than 50:");
const highAvgOrders = query(
  ecommerceData,
  "$.orders[?(avg(@.items[*].price) > 50)]"
);
console.log(
  highAvgOrders
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const order = r.value as { id: string };
        return order.id;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("3. Find orders with minimum price greater than 20:");
const minPriceOrders = query(
  ecommerceData,
  "$.orders[?(min(@.items[*].price) > 20)]"
);
console.log(
  minPriceOrders
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const order = r.value as { id: string };
        return order.id;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("4. Find orders with maximum price greater than 200:");
const maxPriceOrders = query(
  ecommerceData,
  "$.orders[?(max(@.items[*].price) > 200)]"
);
console.log(
  maxPriceOrders
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const order = r.value as { id: string };
        return order.id;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("5. Find orders with more than 2 items (using count):");
const multiItemOrders = query(
  ecommerceData,
  "$.orders[?(count(@.items[*]) > 2)]"
);
console.log(
  multiItemOrders
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const order = r.value as { id: string };
        return order.id;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

const salesData: JsonValue = {
  departments: [
    {
      name: "Electronics",
      sales: [1000, 1500, 1200, 1800],
    },
    {
      name: "Clothing",
      sales: [500, 600, 550],
    },
    {
      name: "Books",
      sales: [200, 300, 250, 400, 350],
    },
  ],
};

console.log("6. Find departments with total sales over 3000:");
const highSalesDepts = query(
  salesData,
  "$.departments[?(sum(@.sales[*]) > 3000)]"
);
console.log(
  highSalesDepts
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const dept = r.value as { name: string };
        return dept.name;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("7. Find departments with average sales over 400:");
const avgSalesDepts = query(
  salesData,
  "$.departments[?(avg(@.sales[*]) > 400)]"
);
console.log(
  avgSalesDepts
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const dept = r.value as { name: string };
        return dept.name;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("8. Find departments with minimum sales over 250:");
const minSalesDepts = query(
  salesData,
  "$.departments[?(min(@.sales[*]) > 250)]"
);
console.log(
  minSalesDepts
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const dept = r.value as { name: string };
        return dept.name;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("9. Find departments with maximum sales over 1500:");
const maxSalesDepts = query(
  salesData,
  "$.departments[?(max(@.sales[*]) > 1500)]"
);
console.log(
  maxSalesDepts
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const dept = r.value as { name: string };
        return dept.name;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("10. Find departments with more than 4 sales records:");
const manyRecordsDepts = query(
  salesData,
  "$.departments[?(count(@.sales[*]) > 4)]"
);
console.log(
  manyRecordsDepts
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const dept = r.value as { name: string };
        return dept.name;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

