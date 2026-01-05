# Scheduler Feature Roadmap

This document outlines the current implementation status and future features for the interview scheduling system.

## Current Implementation Status

### Backend (API) - Implemented

#### Interviewer Pools Module

- [x] CRUD operations for interviewer pools
- [x] Pool member management (add, update, remove)
- [x] Selection mode algorithms:
  - [x] Round Robin - sequential assignment
  - [x] Load Balanced - assigns to least busy interviewer
  - [x] Random - random selection
  - [x] Manual - explicit selection required
- [x] Member capacity limits (max interviews per day/week)
- [x] Assignment tracking and history

#### Scheduling Module

- [x] Interview CRUD operations
- [x] Status management (pending, scheduled, rescheduled, completed, cancelled, no-show)
- [x] Participant management
- [x] Booking token generation
- [x] Public booking endpoints (for candidate self-scheduling)

#### Database Schema

- [x] `InterviewerPool` and `InterviewerPoolMember` models
- [x] `ScheduledInterview` and `InterviewParticipant` models
- [x] Required enums: `PoolSelectionMode`, `InterviewFormat`, `InterviewStatus`, `ParticipantStatus`

### Frontend (Web) - Implemented

#### Interviewer Pools UI

- [x] Pool list view with stats cards
- [x] Create pool form with member selection
- [x] Edit pool form
- [x] Pool detail view with:
  - [x] Member management (add/remove)
  - [x] Workload visualization
  - [x] Selection mode configuration
  - [x] Animated mode previews

#### Calendar Components

- [x] Multiple view modes (day, 3-day, week, month)
- [x] Interview event cards with color coding
- [x] Event popovers with action buttons
- [x] Interviewer filtering
- [x] Mini month navigation

#### Journey Builder Integration

- [x] Schedule Interview step type
- [x] Multi-interviewer slot configuration
- [x] Pool/specific user selection per slot

---

## Missing Features - Phase 1 (Core Functionality)

### Backend

#### 1. Real-time API Client Integration

**Priority: High**

The frontend currently uses mock data. Need to connect actual API calls:

```typescript
// Files to update:
// - apps/web/app/[locale]/dashboard/interviewers/client.tsx
// - apps/web/app/[locale]/dashboard/interviewers/[poolId]/client.tsx
// - apps/web/app/[locale]/dashboard/interviewers/new/client.tsx

// Replace mock data with:
const pools = await apiClient.getInterviewerPools(organizationId)
const pool = await apiClient.getInterviewerPool(organizationId, poolId)
```

#### 2. Availability Management

**Priority: High**

Interviewers need to set their available times:

```typescript
// New models needed in Prisma schema:
model InterviewerAvailability {
  id            String   @id @default(uuid())
  memberId      String
  member        InterviewerPoolMember @relation(...)
  dayOfWeek     Int      // 0-6 (Sunday-Saturday)
  startTime     String   // "09:00" in local time
  endTime       String   // "17:00" in local time
  timezone      String   // "America/New_York"
  isRecurring   Boolean  @default(true)
  effectiveFrom DateTime?
  effectiveTo   DateTime?
}

model InterviewerBlockedTime {
  id        String   @id @default(uuid())
  memberId  String
  startTime DateTime
  endTime   DateTime
  reason    String?
}
```

#### 3. Available Slot Generation

**Priority: High**

Algorithm to find available interview slots:

```typescript
// New service method:
async getAvailableSlots(
  poolId: string,
  duration: number,
  dateRange: { start: Date; end: Date },
  timezone: string
): Promise<AvailableSlot[]> {
  // 1. Get pool members and their availability windows
  // 2. Exclude blocked times and existing interviews
  // 3. Apply selection mode to prioritize slots
  // 4. Return sorted available slots
}
```

#### 4. Email Notifications

**Priority: High**

Interview-related email templates:

