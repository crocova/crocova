# Crocova Smart Scheduler - Feature Specification

## Design Philosophy

The Smart Scheduler is **not a separate feature** - it's a natural extension of the Journey system. Scheduling happens within journey steps, visible on the kanban board, using the same patterns as email templates.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SCHEDULER = JOURNEY STEPS + TEMPLATES                    │
│                                                                             │
│   ┌─────────────┐     ┌─────────────┐     ┌─────────────┐                  │
│   │  ANALYZE_CV │ ──▶ │  SCHEDULE_  │ ──▶ │   PANEL_    │ ──▶ END         │
│   │             │     │  INTERVIEW  │     │  INTERVIEW  │                  │
│   └─────────────┘     └─────────────┘     └─────────────┘                  │
│         │                   │                   │                          │
│         ▼                   ▼                   ▼                          │
│   ┌───────────┐       ┌───────────┐       ┌───────────┐                   │
│   │  Kanban   │       │  Kanban   │       │  Kanban   │                   │
│   │  Column   │       │  Column   │       │  Column   │                   │
│   └───────────┘       └───────────┘       └───────────┘                   │
│                                                                             │
│   "From executor to editor - schedule interviews in one click"              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Core Concept: Scheduling as Journey Steps

### New Step Types

| Step Type            | Purpose                             | Kanban Card Shows                                      |
| -------------------- | ----------------------------------- | ------------------------------------------------------ |
| `SCHEDULE_INTERVIEW` | 1:1 interviews with self-scheduling | Calendar icon + scheduled time or "Awaiting selection" |
| `PANEL_INTERVIEW`    | Multi-interviewer coordination      | Multiple avatars + proposed/confirmed times            |

### How It Works

```
┌───────────────┐     ┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│   Candidate   │     │    System     │     │   Candidate   │     │    System     │
│ reaches step  │ ──▶ │ sends booking │ ──▶ │   picks a     │ ──▶ │   confirms    │
│   in kanban   │     │     link      │     │   time slot   │     │   & notifies  │
└───────────────┘     └───────────────┘     └───────────────┘     └───────────────┘
                            │                                            │
                            ▼                                            ▼
                   Card shows "Awaiting"                        Card shows scheduled
                   with calendar icon                           time + interviewer
```

---

## Feature 1: Interview Templates (Like Email Templates)

### Concept

Database-backed templates with full CRUD, variable support, and usage tracking. Exactly like email templates but for interviews.

