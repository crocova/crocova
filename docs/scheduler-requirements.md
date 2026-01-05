# Crocova Smart Scheduler - Business Requirements Document

## Executive Summary

This document outlines the vision for a Smart Interview Scheduler feature for the Crocova ATS platform. Inspired by modern AI-powered scheduling solutions, this feature aims to transform interview coordination from a manual, time-consuming process into an intelligent, automated experience that gives recruiters their time back while delivering a world-class candidate experience.

---

## The Problem We're Solving

Today, scheduling interviews is one of the most tedious and time-consuming tasks in recruiting:

- **Recruiters spend hours** coordinating calendars between candidates and multiple interviewers
- **Candidates wait days** for interview confirmations, creating a poor experience
- **Rescheduling chaos** when interviewers decline or candidates need to change times
- **Manual back-and-forth** emails that slow down the hiring process
- **No visibility** into scheduling bottlenecks or coordinator workload

Our goal is to make Crocova the **fastest way to schedule interviews** by introducing an intelligent assistant that handles the heavy lifting.

---

## Vision: The Smart Scheduling Assistant

### Core Concept

Introduce an AI-powered scheduling assistant that transforms recruiters and coordinators from **"executors"** into **"editors"**. Instead of manually coordinating every detail, team members simply review and approve intelligent suggestions.

**The assistant should feel like having a dedicated coordinator who:**

- Never sleeps
- Never forgets follow-ups
- Always finds the best available times
- Keeps candidates informed every step of the way

---

## Key Functionality

### 1. Automatic Scheduling Triggers

**How it works:**
When a candidate moves to an interview stage in the pipeline, the scheduling process automatically begins without manual intervention.

**Business value:**

- No more forgetting to send scheduling requests
- Consistent candidate experience every time
- Faster time-to-interview metrics

**User experience:**
A simple notification appears confirming that scheduling has been initiated. The recruiter can continue with other work while the system handles coordination.

---

### 2. Self-Scheduling for Simple Interviews

**How it works:**
For one-on-one interviews (like phone screens), candidates receive a personalized link to book a time that works for them, based on the interviewer's calendar availability.

**Business value:**

- Eliminates back-and-forth for simple scheduling
- Candidates feel empowered to choose convenient times
- Interviewers' calendar preferences are always respected

**User experience:**
Candidates see a clean, branded booking page showing available time slots. Once they select a time, confirmations are automatically sent to everyone involved.

---

### 3. Panel Interview Coordination

**How it works:**
For interviews requiring multiple interviewers, the system:

1. Collects availability from the candidate
2. Analyzes each interviewer's calendar and requirements
3. Proposes an optimal interview schedule for approval

**Business value:**

- Complex multi-person scheduling solved in minutes, not hours
- Smart interviewer selection based on training, load balancing, and skills
- One-click approval to confirm entire interview panels

**User experience:**
The recruiter sees a proposed schedule with all interviews laid out clearly. They can approve with a single click or make adjustments before confirming.

---

### 4. Smart Conflict Resolution

**How it works:**
When an interviewer has a potential conflict or declines an interview:

- The system automatically detects the issue
- Notifies the recruiter immediately
- Suggests replacement interviewers who are qualified and available

**Business value:**

- No more scrambling when interviewers cancel
- Interviews stay on track without delays
- Qualified replacements are always ready

**User experience:**
A notification appears with the conflict details and suggested alternatives. The recruiter simply approves the replacement or chooses a different option.

---

### 5. Reschedule Handling

