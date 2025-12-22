# Extending Journeys

Guide for adding new step types to the journey system.

---

## Overview

Adding a new step type requires changes in both backend and frontend:

**Backend:**

1. Add enum value
2. Create executor class
3. Register in registry

**Frontend:** 4. Add type definitions 5. Add UI metadata 6. Create configuration component

---

## Backend Changes

### 1. Add Enum Value

**File:** `apps/api/prisma/schema.prisma`

```prisma
enum JourneyStepType {
  ANALYZE_CV
  AI_SCREEN_CALL
  AI_SCREEN_VIDEO
  HIRING_MANAGER_SCREEN
  SEND_EMAIL          // New step type
  END
}
```

Run migration:

```bash
npx prisma migrate dev --name add-send-email-step
```

### 2. Create Executor Class

**File:** `apps/api/src/journeys/execution/executors/send-email.executor.ts`

```typescript
import { Injectable } from "@nestjs/common"

import {
  BaseStepExecutor,
  ConfigValidationResult,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "./base-step-executor"

interface SendEmailConfig {
  templateId: string
  recipient: "applicant" | "hiring_manager" | "custom"
  customEmail?: string
}

@Injectable()
export class SendEmailExecutor extends BaseStepExecutor {
  constructor(private readonly emailService: EmailService) {
    super()
  }

  getDefaultTimeout(): number {
    return 30 // 30 seconds
  }

  getDescription(): string {
    return "Send email notification"
  }

  validateConfig(config: unknown): ConfigValidationResult {
    const c = config as SendEmailConfig

    if (!c.templateId) {
      return { valid: false, errors: ["templateId is required"] }
    }

    if (!c.recipient) {
      return { valid: false, errors: ["recipient is required"] }
    }

    if (c.recipient === "custom" && !c.customEmail) {
      return { valid: false, errors: ["customEmail required for custom recipient"] }
    }

    return { valid: true, errors: [] }
  }

  protected async executeInternal(context: StepExecutionContext): Promise<StepExecutionResult> {
    const config = context.step.config as SendEmailConfig

    try {
      // Resolve recipient email
      const recipientEmail = this.resolveRecipient(config, context)

      // Send email
      const result = await this.emailService.send({
        to: recipientEmail,
        templateId: config.templateId,
        variables: {
          applicantName: context.application.applicantName,
          jobTitle: context.application.jobTitle,
          // ... other variables
        },
      })

      return this.success({
        emailId: result.id,
        recipient: recipientEmail,
        sentAt: new Date().toISOString(),
      })
    } catch (error) {
      // Classify error for retry logic
      if (error.code === "RATE_LIMITED") {
        return this.failure(
          StepErrorCode.RATE_LIMITED,
          "Email rate limit exceeded",
          true // retryable
        )
      }

      return this.failure(StepErrorCode.EXTERNAL_SERVICE_ERROR, error.message, true)
    }
  }

  private resolveRecipient(config: SendEmailConfig, context: StepExecutionContext): string {
    switch (config.recipient) {
      case "applicant":
        return context.application.applicantEmail
      case "hiring_manager":
        return context.application.hiringManagerEmail
      case "custom":
        return config.customEmail!
    }
  }
}
```

### 3. Register in Registry

**File:** `apps/api/src/journeys/execution/executors/step-executor-registry.ts`

```typescript
@Injectable()
export class StepExecutorRegistry implements OnModuleInit {
  constructor(
    private readonly analyzeCVExecutor: AnalyzeCVExecutor,
    private readonly endStepExecutor: EndStepExecutor,
    private readonly sendEmailExecutor: SendEmailExecutor // Add
  ) {}

  onModuleInit() {
    this.register(JourneyStepType.ANALYZE_CV, this.analyzeCVExecutor)
    this.register(JourneyStepType.END, this.endStepExecutor)
    this.register(JourneyStepType.SEND_EMAIL, this.sendEmailExecutor) // Add
  }
}
```

**File:** `apps/api/src/journeys/execution/execution.module.ts`

```typescript
@Module({
  providers: [
    // ... existing
    SendEmailExecutor, // Add
  ],
})
export class ExecutionModule {}
```

