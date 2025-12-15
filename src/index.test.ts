import { query, values, first, parse, JsonValue } from "./index";

describe("JSONPath Library", () => {
  const testDocument: JsonValue = {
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

  describe("Root Selector", () => {
    it("should query root document", () => {
      const results = query(testDocument, "$");
      expect(results).toHaveLength(1);
      expect(results[0].path).toBe("$");
      expect(results[0].value).toEqual(testDocument);
    });

    it("should return root with values()", () => {
      const result = values(testDocument, "$");
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(testDocument);
    });

    it("should return root with first()", () => {
      const result = first(testDocument, "$");
      expect(result).toEqual(testDocument);
    });
  });

  describe("Child Selectors", () => {
    it("should query direct child property", () => {
      const results = query(testDocument, "$.store");
      expect(results).toHaveLength(1);
      const doc = testDocument as any;
      expect(results[0].value).toEqual(doc.store);
      expect(results[0].path).toBe("$.store");
    });

    it("should query nested child properties", () => {
      const results = query(testDocument, "$.store.book");
      expect(results).toHaveLength(1);
      const doc = testDocument as any;
      expect(results[0].value).toEqual(doc.store.book);
      expect(results[0].path).toBe("$.store.book");
    });

    it("should query deeply nested properties", () => {
      const results = query(testDocument, "$.store.book[0].author");
      expect(results).toHaveLength(1);
      expect(results[0].value).toBe("Nigel Rees");
      expect(results[0].path).toBe("$.store.book[0].author");
    });

    it("should return empty array for non-existent property", () => {
      const results = query(testDocument, "$.nonexistent");
      expect(results).toHaveLength(0);
    });

    it("should handle property names with special characters in bracket notation", () => {
      const doc: JsonValue = {
        "my-property": "value",
        "another.property": "value2",
      };
      const results = query(doc, "$['my-property']");
      expect(results[0].value).toBe("value");
    });
  });

  describe("Bracket Notation", () => {
    it("should query with bracket notation", () => {
      const results = query(testDocument, "$['store']['book'][0]['author']");
      expect(results).toHaveLength(1);
      expect(results[0].value).toBe("Nigel Rees");
    });

    it("should mix dot and bracket notation", () => {
      const results = query(testDocument, "$.store['book'][0].author");
      expect(results).toHaveLength(1);
      expect(results[0].value).toBe("Nigel Rees");
    });

    it("should handle numeric strings in brackets", () => {
      const doc: JsonValue = { "0": "zero", "1": "one" };
      const results = query(doc, "$['0']");
      expect(results[0].value).toBe("zero");
    });
  });

  describe("Array Index Selectors", () => {
    it("should query array element by positive index", () => {
      const results = query(testDocument, "$.store.book[0]");
      expect(results).toHaveLength(1);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[0].path).toBe("$.store.book[0]");
    });

    it("should query array element by negative index", () => {
      const results = query(testDocument, "$.store.book[-1]");
      expect(results).toHaveLength(1);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[2]);
      expect(results[0].path).toBe("$.store.book[2]");
    });

    it("should query second to last element", () => {
      const results = query(testDocument, "$.store.book[-2]");
      expect(results).toHaveLength(1);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[1]);
    });

    it("should return empty for out of bounds positive index", () => {
      const results = query(testDocument, "$.store.book[100]");
      expect(results).toHaveLength(0);
    });

    it("should return empty for out of bounds negative index", () => {
      const results = query(testDocument, "$.store.book[-100]");
      expect(results).toHaveLength(0);
    });

    it("should handle empty arrays", () => {
      const doc: JsonValue = { items: [] };
      const results = query(doc, "$.items[0]");
      expect(results).toHaveLength(0);
    });

    it("should not query non-array with index", () => {
      const results = query(testDocument, "$.store.bicycle[0]");
      expect(results).toHaveLength(0);
    });
  });

  describe("Array Slice Selectors", () => {
    it("should slice array with start and end", () => {
      const results = query(testDocument, "$.store.book[0:2]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[1].value).toEqual(store.book[1]);
    });

    it("should slice array with only start", () => {
      const results = query(testDocument, "$.store.book[1:]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[1]);
      expect(results[1].value).toEqual(store.book[2]);
    });

    it("should slice array with only end", () => {
      const results = query(testDocument, "$.store.book[:2]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[1].value).toEqual(store.book[1]);
    });

    it("should slice array with step", () => {
      const results = query(testDocument, "$.store.book[0:3:2]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[1].value).toEqual(store.book[2]);
    });

    it("should handle negative start in slice", () => {
      const results = query(testDocument, "$.store.book[-2:]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[1]);
      expect(results[1].value).toEqual(store.book[2]);
    });

    it("should handle negative end in slice", () => {
      const results = query(testDocument, "$.store.book[:-1]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[1].value).toEqual(store.book[1]);
    });

    it("should handle negative step (reverse)", () => {
      const results = query(testDocument, "$.store.book[::-1]");
      expect(results).toHaveLength(3);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[2]);
      expect(results[1].value).toEqual(store.book[1]);
      expect(results[2].value).toEqual(store.book[0]);
    });

    it("should return empty for slice on non-array", () => {
      const results = query(testDocument, "$.store.bicycle[0:1]");
      expect(results).toHaveLength(0);
    });

    it("should handle empty slice result", () => {
      const doc: JsonValue = { items: [1, 2, 3] };
      const results = query(doc, "$.items[10:20]");
      expect(results).toHaveLength(0);
    });
  });

  describe("Union Selectors", () => {
    it("should query multiple array indices", () => {
      const results = query(testDocument, "$.store.book[0,2]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[1].value).toEqual(store.book[2]);
    });

    it("should query multiple string keys", () => {
      const doc: JsonValue = {
        a: { value: 1 },
        b: { value: 2 },
        c: { value: 3 },
      };
      const results = query(doc, "$['a','c']");
      expect(results).toHaveLength(2);
      expect((results[0].value as any).value).toBe(1);
      expect((results[1].value as any).value).toBe(3);
    });

    it("should query union with mixed selectors", () => {
      const results = query(testDocument, "$.store.book[0,2].author");
      expect(results).toHaveLength(2);
      expect(results[0].value).toBe("Nigel Rees");
      expect(results[1].value).toBe("Herman Melville");
    });

    it("should handle union with out of bounds indices", () => {
      const results = query(testDocument, "$.store.book[0,100,2]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[1].value).toEqual(store.book[2]);
    });

    it("should handle union with negative indices", () => {
      const results = query(testDocument, "$.store.book[-1,-2]");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[2]);
      expect(results[1].value).toEqual(store.book[1]);
    });
  });

  describe("Wildcard Selectors", () => {
    it("should query all array elements with wildcard", () => {
      const results = query(testDocument, "$.store.book[*]");
      expect(results).toHaveLength(3);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book[0]);
      expect(results[1].value).toEqual(store.book[1]);
      expect(results[2].value).toEqual(store.book[2]);
    });

    it("should query all object properties with wildcard", () => {
      const results = query(testDocument, "$.store.*");
      expect(results).toHaveLength(2);
      const store = (testDocument as any).store;
      expect(results[0].value).toEqual(store.book);
      expect(results[1].value).toEqual(store.bicycle);
    });

    it("should query nested properties with wildcard", () => {
      const results = query(testDocument, "$.store.book[*].author");
      expect(results).toHaveLength(3);
      expect(results.map((r) => r.value)).toEqual([
        "Nigel Rees",
        "Evelyn Waugh",
        "Herman Melville",
      ]);
    });

    it("should handle wildcard in bracket notation", () => {
      const results = query(testDocument, "$.store['*']");
      expect(results).toHaveLength(0); // No property named '*'
    });

    it("should handle wildcard on empty array", () => {
      const doc: JsonValue = { items: [] };
      const results = query(doc, "$.items[*]");
      expect(results).toHaveLength(0);
    });

    it("should handle wildcard on empty object", () => {
      const doc: JsonValue = { empty: {} };
      const results = query(doc, "$.empty.*");
      expect(results).toHaveLength(0);
    });
  });

  describe("Descendant Selectors", () => {
    it("should find all values at any depth", () => {
      const results = values(testDocument, "$..price");
      expect(results.length).toBeGreaterThan(0);
      expect(results).toContain(8.95);
      expect(results).toContain(12.99);
      expect(results).toContain(8.99);
      expect(results).toContain(19.95);
    });

    it("should find all objects with specific property", () => {
      const results = query(testDocument, "$..book");
      expect(results.length).toBeGreaterThan(0);
    });

    it("should handle descendant with specific selector", () => {
      const results = query(testDocument, "$..author");
      expect(results.length).toBe(3);
      expect(results.map((r) => r.value)).toEqual([
        "Nigel Rees",
        "Evelyn Waugh",
        "Herman Melville",
      ]);
    });

    it("should handle nested descendant", () => {
      const doc: JsonValue = {
        level1: {
          level2: {
            level3: { value: "found" },
          },
        },
      };
      const results = values(doc, "$..value");
      expect(results).toEqual(["found"]);
    });

    it("should not match root with descendant", () => {
      const results = query(testDocument, "$..store");
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe("Filter Expressions - Comparison Operators", () => {
    it("should filter with greater than", () => {
      const results = query(testDocument, "$.store.book[?(@.price > 10)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).price).toBe(12.99);
    });

    it("should filter with greater than or equal", () => {
      const results = query(testDocument, "$.store.book[?(@.price >= 10)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).price).toBe(12.99);
    });

    it("should filter with less than", () => {
      const results = query(testDocument, "$.store.book[?(@.price < 10)]");
      expect(results.length).toBe(2);
    });

    it("should filter with less than or equal", () => {
      const results = query(testDocument, "$.store.book[?(@.price <= 10)]");
      expect(results.length).toBe(2);
    });

    it("should filter with equal", () => {
      const results = query(testDocument, "$.store.book[?(@.price == 8.95)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).price).toBe(8.95);
    });

    it("should filter with not equal", () => {
      const results = query(testDocument, "$.store.book[?(@.price != 8.95)]");
      expect(results.length).toBe(2);
    });

    it("should filter with string equality", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.category == 'fiction')]"
      );
      expect(results.length).toBe(2);
    });

    it("should filter with string inequality", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.category != 'fiction')]"
      );
      expect(results.length).toBe(1);
    });

    it("should handle numeric comparisons with strings", () => {
      const doc: JsonValue = {
        items: [{ value: "10" }, { value: "20" }],
      };
      const results = query(doc, "$.items[?(@.value > '15')]");
      expect(results.length).toBe(1);
    });
  });

  describe("Filter Expressions - Logical Operators", () => {
    it("should filter with AND operator", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.price > 10 && @.price < 15)]"
      );
      expect(results.length).toBe(1);
      expect((results[0].value as any).price).toBe(12.99);
    });

    it("should filter with OR operator", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.price < 10 || @.price > 15)]"
      );
      expect(results.length).toBe(2);
    });

    it("should handle complex AND expression", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.category == 'fiction' && @.price > 10)]"
      );
      expect(results.length).toBe(1);
    });

    it("should handle complex OR expression", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.category == 'reference' || @.price > 12)]"
      );
      expect(results.length).toBe(2);
    });

    it("should handle nested logical expressions", () => {
      const results = query(
        testDocument,
        "$.store.book[?((@.price > 10 && @.price < 15) || @.price < 9)]"
      );
      expect(results.length).toBe(3);
    });

    it("should short-circuit AND", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.nonexistent && @.price > 10)]"
      );
      expect(results.length).toBe(0);
    });
  });

  describe("Filter Expressions - Complex Paths", () => {
    it("should filter with nested path", () => {
      const doc: JsonValue = {
        departments: [
          {
            name: "Electronics",
            products: [{ price: 500 }, { price: 300 }],
          },
          {
            name: "Books",
            products: [{ price: 15 }, { price: 100 }],
          },
        ],
      };
      const results = query(doc, "$.departments[?(@.products[0].price > 400)]");
      expect(results.length).toBe(1);
    });

    it("should filter with array wildcard in path", () => {
      const doc: JsonValue = {
        items: [{ tags: ["a", "b"] }, { tags: ["c"] }, { tags: ["a", "c"] }],
      };
      const results = query(doc, "$.items[?(@.tags[*] == 'a')]");
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe("Filter Expressions - Edge Cases", () => {
    it("should handle filter on non-array", () => {
      const results = query(testDocument, "$.store.bicycle[?(@.price > 10)]");
      expect(results).toHaveLength(0);
    });

    it("should handle missing property in filter", () => {
      const results = query(
        testDocument,
        "$.store.book[?(@.nonexistent > 10)]"
      );
      expect(results).toHaveLength(0);
    });

    it("should handle null values in filter", () => {
      const doc: JsonValue = {
        items: [{ value: null }, { value: 10 }],
      };
      const results = query(doc, "$.items[?(@.value != null)]");
      expect(results.length).toBe(1);
    });

    it("should handle boolean values in filter", () => {
      const doc: JsonValue = {
        items: [{ active: true }, { active: false }],
      };
      const results = query(doc, "$.items[?(@.active == true)]");
      expect(results.length).toBe(1);
    });
  });

  describe("Filter Expressions - Aggregation Functions", () => {
    it("should filter using sum function", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{ price: 10 }, { price: 20 }] },
          { id: 2, items: [{ price: 5 }, { price: 15 }] },
          { id: 3, items: [{ price: 30 }] },
        ],
      };
      const results = query(doc, "$.orders[?(sum(@.items[*].price) > 25)]");
      expect(results.length).toBe(2);
      expect((results[0].value as any).id).toBe(1);
      expect((results[1].value as any).id).toBe(3);
    });

    it("should filter using avg function", () => {
      const doc: JsonValue = {
        products: [
          { name: "A", prices: [10, 20, 30] },
          { name: "B", prices: [5, 10] },
          { name: "C", prices: [100, 200, 300, 400] },
        ],
      };
      const results = query(doc, "$.products[?(avg(@.prices[*]) > 50)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).name).toBe("C");
    });

    it("should filter using min function", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [10, 20, 30] },
          { id: 2, scores: [5, 15, 25] },
          { id: 3, scores: [50, 60] },
        ],
      };
      const results = query(doc, "$.items[?(min(@.scores[*]) > 5)]");
      expect(results.length).toBe(2);
      expect((results[0].value as any).id).toBe(1);
      expect((results[1].value as any).id).toBe(3);
    });

    it("should filter using max function", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [10, 20, 30] },
          { id: 2, scores: [5, 15, 25] },
          { id: 3, scores: [50, 60] },
        ],
      };
      const results = query(doc, "$.items[?(max(@.scores[*]) > 40)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(3);
    });

    it("should filter using count function", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{}, {}] },
          { id: 2, items: [{}, {}, {}, {}] },
          { id: 3, items: [{}] },
        ],
      };
      const results = query(doc, "$.orders[?(count(@.items[*]) > 2)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(2);
    });

    it("should handle sum with comparison", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{ price: 10 }, { price: 20 }] },
          { id: 2, items: [{ price: 5 }] },
        ],
      };
      const results = query(doc, "$.orders[?(sum(@.items[*].price) == 30)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle nested aggregation functions", () => {
      const doc: JsonValue = {
        categories: [
          {
            name: "A",
            products: [{ price: 10 }, { price: 20 }],
          },
          {
            name: "B",
            products: [{ price: 100 }, { price: 200 }],
          },
        ],
      };
      const results = query(
        doc,
        "$.categories[?(sum(@.products[*].price) > 50)]"
      );
      expect(results.length).toBe(1);
      expect((results[0].value as any).name).toBe("B");
    });

    it("should return empty for sum with no numeric values", () => {
      const doc: JsonValue = {
        items: [{ values: ["a", "b"] }],
      };
      const results = query(doc, "$.items[?(sum(@.values[*]) > 0)]");
      expect(results.length).toBe(0);
    });

    it("should handle avg with empty array", () => {
      const doc: JsonValue = {
        items: [{ prices: [] }],
      };
      const results = query(doc, "$.items[?(avg(@.prices[*]) > 0)]");
      expect(results.length).toBe(0);
    });

    it("should handle sum with all comparison operators", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{ price: 10 }, { price: 20 }] },
          { id: 2, items: [{ price: 5 }, { price: 15 }] },
          { id: 3, items: [{ price: 30 }] },
        ],
      };
      expect(
        query(doc, "$.orders[?(sum(@.items[*].price) == 30)]").length
      ).toBe(2);
      expect(
        query(doc, "$.orders[?(sum(@.items[*].price) != 20)]").length
      ).toBe(2);
      expect(query(doc, "$.orders[?(sum(@.items[*].price) < 25)]").length).toBe(
        1
      );
      expect(
        query(doc, "$.orders[?(sum(@.items[*].price) <= 30)]").length
      ).toBe(3);
      expect(query(doc, "$.orders[?(sum(@.items[*].price) > 25)]").length).toBe(
        2
      );
      expect(
        query(doc, "$.orders[?(sum(@.items[*].price) >= 30)]").length
      ).toBe(2);
    });

    it("should handle avg with all comparison operators", () => {
      const doc: JsonValue = {
        products: [
          { name: "A", prices: [10, 20, 30] },
          { name: "B", prices: [5, 10] },
          { name: "C", prices: [100, 200] },
        ],
      };
      expect(query(doc, "$.products[?(avg(@.prices[*]) == 20)]").length).toBe(
        1
      );
      expect(query(doc, "$.products[?(avg(@.prices[*]) != 7.5)]").length).toBe(
        2
      );
      expect(query(doc, "$.products[?(avg(@.prices[*]) < 20)]").length).toBe(1);
      expect(query(doc, "$.products[?(avg(@.prices[*]) <= 20)]").length).toBe(
        2
      );
      expect(query(doc, "$.products[?(avg(@.prices[*]) > 20)]").length).toBe(1);
      expect(query(doc, "$.products[?(avg(@.prices[*]) >= 20)]").length).toBe(
        2
      );
    });

    it("should handle min with all comparison operators", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [10, 20, 30] },
          { id: 2, scores: [5, 15, 25] },
          { id: 3, scores: [50, 60] },
        ],
      };
      expect(query(doc, "$.items[?(min(@.scores[*]) == 5)]").length).toBe(1);
      expect(query(doc, "$.items[?(min(@.scores[*]) != 10)]").length).toBe(2);
      expect(query(doc, "$.items[?(min(@.scores[*]) < 10)]").length).toBe(1);
      expect(query(doc, "$.items[?(min(@.scores[*]) <= 10)]").length).toBe(2);
      expect(query(doc, "$.items[?(min(@.scores[*]) > 10)]").length).toBe(1);
      expect(query(doc, "$.items[?(min(@.scores[*]) >= 10)]").length).toBe(2);
    });

    it("should handle max with all comparison operators", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [10, 20, 30] },
          { id: 2, scores: [5, 15, 25] },
          { id: 3, scores: [50, 60] },
        ],
      };
      expect(query(doc, "$.items[?(max(@.scores[*]) == 60)]").length).toBe(1);
      expect(query(doc, "$.items[?(max(@.scores[*]) != 30)]").length).toBe(2);
      expect(query(doc, "$.items[?(max(@.scores[*]) < 30)]").length).toBe(1);
      expect(query(doc, "$.items[?(max(@.scores[*]) <= 30)]").length).toBe(2);
      expect(query(doc, "$.items[?(max(@.scores[*]) > 30)]").length).toBe(1);
      expect(query(doc, "$.items[?(max(@.scores[*]) >= 30)]").length).toBe(2);
    });

    it("should handle count with all comparison operators", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{}, {}] },
          { id: 2, items: [{}, {}, {}] },
          { id: 3, items: [{}, {}, {}, {}] },
        ],
      };
      expect(query(doc, "$.orders[?(count(@.items[*]) == 2)]").length).toBe(1);
      expect(query(doc, "$.orders[?(count(@.items[*]) != 3)]").length).toBe(2);
      expect(query(doc, "$.orders[?(count(@.items[*]) < 3)]").length).toBe(1);
      expect(query(doc, "$.orders[?(count(@.items[*]) <= 3)]").length).toBe(2);
      expect(query(doc, "$.orders[?(count(@.items[*]) > 3)]").length).toBe(1);
      expect(query(doc, "$.orders[?(count(@.items[*]) >= 3)]").length).toBe(2);
    });

    it("should handle sum with negative numbers", () => {
      const doc: JsonValue = {
        accounts: [
          { id: 1, transactions: [{ amount: -10 }, { amount: 20 }] },
          { id: 2, transactions: [{ amount: -5 }, { amount: -15 }] },
          { id: 3, transactions: [{ amount: 30 }] },
        ],
      };
      const results = query(
        doc,
        "$.accounts[?(sum(@.transactions[*].amount) > 0)]"
      );
      expect(results.length).toBe(2);
      expect((results[0].value as any).id).toBe(1);
      expect((results[1].value as any).id).toBe(3);
    });

    it("should handle sum with decimal numbers", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{ price: 10.5 }, { price: 20.3 }] },
          { id: 2, items: [{ price: 5.2 }, { price: 15.8 }] },
        ],
      };
      const results = query(doc, "$.orders[?(sum(@.items[*].price) > 25)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle avg with single value", () => {
      const doc: JsonValue = {
        products: [
          { name: "A", prices: [100] },
          { name: "B", prices: [50, 50] },
        ],
      };
      const results = query(doc, "$.products[?(avg(@.prices[*]) == 100)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).name).toBe("A");
    });

    it("should handle min with single value", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [100] },
          { id: 2, scores: [50, 60] },
        ],
      };
      const results = query(doc, "$.items[?(min(@.scores[*]) == 100)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle max with single value", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [50] },
          { id: 2, scores: [50, 60] },
        ],
      };
      const results = query(doc, "$.items[?(max(@.scores[*]) == 50)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle count with single item", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{}] },
          { id: 2, items: [{}, {}] },
        ],
      };
      const results = query(doc, "$.orders[?(count(@.items[*]) == 1)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle sum with zero values", () => {
      const doc: JsonValue = {
        accounts: [
          { id: 1, transactions: [{ amount: 0 }, { amount: 0 }] },
          { id: 2, transactions: [{ amount: 10 }, { amount: -10 }] },
        ],
      };
      const results = query(
        doc,
        "$.accounts[?(sum(@.transactions[*].amount) == 0)]"
      );
      expect(results.length).toBe(2);
    });

    it("should handle avg with zero values", () => {
      const doc: JsonValue = {
        products: [
          { name: "A", prices: [0, 0, 0] },
          { name: "B", prices: [10, -10] },
        ],
      };
      const results = query(doc, "$.products[?(avg(@.prices[*]) == 0)]");
      expect(results.length).toBe(2);
    });

    it("should handle aggregation functions with logical operators", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{ price: 10 }, { price: 20 }], status: "active" },
          { id: 2, items: [{ price: 50 }, { price: 30 }], status: "active" },
          { id: 3, items: [{ price: 5 }], status: "inactive" },
        ],
      };
      const results = query(
        doc,
        "$.orders[?(sum(@.items[*].price) > 30 && @.status == 'active')]"
      );
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(2);
    });

    it("should handle aggregation functions with OR operator", () => {
      const doc: JsonValue = {
        orders: [
          { id: 1, items: [{ price: 10 }, { price: 20 }] },
          { id: 2, items: [{ price: 5 }] },
          { id: 3, items: [{ price: 50 }] },
        ],
      };
      const results = query(
        doc,
        "$.orders[?(sum(@.items[*].price) > 40 || count(@.items[*]) > 1)]"
      );
      expect(results.length).toBe(2);
      expect((results[0].value as any).id).toBe(1);
      expect((results[1].value as any).id).toBe(3);
    });

    it("should handle multiple aggregation functions in same filter", () => {
      const doc: JsonValue = {
        products: [
          { name: "A", prices: [10, 20, 30] },
          { name: "B", prices: [5, 15, 25, 35] },
          { name: "C", prices: [100, 200] },
        ],
      };
      const results = query(
        doc,
        "$.products[?(sum(@.prices[*]) > 50 && avg(@.prices[*]) < 100)]"
      );
      expect(results.length).toBe(2);
      const names = results.map((r) => {
        if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
          return (r.value as { name: string }).name;
        }
        return null;
      });
      expect(names).toContain("A");
      expect(names).toContain("B");
    });

    it("should handle aggregation with nested paths", () => {
      const doc: JsonValue = {
        departments: [
          {
            name: "Sales",
            teams: [
              { members: [{ salary: 50000 }, { salary: 60000 }] },
              { members: [{ salary: 55000 }] },
            ],
          },
          {
            name: "IT",
            teams: [{ members: [{ salary: 80000 }, { salary: 90000 }] }],
          },
        ],
      };
      const results = query(
        doc,
        "$.departments[?(sum(@.teams[*].members[*].salary) > 100000)]"
      );
      expect(results.length).toBe(2);
      const names = results.map((r) => {
        if (r.value && typeof r.value === "object" && !Array.isArray(r.value)) {
          return (r.value as { name: string }).name;
        }
        return null;
      });
      expect(names).toContain("Sales");
      expect(names).toContain("IT");
    });

    it("should handle count with mixed value types", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, values: [1, "a", true, null] },
          { id: 2, values: [2, 3] },
        ],
      };
      const results = query(doc, "$.items[?(count(@.values[*]) > 2)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle sum filtering out non-numeric values", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, values: [10, 20, "invalid", null] },
          { id: 2, values: [5, 15] },
        ],
      };
      const results = query(doc, "$.items[?(sum(@.values[*]) == 30)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle avg filtering out non-numeric values", () => {
      const doc: JsonValue = {
        products: [
          { name: "A", prices: [10, 20, "invalid"] },
          { name: "B", prices: [15, 25] },
        ],
      };
      const results = query(doc, "$.products[?(avg(@.prices[*]) == 15)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).name).toBe("A");
    });

    it("should handle min with mixed numeric and non-numeric values", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [10, 20, "invalid", 5] },
          { id: 2, scores: [15, 25] },
        ],
      };
      const results = query(doc, "$.items[?(min(@.scores[*]) == 5)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });

    it("should handle max with mixed numeric and non-numeric values", () => {
      const doc: JsonValue = {
        items: [
          { id: 1, scores: [10, 20, "invalid", 30] },
          { id: 2, scores: [15, 25] },
        ],
      };
      const results = query(doc, "$.items[?(max(@.scores[*]) == 30)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).id).toBe(1);
    });
  });

  describe("Filter Expressions - String Functions", () => {
    it("should filter using contains function", () => {
      const doc: JsonValue = {
        products: [
          { name: "Laptop", category: "Electronics" },
          { name: "Book", category: "Literature" },
          { name: "Phone", category: "Electronics" },
        ],
      };
      const results = query(
        doc,
        "$.products[?(contains(@.name, 'top') == true)]"
      );
      expect(results.length).toBe(1);
      expect((results[0].value as any).name).toBe("Laptop");
    });

    it("should filter using startsWith function", () => {
      const doc: JsonValue = {
        users: [
          { email: "admin@example.com" },
          { email: "user@example.com" },
          { email: "admin@test.com" },
        ],
      };
      const results = query(
        doc,
        "$.users[?(startsWith(@.email, 'admin') == true)]"
      );
      expect(results.length).toBe(2);
    });

    it("should filter using endsWith function", () => {
      const doc: JsonValue = {
        files: [
          { name: "document.pdf" },
          { name: "image.jpg" },
          { name: "data.pdf" },
        ],
      };
      const results = query(
        doc,
        "$.files[?(endsWith(@.name, '.pdf') == true)]"
      );
      expect(results.length).toBe(2);
    });

    it("should filter using matches function", () => {
      const doc: JsonValue = {
        emails: [
          { address: "user@example.com" },
          { address: "invalid-email" },
          { address: "admin@test.org" },
        ],
      };
      const results = query(
        doc,
        "$.emails[?(matches(@.address, '^[a-z]+@') == true)]"
      );
      expect(results.length).toBe(2);
    });

    it("should filter using length function", () => {
      const doc: JsonValue = {
        items: [
          { name: "A", tags: ["a", "b"] },
          { name: "B", tags: ["a", "b", "c", "d"] },
          { name: "C", tags: ["a"] },
        ],
      };
      const results = query(doc, "$.items[?(length(@.tags[*]) > 2)]");
      expect(results.length).toBe(1);
      expect((results[0].value as any).name).toBe("B");
    });

    it("should filter using upper function", () => {
      const doc: JsonValue = {
        items: [{ name: "hello" }, { name: "world" }],
      };
      const results = query(doc, "$.items[?(upper(@.name) == 'HELLO')]");
      expect(results.length).toBe(1);
    });

    it("should filter using lower function", () => {
      const doc: JsonValue = {
        items: [{ name: "HELLO" }, { name: "WORLD" }],
      };
      const results = query(doc, "$.items[?(lower(@.name) == 'hello')]");
      expect(results.length).toBe(1);
    });
  });

  describe("Filter Expressions - Type Checking Functions", () => {
    it("should filter using isNumber function", () => {
      const doc: JsonValue = {
        items: [{ value: 10 }, { value: "text" }, { value: 20 }],
      };
      const results = query(doc, "$.items[?(isNumber(@.value) == true)]");
      expect(results.length).toBe(2);
    });

    it("should filter using isString function", () => {
      const doc: JsonValue = {
        items: [{ value: "text" }, { value: 10 }, { value: "more" }],
      };
      const results = query(doc, "$.items[?(isString(@.value) == true)]");
      expect(results.length).toBe(2);
    });

    it("should filter using isBoolean function", () => {
      const doc: JsonValue = {
        items: [{ value: true }, { value: "text" }, { value: false }],
      };
      const results = query(doc, "$.items[?(isBoolean(@.value) == true)]");
      expect(results.length).toBe(2);
    });

    it("should filter using isArray function", () => {
      const doc: JsonValue = {
        items: [{ value: [1, 2] }, { value: "text" }, { value: [3, 4, 5] }],
      };
      const results = query(doc, "$.items[?(isArray(@.value) == true)]");
      expect(results.length).toBe(2);
    });

    it("should filter using isObject function", () => {
      const doc: JsonValue = {
        items: [{ value: { a: 1 } }, { value: "text" }, { value: { b: 2 } }],
      };
      const results = query(doc, "$.items[?(isObject(@.value) == true)]");
      expect(results.length).toBe(2);
    });

    it("should filter using isNull function", () => {
      const doc: JsonValue = {
        items: [{ value: null }, { value: "text" }, { value: null }],
      };
      const results = query(doc, "$.items[?(isNull(@.value) == true)]");
      expect(results.length).toBe(2);
    });

    it("should filter using type function", () => {
      const doc: JsonValue = {
        items: [{ value: "text" }, { value: 10 }, { value: true }],
      };
      const results = query(doc, "$.items[?(type(@.value) == 'string')]");
      expect(results.length).toBe(1);
    });
  });

  describe("Filter Expressions - In Operator", () => {
    it("should filter using in operator with array", () => {
      const doc: JsonValue = {
        orders: [
          { status: "pending" },
          { status: "completed" },
          { status: "cancelled" },
        ],
      };
      const results = query(
        doc,
        "$.orders[?(@.status in ['pending', 'completed'])]"
      );
      expect(results.length).toBe(2);
    });

    it("should filter using in operator with path to array", () => {
      const doc: JsonValue = {
        items: [
          { category: "A", tags: ["tag1", "tag2"] },
          { category: "B", tags: ["tag3"] },
        ],
        allowedTags: ["tag1", "tag3"],
      };
      const results = query(doc, "$.items[?(@.category in @.allowedTags)]");
      expect(results.length).toBe(0);
    });

    it("should handle in operator with numbers", () => {
      const doc: JsonValue = {
        items: [{ id: 1 }, { id: 2 }, { id: 3 }],
      };
      const results = query(doc, "$.items[?(@.id in [1, 3])]");
      expect(results.length).toBe(2);
    });
  });

  describe("values() function", () => {
    it("should return only values without paths", () => {
      const result = values(testDocument, "$.store.book[*].author");
      expect(result).toEqual(["Nigel Rees", "Evelyn Waugh", "Herman Melville"]);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should return empty array for no matches", () => {
      const result = values(testDocument, "$.nonexistent");
      expect(result).toEqual([]);
    });

    it("should return single value in array", () => {
      const result = values(testDocument, "$.store.bicycle.color");
      expect(result).toEqual(["red"]);
    });

    it("should handle complex queries", () => {
      const result = values(
        testDocument,
        "$.store.book[?(@.price > 10)].title"
      );
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe("first() function", () => {
    it("should return first matching value", () => {
      const result = first(testDocument, "$.store.book[*].author");
      expect(result).toBe("Nigel Rees");
    });

    it("should return undefined for no matches", () => {
      const result = first(testDocument, "$.nonexistent");
      expect(result).toBeUndefined();
    });

    it("should return first value from filter", () => {
      const result = first(testDocument, "$.store.book[?(@.price > 10)].title");
      expect(result).toBe("Sword of Honour");
    });

    it("should return single value", () => {
      const result = first(testDocument, "$.store.bicycle.color");
      expect(result).toBe("red");
    });

    it("should return undefined for empty array result", () => {
      const doc: JsonValue = { items: [] };
      const result = first(doc, "$.items[0]");
      expect(result).toBeUndefined();
    });
  });

  describe("parse() function", () => {
    it("should parse simple path", () => {
      const parsed = parse("$.store.book");
      expect(parsed.selectors).toBeDefined();
      expect(parsed.selectors.length).toBeGreaterThan(0);
      expect(parsed.selectors[0].type).toBe("root");
    });

    it("should parse path with wildcard", () => {
      const parsed = parse("$.store.book[*]");
      expect(parsed.selectors.length).toBeGreaterThan(1);
    });

    it("should parse path with filter", () => {
      const parsed = parse("$.store.book[?(@.price > 10)]");
      expect(parsed.selectors.length).toBeGreaterThan(0);
    });

    it("should parse path with union", () => {
      const parsed = parse("$.store.book[0,1,2]");
      expect(parsed.selectors.length).toBeGreaterThan(0);
    });

    it("should parse complex path", () => {
      const parsed = parse(
        "$.store.book[?(@.price > 10 && @.category == 'fiction')]"
      );
      expect(parsed.selectors).toBeDefined();
    });
  });

  describe("Error Handling", () => {
    it("should throw error for path not starting with $", () => {
      expect(() => parse(".store")).toThrow();
    });

    it("should throw error for invalid syntax", () => {
      expect(() => parse("$..")).toThrow();
    });

    it("should handle empty path gracefully", () => {
      expect(() => parse("")).toThrow();
    });

    it("should handle malformed bracket notation", () => {
      expect(() => parse("$[")).toThrow();
    });

    it("should handle incomplete filter expression", () => {
      expect(() => parse("$[?(@.price)]")).toThrow();
    });
  });

  describe("Edge Cases and Special Values", () => {
    it("should handle null values", () => {
      const doc: JsonValue = { value: null };
      const results = query(doc, "$.value");
      expect(results[0].value).toBeNull();
    });

    it("should handle boolean values", () => {
      const doc: JsonValue = { active: true, inactive: false };
      expect(first(doc, "$.active")).toBe(true);
      expect(first(doc, "$.inactive")).toBe(false);
    });

    it("should handle number zero", () => {
      const doc: JsonValue = { count: 0 };
      expect(first(doc, "$.count")).toBe(0);
    });

    it("should handle empty string", () => {
      const doc: JsonValue = { name: "" };
      expect(first(doc, "$.name")).toBe("");
    });

    it("should handle empty array", () => {
      const doc: JsonValue = { items: [] };
      const results = query(doc, "$.items[*]");
      expect(results).toHaveLength(0);
    });

    it("should handle empty object", () => {
      const doc: JsonValue = { empty: {} };
      const results = query(doc, "$.empty.*");
      expect(results).toHaveLength(0);
    });

    it("should handle nested empty structures", () => {
      const doc: JsonValue = { a: { b: { c: [] } } };
      const results = query(doc, "$.a.b.c[*]");
      expect(results).toHaveLength(0);
    });
  });

  describe("Complex Nested Scenarios", () => {
    it("should handle deeply nested structures", () => {
      const doc: JsonValue = {
        level1: {
          level2: {
            level3: {
              level4: {
                level5: { value: "deep" },
              },
            },
          },
        },
      };
      const result = first(doc, "$.level1.level2.level3.level4.level5.value");
      expect(result).toBe("deep");
    });

    it("should handle arrays of objects with nested arrays", () => {
      const doc: JsonValue = {
        users: [
          {
            name: "Alice",
            tags: ["admin", "user"],
          },
          {
            name: "Bob",
            tags: ["user"],
          },
        ],
      };
      const results = query(doc, "$.users[*].tags[*]");
      expect(results.length).toBe(3);
    });

    it("should handle mixed array and object structures", () => {
      const doc: JsonValue = {
        data: [
          { items: [{ value: 1 }, { value: 2 }] },
          { items: [{ value: 3 }] },
        ],
      };
      const results = values(doc, "$.data[*].items[*].value");
      expect(results).toEqual([1, 2, 3]);
    });
  });

  describe("Path Accuracy", () => {
    it("should generate correct paths for array elements", () => {
      const results = query(testDocument, "$.store.book[*]");
      expect(results[0].path).toBe("$.store.book[0]");
      expect(results[1].path).toBe("$.store.book[1]");
      expect(results[2].path).toBe("$.store.book[2]");
    });

    it("should generate correct paths for nested properties", () => {
      const results = query(testDocument, "$.store.book[0].author");
      expect(results[0].path).toBe("$.store.book[0].author");
    });

    it("should generate correct paths for wildcard properties", () => {
      const results = query(testDocument, "$.store.*");
      expect(results.some((r) => r.path.includes("book"))).toBe(true);
      expect(results.some((r) => r.path.includes("bicycle"))).toBe(true);
    });

    it("should generate correct paths for union selectors", () => {
      const results = query(testDocument, "$.store.book[0,2]");
      expect(results[0].path).toBe("$.store.book[0]");
      expect(results[1].path).toBe("$.store.book[2]");
    });
  });

  describe("Performance and Large Datasets", () => {
    it("should handle large arrays efficiently", () => {
      const largeArray = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        value: `item-${i}`,
      }));
      const doc: JsonValue = { items: largeArray };
      const results = query(doc, "$.items[*].id");
      expect(results.length).toBe(1000);
    });

    it("should handle deep nesting efficiently", () => {
      let deep: JsonValue = { value: "deep" };
      for (let i = 0; i < 50; i++) {
        deep = { nested: deep };
      }
      const result = first(deep, "$..value");
      expect(result).toBe("deep");
    });

    it("should handle complex filters on large datasets", () => {
      const largeArray = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        active: i % 2 === 0,
      }));
      const doc: JsonValue = { users: largeArray };
      const results = query(doc, "$.users[?(@.active == true)]");
      expect(results.length).toBe(50);
    });
  });

  describe("RFC 9535 Compliance Tests", () => {
    it("should support all basic selector types", () => {
      const doc: JsonValue = {
        a: { b: [{ c: 1 }, { c: 2 }] },
      };

      expect(query(doc, "$").length).toBe(1);

      expect(query(doc, "$.a").length).toBe(1);

      expect(query(doc, "$.a.b[0]").length).toBe(1);

      expect(query(doc, "$.a.b[*]").length).toBe(2);

      expect(query(doc, "$.a.b[0:2]").length).toBe(2);

      expect(query(doc, "$..c").length).toBe(2);

      expect(query(doc, "$.a.b[0,1]").length).toBe(2);

      expect(query(doc, "$.a.b[?(@.c > 1)]").length).toBe(1);
    });

    it("should handle all comparison operators", () => {
      const doc: JsonValue = {
        items: [{ value: 5 }, { value: 10 }, { value: 15 }],
      };

      expect(query(doc, "$.items[?(@.value == 10)]").length).toBe(1);
      expect(query(doc, "$.items[?(@.value != 10)]").length).toBe(2);
      expect(query(doc, "$.items[?(@.value < 10)]").length).toBe(1);
      expect(query(doc, "$.items[?(@.value <= 10)]").length).toBe(2);
      expect(query(doc, "$.items[?(@.value > 10)]").length).toBe(1);
      expect(query(doc, "$.items[?(@.value >= 10)]").length).toBe(2);
    });

    it("should handle logical operators correctly", () => {
      const doc: JsonValue = {
        items: [
          { a: true, b: true },
          { a: true, b: false },
          { a: false, b: true },
        ],
      };

      expect(query(doc, "$.items[?(@.a == true && @.b == true)]").length).toBe(
        1
      );
      expect(query(doc, "$.items[?(@.a == true || @.b == true)]").length).toBe(
        3
      );
    });
  });
});
