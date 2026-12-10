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
import {WellnessDemoStore} from '../mocks/wellness-store';
import {addDaysIso} from '../../shared/utilities/date.utils';

/**
 * Replaceable repository service boundaries.
 * Future Foundation Wave 05 can swap these mock repository implementations
 * for Angular HttpClient backend adapters without redesigning feature pages.
 */

@Injectable({providedIn: 'root'})
export class ActivityRepository {
  private readonly store = inject(WellnessDemoStore);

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

  computePeriodSummary(employeeId: string, startIso: string, endIso: string): ActivityPeriodSummary {
    const days = this.store
      .getDailyActivities(employeeId)
      .filter((d) => d.activityDate >= startIso && d.activityDate <= endIso);

    let totalEligibleSteps = 0;
    let knownDays = 0;
    let missingDays = 0;
    let confirmedZeroDays = 0;
    let pendingDays = 0;
    let qualifyingDays = 0;

    for (const d of days) {
      if (d.coverageStatus === 'missing') {
        missingDays++;
      } else if (d.validationStatus === 'pending_validation') {
        pendingDays++;
      } else if (d.coverageStatus === 'confirmed_zero') {
        confirmedZeroDays++;
        knownDays++;
      } else if (d.eligibleCount !== null) {
        knownDays++;
        totalEligibleSteps += d.eligibleCount;
        if (d.validationStatus === 'validated' && d.eligibleCount >= 5000) {
          qualifyingDays++;
        }
      }
    }

    return {
      employeeId,
      rangeStart: startIso,
      rangeEnd: endIso,
      totalEligibleSteps,
      knownDays,
      missingDays,
      confirmedZeroDays,
      pendingDays,
      qualifyingDays,
      averageStepsPerKnownDay: knownDays > 0 ? Math.round(totalEligibleSteps / knownDays) : 0,
    };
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

  getProgramsWithEditions(): ProgramWithEdition[] {
    const programs = this.store.programs();
    const editions = this.store.editions();
    const incentives = this.store.incentives();
    return programs.map((program) => {
      const edition = editions.find((e) => e.programId === program.id) ?? editions[0];
      const incentive = incentives.find((i) => i.editionId === edition.id) ?? null;
      return {program, edition, incentive};
    });
  }

  getProgramById(programId: string): ProgramWithEdition | null {
    return this.getProgramsWithEditions().find((p) => p.program.id === programId) ?? null;
  }

  getIncentiveProgress(employeeId: string, editionId = 'ED-2027-STEP'): IncentiveProgress {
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
    return this.store
      .announcements()
      .filter((a) => {
        if (a.status !== 'published') return false;
        if (a.audienceType === 'specific_agency') {
          return a.audienceAgencyId === ag?.id;
        }
        return true;
      })
      .sort((a, b) => b.publishAt.localeCompare(a.publishAt));
  }

  getNotificationsForUser(userId: string): NotificationItem[] {
    return this.store
      .notifications()
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