---

## Frontend Changes

### 4. Add Type Definitions

**File:** `apps/web/types/journey.ts`

```typescript
// Add to JourneyStepType
type JourneyStepType =
  | "ANALYZE_CV"
  | "AI_SCREEN_CALL"
  | "AI_SCREEN_VIDEO"
  | "HIRING_MANAGER_SCREEN"
  | "SEND_EMAIL" // Add
  | "END"

// Add config interface
interface SendEmailConfig {
  templateId?: string
  recipient?: "applicant" | "hiring_manager" | "custom"
  customEmail?: string
}

// Update StepConfig union
type StepConfig =
  | AnalyzeCVConfig
  | AIScreenCallConfig
  | SendEmailConfig // Add
  | EndStepConfig
```

### 5. Add UI Metadata

**File:** `apps/web/types/journey.ts`

```typescript
export const STEP_TYPE_META: Record<JourneyStepType, StepTypeMeta> = {
  // ... existing

  SEND_EMAIL: {
    label: "Send Email",
    description: "Send an email to applicant or team member",
    icon: EmailIcon,
    colorClass: "bg-purple-100 text-purple-700",
    borderClass: "border-l-purple-400",
  },
}

// Add default config
export function createDefaultStepConfig(type: JourneyStepType): StepConfig {
  switch (type) {
    // ... existing
    case "SEND_EMAIL":
      return {
        recipient: "applicant",
        templateId: undefined,
      }
  }
}
```

### 6. Create Configuration Component

**File:** `apps/web/components/ui-v3/molecules/step-config-send-email.tsx`

```typescript
interface SendEmailConfigProps {
  config: SendEmailConfig
  onUpdate: (config: SendEmailConfig) => void
}

export function SendEmailConfigComponent({
  config,
  onUpdate
}: SendEmailConfigProps) {
  const t = useTranslations()

  return (
    <div className="space-y-4">
      <FormField label={t("journeys.sendEmail.recipient")}>
        <Dropdown
          options={[
            { value: "applicant", label: "Applicant" },
            { value: "hiring_manager", label: "Hiring Manager" },
            { value: "custom", label: "Custom Email" }
          ]}
          value={config.recipient || "applicant"}
          onChange={(value) => onUpdate({ ...config, recipient: value })}
        />
      </FormField>

      {config.recipient === "custom" && (
        <FormField label={t("journeys.sendEmail.customEmail")}>
          <Input
            type="email"
            value={config.customEmail || ""}
            onChange={(e) => onUpdate({ ...config, customEmail: e.target.value })}
            placeholder="email@example.com"
          />
        </FormField>
      )}

      <FormField label={t("journeys.sendEmail.template")}>
        <TemplateDropdown
          value={config.templateId}
          onChange={(templateId) => onUpdate({ ...config, templateId })}
        />
      </FormField>
    </div>
  )
}
```

### 7. Register in Step Card

**File:** `apps/web/components/ui-v3/organisms/journey-builder/step-card.tsx`

```typescript
function StepConfiguration({ step, onUpdate }) {
  switch (step.type) {
    case "ANALYZE_CV":
      return <AnalyzeCVConfig config={step.config} onUpdate={onUpdate} />

    case "SEND_EMAIL":  // Add
      return <SendEmailConfigComponent config={step.config} onUpdate={onUpdate} />

    // ... other cases
  }
}
```

---

## Testing

1. **Backend unit tests:**
   - Test executor with mock dependencies
   - Test config validation
   - Test error handling

2. **Frontend tests:**
   - Test configuration component
   - Test form state updates

3. **Integration tests:**
   - Create journey with new step type
   - Execute journey end-to-end

---

## Checklist

- [ ] Add enum value to Prisma schema
- [ ] Run database migration
- [ ] Create executor class
- [ ] Register executor in registry
- [ ] Add to execution module providers
- [ ] Add frontend type definitions
- [ ] Add UI metadata (label, icon, colors)
- [ ] Add default config function
- [ ] Create configuration component
- [ ] Register in step card switch
- [ ] Add translations
- [ ] Write tests