**How it works:**
When candidates need to reschedule (or don't show up), the system:

- Cancels existing calendar events
- Notifies affected interviewers
- Proposes a completely new interview panel
- Handles all follow-up communications

**Business value:**

- Reschedules that used to take 30 minutes now take 30 seconds
- Candidates get rescheduled quickly, maintaining engagement
- Complete audit trail of all changes

**User experience:**
The recruiter receives a notification about the reschedule request with a proposed new schedule ready for approval.

---

### 6. Candidate Communication Portal

**How it works:**
All scheduling communications go through a personalized candidate portal where:

- Interview details are always accessible
- Prep materials arrive at the right time
- Messages appear to come from the recruiter (not a robot)

**Business value:**

- Candidates always know where to find their interview information
- Automated prep delivery without recruiter effort
- Professional, branded experience that impresses candidates

**User experience:**
Candidates receive a link to their personal interview hub showing upcoming interviews, company information, and preparation resources.

---

### 7. Team Communication Integration

**How it works:**
The scheduling assistant can reach out to team members through their preferred channels:

- Ask interviewers if they can accommodate time conflicts
- Send interview confirmations and reminders
- Notify about changes or cancellations

**Business value:**

- Meet team members where they already work
- Faster responses to scheduling requests
- Reduced email overload

**User experience:**
Interviewers receive friendly messages asking about availability or confirming their interview assignments.

---

## User Interface Vision

### For Recruiters: The Scheduling Dashboard

A dedicated area where recruiters can:

- See all pending scheduling requests at a glance
- Review and approve AI-suggested schedules
- Track scheduling status across all candidates
- Handle exceptions and special requests

**Key elements:**

- Clean list of candidates awaiting scheduling
- Quick-action buttons for common tasks (approve, modify, reschedule)
- Visual calendar showing interviewer availability
- Status indicators showing where each candidate is in the scheduling process

---

### For Candidates: The Interview Portal

A personalized, branded experience where candidates:

- See all their upcoming interviews in one place
- Access preparation materials and company information
- Request reschedules if needed
- Feel confident and prepared

**Key elements:**

- Clear timeline of interview stages
- Easy-to-understand interview details (who, when, where/how)
- Helpful resources that appear at the right time
- Mobile-friendly design for on-the-go access

---

### For Interviewers: Minimal Disruption

Interviewers should barely notice the new system except that:

- Scheduling requests are clearer and faster to respond to
- Calendar invites are always accurate and complete
- They receive helpful reminders about upcoming interviews
- Prep materials about candidates arrive before interviews

---

## Success Metrics

**Efficiency:**

- Time saved per interview scheduled
- Reduction in scheduling-related emails
- Faster time from application to first interview

**Experience:**

- Candidate satisfaction with scheduling process
- Interviewer satisfaction with coordination
- Recruiter workload reduction

**Reliability:**

- Reduction in scheduling errors
- Decrease in no-shows (due to better reminders)
- Fewer last-minute cancellations

---

## Phase 1 Priorities (Recommended Starting Point)

1. **Self-scheduling for one-on-one interviews** - Highest impact, lowest complexity
2. **Candidate interview portal** - Improves experience immediately
3. **Automatic confirmations and reminders** - Reduces manual follow-up
4. **Basic reschedule handling** - Addresses common pain point

---

## Future Enhancements to Consider

- AI-powered interviewer selection based on skills and training
- Interview load balancing across team members
- Timezone intelligence for global hiring
- Video conference link auto-generation
- Interview feedback collection automation
- Analytics on scheduling bottlenecks and patterns

---

## Additional Features (From Competitor Analysis)

_Features identified from analysis of Guide.co and Ashby platforms_

### 8. Calendar Hygiene Management

**How it works:**
The system proactively maintains interviewer calendar health by:

- Automatically syncing working hours across systems
- Detecting and respecting out-of-office periods
- Managing time zone changes for global teams
- Collecting interviewer load preferences (max interviews per day/week)

**Business value:**

- Prevents double-booking and scheduling during unavailable times
- Reduces last-minute cancellations due to calendar conflicts
- Respects interviewer work-life balance automatically

**User experience:**
Interviewers set their preferences once, and the system keeps everything in sync without manual updates.

---

### 9. Scheduling Requests Dashboard

**How it works:**
A centralized command center for coordinators featuring:

- All pending scheduling requests in one view
- Custom forms for collecting scheduling requirements
- Priority level settings for urgent hires
- Assignee allocation for workload distribution
- Custom views for different coordinator workflows

**Business value:**

- Eliminates need for separate ticketing systems
- Balances coordinator workload automatically
- Provides visibility into scheduling pipeline

**User experience:**
Coordinators see a clean dashboard with requests sorted by priority, with one-click actions to process each request.

---

### 10. Interviewer Training & Development Tracking

**How it works:**
Track interviewer readiness through structured progression:

- Trainee → Shadow → Reverse-Shadow → Fully Qualified stages
- Skills-based interviewer pool development
- Automatic matching of trainees with mentors for shadow sessions
- Certification tracking for specialized interview types

**Business value:**

- Ensures only qualified interviewers conduct interviews
- Builds interviewer bench strength over time
- Reduces bad hiring decisions from untrained interviewers

**User experience:**
When scheduling, the system shows interviewer qualification status and automatically pairs trainees with experienced interviewers when appropriate.

---

### 11. Calendar Holds (Tentative Scheduling)

**How it works:**
Reserve time on busy calendars while confirming details:

- Create tentative holds that block time without final commitment
- Silent holds (no notification) or visible holds (with notification)
- Automatic conversion to confirmed bookings once finalized
- Expiration rules for holds that aren't confirmed

**Business value:**

- Secures time slots before losing them to other meetings
- Reduces back-and-forth when coordinating complex schedules
- Maintains flexibility until all details are confirmed

**User experience:**
Coordinators can "soft book" time while waiting for candidate confirmation, then convert to final with one click.

---

### 12. Decline Pattern Learning

**How it works:**
The system learns from cancellation patterns:

- Surveys interviewers after declines to understand reasons
- Identifies patterns (certain days, times, or interview types)
- Adjusts future scheduling to avoid known problem areas
- Provides insights on interview burden distribution

**Business value:**

- Proactively reduces future cancellations
- Improves interviewer RSVP rates over time
- Identifies interviewers who may be overloaded

**User experience:**
Quick surveys after declines feed into smarter scheduling suggestions, reducing future conflicts.

---

### 13. Advanced Interviewer Matching

**How it works:**
Intelligent selection of interviewers based on multiple factors:

- Skills and expertise alignment with role requirements
- Seniority level matching (peer interviews)
- Location/timezone optimization
- Interview load balancing across the team
- Historical performance and feedback scores

**Business value:**

- Better interview quality through optimal matching
- Fair distribution of interview burden
- Reduced interviewer fatigue and burnout

**User experience:**
The system suggests the best-fit interviewers automatically, with clear reasoning for each recommendation.

---

### 14. Stakeholder Negotiation for Conflicts

**How it works:**
When calendar conflicts arise:

- AI initiates conversations with conflicting parties
- Proposes alternative times that work for everyone
- Negotiates priority based on hiring urgency
- Escalates to recruiters only when automation fails

**Business value:**

- Resolves conflicts without recruiter intervention
- Maintains momentum in the hiring process
- Respects everyone's time and priorities

**User experience:**
Interviewers receive friendly messages asking if they can move a conflicting meeting, with easy yes/no responses.

---

### 15. Granular Scheduling Preferences

**How it works:**
Allow fine-tuned control over scheduling behavior:

- Break durations between interviews (15/30/60 minutes)
- Maximum interviews per day/week limits
- Preferred interview times (mornings only, afternoons only)
- Buffer time before important meetings
- Automatic scheduling upon candidate availability submission

**Business value:**

- Prevents interviewer fatigue
- Respects individual working styles
- Maintains interview quality through proper spacing

**User experience:**
A simple preferences panel where interviewers set their rules once, then forget about it.

---

## Industry Benchmarks (From Competitor Analysis)

**Performance metrics reported by leading platforms:**

- **7x faster** coordination speed with AI automation
- **138 hours** weekly time savings per team (Guide.co customer report)
- **"Perfect accuracy"** in finding optimal interview slots
- Significant reduction in **candidate drop-off** due to scheduling delays
- Improved **interviewer RSVP rates** through smart scheduling

---

## Summary

The Smart Scheduler transforms Crocova from a system where people manage interviews into a system where interviews manage themselves. Recruiters become strategic orchestrators rather than administrative coordinators, candidates enjoy a seamless experience, and hiring teams move faster than ever.

**The bottom line:** Every interview scheduled is time given back to focus on what really matters - finding and hiring great people.

---

_Document prepared based on analysis of:_

- _Video demo: Guide.co Arya AI Agent (160 frames + audio transcript)_
- _Website analysis: Guide.co - AI Interview Scheduling Platform_
- _Website analysis: Ashby Advanced Scheduling Add-on_
- _Industry best practices and competitor feature analysis_
