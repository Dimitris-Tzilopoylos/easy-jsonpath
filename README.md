# JSONPath RFC 9535 Implementation

A high-performance TypeScript library implementing the JSONPath RFC 9535 standard for querying JSON documents.

## Features

- ✅ Full RFC 9535 compliance
- ✅ TypeScript with full type safety
- ✅ Zero runtime dependencies
- ✅ High performance with efficient evaluation
- ✅ Support for all JSONPath selectors:
  - Root selector (`$`)
  - Child selectors (`.name`, `['name']`)
  - Descendant selectors (`..`)
  - Wildcard selectors (`*`)
  - Array index selectors (`[0]`, `[-1]`)
  - Array slice selectors (`[start:end:step]`)
  - Filter expressions (`[?(@.price > 10)]`)
  - Union selectors (`[0,1,2]`)

## Installation

```bash
npm install
npm run build
```

## Quick Start

```typescript
import { query, values, first } from "./src";

const document = {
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
    ],
  },
};

// Get all authors
const authors = values(document, "$.store.book[*].author");
console.log(authors); // ['Nigel Rees', 'Evelyn Waugh']
```

## Examples

### Basic Selectors

#### Root and Child Selectors

```typescript
import { query, values } from "./src";

const data = {
  user: {
    name: "John",
    age: 30,
    address: {
      city: "New York",
      country: "USA",
    },
  },
};

// Get root document
const root = query(data, "$");
// [{ path: '$', value: { user: {...} } }]

// Get user object
const user = values(data, "$.user");
// [{ name: 'John', age: 30, address: {...} }]

// Get nested property
const city = first(data, "$.user.address.city");
// 'New York'
```

#### Bracket Notation

```typescript
// Bracket notation for property names
const name1 = values(data, "$['user']['name']");
// ['John']

// Bracket notation works with special characters
const special = values(data, "$['user-name']"); // if property has hyphen
```

### Array Operations

#### Array Indexing

```typescript
const books = {
  store: {
    book: [
      { title: "Book 1", price: 10 },
      { title: "Book 2", price: 15 },
      { title: "Book 3", price: 20 },
    ],
  },
};

// Get first book
const firstBook = first(books, "$.store.book[0]");
// { title: 'Book 1', price: 10 }

// Get last book (negative index)
const lastBook = first(books, "$.store.book[-1]");
// { title: 'Book 3', price: 20 }

// Get second to last
const secondLast = first(books, "$.store.book[-2]");
// { title: 'Book 2', price: 15 }
```

#### Array Slicing

```typescript
// Get first two books
const firstTwo = values(books, "$.store.book[0:2]");
// [{ title: 'Book 1', price: 10 }, { title: 'Book 2', price: 15 }]

// Get all books with step 2 (every other book)
const everyOther = values(books, "$.store.book[0:3:2]");
// [{ title: 'Book 1', price: 10 }, { title: 'Book 3', price: 20 }]

// Get last two books (using negative indices)
const lastTwo = values(books, "$.store.book[-2:]");
// [{ title: 'Book 2', price: 15 }, { title: 'Book 3', price: 20 }]

// Reverse order (negative step)
const reversed = values(books, "$.store.book[::-1]");
// [{ title: 'Book 3', price: 20 }, { title: 'Book 2', price: 15 }, { title: 'Book 1', price: 10 }]
```

#### Union Selectors

```typescript
// Get specific indices
const selected = values(books, "$.store.book[0,2]");
// [{ title: 'Book 1', price: 10 }, { title: 'Book 3', price: 20 }]

// Get multiple properties
const titles = values(books, "$.store.book[0,1,2].title");
// ['Book 1', 'Book 2', 'Book 3']

// Union with string keys
const data = {
  items: {
    a: { value: 1 },
    b: { value: 2 },
    c: { value: 3 },
  },
};
const selectedItems = values(data, "$.items['a','c']");
// [{ value: 1 }, { value: 3 }]
```

### Wildcard Selectors

```typescript
const store = {
  book: [
    { author: "Author 1", title: "Title 1" },
    { author: "Author 2", title: "Title 2" },
  ],
  bicycle: { color: "red" },
};

// Get all authors
const authors = values(store, "$.book[*].author");
// ['Author 1', 'Author 2']

// Get all properties of store
const allProperties = query(store, "$.*");
// Returns all direct children: book array and bicycle object

// Get all values recursively
const allValues = values(store, "$..*");
// All values in the document
```

### Descendant Selector

```typescript
const nested = {
  level1: {
    level2: {
      level3: {
        value: "found",
      },
    },
    other: {
      value: "also found",
    },
  },
};

// Find all 'value' properties at any depth
const allValues = values(nested, "$..value");
// ['found', 'also found']

// Find all objects with 'value' property
const allObjects = query(nested, "$..level3");
// [{ value: 'found' }]
```

