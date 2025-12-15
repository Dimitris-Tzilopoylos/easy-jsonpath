import { query, values, first, JsonValue } from "../src";

const document: JsonValue = {
  store: {
    book: [
      {
        category: "reference",
        author: "Nigel Rees",
        title: "Sayings of the Century",
        price: 8.95,
      },
      {
        category: "fiction",
        author: "Evelyn Waugh",
        title: "Sword of Honour",
        price: 12.99,
      },
      {
        category: "fiction",
        author: "Herman Melville",
        title: "Moby Dick",
        isbn: "0-553-21311-3",
        price: 8.99,
      },
    ],
    bicycle: {
      color: "red",
      price: 19.95,
    },
  },
};

console.log("=== Basic Usage Examples ===\n");

console.log("1. Get root document:");
const root = query(document, "$");
console.log(root);
console.log();

console.log("2. Get all book authors:");
const authors = values(document, "$.store.book[*].author");
console.log(authors);
console.log();

console.log("3. Get first book:");
const firstBook = first(document, "$.store.book[0]");
console.log(firstBook);
console.log();

console.log("4. Get bicycle color:");
const color = first(document, "$.store.bicycle.color");
console.log(color);
console.log();

console.log("5. Get last book (negative index):");
const lastBook = first(document, "$.store.book[-1]");
console.log(lastBook);
console.log();

console.log("6. Get all prices using descendant selector:");
const prices = values(document, "$..price");
console.log(prices);
console.log();
