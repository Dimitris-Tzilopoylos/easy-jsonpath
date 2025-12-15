import { JsonValue, query, values } from "../src";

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
  },
};

console.log("=== Filter Expression Examples ===\n");

console.log("1. Books with price greater than 10:");
const expensiveBooks = query(document, "$.store.book[?(@.price > 10)]");
console.log(expensiveBooks.map((r) => r.value));
console.log();

console.log("2. Fiction books:");
const fictionBooks = query(
  document,
  "$.store.book[?(@.category == 'fiction')]"
);
console.log(fictionBooks.map((r) => r.value));
console.log();

console.log("3. Books with price less than 10:");
const cheapBooks = query(document, "$.store.book[?(@.price < 10)]");
console.log(cheapBooks.map((r) => r.value));
console.log();

console.log("4. Books with price between 8 and 12 (AND):");
const midRangeBooks = query(
  document,
  "$.store.book[?(@.price >= 8 && @.price <= 12)]"
);
console.log(midRangeBooks.map((r) => r.value));
console.log();

console.log("5. Fiction books OR books over 10 (OR):");
const fictionOrExpensive = query(
  document,
  "$.store.book[?(@.category == 'fiction' || @.price > 10)]"
);
console.log(fictionOrExpensive.map((r) => r.value));
console.log();

console.log("6. Books with ISBN:");
const booksWithIsbn = query(document, "$.store.book[?(@.isbn != null)]");
console.log(booksWithIsbn.map((r) => r.value));
console.log();
