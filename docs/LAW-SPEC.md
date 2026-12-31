# LAW-SPEC: South Korea Statutory Severance Pay (`kr-severance-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `kr-severance-calc`
- **Jurisdiction**: South Korea (KR)
- **Statute / Scheme**: Act on the Guarantee of Employees' Retirement Benefits (*근로자퇴직급여 보장법*) Art. 8 — Statutory Severance Pay (`max(dailyAvgWage, dailyOrdinaryWage) × 30 × serviceDays / 365`)
- **Active Law Window**: `2022-04-14` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: KRW (₩); final severance pay rounded to nearest integer won.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Employment and Labor (고용노동부 / MOEL) | 퇴직금 계산기 및 법정 퇴직금 산정 공식 (1일 평균임금 × 30일 × 재직일수/365) | https://www.moel.go.kr/retirementpayCal.do |
| S2 | Ministry of Government Legislation (국가법령정보센터) | 근로자퇴직급여 보장법 제8조 (퇴직금제도의 설정 등) | https://www.law.go.kr/법령/근로자퇴직급여보장법/제8조 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `last3MonthsTotalWageKrw` | integer | `>= 0` | `12000000` | Total wages paid in the final 3 calendar months (including 3/12 of annual regular bonus and 3/12 of prior-year unused annual leave allowance). |
| `last3MonthsCalendarDays` | integer | `89..92` | `92` | Actual calendar days in the final 3 months (89–92 days). |
| `dailyOrdinaryWageKrw` | integer | `>= 0` | `0` | Statutory floor: if `dailyAvgWage < dailyOrdinaryWage`, `dailyOrdinaryWage` replaces `dailyAvgWage` (Labor Standards Act Art. 2(2)). |
| `serviceDays` | integer | `>= 0` | `365` | Total calendar days of continuous employment (`< 365` days -> `₩0` statutory severance). |

### 3.2 Core Statutory Constants (Art. 8)
1. **Eligibility**: `serviceDays >= 365` (1+ continuous year) and weekly working hours `>= 15` hours (S1, S2).
2. **Formula**: `dailyWage = max(last3MonthsTotalWageKrw / last3MonthsCalendarDays, dailyOrdinaryWageKrw)`; `severance = round0(dailyWage * 30 * (serviceDays / 365))`.

### 3.3 Exact Calculation Algorithm
```text
if serviceDays < 365:
  severanceKrw = 0
else:
  dailyAvg = last3MonthsTotalWageKrw / last3MonthsCalendarDays
  dailyBase = max(dailyAvg, dailyOrdinaryWageKrw)
  severanceKrw = round0(dailyBase * 30 * (serviceDays / 365))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (365 days exact, ₩9,200,000 / 92d -> daily ₩100k × 30 = ₩3,000,000)**: `last3MonthsTotalWageKrw=9200000, last3MonthsCalendarDays=92, dailyOrdinaryWageKrw=0, serviceDays=365, severanceKrw=3000000` (S1).
2. **Case 2 (364 days < 1 year -> ineligible ₩0)**: `last3MonthsTotalWageKrw=9200000, last3MonthsCalendarDays=92, dailyOrdinaryWageKrw=0, serviceDays=364, severanceKrw=0` (S2).
3. **Case 3 (730 days = 2 years, daily ₩100k -> ₩6,000,000)**: `last3MonthsTotalWageKrw=9200000, last3MonthsCalendarDays=92, dailyOrdinaryWageKrw=0, serviceDays=730, severanceKrw=6000000` (S1).
4. **Case 4 (Ordinary wage floor: dailyAvg ₩80k < dailyOrdinary ₩100k -> uses ₩100k -> ₩3,000,000)**: `last3MonthsTotalWageKrw=7360000, last3MonthsCalendarDays=92, dailyOrdinaryWageKrw=100000, serviceDays=365, severanceKrw=3000000` (S1).
5. **Case 5 (1,095 days = 3 years, ₩13,500,000 / 90d = ₩150k/d -> ₩13,500,000)**: `last3MonthsTotalWageKrw=13500000, last3MonthsCalendarDays=90, dailyOrdinaryWageKrw=0, serviceDays=1095, severanceKrw=13500000` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Korean Retirement Benefit Act Art. 8 severance formula (30d × serviceDays/365), 365-day threshold, and daily ordinary-wage floor across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B6 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` (`calculateSeverance`) matched Art. 8 severance formula and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
