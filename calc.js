'use strict';

// Single-engine adapter backed 100% by calculator-kit (calc-kit.js + calc-descriptor.js).
// Source of truth: tools/calculator-kit/descriptor.json & docs/LAW-SPEC.md.
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    window.KrPayCalc = api;
  }
  root.KrPayCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, root => {
  const CK = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('kr-severance-calc: calc-kit.js and calc-descriptor.js must load before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const DEFAULT_EVAL_DATE = '2026-06-01';
  const MIN_WAGE_2026 = 10320;
  const MIN_WEEKLY_HOURS = 15;
  const WEEKLY_FULL_HOURS = 40;
  const MS_PER_DAY = 86400000;
  const SCHEMA_VERSION_V1 = 1;
  const SCHEMA_VERSION_V2 = 2;

  const STORAGE_KEYS = Object.freeze({
    lang: 'kr-severance-calc.language',
    stateV1: 'kr-severance-calc.state.v1',
    stateV2: 'kr-severance-calc.state.v2'
  });

  const LAW_META = Object.freeze({
    ruleSetId: DESC.ruleSets[0].id,
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    timeZone: DESC.LAW_META.timeZone,
    currency: DESC.format.currency
  });

  const SAMPLE_STATE = Object.freeze({
    schemaVersion: SCHEMA_VERSION_V2,
    revision: 1,
    tab: 'severance',
    severance: Object.freeze({
      startDate: '2025-01-02',
      endDate: '2026-12-26',
      wage3m: '9000000',
      annualBonus: '2400000',
      annualLeavePay: '300000',
      ordinaryDailyWage: '',
      weeklyHours15Plus: true
    }),
    holiday: Object.freeze({
      hourlyWage: '10320',
      weeklyHours: '20',
      fullAttendance: true,
      actualWeeklyPay: '215000'
    })
  });

  const EMPTY_STATE = Object.freeze({
    schemaVersion: SCHEMA_VERSION_V2,
    revision: 1,
    tab: 'severance',
    severance: Object.freeze({
      startDate: '2025-01-02',
      endDate: '2026-12-26',
      wage3m: '',
      annualBonus: '',
      annualLeavePay: '',
      ordinaryDailyWage: '',
      weeklyHours15Plus: true
    }),
    holiday: Object.freeze({
      hourlyWage: '10320',
      weeklyHours: '',
      fullAttendance: true,
      actualWeeklyPay: ''
    })
  });

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function parseISODate(str) {
    const p = CK.parseStrictIsoDate(typeof str === 'string' ? str.trim() : str);
    if (p.status !== 'ok') return null;
    return p.value.dayIndex * MS_PER_DAY;
  }

  function formatISODate(utcMs) {
    if (!Number.isFinite(utcMs)) return '';
    return new Date(utcMs).toISOString().slice(0, 10);
  }

  function diffDays(startMs, endMs) {
    return Math.round((endMs - startMs) / MS_PER_DAY);
  }

  function daysInMonthUTC(year, monthIndex) {
    return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  }

  function subtractMonthsUTC(utcMs, months) {
    const dt = new Date(utcMs);
    const totalMonths = dt.getUTCFullYear() * 12 + dt.getUTCMonth() - months;
    const y = Math.floor(totalMonths / 12);
    const m = ((totalMonths % 12) + 12) % 12;
    const d = Math.min(dt.getUTCDate(), daysInMonthUTC(y, m));
    return Date.UTC(y, m, d);
  }

  function toNum(bigVal) {
    return CK.toSafeIntegerOrThrow(bigVal);
  }

  function toRawStr(val, fallbackEmpty = '') {
    if (val === undefined || val === null || val === '') return fallbackEmpty;
    if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NaN';
    if (typeof val === 'bigint') return val.toString();
    return String(val).trim();
  }

  function checkReviewDue(now = new Date()) {
    return CK.checkLawReviewDue({ reviewDue: LAW_META.reviewDue, timeZone: LAW_META.timeZone }, now);
  }

  function sanitizeTextField(v, maxLen = 20) {
    if (v === null || v === undefined) return '';
    return String(v).slice(0, maxLen);
  }

  function normalizeStateV2(raw, fallback = SAMPLE_STATE) {
    const base = clone(fallback);
    base.schemaVersion = SCHEMA_VERSION_V2;
    base.revision = (typeof raw?.revision === 'number' && Number.isInteger(raw.revision) && raw.revision >= 1)
      ? raw.revision
      : 1;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    if (raw.tab === 'severance' || raw.tab === 'holiday') base.tab = raw.tab;
    if (raw.severance && typeof raw.severance === 'object') {
      const s = raw.severance;
      if (parseISODate(s.startDate) !== null) base.severance.startDate = s.startDate;
      if (parseISODate(s.endDate) !== null) base.severance.endDate = s.endDate;
      if (s.wage3m !== undefined) base.severance.wage3m = sanitizeTextField(s.wage3m);
      if (s.annualBonus !== undefined) base.severance.annualBonus = sanitizeTextField(s.annualBonus);
      if (s.annualLeavePay !== undefined) base.severance.annualLeavePay = sanitizeTextField(s.annualLeavePay);
      if (s.ordinaryDailyWage !== undefined) base.severance.ordinaryDailyWage = sanitizeTextField(s.ordinaryDailyWage);
      if (typeof s.weeklyHours15Plus === 'boolean') base.severance.weeklyHours15Plus = s.weeklyHours15Plus;
    }
    if (raw.holiday && typeof raw.holiday === 'object') {
      const h = raw.holiday;
      if (h.hourlyWage !== undefined) base.holiday.hourlyWage = sanitizeTextField(h.hourlyWage);
      if (h.weeklyHours !== undefined) base.holiday.weeklyHours = sanitizeTextField(h.weeklyHours);
      if (typeof h.fullAttendance === 'boolean') base.holiday.fullAttendance = h.fullAttendance;
      if (h.actualWeeklyPay !== undefined) base.holiday.actualWeeklyPay = sanitizeTextField(h.actualWeeklyPay);
    }
    return base;
  }

  function isValidPersistedState(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    if (obj.tab !== 'severance' && obj.tab !== 'holiday') return false;
    if (!obj.severance || typeof obj.severance !== 'object' || Array.isArray(obj.severance)) return false;
    if (!obj.holiday || typeof obj.holiday !== 'object' || Array.isArray(obj.holiday)) return false;
    if (parseISODate(obj.severance.startDate) === null || parseISODate(obj.severance.endDate) === null) return false;
    if (typeof obj.severance.weeklyHours15Plus !== 'boolean') return false;
    if (typeof obj.holiday.fullAttendance !== 'boolean') return false;
    return true;
  }

  function projectV2ToV1(stateV2) {
    if (!isValidPersistedState(stateV2)) return { lossless: false, v1State: null };
    return {
      lossless: true,
      v1State: {
        schemaVersion: SCHEMA_VERSION_V1,
        tab: stateV2.tab,
        severance: clone(stateV2.severance),
        holiday: clone(stateV2.holiday)
      }
    };
  }

  function transformV1ToV2(rawV1) {
    if (!isValidPersistedState(rawV1)) {
      throw new Error('invalid-v1-state');
    }
    return normalizeStateV2(rawV1, SAMPLE_STATE);
  }

  // Non-destructive v1 -> v2 migration that preserves corrupt or future-schema v2 entries untouched.
  function migrateAndLoadState(storage) {
    let rawV2 = null;
    try { rawV2 = storage.getItem(STORAGE_KEYS.stateV2); } catch {
      return { status: 'storage-read-error', state: clone(SAMPLE_STATE), migrated: false };
    }

    if (rawV2 !== null) {
      let parsedV2;
      try { parsedV2 = JSON.parse(rawV2); } catch {
        return { status: 'corrupt-v2-preserved', state: clone(SAMPLE_STATE), migrated: false };
      }
      if (typeof parsedV2?.schemaVersion === 'number' && parsedV2.schemaVersion > SCHEMA_VERSION_V2) {
        return { status: 'unsupported-future-schema-preserved', state: clone(SAMPLE_STATE), migrated: false };
      }
      if (isValidPersistedState(parsedV2)) {
        return { status: 'already-v2', state: normalizeStateV2(parsedV2), migrated: false };
      }
      return { status: 'invalid-v2-preserved', state: clone(SAMPLE_STATE), migrated: false };
    }

    let rawV1 = null;
    try { rawV1 = storage.getItem(STORAGE_KEYS.stateV1); } catch {
      return { status: 'storage-read-error', state: clone(SAMPLE_STATE), migrated: false };
    }
    if (rawV1 === null) {
      return { status: 'empty', state: clone(SAMPLE_STATE), migrated: false };
    }

    let parsedV1;
    try { parsedV1 = JSON.parse(rawV1); } catch {
      return { status: 'invalid-v1-preserved', state: clone(SAMPLE_STATE), migrated: false };
    }
    if (!isValidPersistedState(parsedV1)) {
      return { status: 'validation-failed-preserved', state: clone(SAMPLE_STATE), migrated: false };
    }

    const candidateV2 = transformV1ToV2(parsedV1);
    const serialized = JSON.stringify(candidateV2);
    try {
      storage.setItem(STORAGE_KEYS.stateV2, serialized);
      const back = storage.getItem(STORAGE_KEYS.stateV2);
      if (back !== serialized) {
        return { status: 'readback-mismatch-preserved', state: candidateV2, migrated: false };
      }
      return { status: 'migrated', state: candidateV2, migrated: true };
    } catch {
      return { status: 'storage-write-error-preserved', state: candidateV2, migrated: false };
    }
  }

  function saveStateDualWrite(storage, state) {
    const cleanV2 = normalizeStateV2(state, SAMPLE_STATE);
    const projected = projectV2ToV1(cleanV2);
    try {
      storage.setItem(STORAGE_KEYS.stateV2, JSON.stringify(cleanV2));
      if (projected.lossless) {
        storage.setItem(STORAGE_KEYS.stateV1, JSON.stringify(projected.v1State));
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Calculates statutory Korean severance pay via calculator-kit deterministic BigInt DAG.
   * Per MOEL convention, endDate is the resignation date (day after last workday).
   */
  function calculateSeverance(input, options = {}) {
    const evalDate = options.evaluationDate || DEFAULT_EVAL_DATE;
    const startStr = toRawStr(input?.startDate, '');
    const endStr = toRawStr(input?.endDate, '');
    const startMs = parseISODate(startStr);
    const endMs = parseISODate(endStr);
    if (startMs === null || endMs === null || endMs <= startMs) {
      return { valid: false, reason: 'invalidDates', errorField: 'endDate' };
    }

    const wage3m = toRawStr(input?.wage3m, '');
    const annualBonus = toRawStr(input?.annualBonus, '');
    const annualLeavePay = toRawStr(input?.annualLeavePay, '');
    const ordinaryDailyWage = toRawStr(input?.ordinaryDailyWage, '');
    const weeklyHours15Plus = input?.weeklyHours15Plus !== false;

    const res = engine.evaluate({
      mode: 'severance',
      startDate: startStr,
      endDate: endStr,
      wage3m,
      annualBonus,
      annualLeavePay,
      ordinaryDailyWage,
      weeklyHours15Plus,
      hourlyWage: '10320',
      weeklyHours: '20',
      fullAttendance: true,
      hasActualWeeklyPay: false,
      actualWeeklyPay: '0',
      minWage: String(MIN_WAGE_2026)
    }, { evaluationDate: evalDate, now: options.now || new Date() });

    if (!res.actionsAllowed) {
      return {
        valid: false,
        reason: res.reason || 'invalidSeveranceInput',
        errorField: res.errorField || 'wage3m',
        reviewNotice: res.reviewNotice
      };
    }

    const o = res.snapshot.outputs;
    const rawLookbackStart = subtractMonthsUTC(endMs, 3);
    const effectiveLookbackStart = Math.max(startMs, rawLookbackStart);
    const lastWorkdayMs = endMs - MS_PER_DAY;

    return {
      valid: true,
      ruleSetId: res.snapshot.ruleSetId,
      reviewNotice: res.snapshot.reviewNotice,
      startDate: startStr,
      endDate: endStr,
      lastWorkday: formatISODate(lastWorkdayMs),
      lookbackStart: formatISODate(effectiveLookbackStart),
      lookbackEnd: formatISODate(lastWorkdayMs),
      serviceDays: toNum(o.serviceDays),
      lookbackDays: toNum(o.lookbackDays),
      eligibleByTenure: o.eligibleByTenure,
      eligibleByHours: o.eligibleByHours,
      eligible: o.eligible,
      wage3m: wage3m === '' ? 0 : toNum(CK.parseBigIntDecimalString(wage3m)),
      annualBonus: annualBonus === '' ? 0 : toNum(CK.parseBigIntDecimalString(annualBonus)),
      annualLeavePay: annualLeavePay === '' ? 0 : toNum(CK.parseBigIntDecimalString(annualLeavePay)),
      proratedBonus: toNum(o.proratedBonus),
      proratedLeave: toNum(o.proratedLeave),
      total3mCompensation: toNum(o.total3mCompensation),
      avgDailyWage: toNum(o.avgDailyWage),
      ordinaryDailyWage: toNum(o.ordinaryDailyWage),
      usedOrdinaryWage: o.usedOrdinaryWage,
      appliedDailyWage: toNum(o.appliedDailyWage),
      provisionalSeverance: toNum(o.provisionalSeverance),
      statutorySeverance: toNum(o.statutorySeverance)
    };
  }

  /**
   * Audits weekly holiday allowance (주휴수당) for 15h+ weeks via calculator-kit BigInt DAG.
   * Reference minimum wage: 2026 MOEL statutory minimum hourly wage (10,320 KRW).
   */
  function auditHolidayPay(input, options = {}) {
    const evalDate = options.evaluationDate || DEFAULT_EVAL_DATE;
    const hourlyWage = toRawStr(input?.hourlyWage, '');
    const weeklyHours = toRawStr(input?.weeklyHours, '');
    const fullAttendance = input?.fullAttendance !== false;
    const hasActualPaid = input?.actualWeeklyPay !== '' && input?.actualWeeklyPay !== null && input?.actualWeeklyPay !== undefined;
    const actualWeeklyPay = hasActualPaid ? toRawStr(input.actualWeeklyPay, '') : '';
    const minWage = toRawStr(input?.minWage, String(MIN_WAGE_2026));

    const res = engine.evaluate({
      mode: 'holiday',
      startDate: '2025-01-02',
      endDate: '2026-12-26',
      wage3m: '0',
      annualBonus: '0',
      annualLeavePay: '0',
      ordinaryDailyWage: '0',
      weeklyHours15Plus: true,
      hourlyWage,
      weeklyHours,
      fullAttendance,
      hasActualWeeklyPay: hasActualPaid,
      actualWeeklyPay,
      minWage
    }, { evaluationDate: evalDate, now: options.now || new Date() });

    if (!res.actionsAllowed) {
      return {
        valid: false,
        reason: res.reason || 'missingWageOrHours',
        errorField: res.errorField || 'weeklyHours',
        reviewNotice: res.reviewNotice
      };
    }

    const o = res.snapshot.outputs;
    const eligibleHours = o.holEligibleHours;
    const eligible = o.holEligible;
    let auditStatus = 'eligible';
    if (!eligibleHours) auditStatus = 'under15h';
    else if (!fullAttendance) auditStatus = 'absent';

    let paidAudit = null;
    if (hasActualPaid) {
      const diffVsRequired = toNum(o.diffVsRequired);
      paidAudit = {
        actualWeeklyPay: toNum(CK.parseBigIntDecimalString(actualWeeklyPay)),
        diffVsContract: toNum(o.diffVsContract),
        diffVsMinWage: toNum(o.diffVsMinWage),
        diffVsRequired,
        underpaid: o.underpaid,
        shortfall: toNum(o.shortfall),
        monthlyShortfallEstimate: toNum(o.monthlyShortfallEstimate)
      };
    }

    return {
      valid: true,
      ruleSetId: res.snapshot.ruleSetId,
      reviewNotice: res.snapshot.reviewNotice,
      minWage: toNum(CK.parseBigIntDecimalString(minWage)),
      hourlyWage: toNum(CK.parseBigIntDecimalString(hourlyWage)),
      weeklyHours: Number(weeklyHours),
      fullAttendance,
      eligibleHours,
      eligible,
      auditStatus,
      holidayHours: toNum(o.holidayHoursHundredths) / 100,
      baseWeeklyPay: toNum(o.baseWeeklyPay),
      holidayPay: toNum(o.holidayPay),
      statutoryWeeklyTotal: toNum(o.statutoryWeeklyTotal),
      effectiveHourly: toNum(o.effectiveHourly),
      belowMinWage: o.belowMinWage,
      minWageGapPerHour: toNum(o.minWageGapPerHour),
      minWageBaseWeekly: toNum(o.minWageBaseWeekly),
      minWageHolidayPay: toNum(o.minWageHolidayPay),
      minWageStatutoryTotal: toNum(o.minWageStatutoryTotal),
      monthlyHolidayEstimate: toNum(o.monthlyHolidayEstimate),
      monthlyTotalEstimate: toNum(o.monthlyTotalEstimate),
      paidAudit
    };
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    SAMPLE_STATE,
    EMPTY_STATE,
    MIN_WAGE_2026,
    MIN_WEEKLY_HOURS,
    WEEKLY_FULL_HOURS,
    DEFAULT_EVAL_DATE,
    parseISODate,
    formatISODate,
    diffDays,
    checkReviewDue,
    normalizeStateV2,
    isValidPersistedState,
    transformV1ToV2,
    projectV2ToV1,
    migrateAndLoadState,
    saveStateDualWrite,
    calculateSeverance,
    auditHolidayPay
  });
});
