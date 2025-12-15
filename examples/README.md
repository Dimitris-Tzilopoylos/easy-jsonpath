# JSONPath Examples

This folder contains example files demonstrating various features of the JSONPath library.

## Running Examples

To run any example file, use TypeScript with ts-node or compile and run:

```bash
# Using ts-node (if installed)
npx ts-node examples/basic-usage.ts

# Or compile first
npm run build
node dist/examples/basic-usage.js
```

## Example Files

### `basic-usage.ts`
Demonstrates fundamental JSONPath operations:
- Root and child selectors
- Getting values with `values()` and `first()`
- Negative array indices
- Descendant selectors

### `filter-expressions.ts`
Shows how to use filter expressions:
- Comparison operators (`>`, `<`, `==`, `!=`, `>=`, `<=`)
- Logical operators (`&&`, `||`)
- Filtering arrays based on conditions

### `array-operations.ts`
Covers array-specific operations:
- Array slicing (`[start:end:step]`)
- Union selectors (`[0,2,4]`)
- Negative indices
- Reverse arrays with negative step

### `real-world-scenarios.ts`
Practical examples for common use cases:
- E-commerce order queries
- User management queries
- Finding nested data
- Complex filtering scenarios

### `advanced-features.ts`
Advanced JSONPath features:
- Parsing expressions
- Complex nested queries
- Bracket notation with special characters
- Combining multiple selector types

## Quick Reference

### Main Functions

- `query(document, path)` - Returns array of `{ path, value }` objects
- `values(document, path)` - Returns array of values only
- `first(document, path)` - Returns first matching value or `undefined`
- `parse(path)` - Parses a JSONPath expression without evaluating

### Common Selectors

- `$` - Root selector
- `.property` - Child property
- `['property']` - Bracket notation
- `[*]` - Wildcard (all elements/properties)
- `[0]` - Array index
- `[-1]` - Negative index (last element)
- `[0:5]` - Array slice
- `[0,2,4]` - Union selector
- `..property` - Descendant selector
- `[?(@.price > 10)]` - Filter expression

