export type HealthPlatformProvider = 'apple_healthkit' | 'android_health_connect' | 'none';

export type HealthSyncStatus =
  | 'setup_required'
  | 'activity_received'
  | 'sync_pending'
  | 'recently_synced'
  | 'sync_delayed'
  | 'sync_failed'
  | 'historical_access_limited'
  | 'status_unavailable';

/** DM015 HealthConnection */
export interface HealthConnection {
  id: string;
  employeeId: string;
  provider: HealthPlatformProvider;
  mobileAppVersion: string | null;
  osVersion: string | null;
  associationStatus: 'connected' | 'disconnected' | 'setup_required';
  syncStatus: HealthSyncStatus;
  linkedAt: string | null;
  lastDataRetrievedAt: string | null;
  lastSyncAt: string | null;
  revokedAt: string | null;
}

/** DM016 HealthCapabilitySnapshot */
export interface HealthCapabilitySnapshot {
  id: string;
  connectionId: string;
  observedAt: string;
  availability: 'available' | 'unavailable' | 'unknown';
  stepAccess: 'granted' | 'denied' | 'indeterminate_healthkit' | 'not_requested';
  historyAccess: 'full_365_days' | 'limited_30_days' | 'indeterminate_healthkit' | 'none';
  backgroundAccess: 'enabled' | 'restricted' | 'unknown';
  evidenceNote: string;
}

/** DM017 ActivitySource */
export interface ActivitySource {
  id: string;
  connectionId: string;
  provider: HealthPlatformProvider;
  originatingAppId: string;
  displayName: string;
  sourceType: 'phone' | 'watch' | 'wearable_companion';
  eligibilityDisposition: 'accepted' | 'review_required' | 'excluded_manual';
  lastSeenAt: string;
}

/** DM019 SyncRun */
export interface SyncRun {
  id: string;
  connectionId: string;
  employeeId: string;
  mode: 'initial_backfill' | 'incremental' | 'foreground' | 'background' | 'recovery';
  requestedStart: string;
  requestedEnd: string;
  status: 'succeeded' | 'partial' | 'failed' | 'in_progress';
  startedAt: string;
  completedAt: string | null;
  retrievedCount: number;
  acceptedCount: number;
  rejectedManualCount: number;
  errorCode: string | null;
}

/** DM021 SyncCoverage */
export interface SyncCoverage {
  connectionId: string;
  requestedRangeStart: string;
  requestedRangeEnd: string;
  coveredDays: number;
  missingDaysCount: number;
  missingDates: string[];
  lastRecoveryAt: string | null;
  historicalDaysAvailable: number;
}

/** DM022 SyncIssue */
export interface SyncIssue {
  id: string;
  connectionId: string;
  employeeId: string;
  syncRunId: string | null;
  category:
    | 'permission_denied'
    | 'historical_access_limited'
    | 'background_delayed'
    | 'companion_app_stale'
    | 'network_timeout'
    | 'manual_entries_excluded';
  severity: 'info' | 'warning' | 'action_required';
  status: 'open' | 'resolved';
  occurredAt: string;
  resolvedAt: string | null;
  sanitizedDetails: string;
  recommendedAction: string;
}
