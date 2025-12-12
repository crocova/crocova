# Fractional Indexing

> **This document** explains how step ordering works in the Journeys System using fractional indexing for efficient insertions and reordering.

---

## Table of Contents

- [The Problem with Integer Positions](#the-problem-with-integer-positions)
- [What is Fractional Indexing?](#what-is-fractional-indexing)
- [How It Works](#how-it-works)
- [The Library](#the-library)
- [Utility Functions](#utility-functions)
- [Usage Examples](#usage-examples)
- [Performance Characteristics](#performance-characteristics)
- [Edge Cases](#edge-cases)

---

## The Problem with Integer Positions

Consider a traditional approach using integer positions:

```
Step A: position = 1
Step B: position = 2
Step C: position = 3
```

**Inserting between A and B requires:**

1. Update Step B: position = 3
2. Update Step C: position = 4
3. Insert new step: position = 2

This is **O(n)** - you must update all subsequent items. For journeys with many steps, this becomes expensive and creates race conditions with concurrent edits.

---

## What is Fractional Indexing?

Fractional indexing uses **lexicographic strings** instead of integers. The key insight: you can always find a string that sorts between two other strings.

```
Step A: orderIndex = "a0"
Step B: orderIndex = "a1"
Step C: orderIndex = "a2"
```

**Inserting between A and B:**

1. Generate index between "a0" and "a1" → "a0V"
2. Insert new step with orderIndex = "a0V"
3. **No updates needed!**

The new order becomes:

```
"a0"  < "a0V" < "a1"  < "a2"
Step A   New    Step B   Step C
```

This is **O(1)** - only the new row is written.

---

## How It Works

### Lexicographic Ordering

Strings are compared character by character using ASCII values:

```
"a0" < "a1" < "a2" < ... < "aZ" < "b0" < "b1" ...
```

The `fractional-indexing` library generates strings that:

1. Always sort correctly between given bounds
2. Stay compact (don't grow unnecessarily)
3. Never collide (mathematically guaranteed unique)

### Character Set

The library uses a base-62 character set:

```
0-9, A-Z, a-z
```

This provides 62 possible values per character position.

### Index Generation Algorithm

When generating an index between two bounds:

1. Find the common prefix
2. Find the first differing position
3. Generate a character that sorts between
4. If needed, extend with additional characters

**Example:** Between "a0" and "a1"

- Common prefix: "a"
- Differing position: index 1 ("0" vs "1")
- Character between "0" and "1": "0V" (0 + middle char)
- Result: "a0V"

---

## The Library

We use the [`fractional-indexing`](https://www.npmjs.com/package/fractional-indexing) npm package:

```json
// package.json
{
  "dependencies": {
    "fractional-indexing": "3.2.0"
  }
}
```

**Core Function:**

```typescript
import { generateKeyBetween } from "fractional-indexing"

// Between two indices
generateKeyBetween("a0", "a1") // → "a0V"

// First position (null = start)
generateKeyBetween(null, "a0") // → "Zz" (before "a0")

// Last position (null = end)
generateKeyBetween("a0", null) // → "a1"

// First item in empty list
generateKeyBetween(null, null) // → "a0"
```

---

## Utility Functions

**File:** `src/journeys/utils/fractional-index.util.ts`

We provide wrapper functions for common operations:

### generateFirstIndex

Generate the first index for an empty list.

```typescript
import { generateFirstIndex } from "./utils/fractional-index.util"

const index = generateFirstIndex()
// Returns: "a0"
```

### generateLastIndex

Generate an index after the current last item.

```typescript
import { generateLastIndex } from "./utils/fractional-index.util"

const index = generateLastIndex("a0")
// Returns: "a1"

// For empty list
const first = generateLastIndex(null)
// Returns: "a0"
```

### generateIndexBetween

Generate an index between two existing indices.

```typescript
import { generateIndexBetween } from "./utils/fractional-index.util"

const index = generateIndexBetween("a0", "a1")
// Returns: "a0V"
```

### generateIndexAfter

Generate an index immediately after a given index.

```typescript
import { generateIndexAfter } from "./utils/fractional-index.util"

const index = generateIndexAfter("a0")
// Returns: "a1"
```

### generateIndexBefore

Generate an index immediately before a given index.

```typescript
import { generateIndexBefore } from "./utils/fractional-index.util"

const index = generateIndexBefore("a1")
// Returns: "a0"
```

### generateSequentialIndices

Generate multiple sequential indices for bulk creation.

```typescript
import { generateSequentialIndices } from "./utils/fractional-index.util"

const indices = generateSequentialIndices(3, null)
// Returns: ["a0", "a1", "a2"]

const moreIndices = generateSequentialIndices(2, "a2")
// Returns: ["a3", "a4"]
```

---

## Usage Examples

### Creating Steps with Order

When creating a journey with steps, generate sequential indices:

```typescript
// In JourneysRepository.create()
async create(data: CreateJourneyData): Promise<Journey> {
  const stepIndices = generateSequentialIndices(data.steps.length)

  const journey = await this.prisma.journey.create({
    data: {
      name: data.name,
      // ...other fields
      steps: {
        create: data.steps.map((step, index) => ({
          name: step.name,
          type: step.type,
          config: step.config,
          orderIndex: stepIndices[index],  // "a0", "a1", "a2", ...
        })),
      },
    },
  })

  return journey
}
```

### Inserting a Step After Another

```typescript
// In JourneysRepository.addStep()
async addStep(journeyId: string, data: AddStepData): Promise<JourneyStep> {
  // Get ordered steps
  const steps = await this.prisma.journeyStep.findMany({
    where: { journeyId, deletedAt: null },
    orderBy: { orderIndex: "asc" },
  })

  let newOrderIndex: string

  if (data.afterStepId) {
    // Insert after specific step
    const afterIndex = steps.findIndex(s => s.id === data.afterStepId)
    const afterStep = steps[afterIndex]
    const nextStep = steps[afterIndex + 1]

    newOrderIndex = generateIndexBetween(
      afterStep.orderIndex,
      nextStep?.orderIndex ?? null
    )
  } else {
    // Append to end
    const lastStep = steps[steps.length - 1]
    newOrderIndex = generateLastIndex(lastStep?.orderIndex ?? null)
  }

  return this.prisma.journeyStep.create({
    data: {
      journeyId,
      name: data.name,
      type: data.type,
      config: data.config,
      orderIndex: newOrderIndex,
    },
  })
}
```

### Reordering Steps

When the user drags steps to reorder:

```typescript
// In JourneysRepository.reorderSteps()
async reorderSteps(journeyId: string, stepIds: string[]): Promise<void> {
  // Get all steps to find their current indices
  const steps = await this.prisma.journeyStep.findMany({
    where: { journeyId, deletedAt: null },
    orderBy: { orderIndex: "asc" },
  })

  // Generate new sequential indices for the new order
  const newIndices = generateSequentialIndices(stepIds.length)

  // Update each step with its new index
  await this.prisma.$transaction(
    stepIds.map((stepId, i) =>
      this.prisma.journeyStep.update({
        where: { id: stepId },
        data: { orderIndex: newIndices[i] },
      })
    )
  )
}
```

### Querying Steps in Order

Always use `orderBy: { orderIndex: "asc" }`:

```typescript
// Get steps in correct order
const steps = await this.prisma.journeyStep.findMany({
  where: {
    journeyId,
    deletedAt: null,
  },
  orderBy: {
    orderIndex: "asc", // Lexicographic sort
  },
})
```

---

## Performance Characteristics

| Operation           | Complexity | Database Writes |
| ------------------- | ---------- | --------------- |
| Insert at end       | O(1)       | 1 (new row)     |
| Insert at beginning | O(1)       | 1 (new row)     |
| Insert between      | O(1)       | 1 (new row)     |
| Move single item    | O(1)       | 1 (update row)  |
| Full reorder        | O(n)       | n (update all)  |
| Query in order      | O(n log n) | 0 (read only)   |

**Comparison with Integer Positions:**

| Operation       | Fractional | Integer          |
| --------------- | ---------- | ---------------- |
| Insert at end   | 1 write    | 1 write          |
| Insert at start | 1 write    | n writes         |
| Insert between  | 1 write    | n/2 writes (avg) |
| Full reorder    | n writes   | n writes         |

---

## Edge Cases

### Deep Nesting

After many insertions between the same two indices, the string grows:

```
"a0" → "a0V" → "a0VV" → "a0VVV" → ...
```

In practice, this rarely exceeds 6-8 characters even with thousands of operations. The library handles this automatically.

### Collision Avoidance

The algorithm mathematically guarantees no collisions:

- Given any two distinct strings A and B where A < B
- `generateKeyBetween(A, B)` produces C where A < C < B
- C is always distinct from A and B

### Full Reorder Optimization

If the user does a complete reorder (drag & drop to rearrange all items), we regenerate clean sequential indices:

```typescript
// After full reorder, indices become clean again:
["a0", "a1", "a2", "a3", ...]
```

This prevents index bloat from accumulated insertions.

### Database Index Usage

The `orderIndex` column is indexed for efficient sorting:

```prisma
@@index([journeyId, orderIndex])
```

PostgreSQL efficiently handles lexicographic string comparisons.

---

## Related Documents

- [02 - Data Model](./02-data-model.md) - JourneyStep entity details
- [09 - API Reference](./09-api-reference.md) - Step management endpoints

---

## Source Files

- `src/journeys/utils/fractional-index.util.ts` - Utility functions
- `src/journeys/repositories/journeys.repository.ts` - Usage in repository

---

_Last updated: December 2024_