### Filter Expressions

#### Comparison Operators

```typescript
const products = {
  items: [
    { name: "Widget", price: 10, stock: 5 },
    { name: "Gadget", price: 25, stock: 0 },
    { name: "Thing", price: 15, stock: 10 },
  ],
};

// Find expensive items (price > 15)
const expensive = query(products, "$.items[?(@.price > 15)]");
// [{ name: 'Gadget', price: 25, stock: 0 }]

// Find items in stock (stock > 0)
const inStock = query(products, "$.items[?(@.stock > 0)]");
// [{ name: 'Widget', price: 10, stock: 5 }, { name: 'Thing', price: 15, stock: 10 }]

// Find items with price exactly 15
const exactPrice = query(products, "$.items[?(@.price == 15)]");
// [{ name: 'Thing', price: 15, stock: 10 }]

// Find items with price not equal to 10
const notTen = query(products, "$.items[?(@.price != 10)]");
// [{ name: 'Gadget', price: 25, stock: 0 }, { name: 'Thing', price: 15, stock: 10 }]

// Find items with price <= 15
const affordable = query(products, "$.items[?(@.price <= 15)]");
// [{ name: 'Widget', price: 10, stock: 5 }, { name: 'Thing', price: 15, stock: 10 }]
```

#### Logical Operators

```typescript
// AND operator
const expensiveAndInStock = query(
  products,
  "$.items[?(@.price > 10 && @.stock > 0)]"
);
// [{ name: 'Thing', price: 15, stock: 10 }]

// OR operator
const cheapOrOutOfStock = query(
  products,
  "$.items[?(@.price < 15 || @.stock == 0)]"
);
// [{ name: 'Widget', price: 10, stock: 5 }, { name: 'Gadget', price: 25, stock: 0 }]

// Complex expression
const complex = query(
  products,
  "$.items[?(@.price >= 10 && @.price <= 20 && @.stock > 0)]"
);
// [{ name: 'Widget', price: 10, stock: 5 }, { name: 'Thing', price: 15, stock: 10 }]
```

#### Complex Filter Paths

```typescript
const store = {
  departments: [
    {
      name: "Electronics",
      products: [
        { name: "TV", price: 500 },
        { name: "Phone", price: 300 },
      ],
    },
    {
      name: "Books",
      products: [
        { name: "Novel", price: 15 },
        { name: "Textbook", price: 100 },
      ],
    },
  ],
};

// Find departments with expensive products (> 400)
const deptWithExpensive = query(
  store,
  "$.departments[?(@.products[*].price > 400)]"
);
// [{ name: 'Electronics', products: [...] }]

// Find products in specific price range
const midRange = query(
  store,
  "$.departments[*].products[?(@.price >= 50 && @.price <= 200)]"
);
// [{ name: 'Textbook', price: 100 }]
```

#### String Comparisons

```typescript
const users = {
  people: [
    { name: "Alice", role: "admin" },
    { name: "Bob", role: "user" },
    { name: "Charlie", role: "admin" },
  ],
};

// Find admins
const admins = query(users, "$.people[?(@.role == 'admin')]");
// [{ name: 'Alice', role: 'admin' }, { name: 'Charlie', role: 'admin' }]

// Find users with name starting with 'A'
// Note: String comparison uses lexicographic ordering
const nameA = query(users, "$.people[?(@.name >= 'A' && @.name < 'B')]");
// [{ name: 'Alice', role: 'admin' }]
```

### Real-World Examples

#### E-commerce Product Filtering

```typescript
const catalog = {
  products: [
    {
      id: 1,
      name: "Laptop",
      price: 999,
      category: "electronics",
      inStock: true,
    },
    { id: 2, name: "Book", price: 15, category: "books", inStock: true },
    {
      id: 3,
      name: "Phone",
      price: 699,
      category: "electronics",
      inStock: false,
    },
    {
      id: 4,
      name: "Tablet",
      price: 399,
      category: "electronics",
      inStock: true,
    },
  ],
};

// Get all available electronics under $500
const affordableElectronics = query(
  catalog,
  "$.products[?(@.category == 'electronics' && @.price < 500 && @.inStock == true)]"
);
// [{ id: 4, name: 'Tablet', price: 399, category: 'electronics', inStock: true }]

// Get product IDs of expensive items
const expensiveIds = values(catalog, "$.products[?(@.price > 500)].id");
// [1, 3]
```

#### API Response Processing

```typescript
const apiResponse = {
  data: {
    users: [
      { id: 1, name: "John", email: "john@example.com", active: true },
      { id: 2, name: "Jane", email: "jane@example.com", active: false },
      { id: 3, name: "Bob", email: "bob@example.com", active: true },
    ],
  },
  meta: {
    total: 3,
    page: 1,
  },
};

// Get all active user emails
const activeEmails = values(
  apiResponse,
  "$.data.users[?(@.active == true)].email"
);
// ['john@example.com', 'bob@example.com']

// Get first active user
const firstActive = first(apiResponse, "$.data.users[?(@.active == true)]");
// { id: 1, name: 'John', email: 'john@example.com', active: true }
```

