# Branching Logic

> **This document** explains how the Journeys System determines the next step to execute based on step results, explicit branches, and linear flow.

---

## Table of Contents

- [Overview](#overview)
- [Branch Resolution Priority](#branch-resolution-priority)
- [Branch Types](#branch-types)
- [DAG Validation](#dag-validation)
- [Path Visualization](#path-visualization)
- [Examples](#examples)

---

## Overview

After each step completes, the `BranchingResolverService` determines what happens next. The system supports:

1. **Linear Flow:** Steps execute in order by `orderIndex`
2. **Success Branching:** Jump to a specific step on success (`nextStepId`)
3. **Failure Branching:** Jump to a recovery step on failure (`onFailureStepId`)
4. **End Steps:** Explicitly terminate the journey

**Source:** `src/journeys/execution/services/branching-resolver.service.ts`

---

## Branch Resolution Priority

When resolving the next step, the service follows this priority:

```mermaid
flowchart TD
    START[Step Completed] --> END_TYPE{Step type is END?}
    END_TYPE -->|Yes| COMPLETE[Journey Complete]
    END_TYPE -->|No| RESULT{Step succeeded?}

    RESULT -->|No| HAS_FAILURE{Has onFailureStepId?}
    HAS_FAILURE -->|Yes| FAILURE_STEP[Go to failure step]
    HAS_FAILURE -->|No| FAIL[Execution FAILS]

    RESULT -->|Yes| HAS_SUCCESS{Has nextStepId?}
    HAS_SUCCESS -->|Yes| SUCCESS_STEP[Go to success step]
    HAS_SUCCESS -->|No| LINEAR{Has next by orderIndex?}
    LINEAR -->|Yes| NEXT_STEP[Go to next step]
    LINEAR -->|No| COMPLETE
```

### Priority Order

1. **END step type** → Journey completes (regardless of success/failure)
2. **Failure + `onFailureStepId`** → Branch to failure step
3. **Failure without branch** → Execution fails
4. **Success + `nextStepId`** → Branch to success step
5. **Linear flow by `orderIndex`** → Next step in sequence
6. **No more steps** → Journey completes

---

## Branch Types

### Linear Flow

Default behavior when no explicit branches are defined:

```typescript
// Steps execute in orderIndex order
Step A (orderIndex: "a0") → Step B (orderIndex: "a1") → Step C (orderIndex: "a2")
```

```mermaid
graph LR
    A[Step A] --> B[Step B]
    B --> C[Step C]
    C --> END[Complete]
```

### Success Branching

Skip steps when a step succeeds:

```typescript
{
  id: "step-a",
  nextStepId: "step-c",  // Skip step-b on success
  orderIndex: "a0"
}
```

```mermaid
graph LR
    A[Step A] -->|Success| C[Step C]
    A -->|Linear| B[Step B]
    B --> C
    C --> END[Complete]
```

**Use Case:** Skip optional steps when a candidate clearly qualifies.

### Failure Branching

Route to recovery/rejection flow on failure:

```typescript
{
  id: "step-analyze",
  onFailureStepId: "step-reject",  // On failure, reject candidate
  orderIndex: "a0"
}
```

```mermaid
graph LR
    A[Analyze CV] -->|Success| I[Interview]
    A -->|Failure| R[Send Rejection]
    I --> END1[Complete]
    R --> END2[Complete]
```

**Use Case:** Send rejection email when CV analysis fails threshold.

### Combined Branching

Steps can have both success and failure branches:

```typescript
{
  id: "step-analyze",
  nextStepId: "step-interview",      // Skip to interview if good score
  onFailureStepId: "step-reject",    // Reject if analysis fails
  orderIndex: "a0"
}
```

---

## DAG Validation

The branching system validates journey definitions as Directed Acyclic Graphs (DAGs) to prevent:

1. **Cycles:** Step A → Step B → Step A (infinite loop)
2. **Missing References:** Branching to non-existent steps
3. **Unreachable Steps:** Steps that can never be executed

### Validation Method

```typescript
const result = branchingResolver.validateDAG(steps)

if (!result.valid) {
  console.log(result.errors)
  // [
  //   { type: 'CYCLE_DETECTED', message: '...', affectedStepIds: [...] },
  //   { type: 'UNREACHABLE_STEP', message: '...', affectedStepIds: [...] }
  // ]
}
```

### Error Types

| Type                | Description                                                   |
| ------------------- | ------------------------------------------------------------- |
| `MISSING_REFERENCE` | `nextStepId` or `onFailureStepId` points to non-existent step |
| `CYCLE_DETECTED`    | Steps form a loop that would never terminate                  |
| `UNREACHABLE_STEP`  | Step can never be reached from the first step                 |

### Cycle Detection Algorithm

Uses DFS with coloring:

- **White (0):** Unvisited
- **Gray (1):** Currently visiting (in call stack)
- **Black (2):** Finished visiting

If we encounter a gray node while traversing, we've found a cycle.

```typescript
private detectCycles(steps, stepMap): DAGValidationError[] {
  const colors = new Map<string, number>()  // 0=white, 1=gray, 2=black
  steps.forEach(s => colors.set(s.id, 0))

  const detectCycleFromStep = (stepId: string, path: string[]) => {
    const color = colors.get(stepId)

    if (color === 1) {
      // Gray node = cycle!
      errors.push({
        type: 'CYCLE_DETECTED',
        message: `Cycle: ${path.join(' -> ')} -> ${stepId}`,
        affectedStepIds: [...path, stepId]
      })
      return
    }

    if (color === 2) return  // Already processed

    colors.set(stepId, 1)  // Mark gray

    const step = stepMap.get(stepId)
    if (step.nextStepId) detectCycleFromStep(step.nextStepId, [...path, stepId])
    if (step.onFailureStepId) detectCycleFromStep(step.onFailureStepId, [...path, stepId])

    colors.set(stepId, 2)  // Mark black
  }

  for (const step of steps) {
    if (colors.get(step.id) === 0) {
      detectCycleFromStep(step.id, [])
    }
  }
}
```

---

## Path Visualization

The `getJourneyPaths` method returns all possible execution paths:

```typescript
const paths = branchingResolver.getJourneyPaths(steps)

// Example output for a journey with branching:
[
  ["analyze-cv", "interview", "offer", "end"],           // Happy path
  ["analyze-cv", "(failure)", "reject", "end"],         // Rejection path
  ["analyze-cv", "interview", "(failure)", "review"],   // Manual review path
]
```

This is useful for:

- UI visualization of journey flows
- Testing coverage (ensure all paths are tested)
- Documentation generation

---

## Examples

### Example 1: Simple Linear Journey

```typescript
const steps = [
  { id: "s1", name: "Analyze CV", orderIndex: "a0" },
  { id: "s2", name: "Schedule Interview", orderIndex: "a1" },
  { id: "s3", name: "Complete", type: "END", orderIndex: "a2" },
]
```

**Flow:**

```
Analyze CV → Schedule Interview → Complete
```

### Example 2: Pass/Fail Branching

```typescript
const steps = [
  {
    id: "analyze",
    name: "Analyze CV",
    orderIndex: "a0",
    nextStepId: "interview", // High score → interview
    onFailureStepId: "reject", // Low score → reject
  },
  {
    id: "interview",
    name: "Schedule Interview",
    orderIndex: "a1",
  },
  {
    id: "reject",
    name: "Send Rejection",
    orderIndex: "a2",
  },
  {
    id: "end",
    name: "End",
    type: "END",
    orderIndex: "a3",
  },
]
```

**Possible Paths:**

```
Path 1: Analyze CV ✓ → Schedule Interview → End
Path 2: Analyze CV ✗ → Send Rejection → End
```

### Example 3: Multi-Stage with Recovery

```typescript
const steps = [
  {
    id: "cv",
    name: "Analyze CV",
    orderIndex: "a0",
    onFailureStepId: "manual-review",
  },
  {
    id: "ai-screen",
    name: "AI Phone Screen",
    orderIndex: "a1",
    onFailureStepId: "manual-review",
  },
  {
    id: "manual-review",
    name: "Manual Review",
    orderIndex: "a2",
    nextStepId: "interview", // After review, go to interview
  },
  {
    id: "interview",
    name: "Schedule Interview",
    orderIndex: "a3",
  },
  {
    id: "end",
    name: "End",
    type: "END",
    orderIndex: "a4",
  },
]
```

**Possible Paths:**

```
Path 1: CV ✓ → AI Screen ✓ → Interview → End (fully automated)
Path 2: CV ✓ → AI Screen ✗ → Manual Review → Interview → End
Path 3: CV ✗ → Manual Review → Interview → End
```

---

## Related Documents

- [04 - Execution Engine](./04-execution-engine.md) - How branches are followed
- [02 - Data Model](./02-data-model.md) - Step entity with branch fields

---

## Source Files

- `src/journeys/execution/services/branching-resolver.service.ts`
- `src/journeys/execution/interfaces/branching.interface.ts`

---

_Last updated: December 2024_