| Template                 | Trigger              | Recipients               |
| ------------------------ | -------------------- | ------------------------ |
| Interview Invitation     | Interview created    | Candidate                |
| Interview Scheduled      | Time confirmed       | Candidate + Interviewers |
| Interview Reminder (24h) | 24h before           | All participants         |
| Interview Reminder (1h)  | 1h before            | All participants         |
| Reschedule Request       | Reschedule initiated | Candidate                |
| Interview Cancelled      | Cancellation         | All participants         |
| Feedback Request         | Interview completed  | Interviewers             |

### Frontend

#### 5. Interview Scheduling Flow

**Priority: High**

New components needed:

```
components/ui-v3/organisms/
├── schedule-interview-modal.tsx      # Create new interview
├── interview-time-picker.tsx         # Select from available slots
├── reschedule-interview-modal.tsx    # Change interview time
└── cancel-interview-modal.tsx        # Cancel with reason
```

#### 6. Candidate Booking Portal

**Priority: High**

Public-facing booking page:

```
app/[locale]/book/
├── [token]/
│   ├── page.tsx          # Booking landing page
│   ├── slots/page.tsx    # Slot selection
│   └── confirm/page.tsx  # Confirmation
└── components/
    ├── slot-grid.tsx
    ├── timezone-selector.tsx
    └── booking-confirmation.tsx
```

---

## Missing Features - Phase 2 (Enhanced Experience)

### Backend

#### 7. Calendar Integration

**Priority: Medium**

Sync with external calendars:

```typescript
// New module: apps/api/src/calendar-integration/
// Providers:
// - Google Calendar (OAuth2)
// - Microsoft Outlook (OAuth2)

interface CalendarProvider {
  createEvent(interview: ScheduledInterview): Promise<string>
  updateEvent(eventId: string, interview: ScheduledInterview): Promise<void>
  deleteEvent(eventId: string): Promise<void>
  getFreeBusy(userId: string, range: DateRange): Promise<BusySlot[]>
}
```

#### 8. Video Conferencing Integration

**Priority: Medium**

Auto-generate meeting links:

- Google Meet integration
- Zoom integration
- Microsoft Teams integration

#### 9. Interviewer Preferences

**Priority: Medium**

```typescript
// New model:
model InterviewerPreferences {
  memberId              String @unique
  preferredInterviewTypes String[] // ["technical", "behavioral"]
  maxConsecutiveInterviews Int @default(3)
  bufferBetweenInterviews Int @default(15) // minutes
  preferredTimezone     String?
}
```

### Frontend

#### 10. Dashboard Widgets

**Priority: Medium**

```
components/ui-v3/organisms/
├── upcoming-interviews-widget.tsx    # Next 5 interviews
├── interviewer-workload-widget.tsx   # Team capacity overview
├── scheduling-metrics-widget.tsx     # Time-to-schedule, completion rate
└── interview-calendar-widget.tsx     # Mini calendar with interviews
```

#### 11. Interviewer Self-Service

**Priority: Medium**

Allow interviewers to:

- Set their own availability
- Block time off
- View their scheduled interviews
- Accept/decline interview requests

#### 12. Bulk Operations

**Priority: Low**

- Bulk reschedule (e.g., interviewer sick)
- Bulk cancel
- Bulk assign interviewers

---

## Missing Features - Phase 3 (Analytics & Optimization)

### Backend

#### 13. Analytics Service

**Priority: Low**

```typescript
interface SchedulingAnalytics {
  // Pool metrics
  getPoolUtilization(poolId: string, dateRange: DateRange): PoolUtilizationDto
  getInterviewerWorkload(poolId: string): InterviewerWorkloadDto[]

  // Scheduling metrics
  getAverageTimeToSchedule(organizationId: string): number
  getCompletionRate(organizationId: string): number
  getNoShowRate(organizationId: string): number

  // Candidate metrics
  getBookingConversionRate(organizationId: string): number
  getAverageReschedules(organizationId: string): number
}
```

#### 14. Smart Scheduling Suggestions

**Priority: Low**

AI-powered scheduling optimization:

- Suggest optimal interview times based on historical data
- Predict no-show probability
- Recommend interviewer assignments based on skills match

### Frontend

#### 15. Analytics Dashboard

**Priority: Low**

