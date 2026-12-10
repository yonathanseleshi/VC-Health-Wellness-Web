export const environment = {
  production: false,
  environmentName: 'Prototype / Development',
  appVersion: '0.2.0-scaffold',
  simulatedDateIso: '2027-07-15',
  simulatedNowIso: '2027-07-15T14:32:00-07:00',
  programTimezone: 'America/Los_Angeles',
  useMockRepositories: true,
  countyWellnessUrl: 'https://wellness.venturacounty.gov/',
  /**
   * Fixed 5,000-step threshold specifically for the stakeholder CSV column
   * named "# days 5,000+". Never conflate this reporting column with a
   * dynamic program's IncentiveRuleVersion.dailyThreshold.
   */
  stakeholderCsvFixedStepThreshold: 5000,
  initialProgramConfig: {
    programId: 'PROG-2027-STEP',
    editionId: 'ED-2027-STEP',
    incentiveId: 'INC-2027-STEP',
    ruleVersionId: 'RULE-2027-V1',
    name: '2027 Wellness Incentive',
    startDate: '2027-01-01',
    endDate: '2027-09-30',
    totalProgramDays: 273,
    dailyEligibleSteps: 5000,
    requiredQualifyingDays: 220,
    eligiblePopulation: 'All Ventura County employees',
  },
} as const;