### Template Structure

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 📋 INTERVIEW TEMPLATE                                           [Publish]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  BASIC INFO                           VARIABLE PALETTE                      │
│  ══════════                           ════════════════                      │
│                                                                             │
│  Name: [Technical Screen        ]     ┌─────────────────────────────────┐  │
│                                       │ 👤 CANDIDATE                    │  │
│  Category: [Technical ▼]              │                                 │  │
│                                       │ {{candidateName}}               │  │
│  Duration: [45 min ▼]                 │ {{candidateEmail}}              │  │
│                                       │                                 │  │
│  Format: [Video Call ▼]               │ 💼 JOB                          │  │
│                                       │                                 │  │
│  ─────────────────────────────────    │ {{jobTitle}}                    │  │
│                                       │ {{jobDepartment}}               │  │
│  CALENDAR EVENT                       │                                 │  │
│  ══════════════                       │ 👤 INTERVIEWER                  │  │
│                                       │                                 │  │
│  Title:                               │ {{interviewerName}}             │  │
│  [{{jobTitle}} Interview - {{cand...] │ {{interviewerTitle}}            │  │
│                                       │                                 │  │
│  Description:                         │ 🏢 ORGANIZATION                 │  │
│  [Interview for {{jobTitle}} at...  ] │                                 │  │
│                                       │ {{organizationName}}            │  │
│  ─────────────────────────────────    └─────────────────────────────────┘  │
│                                                                             │
│  INTERVIEW AGENDA                                                           │
│  ════════════════                                                           │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ ## Introduction (5 min)                                             │   │
│  │ - Welcome and introductions                                         │   │
│  │ - Overview of the interview process                                 │   │
│  │                                                                     │   │
│  │ ## Technical Discussion (30 min)                                    │   │
│  │ - System design questions                                           │   │
│  │ - Problem-solving scenarios                                         │   │
│  │                                                                     │   │
│  │ ## Q&A (10 min)                                                     │   │
│  │ - Candidate questions                                               │   │
│  │ - Next steps                                                        │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  LINKED EMAIL TEMPLATES                                                     │
│  ══════════════════════                                                     │
│                                                                             │
│  Confirmation: [Interview Scheduled - Confirmation ▼]                       │
│  Reminder:     [Interview Tomorrow - Reminder ▼]                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Template Categories

- **Technical** - System design, coding, architecture
- **Behavioral** - Situational, STAR format
- **Cultural Fit** - Values, team fit
- **Executive** - Leadership, strategy
- **Panel** - Multi-interviewer sessions
- **Screening** - Initial phone/video screens
- **Final Round** - Offer discussions

---

## Feature 2: Journey Step Configuration

### SCHEDULE_INTERVIEW Step Config UI

When adding a scheduling step to a journey:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ⚙️ SCHEDULE INTERVIEW STEP                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  INTERVIEW TEMPLATE                                                         │
│  ══════════════════                                                         │
│                                                                             │
│  [Technical Screen (45 min) ▼]                                              │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Preview: Technical Screen                                           │   │
│  │ Duration: 45 min │ Format: Video Call                               │   │
│  │ Agenda: Introduction → Technical Discussion → Q&A                   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  INTERVIEWER SELECTION                                                      │
│  ═════════════════════                                                      │
│                                                                             │
│  ○ Specific Person                                                          │
│    [Select interviewer...]                                                  │
│                                                                             │
│  ● From Pool (Recommended)                                                  │
│    [Engineering Interviewers ▼]                                             │
│                                                                             │
│    Selection Mode: [Take Turns ▼]                                           │
│    ├─ Take Turns - Each interviewer gets assigned in order (1→2→3→1...)    │
│    ├─ Least Busy - Assigns to whoever has fewer interviews this week       │
│    └─ Random - Picks any available interviewer randomly                     │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  CANDIDATE BOOKING                                                          │
│  ═════════════════                                                          │
│                                                                             │
│  ☑ Enable self-scheduling (candidate picks time)                            │
│                                                                             │
│    Scheduling window: [14 days ▼]                                           │
│    Buffer between interviews: [15 min ▼]                                    │
│                                                                             │
│  ☑ Allow reschedule                                                         │
│    Max reschedules: [2 ▼]                                                   │
│    Deadline before interview: [24 hours ▼]                                  │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  REMINDERS                                                                  │
│  ═════════                                                                  │
│                                                                             │
│  ☑ 48 hours before                                                          │
│  ☑ 24 hours before                                                          │
│  ☑ 2 hours before                                                           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Feature 3: Candidate Self-Scheduling Portal

### Booking Page (Public URL)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                         🏢 ACME CORP                                        │
│                                                                             │
│              Schedule Your Technical Interview                              │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  Hi Sarah! Please select a time for your 45-minute technical               │
│  interview with our engineering team.                                       │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                                                                     │   │
│  │     ◀  JANUARY 2025  ▶                                              │   │
│  │                                                                     │   │
│  │     Mo   Tu   We   Th   Fr                                          │   │
│  │                                                                     │   │
│  │     13   14   15   16   17                                          │   │
│  │     ●    ●    ●    ●    ○                                           │   │
│  │                                                                     │   │
│  │     20   21   22   23   24                                          │   │
│  │     ●    ●    ●    ●    ○                                           │   │
│  │                                                                     │   │
│  │     ● = slots available  ○ = no slots                               │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  WEDNESDAY, JANUARY 15                                                      │
│                                                                             │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐               │
│  │  9:00 AM  │  │ 10:00 AM  │  │  2:00 PM  │  │  3:30 PM  │               │
│  └───────────┘  └───────────┘  └───────────┘  └───────────┘               │
│                                                                             │
│  ┌───────────┐                                                              │
│  │  4:30 PM  │  ← Selected                                                  │
│  └───────────┘                                                              │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  🕐 Your timezone: Pacific Time (PT)  [Change]                              │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     [Confirm 4:30 PM on Jan 15]                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Confirmation Page

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                         🏢 ACME CORP                                        │
│                                                                             │
│                    ✅ Interview Confirmed!                                  │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                                                                     │   │
│  │  📅  Wednesday, January 15, 2025                                    │   │
│  │  🕐  4:30 PM - 5:15 PM (Pacific Time)                               │   │
│  │  📍  Video Call (Google Meet)                                       │   │
│  │                                                                     │   │
│  │  ─────────────────────────────────────────────────────────────────  │   │
│  │                                                                     │   │
│  │  👤 Your Interviewer                                                │   │
│  │                                                                     │   │
│  │  [Avatar]  John Smith                                               │   │
│  │            Staff Engineer                                           │   │
│  │            Joined ACME 3 years ago                                  │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐                                  │
│  │ Add to Calendar │  │ Join Video Call │  ← appears 15 min before         │
│  │   📅 Google     │  │   (not yet)     │                                  │
│  │   📅 Outlook    │  │                 │                                  │
│  │   📅 Apple      │  │                 │                                  │
│  └─────────────────┘  └─────────────────┘                                  │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  📚 PREPARE FOR YOUR INTERVIEW                                              │
│                                                                             │
│  ┌─────────────────────┐  ┌─────────────────────┐                          │
│  │ 📖 Interview Agenda │  │ 🏢 About ACME       │                          │
│  │ What to expect      │  │ Company overview    │                          │
│  └─────────────────────┘  └─────────────────────┘                          │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  Need to change your time?                                                  │
│  [Reschedule Interview]  [Cancel Interview]                                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Feature 4: Interviewer Profiles (User Extension)

### Profile Settings Page

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 👤 INTERVIEWER SETTINGS                                        [Save]      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  AVAILABILITY                                                               │
│  ════════════                                                               │
│                                                                             │
│  ☑ Available for interviews                                                 │
│                                                                             │
│  Working Hours:                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │       │ Mon │ Tue │ Wed │ Thu │ Fri │                               │   │
│  │ 9 AM  │ ███ │ ███ │ ███ │ ███ │ ███ │                               │   │
│  │ 10 AM │ ███ │ ███ │ ███ │ ███ │ ███ │                               │   │
│  │ 11 AM │ ███ │ ███ │ ███ │ ███ │ ███ │                               │   │
│  │ 12 PM │ ░░░ │ ░░░ │ ░░░ │ ░░░ │ ░░░ │  ← Lunch blocked              │   │
│  │ 1 PM  │ ███ │ ███ │ ███ │ ███ │ ░░░ │                               │   │
│  │ 2 PM  │ ███ │ ███ │ ███ │ ███ │ ░░░ │                               │   │
│  │ 3 PM  │ ███ │ ███ │ ███ │ ███ │ ░░░ │                               │   │
│  │ 4 PM  │ ███ │ ███ │ ███ │ ███ │ ░░░ │  ← Friday PM off              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Limits:                                                                    │
│  Max interviews per day:  [3 ▼]                                             │
│  Max interviews per week: [10 ▼]                                            │
│  Buffer between:          [15 min ▼]                                        │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  EXPERTISE                                                                  │
│  ═════════                                                                  │
│                                                                             │
│  Interview Types: [Technical ✕] [System Design ✕] [+ Add]                   │
│                                                                             │
│  Skills:          [Python ✕] [Go ✕] [Distributed Systems ✕] [+ Add]        │
│                                                                             │
│  Languages:       [English ✕] [Spanish ✕] [+ Add]                           │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  CALENDAR CONNECTION                                                        │
│  ═══════════════════                                                        │
│                                                                             │
│  ✅ Google Calendar connected (john@acme.com)  [Disconnect]                 │
│  ○  Outlook Calendar  [Connect]                                             │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  THIS WEEK                                                                  │
│  ═════════                                                                  │
│                                                                             │
│  Interviews scheduled: 4 / 10                                               │
│  ████████░░░░░░░░░░░░ 40%                                                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Feature 5: Kanban Integration

### Scheduling Step Column

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 📅 SCHEDULING COMMAND CENTER                                    [Settings] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─ ANALYZE CV ─┐  ┌─ PHONE SCREEN ─┐  ┌─ TECHNICAL ─┐  ┌─ COMPLETED ─┐   │
│  │              │  │                │  │             │  │             │   │
│  │  Sarah C.    │  │  Mike J.       │  │  Alex R.    │  │  Emma W.    │   │
│  │  ⭐ 92%      │  │  📅 Tomorrow   │  │  ⏳ Awaiting │  │  ✅ Hired   │   │
│  │  [Approve]   │  │     2:00 PM    │  │    booking  │  │             │   │
│  │              │  │                │  │             │  │             │   │
│  │  David K.    │  │  Lisa T.       │  │             │  │  James L.   │   │
│  │  ⭐ 88%      │  │  📅 Jan 20     │  │             │  │  ✅ Hired   │   │
│  │  [Review]    │  │     10:00 AM   │  │             │  │             │   │
│  │              │  │                │  │             │  │             │   │
│  │              │  │  Tom H.        │  │             │  │             │   │
│  │              │  │  ⚠️ Conflict   │  │             │  │             │   │
│  │              │  │  [Resolve]     │  │             │  │             │   │
│  │              │  │                │  │             │  │             │   │
│  └──────────────┘  └────────────────┘  └─────────────┘  └─────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Application Card States for Scheduling Steps

```
┌──────────────────────────┐   ┌──────────────────────────┐
│ ⏳ AWAITING BOOKING      │   │ 📅 SCHEDULED             │
│                          │   │                          │
│ Sarah Chen               │   │ Mike Johnson             │
│ Sr Engineer              │   │ Product Manager          │
│                          │   │                          │
│ 📧 Link sent 2h ago      │   │ Tomorrow at 2:00 PM      │
│                          │   │ 👤 John Smith            │
│ [Resend Link] [Book For] │   │                          │
└──────────────────────────┘   │ [View] [Reschedule]      │
                               └──────────────────────────┘

┌──────────────────────────┐   ┌──────────────────────────┐
│ ⚠️ CONFLICT              │   │ ✅ COMPLETED             │
│                          │   │                          │
│ Tom Harris               │   │ Emma Wilson              │
│ Designer                 │   │ Data Scientist           │
│                          │   │                          │
│ Interviewer declined     │   │ Jan 15 at 3:00 PM        │
│ Need replacement         │   │ Duration: 47 min         │
│                          │   │                          │
│ [Find Alternative]       │   │ [View Feedback]          │
└──────────────────────────┘   └──────────────────────────┘
```

---

## Feature 6: Interviewer Pools

### Pool Management UI (✅ IMPLEMENTED)

The pools page supports **List** and **Cards** views with a toggle (list is default).

**List View (Default):**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 👥 INTERVIEWER POOLS                                        [+ New Pool]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                          [≡ List] [⊞ Cards]│
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ Name          │ Mode        │ Members │ Available │ Interviews │ ...  │ │
│  ├───────────────────────────────────────────────────────────────────────┤ │
│  │ Engineering   │ ↻ Take Turns│    8    │     6     │     23     │ ...  │ │
│  │ Design Team   │ ⚖ Least Busy│    5    │     4     │     12     │ ...  │ │
│  │ Leadership    │ 🎲 Random   │    3    │     3     │      8     │ ...  │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Cards View:**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 👥 INTERVIEWER POOLS                                        [+ New Pool]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                          [≡ List] [⊞ Cards]│
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │ + Create New     │  │ E  Engineering   │  │ D  Design Team   │          │
│  │                  │  │    ↻ Take Turns  │  │    ⚖ Least Busy  │          │
│  │                  │  │                  │  │                  │          │
│  │                  │  │  8 members       │  │  5 members       │          │
│  │                  │  │  6 available     │  │  4 available     │          │
│  │                  │  │                  │  │                  │          │
│  │                  │  │  23 interviews   │  │  12 interviews   │          │
│  │                  │  │  this month      │  │  this month      │          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Pool Creation Form (✅ IMPLEMENTED)

Members can be added during pool creation with a searchable multi-select:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 📋 CREATE NEW POOL                                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Pool Name *                                                                │
│  [Engineering Interviewers                    ]                             │
│                                                                             │
│  Description                                                                │
│  [Senior engineers who conduct technical...   ]                             │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  Selection Mode *                                                           │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │   ↻ Take Turns  │  │  ⚖ Least Busy  │  │   🎲 Random     │             │
│  │                 │  │                 │  │                 │             │
│  │  [👤→👤→👤→...]  │  │ [load bars]     │  │ [shuffle anim]  │             │
│  │  ✓ Selected     │  │                 │  │                 │             │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘             │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  Members                                                                    │
│  Add team members who will conduct interviews                               │
│                                                                             │
│  [🔍 Search members...                                               ▼]    │
│                                                                             │
│  Selected (3):                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 👤 Sarah Chen          Staff Engineer                          [×] │   │
│  │ 👤 Mike Johnson        Senior Developer                        [×] │   │
│  │ 👤 Lisa Park           Tech Lead                               [×] │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  💡 You can add members later                                               │
│                                                                             │
│                                        [Cancel]  [Create Pool]              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Selection Mode Cards with Animated Previews (✅ IMPLEMENTED)

Each selection mode card shows an animated visual preview:

- **Take Turns**: Avatars cycling in order (1→2→3→1...)
- **Least Busy**: Avatars with workload bars, lowest gets selected
- **Random**: Avatars shuffling with random selection animation
- **Manual**: Static avatars with cursor pointer indicator

### Pool Detail Page (✅ IMPLEMENTED)

Two-column layout with stats, members, and calendar:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ← Back                                                                      │
│                                                                             │
│ Engineering Interviewers                                    [Edit]          │
│ Pool for technical interviews                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─ STATS + MEMBERS ──┐   ┌─ CALENDAR (Week View) ────────────────────────┐│
│  │                    │   │                                               ││
│  │  ┌────┬────┬────┐  │   │  ◀  January 2025  ▶    [Day][3Day][Week][Mo] ││
│  │  │ 8  │ 6  │ 12 │  │   │                                               ││
│  │  │mbrs│avl │wk  │  │   │  Mon    Tue    Wed    Thu    Fri    Sat  Sun ││
│  │  └────┴────┴────┘  │   │  ┌────┬─────┬─────┬─────┬─────┬─────┬─────┐  ││
│  │                    │   │  │    │     │ ███ │     │ ███ │     │     │  ││
│  │  ────────────────  │   │  │    │ ███ │     │ ███ │     │     │     │  ││
│  │                    │   │  │    │     │     │ ███ │     │     │     │  ││
│  │  Members (8) [All] │   │  └────┴─────┴─────┴─────┴─────┴─────┴─────┘  ││
│  │                    │   │                                               ││
│  │  ● Sarah Chen      │   │  ███ = Interview blocks (color-coded by      ││
│  │    ████████░░ 8/10 │   │        interviewer, click to see details)    ││
│  │                    │   │                                               ││
│  │  ● Mike Johnson    │   │  Click interview → Popover with:             ││
│  │    ███░░░░░░░ 3/10 │   │  - Candidate info                            ││
│  │                    │   │  - Time & format                             ││
│  │  ○ Lisa Park       │   │  - Actions: Edit, Reschedule, Cancel         ││
│  │    ██████░░░░ 6/10 │   │                                               ││
│  │    (unavailable)   │   │                                               ││
│  │                    │   │                                               ││
│  └────────────────────┘   └───────────────────────────────────────────────┘│
│                                                                             │
│  ● = available (green dot)   ○ = unavailable (gray)                        │
│  Progress bar color: green < 70%, yellow 70-90%, red > 90% workload        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Member Row Features:**

- Color-coded dot matches calendar event color for that interviewer
- Click row to toggle visibility in calendar (filter by interviewer)
- Workload bar shows current/max interviews per week
- Settings button opens member configuration modal

**Calendar Features:**

- View modes: Day, 3-Day, Week (default), Month
- Interview blocks color-coded by interviewer
- Click interview for Google Calendar-style popover
- Filter by clicking member rows or "All" toggle

### Pool Edit Page (✅ IMPLEMENTED)

Separate edit page with same form layout as create:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ← Back                                                                      │
│                                                                             │
│ Edit Pool                                                                   │
│ Update pool settings and members                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                                                                     │   │
│  │  Pool Name *                                                        │   │
│  │  [Engineering Interviewers                    ]                     │   │
│  │                                                                     │   │
│  │  Description                                                        │   │
│  │  [Senior engineers who conduct technical...   ]                     │   │
│  │                                                                     │   │
│  │  ─────────────────────────────────────────────────────────────────  │   │
│  │                                                                     │   │
│  │  Selection Mode                                                     │   │
│  │  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐       │   │
│  │  │   ↻ Take Turns  │ │  ⚖ Least Busy  │ │   🎲 Random     │       │   │
│  │  │   ✓ Selected    │ │                 │ │                 │       │   │
│  │  └─────────────────┘ └─────────────────┘ └─────────────────┘       │   │
│  │                                                                     │   │
│  │  ─────────────────────────────────────────────────────────────────  │   │
│  │                                                                     │   │
│  │  Members                                                            │   │
│  │  [🔍 Search members...                                         ▼]  │   │
│  │                                                                     │   │
│  │  Selected (3):                                                      │   │
│  │  ┌─────────────────────────────────────────────────────────────┐   │   │
│  │  │ 👤 Sarah Chen          Staff Engineer                  [×]  │   │   │
│  │  │ 👤 Mike Johnson        Senior Developer                [×]  │   │   │
│  │  │ 👤 Lisa Park           Tech Lead                       [×]  │   │   │
│  │  └─────────────────────────────────────────────────────────────┘   │   │
│  │                                                                     │   │
│  │                                        [Cancel]  [Save Changes]     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Edit Flow:**

- Navigate from detail page via Edit button
- Same form layout as create page
- Members can be added/removed (same as create)
- Cancel returns to detail page via browser history
- Save updates pool and redirects to detail page

---

## Feature 7: Interview Calendar Component (✅ IMPLEMENTED)

### CalendarCompact - Multi-View Interview Calendar

Embedded calendar component for viewing and managing scheduled interviews:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ◀ ▶  Today   January 13 - 19, 2025          [Day] [3Day] [Week] [Month]   │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│        │ Mon 13  │ Tue 14  │ Wed 15  │ Thu 16  │ Fri 17  │ Sat 18  │ Sun │
│────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────│
│  8 AM  │         │         │         │         │         │         │     │
│────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────│
│  9 AM  │ ███████ │         │         │         │ ███████ │         │     │
│        │ Sarah   │         │         │         │ Mike    │         │     │
│────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────│
│ 10 AM  │         │ ███████ │         │ ███████ │         │         │     │
│        │         │ Lisa    │         │ Sarah   │         │         │     │
│────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────────┼─────│
│ 11 AM  │         │         │ ███████ │         │         │         │     │
│        │         │         │ Mike    │         │         │         │     │
└─────────────────────────────────────────────────────────────────────────────┘
```

### View Modes

| View  | Description                         | Best For                    |
| ----- | ----------------------------------- | --------------------------- |
| Day   | Single day, hourly breakdown        | Detailed scheduling         |
| 3-Day | Three consecutive days              | Short-term planning         |
| Week  | Full week with all hours (default)  | Weekly overview             |
| Month | Mini month calendar with event dots | Long-term capacity planning |

### Event Popover (Google Calendar Style)

Click any interview block to see details:

```
┌─────────────────────────────────────────┐
│  Technical Interview                  ✕ │
├─────────────────────────────────────────┤
│                                         │
│  📅  Monday, Jan 13                     │
│  🕐  9:00 AM - 9:45 AM (45 min)         │
│  📍  Video Call (Google Meet)           │
│                                         │
│  ─────────────────────────────────────  │
│                                         │
│  👤 Interviewer: Sarah Chen             │
│  📋 Candidate: John Doe                 │
│      john.doe@email.com                 │
│  💼 Position: Senior Engineer           │
│  📝 Type: Technical Screen              │
│                                         │
│  ─────────────────────────────────────  │
│                                         │
│  [✏️ Edit] [🔄 Reschedule] [🗑️ Cancel]  │
│                                         │
└─────────────────────────────────────────┘
```

### Color Coding

- Each interviewer has a unique color (6+ colors available)
- Colors persist across all views
- Member row dot in sidebar matches calendar event color
- Helps quickly identify interviewer workload distribution

### Filtering

- Click member row in sidebar to toggle visibility
- "All" button shows/hides all interviewers
- Filter state persists during navigation
- Real-time update of visible events

---

## Feature 8: Conflict Resolution

### Conflict Detection Card

When a conflict is detected, the kanban card shows:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ⚠️ SCHEDULING CONFLICT                                         [Dismiss]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Tom Harris's interview has a conflict                                      │
│  John Smith declined: "Client meeting conflict"                             │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  🤖 SUGGESTED SOLUTIONS                                                     │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ ⭐ RECOMMENDED: Replace Interviewer                                 │   │
│  │                                                                     │   │
│  │ 👤 Maria Garcia                                                     │   │
│  │    ✅ Available at same time                                        │   │
│  │    ✅ 95% skill match                                               │   │
│  │    📊 Load: 3/10 this week                                          │   │
│  │                                                                     │   │
│  │    [Select Maria]                                                   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Reschedule Interview                                                │   │
│  │ Find new time with original interviewer                             │   │
│  │ Next available: Jan 17 at 10:00 AM                                  │   │
│  │                                                                     │   │
│  │    [Reschedule]                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema Summary

### New Models

| Model                   | Purpose                                      |
| ----------------------- | -------------------------------------------- |
| `InterviewTemplate`     | Template for interviews (like EmailTemplate) |
| `ScheduledInterview`    | Actual scheduled interview instance          |
| `InterviewParticipant`  | Interviewers assigned to an interview        |
| `InterviewerProfile`    | User extension for scheduling preferences    |
| `InterviewerPool`       | Groups of interviewers for auto-selection    |
| `InterviewerPoolMember` | Pool membership with assignment tracking     |

### New Enums

| Enum                        | Values                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------- |
| `JourneyStepType`           | + `SCHEDULE_INTERVIEW`, `PANEL_INTERVIEW` (deprecate `HIRING_MANAGER_SCREEN`)         |
| `InterviewTemplateCategory` | TECHNICAL, BEHAVIORAL, CULTURAL_FIT, EXECUTIVE, PANEL, SCREENING, FINAL_ROUND, CUSTOM |
| `InterviewStatus`           | PENDING_SCHEDULING, SCHEDULED, RESCHEDULED, CANCELLED, COMPLETED, NO_SHOW             |
| `ParticipantStatus`         | PENDING, ACCEPTED, DECLINED, TENTATIVE                                                |
| `PoolSelectionMode`         | ROUND_ROBIN (Take Turns), LOAD_BALANCED (Least Busy), RANDOM                          |

---

## Event Architecture

### New Events (Following existing pattern)

| Event                        | Triggered When                 | Listeners                                          |
| ---------------------------- | ------------------------------ | -------------------------------------------------- |
| `InterviewSlotsOfferedEvent` | Booking link sent to candidate | NotificationDispatchListener                       |
| `InterviewScheduledEvent`    | Candidate confirms time        | NotificationDispatchListener, CalendarSyncListener |
| `InterviewRescheduledEvent`  | Time changed                   | NotificationDispatchListener, CalendarSyncListener |
| `InterviewCancelledEvent`    | Interview cancelled            | NotificationDispatchListener, CalendarSyncListener |
| `InterviewCompletedEvent`    | Interview marked done          | StepProgressionListener                            |
| `ParticipantDeclinedEvent`   | Interviewer declines           | ConflictResolutionListener                         |
| `InterviewReminderDueEvent`  | Reminder time reached          | ReminderDispatchListener                           |

---

## Key Design Decisions

- **Calendar**: Google Calendar only for Phase 1 (Outlook in Phase 3)
- **Scope**: Include BOTH 1:1 and panel interviews from the start
- **Migration**: SCHEDULE_INTERVIEW **replaces** HIRING_MANAGER_SCREEN step type

---

## Implementation Phases

### Phase 1: Foundation + Core

```
┌─────────────────────────────────────────────────────────────────┐
│  ✅ Database schema (all new models)                            │
│  ✅ Interview Template CRUD (backend + frontend)                │
│  ✅ InterviewerProfile model and settings UI                    │
│  ✅ Google Calendar integration (OAuth + API)                   │
│  ✅ SCHEDULE_INTERVIEW step type (replaces HIRING_MANAGER)      │
│  ✅ PANEL_INTERVIEW step type                                   │
│  ✅ Candidate self-scheduling portal                            │
│  ✅ Kanban card states for scheduling steps                     │
└─────────────────────────────────────────────────────────────────┘
```

### Phase 2: Advanced Scheduling

```
┌─────────────────────────────────────────────────────────────────┐
│  ✅ Interviewer pools with selection modes (FULLY IMPLEMENTED)  │
│     - List/Cards view toggle (list default)                     │
│     - Pool CRUD with animated selection mode cards              │
│     - Member selection during pool creation AND editing         │
│     - Pool detail page with stats, members, calendar            │
│     - Member workload visualization (progress bars)             │
│     - Calendar filtering by interviewer                         │
│  ✅ Interview Calendar Component (IMPLEMENTED)                  │
│     - Day/3-Day/Week/Month views                                │
│     - Color-coded interviews by interviewer                     │
│     - Google Calendar-style event popover                       │
│     - Filter by interviewer selection                           │
│  ⏳ Smart interviewer matching                                  │
│  ⏳ Conflict detection and resolution                           │
│  ⏳ Reschedule handling                                         │
│  ⏳ Confirmation and reminder emails                            │
└─────────────────────────────────────────────────────────────────┘
```

### Phase 3: Polish

```
┌─────────────────────────────────────────────────────────────────┐
│  ✅ Outlook calendar integration                                │
│  ✅ Decline pattern analytics                                   │
│  ✅ Scheduling dashboard/insights                               │
│  ✅ Mobile-responsive candidate portal                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## Critical Files to Modify

### Backend (apps/api)

| File                                       | Changes                                         |
| ------------------------------------------ | ----------------------------------------------- |
| `prisma/schema.prisma`                     | Add all new models and enums                    |
| `src/journeys/types/journey-step.types.ts` | Add SCHEDULE_INTERVIEW, PANEL_INTERVIEW         |
| `src/journeys/execution/executors/`        | Add schedule-interview.executor.ts              |
| `src/scheduling/`                          | New module: services, controllers, repositories |
| `src/integrations/calendar/`               | New module: Google/Outlook providers            |

### Frontend (apps/web)

| File                                                  | Changes                                    | Status |
| ----------------------------------------------------- | ------------------------------------------ | ------ |
| `types/interview-template.ts`                         | Pool types, mock data, form state          | ✅     |
| `app/[locale]/dashboard/interviewers/`                | Pool list page with list/cards toggle      | ✅     |
| `app/[locale]/dashboard/interviewers/new/`            | Create pool with member selection          | ✅     |
| `app/[locale]/dashboard/interviewers/[poolId]/`       | Pool detail page with calendar             | ✅     |
| `app/[locale]/dashboard/interviewers/[poolId]/edit/`  | Pool edit page with member management      | ✅     |
| `components/ui-v3/molecules/interviewer-pool-table`   | Table view for pools list                  | ✅     |
| `components/ui-v3/molecules/pool-member-selector`     | Member multi-select component              | ✅     |
| `components/ui-v3/templates/interviewer-pool-*`       | List, detail, and form templates           | ✅     |
| `components/ui-v3/organisms/interview-calendar/`      | Calendar compact with day/week/month views | ✅     |
| `components/ui-v3/organisms/pool-stats-card`          | Stats row component                        | ✅     |
| `components/ui-v3/organisms/pool-edit-card`           | Inline edit card component                 | ✅     |
| `components/ui-v3/atoms/icons/interviewers-icon`      | Calendar + user icon for sidebar           | ✅     |
| `types/journey.ts`                                    | Add ScheduleInterviewConfig types          | ⏳     |
| `components/ui-v3/organisms/interview-template-form/` | New: template editor                       | ⏳     |
| `components/ui-v3/molecules/application-card.tsx`     | Add scheduling states                      | ⏳     |
| `app/[locale]/schedule/[token]/`                      | New: candidate booking portal              | ⏳     |
| `app/[locale]/interview/[token]/`                     | New: confirmation page                     | ⏳     |
| `app/[locale]/dashboard/interview-templates/`         | New: template management pages             | ⏳     |
| `app/[locale]/dashboard/settings/interviewer/`        | New: interviewer profile settings          | ⏳     |

---

## Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│              SMART SCHEDULER = NATIVE JOURNEY INTEGRATION                   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                                                                     │   │
│  │   INTERVIEW TEMPLATES  → Like email templates, database-backed     │   │
│  │                                                                     │   │
│  │   SCHEDULE STEPS       → New journey step types on kanban          │   │
│  │                                                                     │   │
│  │   SELF-SCHEDULING      → Candidate portal with time picker         │   │
│  │                                                                     │   │
│  │   INTERVIEWER POOLS    → ✅ FULLY IMPLEMENTED                      │   │
│  │                         → List/Cards view toggle                   │   │
│  │                         → Selection modes: Take Turns, Least Busy, │   │
│  │                           Random, Manual (animated preview cards)  │   │
│  │                         → Pool detail with stats + calendar        │   │
│  │                         → Member workload visualization            │   │
│  │                         → Create/Edit with member selection        │   │
│  │                                                                     │   │
│  │   INTERVIEW CALENDAR   → ✅ IMPLEMENTED                            │   │
│  │                         → Day/3-Day/Week/Month views               │   │
│  │                         → Color-coded by interviewer               │   │
│  │                         → Google Calendar-style event popover      │   │
│  │                         → Filter by clicking member rows           │   │
│  │                                                                     │   │
│  │   CALENDAR SYNC        → Google/Outlook integration                │   │
│  │                                                                     │   │
│  │   EVENT-DRIVEN         → Same listener pattern as journeys         │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                    SIMPLE. NATIVE. WORLD-CLASS.                             │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```