- Scheduling funnel visualization
- Interviewer performance metrics
- Time-to-hire impact analysis

#### 16. Mobile Responsive Booking

**Priority: Medium**

Ensure booking flow works well on mobile devices.

---

## Technical Debt & Improvements

### Code Quality

- [ ] Add unit tests for scheduling service
- [ ] Add unit tests for pool selection algorithms
- [ ] Add E2E tests for booking flow
- [ ] Add integration tests for calendar sync

### Performance

- [ ] Add caching for available slots
- [ ] Optimize slot generation algorithm
- [ ] Add database indexes for scheduling queries

### Security

- [ ] Rate limit booking endpoints
- [ ] Add booking token expiration
- [ ] Audit log for scheduling actions

---

## API Endpoints Status

### Interviewer Pools (`/organizations/:orgId/interviewer-pools`)

| Method | Endpoint                     | Status      | Frontend Integration |
| ------ | ---------------------------- | ----------- | -------------------- |
| GET    | `/`                          | Implemented | Mock data            |
| POST   | `/`                          | Implemented | Mock data            |
| GET    | `/:poolId`                   | Implemented | Mock data            |
| PATCH  | `/:poolId`                   | Implemented | Mock data            |
| DELETE | `/:poolId`                   | Implemented | Mock data            |
| POST   | `/:poolId/members`           | Implemented | Mock data            |
| POST   | `/:poolId/members/single`    | Implemented | Not used             |
| PATCH  | `/:poolId/members/:memberId` | Implemented | Mock data            |
| DELETE | `/:poolId/members/:userId`   | Implemented | Mock data            |
| POST   | `/:poolId/select`            | Implemented | Not used             |
| POST   | `/:poolId/select/:userId`    | Implemented | Not used             |

### Scheduling (`/organizations/:orgId/interviews`)

| Method | Endpoint                   | Status      | Frontend Integration |
| ------ | -------------------------- | ----------- | -------------------- |
| POST   | `/`                        | Implemented | Not used             |
| GET    | `/`                        | Implemented | Not used             |
| GET    | `/upcoming`                | Implemented | Not used             |
| GET    | `/:interviewId`            | Implemented | Not used             |
| POST   | `/:interviewId/schedule`   | Implemented | Not used             |
| POST   | `/:interviewId/reschedule` | Implemented | Not used             |
| POST   | `/:interviewId/cancel`     | Implemented | Not used             |
| POST   | `/:interviewId/complete`   | Implemented | Not used             |
| POST   | `/:interviewId/no-show`    | Implemented | Not used             |
| DELETE | `/:interviewId`            | Implemented | Not used             |

### Public Booking (`/book`)

| Method | Endpoint  | Status      | Frontend Integration |
| ------ | --------- | ----------- | -------------------- |
| GET    | `/:token` | Implemented | Not implemented      |
| POST   | `/:token` | Implemented | Not implemented      |

---

## Migration Path

### Phase 1 (2-3 weeks)

1. Connect frontend to real API endpoints
2. Implement availability management
3. Build slot generation algorithm
4. Create email notification templates

### Phase 2 (3-4 weeks)

1. Build candidate booking portal
2. Add calendar integration (Google first)
3. Create dashboard widgets
4. Implement interviewer self-service

### Phase 3 (2-3 weeks)

1. Add analytics and reporting
2. Implement smart scheduling suggestions
3. Performance optimization
4. Mobile optimization

---

## Related Files

### Backend

- `apps/api/src/interviewer-pools/` - Pool management
- `apps/api/src/scheduling/` - Interview scheduling
- `apps/api/prisma/schema.prisma` - Database schema

### Frontend

- `apps/web/app/[locale]/dashboard/interviewers/` - Pool UI
- `apps/web/components/ui-v3/organisms/interview-calendar/` - Calendar components
- `apps/web/components/ui-v3/organisms/journey-builder/` - Journey integration
- `apps/web/types/interview-template.ts` - Type definitions

### Documentation

- `docs/scheduler-feature-spec.md` - Original feature specification
- `docs/scheduler-requirements.md` - Requirements document
