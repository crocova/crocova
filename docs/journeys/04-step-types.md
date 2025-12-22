# Step Types

Each step type has a specific configuration schema and produces a defined output.

---

## ANALYZE_CV

AI-powered resume analysis using Anthropic Claude.

**Status:** Implemented

### Configuration

```typescript
interface AnalyzeCVConfig {
  scoreThreshold?: number // 0-100, default: 70
  criteria?: string[] // e.g., ["experience", "skills", "education"]
  customPrompt?: string // Custom AI prompt
  language?: string // Output language
}
```

### Output

```typescript
interface AnalyzeCVOutput {
  score: number // Overall match (0-100)
  passed: boolean // score >= threshold
  criteriaScores?: Record<string, number>
  summary: string // AI-generated summary
  strengths?: string[]
  concerns?: string[]
  analyzedAt: string // ISO timestamp
}
```

### Behavior

1. Downloads resume from S3 (or uses formResponses as fallback)
2. Parses PDF using pdf-parse
3. Calls Anthropic Claude (claude-3-5-haiku) for analysis
4. Returns structured analysis with pass/fail based on threshold

**Timeout:** 60 seconds
**Retries:** Retryable on API errors

---

## AI_SCREEN_CALL

Automated AI phone screening.

**Status:** Planned

### Configuration

```typescript
interface AIScreenCallConfig {
  duration?: number // Minutes (default: 15)
  questions?: string[] // Interview questions
  language?: string // Call language
}
```

### Output (Proposed)

```typescript
interface AIScreenCallOutput {
  callId: string
  duration: number // Actual duration in seconds
  transcript: string
  analysis: {
    score: number
    strengths: string[]
    concerns: string[]
  }
  recordingUrl?: string
}
```

---

## AI_SCREEN_VIDEO

AI video interview analysis.

**Status:** Planned

### Configuration

```typescript
interface AIScreenVideoConfig {
  duration?: number // Minutes (default: 20)
  questions?: string[] // Interview questions
  recordVideo?: boolean // Record candidate video
}
```

### Output (Proposed)

```typescript
interface AIScreenVideoOutput {
  interviewId: string
  duration: number
  transcript: string
  videoUrl?: string
  analysis: {
    score: number
    communication: number
    confidence: number
    strengths: string[]
    concerns: string[]
  }
}
```

---

## HIRING_MANAGER_SCREEN

Human review step - pauses execution until manager completes review.

**Status:** Planned

### Configuration

```typescript
interface HiringManagerScreenConfig {
  hiringManagerId?: string // Assigned reviewer
  duration?: number // Expected duration in minutes
  meetingType?: "in_person" | "video_call" | "phone"
}
```

### Output (Proposed)

```typescript
interface HiringManagerScreenOutput {
  reviewerId: string
  decision: "pass" | "fail" | "hold"
  notes?: string
  completedAt: string
}
```

### Behavior

This is an **async step** - it will:

1. Create review task for hiring manager
2. Return `isAsync: true` with `callbackId`
3. Wait for callback via API when manager completes review

---

## END

Marks journey completion. Required as the final step.

**Status:** Implemented

### Configuration

```typescript
type EndStepConfig = {} // No configuration needed
```

### Output

```typescript
interface EndStepOutput {
  message: string // "Journey completed successfully"
  completedAt: string // ISO timestamp
}
```

**Timeout:** 5 seconds
**Retries:** Never retries (no external dependencies)

---

## Default Configurations

When creating a new step, these defaults are applied:

| Type                    | Default Config                                       |
| ----------------------- | ---------------------------------------------------- |
| `ANALYZE_CV`            | `{ scoreThreshold: 70, criteria: [] }`               |
| `AI_SCREEN_CALL`        | `{ duration: 15, questions: [], language: "en" }`    |
| `AI_SCREEN_VIDEO`       | `{ duration: 20, questions: [], recordVideo: true }` |
| `HIRING_MANAGER_SCREEN` | `{ meetingType: "video_call", duration: 30 }`        |
| `END`                   | `{}`                                                 |

---

## Source Files

**Backend:**

- `apps/api/src/journeys/execution/executors/analyze-cv.executor.ts`
- `apps/api/src/journeys/execution/executors/end-step.executor.ts`

**Frontend:**

- `apps/web/types/journey.ts` (config interfaces and metadata)
