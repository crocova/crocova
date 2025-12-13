# API Reference

> **This document** provides a complete reference for all REST API endpoints related to journeys and executions.

---

## Table of Contents

- [Authentication](#authentication)
- [Base URL](#base-url)
- [Journey Endpoints](#journey-endpoints)
- [Step Endpoints](#step-endpoints)
- [Execution Endpoints](#execution-endpoints)
- [Error Responses](#error-responses)

---

## Authentication

All endpoints require JWT authentication via Bearer token:

```http
Authorization: Bearer <jwt-token>
```

### Required Roles

| Action           | Required Roles               |
| ---------------- | ---------------------------- |
| Read (list, get) | OWNER, ADMIN, MEMBER, VIEWER |
| Create/Update    | OWNER, ADMIN, MEMBER         |
| Delete/Archive   | OWNER, ADMIN                 |

---

## Base URL

```
/api/organizations/{organizationId}/journeys
```

All endpoints are scoped to an organization.

---

## Journey Endpoints

### Create Journey

```http
POST /api/organizations/{organizationId}/journeys
```

Create a new journey in DRAFT status.

**Request Body:**

```json
{
  "name": "CV Screening Pipeline",
  "description": "Automatically screen CVs for engineering roles",
  "triggerType": "APPLICATION_RECEIVED",
  "triggerConfig": {},
  "steps": [
    {
      "name": "Analyze Resume",
      "type": "ANALYZE_CV",
      "config": {
        "scoreThreshold": 70,
        "criteria": ["experience", "skills", "education"]
      }
    },
    {
      "name": "Complete",
      "type": "END",
      "config": {}
    }
  ]
}
```

**Response:** `201 Created`

```json
{
  "id": "j_abc123",
  "name": "CV Screening Pipeline",
  "description": "Automatically screen CVs...",
  "status": "DRAFT",
  "triggerType": "APPLICATION_RECEIVED",
  "triggerConfig": {},
  "version": 1,
  "createdAt": "2024-01-15T10:00:00Z",
  "steps": [...]
}
```

---

### List Journeys

```http
GET /api/organizations/{organizationId}/journeys
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |
| `search` | string | Search by name or description |
| `status` | string | Filter: DRAFT, ACTIVE, PAUSED, ARCHIVED |
| `triggerType` | string | Filter: APPLICATION_RECEIVED, MANUAL, etc. |
| `sortBy` | string | Field to sort by |
| `sortOrder` | string | asc or desc |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "j_abc123",
      "name": "CV Screening Pipeline",
      "status": "ACTIVE",
      "triggerType": "APPLICATION_RECEIVED",
      "stepCount": 3,
      "executionCount": 42,
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 20
}
```

---

### Get Journey Details

```http
GET /api/organizations/{organizationId}/journeys/{journeyId}
```

**Response:** `200 OK`

```json
{
  "id": "j_abc123",
  "name": "CV Screening Pipeline",
  "description": "...",
  "status": "ACTIVE",
  "triggerType": "APPLICATION_RECEIVED",
  "triggerConfig": {},
  "version": 3,
  "steps": [
    {
      "id": "s_def456",
      "name": "Analyze Resume",
      "type": "ANALYZE_CV",
      "isEnabled": true,
      "config": { "scoreThreshold": 70 },
      "orderIndex": "a0",
      "timeoutSeconds": 60,
      "maxRetries": 3,
      "nextStepId": null,
      "onFailureStepId": "s_ghi789"
    }
  ],
  "jobPostings": [...],
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-16T14:30:00Z"
}
```

---

### Update Journey

```http
PATCH /api/organizations/{organizationId}/journeys/{journeyId}
```

**Request Body:**

```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "triggerConfig": { "allJobPostings": true }
}
```

**Response:** `200 OK` - Updated journey object

---

### Delete Journey

```http
DELETE /api/organizations/{organizationId}/journeys/{journeyId}
```

Soft-deletes the journey. Fails if there are active executions.

**Response:** `200 OK`

```json
{ "success": true }
```

---

### Activate Journey

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/activate
```

Transition journey from DRAFT or PAUSED to ACTIVE.

**Response:** `200 OK` - Updated journey object

---

### Pause Journey

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/pause
```

Transition journey from ACTIVE to PAUSED. New executions won't start.

**Response:** `200 OK` - Updated journey object

---

### Archive Journey

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/archive
```

Archive the journey. Fails if there are active executions.

**Response:** `200 OK` - Updated journey object

---

### Restore Journey

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/restore
```

Restore archived journey to DRAFT status.

**Response:** `200 OK` - Updated journey object

---

### Duplicate Journey

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/duplicate
```

Create a copy of the journey with name "{original} (Copy)".

**Response:** `201 Created` - New journey object

---

### Get Journey Events

```http
GET /api/organizations/{organizationId}/journeys/{journeyId}/events
```

Get audit trail for the journey.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `limit` | number | Number of events (default: 50) |
| `offset` | number | Offset for pagination |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "e_xyz789",
      "action": "JOURNEY_ACTIVATED",
      "journeyId": "j_abc123",
      "userId": "u_user123",
      "metadata": {},
      "createdAt": "2024-01-15T11:00:00Z"
    }
  ],
  "total": 25
}
```

---

## Step Endpoints

### Add Step

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/steps
```

**Request Body:**

```json
{
  "name": "AI Phone Screen",
  "type": "AI_SCREEN_CALL",
  "config": {
    "duration": 15,
    "questions": ["Tell me about yourself"]
  },
  "afterStepId": "s_def456",
  "timeoutSeconds": 300,
  "maxRetries": 2
}
```

**Response:** `201 Created`

```json
{
  "id": "s_new123",
  "name": "AI Phone Screen",
  "type": "AI_SCREEN_CALL",
  "isEnabled": true,
  "config": {...},
  "orderIndex": "a0V",
  "timeoutSeconds": 300,
  "maxRetries": 2
}
```

---

### Update Step

```http
PATCH /api/organizations/{organizationId}/journeys/{journeyId}/steps/{stepId}
```

**Request Body:**

```json
{
  "name": "Updated Name",
  "config": { "scoreThreshold": 80 },
  "isEnabled": false,
  "nextStepId": "s_target",
  "onFailureStepId": "s_fallback"
}
```

**Response:** `200 OK` - Updated step object

---

### Delete Step

```http
DELETE /api/organizations/{organizationId}/journeys/{journeyId}/steps/{stepId}
```

**Response:** `200 OK`

```json
{ "success": true }
```

---

### Reorder Steps

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/steps/reorder
```

**Request Body:**

```json
{
  "stepIds": ["s_second", "s_first", "s_third"]
}
```

Reorders steps to match the provided order.

**Response:** `200 OK`

```json
{ "success": true }
```

---

## Execution Endpoints

Base URL for executions:

```
/api/organizations/{organizationId}/journeys/{journeyId}/executions
```

### Start Execution

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/executions
```

Manually start a journey execution for an application.

**Request Body:**

```json
{
  "applicationId": "app_xyz789"
}
```

**Response:** `201 Created`

```json
{
  "id": "ex_abc123",
  "journeyId": "j_abc123",
  "applicationId": "app_xyz789",
  "status": "PENDING",
  "journeyVersion": 3,
  "context": {...},
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

### List Executions

```http
GET /api/organizations/{organizationId}/journeys/{journeyId}/executions
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status |
| `limit` | number | Limit results |
| `offset` | number | Offset for pagination |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "ex_abc123",
      "applicationId": "app_xyz789",
      "status": "COMPLETED",
      "startedAt": "2024-01-15T10:30:00Z",
      "completedAt": "2024-01-15T10:31:00Z",
      "stepCount": 3,
      "completedSteps": 3
    }
  ],
  "total": 42
}
```

---

### Get Execution Details

```http
GET /api/organizations/{organizationId}/journeys/{journeyId}/executions/{executionId}
```

**Response:** `200 OK`

```json
{
  "id": "ex_abc123",
  "journeyId": "j_abc123",
  "applicationId": "app_xyz789",
  "status": "COMPLETED",
  "currentStepId": null,
  "journeyVersion": 3,
  "context": {
    "trigger": {...},
    "application": {...},
    "steps": {
      "s_def456": {
        "name": "Analyze Resume",
        "output": { "score": 85, "passed": true }
      }
    }
  },
  "startedAt": "2024-01-15T10:30:00Z",
  "completedAt": "2024-01-15T10:31:00Z",
  "stepExecutions": [...]
}
```

---

### Get Step Executions

```http
GET /api/organizations/{organizationId}/journeys/{journeyId}/executions/{executionId}/steps
```

**Response:** `200 OK`

```json
[
  {
    "id": "se_abc123",
    "stepId": "s_def456",
    "status": "COMPLETED",
    "input": {...},
    "output": { "score": 85, "passed": true },
    "startedAt": "2024-01-15T10:30:05Z",
    "completedAt": "2024-01-15T10:30:15Z",
    "durationMs": 10000,
    "retryCount": 0
  }
]
```

---

### Pause Execution

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/executions/{executionId}/pause
```

Pause a running execution. Can only pause RUNNING executions.

**Response:** `200 OK` - Updated execution object

---

### Resume Execution

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/executions/{executionId}/resume
```

Resume a paused execution. Can only resume PAUSED executions.

**Response:** `200 OK` - Updated execution object

---

### Cancel Execution

```http
POST /api/organizations/{organizationId}/journeys/{journeyId}/executions/{executionId}/cancel
```

Cancel an execution. Cannot cancel terminal states (COMPLETED, FAILED, CANCELLED).

**Request Body:**

```json
{
  "reason": "Candidate withdrew application"
}
```

**Response:** `200 OK` - Updated execution object

---

## Error Responses

### Common Error Format

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

### Error Codes

| Status | Description                                  |
| ------ | -------------------------------------------- |
| `400`  | Validation error or invalid state transition |
| `403`  | Insufficient permissions                     |
| `404`  | Resource not found                           |
| `409`  | Conflict (duplicate execution, etc.)         |
| `500`  | Internal server error                        |

### Common Errors

| Error Message                           | Cause                                         |
| --------------------------------------- | --------------------------------------------- |
| "Journey name already exists"           | Duplicate name in organization                |
| "Journey has active executions"         | Cannot delete/archive with running executions |
| "Cannot modify archived journey"        | Journey is archived                           |
| "Execution already exists"              | Duplicate active execution for application    |
| "Cannot pause execution with status: X" | Invalid state for pause                       |

---

## Related Documents

- [04 - Execution Engine](./04-execution-engine.md) - Execution internals
- [02 - Data Model](./02-data-model.md) - Entity structures

---

## Source Files

- `src/journeys/controllers/journeys.controller.ts`
- `src/journeys/controllers/journey-executions.controller.ts`
- `src/journeys/dtos/` - Request/response DTOs

---

_Last updated: December 2024_