#### Configuration Parsing

```typescript
const config = {
  servers: [
    { host: "api1.example.com", port: 8080, region: "us-east", enabled: true },
    { host: "api2.example.com", port: 8080, region: "us-west", enabled: false },
    { host: "api3.example.com", port: 9090, region: "eu-west", enabled: true },
  ],
  database: {
    host: "db.example.com",
    port: 5432,
  },
};

// Get all enabled server hosts
const enabledHosts = values(config, "$.servers[?(@.enabled == true)].host");
// ['api1.example.com', 'api3.example.com']

// Get servers in specific region
const usEastServers = query(config, "$.servers[?(@.region == 'us-east')]");
// [{ host: 'api1.example.com', port: 8080, region: 'us-east', enabled: true }]
```

## API Reference

### `query(document: JsonValue, path: string): QueryResult[]`

Execute a JSONPath query and return all matching results with their paths.

**Parameters:**

- `document`: The JSON document to query
- `path`: The JSONPath expression (e.g., `"$.store.book[*].author"`)

**Returns:** Array of query results with `path` and `value` properties

**Example:**

```typescript
const results = query(data, "$.users[*].name");
// [
//   { path: '$.users[0].name', value: 'Alice' },
//   { path: '$.users[1].name', value: 'Bob' }
// ]
```

### `values(document: JsonValue, path: string): JsonValue[]`

Execute a JSONPath query and return only the matched values (without paths).

**Parameters:**

- `document`: The JSON document to query
- `path`: The JSONPath expression

**Returns:** Array of matched values

**Example:**

```typescript
const names = values(data, "$.users[*].name");
// ['Alice', 'Bob']
```

### `first(document: JsonValue, path: string): JsonValue | undefined`

Execute a JSONPath query and return the first matched value, or `undefined` if no matches.

**Parameters:**

- `document`: The JSON document to query
- `path`: The JSONPath expression

**Returns:** The first matched value, or `undefined`

**Example:**

```typescript
const firstName = first(data, "$.users[*].name");
// 'Alice'
```

### `parse(path: string): ParsedQuery`

Parse a JSONPath expression without evaluating it. Useful for validation or programmatic query building.

**Parameters:**

- `path`: The JSONPath expression to parse

**Returns:** Parsed query structure

**Example:**

```typescript
const parsed = parse("$.users[*].name");
// { selectors: [...] }
```

## JSONPath Syntax Reference

The library supports the following JSONPath syntax as per RFC 9535:

| Syntax              | Description                  | Example                    |
| ------------------- | ---------------------------- | -------------------------- |
| `$`                 | Root selector                | `$`                        |
| `.name`             | Child selector               | `$.user.name`              |
| `['name']`          | Bracket notation             | `$['user']['name']`        |
| `[*]`               | Wildcard selector            | `$.items[*]`               |
| `[0]`               | Array index                  | `$.items[0]`               |
| `[-1]`              | Negative index (from end)    | `$.items[-1]`              |
| `[0:5:2]`           | Array slice (start:end:step) | `$.items[0:5:2]`           |
| `..`                | Descendant selector          | `$..price`                 |
| `[0,1,2]`           | Union selector               | `$.items[0,1,2]`           |
| `[?(@.field > 10)]` | Filter expression            | `$.items[?(@.price > 10)]` |

### Filter Expression Operators

| Operator | Description           | Example                          |
| -------- | --------------------- | -------------------------------- |
| `==`     | Equal                 | `@.price == 10`                  |
| `!=`     | Not equal             | `@.price != 10`                  |
| `<`      | Less than             | `@.price < 10`                   |
| `<=`     | Less than or equal    | `@.price <= 10`                  |
| `>`      | Greater than          | `@.price > 10`                   |
| `>=`     | Greater than or equal | `@.price >= 10`                  |
| `&&`     | Logical AND           | `@.price > 10 && @.stock > 0`    |
| `\|\|`   | Logical OR            | `@.price < 10 \|\| @.stock == 0` |
| `@`      | Current node          | `@.field`                        |

## Development

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## TypeScript Support

The library is written in TypeScript and provides full type safety:

```typescript
import { query, JsonValue, QueryResult } from "./src";

const data: JsonValue = {
  users: [{ name: "John", age: 30 }],
};

const results: QueryResult[] = query(data, "$.users[*].name");
// TypeScript knows the exact types
```

## Performance

The library is optimized for performance:

- Efficient tokenization and parsing
- Minimal memory allocations during evaluation
- Fast path traversal algorithms
- No runtime dependencies

## License

ISC
