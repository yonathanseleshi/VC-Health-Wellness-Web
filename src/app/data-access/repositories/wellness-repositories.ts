import {Injectable, inject} from '@angular/core';
import {Observable, of} from 'rxjs';
import {
  ActivityPeriodSummary,
  DailyActivitySummary,
  PersonalGoal,
} from '../../domain/activity/activity.models';
import {
  Announcement,
  NotificationItem,
} from '../../domain/communications/communications.models';
import {
  ActivitySource,
  HealthCapabilitySnapshot,
  HealthConnection,
  SyncCoverage,
  SyncIssue,
  SyncRun,
} from '../../domain/health/health.models';
import {
  IncentiveProgress,
  ProgramWithEdition,
} from '../../domain/programs/programs.models';
import {
  computeActivityPeriodSummary,
  isAnnouncementVisibleToEmployee,
} from '../../domain/rules/activity-incentive.rules';
import {WellnessDemoStore} from '../mocks/wellness-store';
import {addDaysIso} from '../../shared/utilities/date.utils';
import {environment} from '../../../environments/environment';

/**
 * Replaceable repository service boundaries.
 * Future GRD Foundation Wave can swap these mock repository implementations
 * for Angular HttpClient backend adapters without redesigning feature pages.
 */

@Injectable({providedIn: 'root'})
export class ActivityRepository {
  private readonly store = inject(WellnessDemoStore);

  getActiveDailyThreshold(): number {
    return this.store.activeProgramRule().dailyThreshold;
  }

  getEmployeeDailyActivities(employeeId: string): Observable<DailyActivitySummary[]> {
    return of(this.store.getDailyActivities(employeeId));
  }

  getEmployeeActivityByDate(employeeId: string, isoDate: string): DailyActivitySummary | null {
    return this.store.getDailyActivityByDate(employeeId, isoDate);
  }

  getRecentSevenDays(employeeId: string): DailyActivitySummary[] {
    const simDate = this.store.simulatedDate();
    const start = addDaysIso(simDate, -6);
    return this.store
      .getDailyActivities(employeeId)
      .filter((d) => d.activityDate >= start && d.activityDate <= simDate);
  }

  computePeriodSummary(
    employeeId: string,
    startIso: string,
    endIso: string,
    dailyThreshold?: number,
  ): ActivityPeriodSummary {
    const threshold = dailyThreshold ?? this.getActiveDailyThreshold();
    return computeActivityPeriodSummary(
      employeeId,
      this.store.getDailyActivities(employeeId),
      startIso,
      endIso,
      this.store.simulatedDate(),
      threshold,
    );
  }

  getPersonalGoals(userId: string): PersonalGoal[] {
    return this.store.getPersonalGoals(userId);
  }

  savePersonalGoal(userId: string, targetCount: number, periodType: 'daily' | 'weekly'): PersonalGoal {
    return this.store.upsertPersonalGoal(userId, targetCount, periodType);
  }
}

@Injectable({providedIn: 'root'})
export class ProgramRepository {
  private readonly store = inject(WellnessDemoStore);

  getActiveProgramRule() {
    return this.store.activeProgramRule();
  }

  getProgramsWithEditions(): ProgramWithEdition[] {
    const programs = this.store.programs();
    const editions = this.store.editions();
    const incentives = this.store.incentives();
    return programs
      .map((program) => {
        const edition = editions.find((e) => e.programId === program.id);
        if (!edition) return null;
        const incentive = incentives.find((i) => i.editionId === edition.id) ?? null;
        return {program, edition, incentive};
      })
      .filter((item): item is ProgramWithEdition => item !== null);
  }

  getProgramById(programId: string): ProgramWithEdition | null {
    return this.getProgramsWithEditions().find((p) => p.program.id === programId) ?? null;
  }

  getIncentiveProgress(
    employeeId: string,
    editionId: string = environment.initialProgramConfig.editionId,
  ): IncentiveProgress {
    return this.store.computeIncentiveProgress(employeeId, editionId);
  }
}

@Injectable({providedIn: 'root'})
export class HealthRepository {
  private readonly store = inject(WellnessDemoStore);

  getConnectionForEmployee(employeeId: string): HealthConnection | null {
    return this.store.healthConnections().find((c) => c.employeeId === employeeId) ?? null;
  }

  getCapabilitySnapshot(connectionId: string): HealthCapabilitySnapshot | null {
    return this.store.capabilitySnapshots().find((c) => c.connectionId === connectionId) ?? null;
  }

  getSourcesForConnection(connectionId: string): ActivitySource[] {
    return this.store.activitySources().filter((s) => s.connectionId === connectionId);
  }

  getSyncRunsForEmployee(employeeId: string): SyncRun[] {
    return this.store.syncRuns().filter((r) => r.employeeId === employeeId);
  }

  getCoverageForConnection(connectionId: string): SyncCoverage | null {
    return this.store.syncCoverages().find((c) => c.connectionId === connectionId) ?? null;
  }

  getOpenIssuesForEmployee(employeeId: string): SyncIssue[] {
    return this.store.syncIssues().filter((i) => i.employeeId === employeeId && i.status === 'open');
  }

  refreshActivityFromBackend(): Observable<{refreshedAt: string}> {
    this.store.refreshBackendReadView();
    return of({refreshedAt: this.store.lastDataRefreshAt()});
  }
}

@Injectable({providedIn: 'root'})
export class CommunicationRepository {
  private readonly store = inject(WellnessDemoStore);

  getPublishedAnnouncementsForEmployee(employeeId: string): Announcement[] {
    const ag = this.store.getAgencyForEmployee(employeeId);
    const enrolled = this.store.getEnrolledEditionIds(employeeId);
    const nowIso = this.store.simulatedNowIso();

    return this.store
      .announcements()
      .filter((a) =>
        isAnnouncementVisibleToEmployee({
          announcement: a,
          agencyId: ag?.id ?? null,
          enrolledEditionIds: enrolled,
          simulatedNowIso: nowIso,
        }),
      )
      .sort((a, b) => b.publishAt.localeCompare(a.publishAt));
  }

  isAnnouncementVisible(announcementId: string, employeeId: string): Announcement | null {
    return (
      this.getPublishedAnnouncementsForEmployee(employeeId).find((a) => a.id === announcementId) ??
      null
    );
  }

  getNotificationsForUser(userId: string): NotificationItem[] {
    return this.store
      .notifications()
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
