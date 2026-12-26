'use strict';

(() => {
  const MIN_WAGE_2026 = 10320;
  const WEEKLY_FULL_HOURS = 40;
  const WEEKLY_HOLIDAY_MAX_HOURS = 8;
  const MIN_WEEKLY_HOURS = 15;
  const MS_PER_DAY = 86400000;
  const WEEKS_PER_MONTH = 365 / 7 / 12;

  function parseISODate(str) {
    if (typeof str !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    const utc = Date.UTC(y, mo - 1, d);
    const dt = new Date(utc);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
      return null;
    }
    return utc;
  }

  function formatISODate(utcMs) {
    if (!Number.isFinite(utcMs)) return '';
    const dt = new Date(utcMs);
    const y = String(dt.getUTCFullYear()).padStart(4, '0');
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function daysInMonthUTC(year, monthIndex) {
    return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  }

  function addYearsUTC(utcMs, years) {
    const dt = new Date(utcMs);
    const y = dt.getUTCFullYear() + years;
    const m = dt.getUTCMonth();
    const d = Math.min(dt.getUTCDate(), daysInMonthUTC(y, m));
    return Date.UTC(y, m, d);
  }

  function subtractMonthsUTC(utcMs, months) {
    const dt = new Date(utcMs);
    const totalMonths = dt.getUTCFullYear() * 12 + dt.getUTCMonth() - months;
    const y = Math.floor(totalMonths / 12);
    const m = ((totalMonths % 12) + 12) % 12;
    const d = Math.min(dt.getUTCDate(), daysInMonthUTC(y, m));
    return Date.UTC(y, m, d);
  }

  function diffDays(startMs, endMs) {
    return Math.round((endMs - startMs) / MS_PER_DAY);
  }

  function sanitizeMoney(val) {
    if (val === '' || val === null || val === undefined) return 0;
    const n = Number(String(val).replaceAll(',', '').trim());
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(n, 1e12);
  }

  function sanitizeHours(val) {
    if (val === '' || val === null || val === undefined) return 0;
    const n = Number(String(val).replaceAll(',', '').trim());
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(n, 168);
  }

  /**
   * Calculates statutory Korean severance pay (퇴직금) per 근로자퇴직급여 보장법 & 근로기준법.
   * Note: Per MOEL convention, endDate is the resignation date (day after last workday).
   */
  function calculateSeverance(input) {
    const startMs = parseISODate(input?.startDate);
    const endMs = parseISODate(input?.endDate);
    if (startMs === null || endMs === null || endMs <= startMs) {
      return { valid: false, reason: 'invalidDates' };
    }

    const serviceDays = diffDays(startMs, endMs);
    const anniversary1Yr = addYearsUTC(startMs, 1);
    const eligibleByTenure = endMs >= anniversary1Yr;
    const eligibleByHours = input?.weeklyHours15Plus !== false;
    const eligible = eligibleByTenure && eligibleByHours;

    const rawLookbackStart = subtractMonthsUTC(endMs, 3);
    const effectiveLookbackStart = Math.max(startMs, rawLookbackStart);
    const lookbackDays = Math.max(1, diffDays(effectiveLookbackStart, endMs));
    const lastWorkdayMs = endMs - MS_PER_DAY;

    const wage3m = sanitizeMoney(input?.wage3m);
    const annualBonus = sanitizeMoney(input?.annualBonus);
    const annualLeavePay = sanitizeMoney(input?.annualLeavePay);
    const ordinaryDailyWage = sanitizeMoney(input?.ordinaryDailyWage);

    const proratedBonus = annualBonus * (3 / 12);
    const proratedLeave = annualLeavePay * (3 / 12);
    const total3mCompensation = wage3m + proratedBonus + proratedLeave;
    const avgDailyWage = total3mCompensation / lookbackDays;
    const usedOrdinaryWage = ordinaryDailyWage > avgDailyWage;
    const appliedDailyWage = usedOrdinaryWage ? ordinaryDailyWage : avgDailyWage;

    const provisionalSeverance = Math.round(appliedDailyWage * 30 * (serviceDays / 365));
    const statutorySeverance = eligible ? provisionalSeverance : 0;

    return {
      valid: true,
      startDate: formatISODate(startMs),
      endDate: formatISODate(endMs),
      lastWorkday: formatISODate(lastWorkdayMs),
      lookbackStart: formatISODate(effectiveLookbackStart),
      lookbackEnd: formatISODate(lastWorkdayMs),
      serviceDays,
      lookbackDays,
      eligibleByTenure,
      eligibleByHours,
      eligible,
      wage3m,
      annualBonus,
      annualLeavePay,
      proratedBonus: Math.round(proratedBonus),
      proratedLeave: Math.round(proratedLeave),
      total3mCompensation: Math.round(total3mCompensation),
      avgDailyWage: Math.round(avgDailyWage),
      ordinaryDailyWage: Math.round(ordinaryDailyWage),
      usedOrdinaryWage,
      appliedDailyWage: Math.round(appliedDailyWage),
      provisionalSeverance,
      statutorySeverance
    };
  }

  /**
   * Audits part-time & full-time weekly holiday allowance (주휴수당) for 15h+ weeks.
   * Reference minimum wage: 2026 MOEL statutory minimum hourly wage (10,320 KRW).
   */
  function auditHolidayPay(input) {
    const hourlyWage = sanitizeMoney(input?.hourlyWage);
    const weeklyHours = sanitizeHours(input?.weeklyHours);
    const fullAttendance = input?.fullAttendance !== false;
    const hasActualPaid = input?.actualWeeklyPay !== '' && input?.actualWeeklyPay !== null && input?.actualWeeklyPay !== undefined;
    const actualWeeklyPay = hasActualPaid ? sanitizeMoney(input.actualWeeklyPay) : null;
    const minWage = sanitizeMoney(input?.minWage) || MIN_WAGE_2026;

    if (hourlyWage <= 0 || weeklyHours <= 0) {
      return { valid: false, reason: 'missingWageOrHours' };
    }

    const eligibleHours = weeklyHours >= MIN_WEEKLY_HOURS;
    const eligible = eligibleHours && fullAttendance;
    const cappedHours = Math.min(weeklyHours, WEEKLY_FULL_HOURS);
    const holidayHours = eligible ? (cappedHours / WEEKLY_FULL_HOURS) * WEEKLY_HOLIDAY_MAX_HOURS : 0;

    const baseWeeklyPay = Math.round(hourlyWage * weeklyHours);
    const holidayPay = Math.round(holidayHours * hourlyWage);
    const statutoryWeeklyTotal = baseWeeklyPay + holidayPay;
    const effectiveHourly = statutoryWeeklyTotal / weeklyHours;

    const belowMinWage = hourlyWage < minWage;
    const minWageGapPerHour = belowMinWage ? (minWage - hourlyWage) : 0;
    const minWageBaseWeekly = Math.round(minWage * weeklyHours);
    const minWageHolidayPay = Math.round(holidayHours * minWage);
    const minWageStatutoryTotal = minWageBaseWeekly + minWageHolidayPay;

    const monthlyHolidayEstimate = Math.round(holidayPay * WEEKS_PER_MONTH);
    const monthlyTotalEstimate = Math.round(statutoryWeeklyTotal * WEEKS_PER_MONTH);

    let auditStatus = 'eligible';
    if (!eligibleHours) auditStatus = 'under15h';
    else if (!fullAttendance) auditStatus = 'absent';

    let paidAudit = null;
    if (actualWeeklyPay !== null) {
      const diffVsContract = actualWeeklyPay - statutoryWeeklyTotal;
      const diffVsMinWage = actualWeeklyPay - minWageStatutoryTotal;
      const referenceTotal = Math.max(statutoryWeeklyTotal, minWageStatutoryTotal);
      const diffVsRequired = actualWeeklyPay - referenceTotal;
      paidAudit = {
        actualWeeklyPay,
        diffVsContract,
        diffVsMinWage,
        diffVsRequired,
        underpaid: diffVsRequired < 0,
        shortfall: diffVsRequired < 0 ? Math.abs(diffVsRequired) : 0,
        monthlyShortfallEstimate: diffVsRequired < 0 ? Math.round(Math.abs(diffVsRequired) * WEEKS_PER_MONTH) : 0
      };
    }

    return {
      valid: true,
      minWage,
      hourlyWage,
      weeklyHours,
      fullAttendance,
      eligibleHours,
      eligible,
      auditStatus,
      holidayHours: Number(holidayHours.toFixed(2)),
      baseWeeklyPay,
      holidayPay,
      statutoryWeeklyTotal,
      effectiveHourly: Math.round(effectiveHourly),
      belowMinWage,
      minWageGapPerHour,
      minWageBaseWeekly,
      minWageHolidayPay,
      minWageStatutoryTotal,
      monthlyHolidayEstimate,
      monthlyTotalEstimate,
      paidAudit
    };
  }

  const api = {
    MIN_WAGE_2026,
    MIN_WEEKLY_HOURS,
    WEEKLY_FULL_HOURS,
    parseISODate,
    formatISODate,
    diffDays,
    calculateSeverance,
    auditHolidayPay
  };

  if (typeof window !== 'undefined') {
    window.KrPayCalc = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
