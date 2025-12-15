import { query, values, first } from "../src";

console.log("=== Real-World Scenario Examples ===\n");

const ecommerceData = {
  orders: [
    {
      id: "ORD-001",
      customer: {
        name: "John Doe",
        email: "john@example.com",
      },
      items: [
        { product: "Laptop", quantity: 1, price: 999.99 },
        { product: "Mouse", quantity: 2, price: 29.99 },
      ],
      total: 1059.97,
      status: "completed",
    },
    {
      id: "ORD-002",
      customer: {
        name: "Jane Smith",
        email: "jane@example.com",
      },
      items: [{ product: "Keyboard", quantity: 1, price: 79.99 }],
      total: 79.99,
      status: "pending",
    },
    {
      id: "ORD-003",
      customer: {
        name: "Bob Johnson",
        email: "bob@example.com",
      },
      items: [
        { product: "Monitor", quantity: 2, price: 249.99 },
        { product: "Stand", quantity: 2, price: 49.99 },
      ],
      total: 599.96,
      status: "completed",
    },
  ],
};

console.log("1. Find all customer emails:");
const emails = values(ecommerceData, "$.orders[*].customer.email");
console.log(emails);
console.log();

console.log("2. Find completed orders:");
const completedOrders = query(
  ecommerceData,
  "$.orders[?(@.status == 'completed')]"
);
console.log(
  completedOrders
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const order = r.value as { id: string; total: number };
        return { id: order.id, total: order.total };
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("3. Find orders with total over 500:");
const largeOrders = query(ecommerceData, "$.orders[?(@.total > 500)]");
console.log(
  largeOrders
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const order = r.value as { id: string; total: number };
        return { id: order.id, total: order.total };
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("4. Find all product names across all orders:");
const allProducts = values(ecommerceData, "$..product");
console.log(allProducts);
console.log();

console.log("5. Find orders with more than 1 item:");
const multiItemOrders = query(ecommerceData, "$.orders[?(@.items.length > 1)]");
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

const userManagementData = {
  users: [
    {
      id: 1,
      username: "alice",
      profile: {
        firstName: "Alice",
        lastName: "Wonder",
        age: 28,
        preferences: {
          theme: "dark",
          notifications: true,
        },
      },
      roles: ["admin", "user"],
      active: true,
    },
    {
      id: 2,
      username: "bob",
      profile: {
        firstName: "Bob",
        lastName: "Builder",
        age: 35,
        preferences: {
          theme: "light",
          notifications: false,
        },
      },
      roles: ["user"],
      active: true,
    },
    {
      id: 3,
      username: "charlie",
      profile: {
        firstName: "Charlie",
        lastName: "Brown",
        age: 22,
        preferences: {
          theme: "dark",
          notifications: true,
        },
      },
      roles: ["user", "moderator"],
      active: false,
    },
  ],
};

console.log("6. Find all active users:");
const activeUsers = query(userManagementData, "$.users[?(@.active == true)]");
console.log(
  activeUsers
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const user = r.value as { username: string };
        return user.username;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("7. Find users with dark theme preference:");
const darkThemeUsers = query(
  userManagementData,
  "$.users[?(@.profile.preferences.theme == 'dark')]"
);
console.log(
  darkThemeUsers
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const user = r.value as { username: string };
        return user.username;
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();

console.log("8. Find all first names:");
const firstNames = values(userManagementData, "$..firstName");
console.log(firstNames);
console.log();

console.log("9. Find users older than 25:");
const olderUsers = query(userManagementData, "$.users[?(@.profile.age > 25)]");
console.log(
  olderUsers
    .map((r) => {
      if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
        const user = r.value as {
          username: string;
          profile: { age: number };
        };
        return {
          username: user.username,
          age: user.profile.age,
        };
      }
      return null;
    })
    .filter((v) => v !== null)
);
console.log();
