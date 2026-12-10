export type AnnouncementStatus = 'draft' | 'published' | 'archived';

/** DM050 Announcement + DM051 AnnouncementAudience */
export interface Announcement {
  id: string;
  title: string;
  summary: string;
  body: string;
  authorName: string;
  authorId: string;
  editionId: string | null;
  editionName: string | null;
  audienceType: 'all_employees' | 'program_participants' | 'specific_agency';
  audienceAgencyId: string | null;
  audienceLabel: string;
  status: AnnouncementStatus;
  publishAt: string;
  expiresAt: string | null;
  updatedAt: string;
}

export type NotificationCategory =
  | 'daily_goal'
  | 'missing_activity'
  | 'sync_alert'
  | 'health_connection'
  | 'program_reminder'
  | 'program_deadline'
  | 'incentive_progress'
  | 'incentive_completion'
  | 'announcement';

/** DM053 NotificationPolicy */
export interface NotificationPolicy {
  id: string;
  category: NotificationCategory;
  name: string;
  description: string;
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'event_driven' | 'monthly';
  audience: 'all_employees' | 'active_participants' | 'sync_delayed_employees';
  channels: ('in_app' | 'mobile_push' | 'email')[];
  updatedAt: string;
}

/** DM055 NotificationPreference */
export interface NotificationPreference {
  category: NotificationCategory;
  label: string;
  inApp: boolean;
  email: boolean;
  mobilePush: boolean;
  mandatory: boolean;
}

/** DM056 Notification */
export interface NotificationItem {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  routeLink: string | null;
  createdAt: string;
  readAt: string | null;
}

/** DM060 SupportRequest */
export interface SupportRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  agencyName: string;
  category:
    | 'health_connection'
    | 'missing_activity'
    | 'sync_delay'
    | 'identity_association'
    | 'incentive_question';
  subject: string;
  description: string;
  status: 'open' | 'investigating' | 'escalated' | 'resolved';
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  resolutionNote: string | null;
}

/** DM062 ResourceLink */
export interface ResourceLink {
  id: string;
  label: string;
  description: string;
  url: string;
  category: 'official_portal' | 'fitness' | 'benefits' | 'support';
  isExternal: boolean;
}
