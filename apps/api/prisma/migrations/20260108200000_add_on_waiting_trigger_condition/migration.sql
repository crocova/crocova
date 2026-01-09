-- Add ON_WAITING to NotificationTriggerCondition enum
-- This enables notifications to be sent when async steps enter WAITING state
-- Primary use case: sending booking link emails when SCHEDULE_INTERVIEW step starts waiting

ALTER TYPE "NotificationTriggerCondition" ADD VALUE 'ON_WAITING';
