'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "kr-severance-calc",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "KR",
    "jurisdiction": "KR",
    "taxYear": 2026,
    "effectiveFrom": "2022-04-14",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Ministry of Employment and Labor (고용노동부 / MOEL)",
    "officialUrl": "https://www.moel.go.kr/retirementpayCal.do",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Seoul",
    "sources": [
      "Act on the Guarantee of Employees' Retirement Benefits (근로자퇴직급여 보장법) Art. 8 — https://www.law.go.kr/법령/근로자퇴직급여보장법/제8조",
      "MOEL Statutory Severance Pay Calculator — https://www.moel.go.kr/retirementpayCal.do",
      "Labor Standards Act (근로기준법) — 1-day ordinary wage floor, weekly holiday allowance (15h+/week full attendance, capped at 8h), 2026 MOEL minimum wage 10,320 KRW/hr"
    ],
    "exclusions": [
      "Pre-tax statutory reference only; excludes retirement income tax (퇴직소득세), DC/DB pension investment returns, and collective-agreement enhancements"
    ],
    "assumptions": [
      "Resignation date (endDate) follows MOEL convention (day after last workday); severance rounded HALF_UP to nearest integer KRW; holiday hours capped at 8h/week"
    ]
  },
  "ruleSets": [
    {
      "id": "kr-retirement-act-2022-2026",
      "from": "2022-04-14",
      "toExclusive": "2027-01-01",
      "paramsRef": "kr2026"
    }
  ],
  "format": {
    "currency": "KRW",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "severance",
        "holiday"
      ],
      "default": "severance",
      "privacy": "public",
      "required": true
    },
    {
      "id": "startDate",
      "type": "date",
      "default": "2025-01-02",
      "privacy": "public",
      "required": true
    },
    {
      "id": "endDate",
      "type": "date",
      "default": "2026-12-26",
      "privacy": "public",
      "required": true
    },
    {
      "id": "wage3m",
      "type": "integer",
      "min": "0",
      "max": "1000000000000",
      "default": "9000000",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "annualBonus",
      "type": "integer",
      "min": "0",
      "max": "1000000000000",
      "default": "2400000",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "annualLeavePay",
      "type": "integer",
      "min": "0",
      "max": "1000000000000",
      "default": "300000",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "ordinaryDailyWage",
      "type": "integer",
      "min": "0",
      "max": "1000000000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "weeklyHours15Plus",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "hourlyWage",
      "type": "integer",
      "min": "0",
      "max": "1000000000000",
      "default": "10320",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "weeklyHours",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "16800",
      "default": "20",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "public",
      "required": false
    },
    {
      "id": "fullAttendance",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "hasActualWeeklyPay",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "actualWeeklyPay",
      "type": "integer",
      "min": "0",
      "max": "1000000000000",
      "default": "215000",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "minWage",
      "type": "integer",
      "min": "1",
      "max": "1000000000",
      "default": "10320",
      "emptyValue": "10320",
      "allowGrouping": false,
      "privacy": "public",
      "required": false
    }
  ],
  "params": {
    "kr2026": {
      "maxMoneyKrw": "1000000000000",
      "maxWeeklyHoursHundredths": "16800",
      "minWageKrw": "10320",
      "minWeeklyHoursHundredths": "1500",
      "weeklyFullHoursHundredths": "4000",
      "weeklyHolidayMaxHoursHundredths": "800",
      "severanceMultiplierDays": "30",
      "yearBaseDays": "365",
      "weeksPerMonthNum": "365",
      "weeksPerMonthDen": "84",
      "monthDaysNonLeap": {
        "1": "31",
        "2": "28",
        "3": "31",
        "4": "30",
        "5": "31",
        "6": "30",
        "7": "31",
        "8": "31",
        "9": "30",
        "10": "31",
        "11": "30",
        "12": "31"
      },
      "monthDaysLeap": {
        "1": "31",
        "2": "29",
        "3": "31",
        "4": "30",
        "5": "31",
        "6": "30",
        "7": "31",
        "8": "31",
        "9": "30",
        "10": "31",
        "11": "30",
        "12": "31"
      }
    }
  },
  "nodes": [
    {
      "id": "isHolidayMode",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "holiday"
        }
      ]
    },
    {
      "id": "serviceSpan",
      "op": "date.days",
      "args": [
        "$in.startDate",
        "$in.endDate"
      ],
      "includeStart": true,
      "includeEnd": false
    },
    {
      "id": "serviceDays",
      "op": "const",
      "value": "$n.serviceSpan.calendarDays"
    },
    {
      "id": "tenure",
      "op": "date.tenure",
      "args": [
        "$in.startDate",
        "$in.endDate"
      ],
      "feb29Policy": "feb28"
    },
    {
      "id": "eligibleByTenure",
      "op": "logic.gte",
      "args": [
        "$n.tenure.fullYears",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "eligibleByHours",
      "op": "logic.eq",
      "args": [
        "$in.weeklyHours15Plus",
        {
          "literal": true
        }
      ]
    },
    {
      "id": "eligible",
      "op": "logic.and",
      "args": [
        "$n.eligibleByTenure",
        "$n.eligibleByHours"
      ]
    },
    {
      "id": "endAnchor",
      "op": "date.tenure",
      "args": [
        {
          "literal": "1900-01-01"
        },
        "$in.endDate"
      ],
      "feb29Policy": "feb28"
    },
    {
      "id": "endYear",
      "op": "math.add",
      "args": [
        {
          "int": "1900"
        },
        "$n.endAnchor.fullYears"
      ]
    },
    {
      "id": "endMonth",
      "op": "math.add",
      "args": [
        "$n.endAnchor.remMonths",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "endDay",
      "op": "math.add",
      "args": [
        "$n.endAnchor.remDays",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "pm1Raw",
      "op": "math.sub",
      "args": [
        "$n.endMonth",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "pm1Wrap",
      "op": "logic.lte",
      "args": [
        "$n.pm1Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm1Plus12",
      "op": "math.add",
      "args": [
        "$n.pm1Raw",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "pm1Month",
      "op": "logic.if",
      "args": [
        "$n.pm1Wrap",
        "$n.pm1Plus12",
        "$n.pm1Raw"
      ]
    },
    {
      "id": "endYearMinus1",
      "op": "math.sub",
      "args": [
        "$n.endYear",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "pm1Year",
      "op": "logic.if",
      "args": [
        "$n.pm1Wrap",
        "$n.endYearMinus1",
        "$n.endYear"
      ]
    },
    {
      "id": "pm1YDiv4",
      "op": "math.divRound",
      "args": [
        "$n.pm1Year",
        {
          "int": "4"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm1YMod4",
      "op": "math.sub",
      "args": [
        "$n.pm1Year",
        "$n.pm1YDiv4Mul4"
      ]
    },
    {
      "id": "pm1YDiv4Mul4",
      "op": "math.mul",
      "args": [
        "$n.pm1YDiv4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "pm1YDiv100",
      "op": "math.divRound",
      "args": [
        "$n.pm1Year",
        {
          "int": "100"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm1YDiv100Mul100",
      "op": "math.mul",
      "args": [
        "$n.pm1YDiv100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "pm1YMod100",
      "op": "math.sub",
      "args": [
        "$n.pm1Year",
        "$n.pm1YDiv100Mul100"
      ]
    },
    {
      "id": "pm1YDiv400",
      "op": "math.divRound",
      "args": [
        "$n.pm1Year",
        {
          "int": "400"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm1YDiv400Mul400",
      "op": "math.mul",
      "args": [
        "$n.pm1YDiv400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "pm1YMod400",
      "op": "math.sub",
      "args": [
        "$n.pm1Year",
        "$n.pm1YDiv400Mul400"
      ]
    },
    {
      "id": "pm1Div4Ok",
      "op": "logic.eq",
      "args": [
        "$n.pm1YMod4",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm1Not100",
      "op": "logic.ne",
      "args": [
        "$n.pm1YMod100",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm1Div400Ok",
      "op": "logic.eq",
      "args": [
        "$n.pm1YMod400",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm1LeapStd",
      "op": "logic.and",
      "args": [
        "$n.pm1Div4Ok",
        "$n.pm1Not100"
      ]
    },
    {
      "id": "pm1IsLeap",
      "op": "logic.or",
      "args": [
        "$n.pm1LeapStd",
        "$n.pm1Div400Ok"
      ]
    },
    {
      "id": "pm1DaysNon",
      "op": "lookup.exact",
      "args": [
        "$p.monthDaysNonLeap",
        "$n.pm1Month"
      ]
    },
    {
      "id": "pm1DaysLeap",
      "op": "lookup.exact",
      "args": [
        "$p.monthDaysLeap",
        "$n.pm1Month"
      ]
    },
    {
      "id": "pm1Days",
      "op": "logic.if",
      "args": [
        "$n.pm1IsLeap",
        "$n.pm1DaysLeap",
        "$n.pm1DaysNon"
      ]
    },
    {
      "id": "pm2Raw",
      "op": "math.sub",
      "args": [
        "$n.endMonth",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "pm2Wrap",
      "op": "logic.lte",
      "args": [
        "$n.pm2Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm2Plus12",
      "op": "math.add",
      "args": [
        "$n.pm2Raw",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "pm2Month",
      "op": "logic.if",
      "args": [
        "$n.pm2Wrap",
        "$n.pm2Plus12",
        "$n.pm2Raw"
      ]
    },
    {
      "id": "pm2Year",
      "op": "logic.if",
      "args": [
        "$n.pm2Wrap",
        "$n.endYearMinus1",
        "$n.endYear"
      ]
    },
    {
      "id": "pm2YDiv4",
      "op": "math.divRound",
      "args": [
        "$n.pm2Year",
        {
          "int": "4"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm2YDiv4Mul4",
      "op": "math.mul",
      "args": [
        "$n.pm2YDiv4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "pm2YMod4",
      "op": "math.sub",
      "args": [
        "$n.pm2Year",
        "$n.pm2YDiv4Mul4"
      ]
    },
    {
      "id": "pm2YDiv100",
      "op": "math.divRound",
      "args": [
        "$n.pm2Year",
        {
          "int": "100"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm2YDiv100Mul100",
      "op": "math.mul",
      "args": [
        "$n.pm2YDiv100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "pm2YMod100",
      "op": "math.sub",
      "args": [
        "$n.pm2Year",
        "$n.pm2YDiv100Mul100"
      ]
    },
    {
      "id": "pm2YDiv400",
      "op": "math.divRound",
      "args": [
        "$n.pm2Year",
        {
          "int": "400"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm2YDiv400Mul400",
      "op": "math.mul",
      "args": [
        "$n.pm2YDiv400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "pm2YMod400",
      "op": "math.sub",
      "args": [
        "$n.pm2Year",
        "$n.pm2YDiv400Mul400"
      ]
    },
    {
      "id": "pm2Div4Ok",
      "op": "logic.eq",
      "args": [
        "$n.pm2YMod4",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm2Not100",
      "op": "logic.ne",
      "args": [
        "$n.pm2YMod100",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm2Div400Ok",
      "op": "logic.eq",
      "args": [
        "$n.pm2YMod400",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm2LeapStd",
      "op": "logic.and",
      "args": [
        "$n.pm2Div4Ok",
        "$n.pm2Not100"
      ]
    },
    {
      "id": "pm2IsLeap",
      "op": "logic.or",
      "args": [
        "$n.pm2LeapStd",
        "$n.pm2Div400Ok"
      ]
    },
    {
      "id": "pm2DaysNon",
      "op": "lookup.exact",
      "args": [
        "$p.monthDaysNonLeap",
        "$n.pm2Month"
      ]
    },
    {
      "id": "pm2DaysLeap",
      "op": "lookup.exact",
      "args": [
        "$p.monthDaysLeap",
        "$n.pm2Month"
      ]
    },
    {
      "id": "pm2Days",
      "op": "logic.if",
      "args": [
        "$n.pm2IsLeap",
        "$n.pm2DaysLeap",
        "$n.pm2DaysNon"
      ]
    },
    {
      "id": "pm3Raw",
      "op": "math.sub",
      "args": [
        "$n.endMonth",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "pm3Wrap",
      "op": "logic.lte",
      "args": [
        "$n.pm3Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm3Plus12",
      "op": "math.add",
      "args": [
        "$n.pm3Raw",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "pm3Month",
      "op": "logic.if",
      "args": [
        "$n.pm3Wrap",
        "$n.pm3Plus12",
        "$n.pm3Raw"
      ]
    },
    {
      "id": "pm3Year",
      "op": "logic.if",
      "args": [
        "$n.pm3Wrap",
        "$n.endYearMinus1",
        "$n.endYear"
      ]
    },
    {
      "id": "pm3YDiv4",
      "op": "math.divRound",
      "args": [
        "$n.pm3Year",
        {
          "int": "4"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm3YDiv4Mul4",
      "op": "math.mul",
      "args": [
        "$n.pm3YDiv4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "pm3YMod4",
      "op": "math.sub",
      "args": [
        "$n.pm3Year",
        "$n.pm3YDiv4Mul4"
      ]
    },
    {
      "id": "pm3YDiv100",
      "op": "math.divRound",
      "args": [
        "$n.pm3Year",
        {
          "int": "100"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm3YDiv100Mul100",
      "op": "math.mul",
      "args": [
        "$n.pm3YDiv100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "pm3YMod100",
      "op": "math.sub",
      "args": [
        "$n.pm3Year",
        "$n.pm3YDiv100Mul100"
      ]
    },
    {
      "id": "pm3YDiv400",
      "op": "math.divRound",
      "args": [
        "$n.pm3Year",
        {
          "int": "400"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "pm3YDiv400Mul400",
      "op": "math.mul",
      "args": [
        "$n.pm3YDiv400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "pm3YMod400",
      "op": "math.sub",
      "args": [
        "$n.pm3Year",
        "$n.pm3YDiv400Mul400"
      ]
    },
    {
      "id": "pm3Div4Ok",
      "op": "logic.eq",
      "args": [
        "$n.pm3YMod4",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm3Not100",
      "op": "logic.ne",
      "args": [
        "$n.pm3YMod100",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm3Div400Ok",
      "op": "logic.eq",
      "args": [
        "$n.pm3YMod400",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pm3LeapStd",
      "op": "logic.and",
      "args": [
        "$n.pm3Div4Ok",
        "$n.pm3Not100"
      ]
    },
    {
      "id": "pm3IsLeap",
      "op": "logic.or",
      "args": [
        "$n.pm3LeapStd",
        "$n.pm3Div400Ok"
      ]
    },
    {
      "id": "pm3DaysNon",
      "op": "lookup.exact",
      "args": [
        "$p.monthDaysNonLeap",
        "$n.pm3Month"
      ]
    },
    {
      "id": "pm3DaysLeap",
      "op": "lookup.exact",
      "args": [
        "$p.monthDaysLeap",
        "$n.pm3Month"
      ]
    },
    {
      "id": "pm3Days",
      "op": "logic.if",
      "args": [
        "$n.pm3IsLeap",
        "$n.pm3DaysLeap",
        "$n.pm3DaysNon"
      ]
    },
    {
      "id": "pm12Days",
      "op": "math.add",
      "args": [
        "$n.pm1Days",
        "$n.pm2Days"
      ]
    },
    {
      "id": "sum3MonthsDays",
      "op": "math.add",
      "args": [
        "$n.pm12Days",
        "$n.pm3Days"
      ]
    },
    {
      "id": "clampedPrevDay",
      "op": "math.min",
      "args": [
        "$n.endDay",
        "$n.pm3Days"
      ]
    },
    {
      "id": "dayDelta",
      "op": "math.sub",
      "args": [
        "$n.endDay",
        "$n.clampedPrevDay"
      ]
    },
    {
      "id": "rawLookbackDays",
      "op": "math.add",
      "args": [
        "$n.sum3MonthsDays",
        "$n.dayDelta"
      ]
    },
    {
      "id": "lookbackClamped",
      "op": "math.min",
      "args": [
        "$n.serviceDays",
        "$n.rawLookbackDays"
      ]
    },
    {
      "id": "lookbackDays",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.lookbackClamped"
      ]
    },
    {
      "id": "checkedWage3m",
      "op": "round.clamp",
      "args": [
        "$in.wage3m"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyKrw",
      "errorField": "wage3m"
    },
    {
      "id": "checkedAnnualBonus",
      "op": "round.clamp",
      "args": [
        "$in.annualBonus"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyKrw",
      "errorField": "annualBonus"
    },
    {
      "id": "checkedAnnualLeave",
      "op": "round.clamp",
      "args": [
        "$in.annualLeavePay"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyKrw",
      "errorField": "annualLeavePay"
    },
    {
      "id": "checkedOrdinaryDaily",
      "op": "round.clamp",
      "args": [
        "$in.ordinaryDailyWage"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyKrw",
      "errorField": "ordinaryDailyWage"
    },
    {
      "id": "wage3mX4",
      "op": "math.mul",
      "args": [
        "$n.checkedWage3m",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "bonusPlusLeave",
      "op": "math.add",
      "args": [
        "$n.checkedAnnualBonus",
        "$n.checkedAnnualLeave"
      ]
    },
    {
      "id": "total3mX4",
      "op": "math.add",
      "args": [
        "$n.wage3mX4",
        "$n.bonusPlusLeave"
      ]
    },
    {
      "id": "proratedBonus",
      "op": "math.divRound",
      "args": [
        "$n.checkedAnnualBonus",
        {
          "int": "4"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "proratedLeave",
      "op": "math.divRound",
      "args": [
        "$n.checkedAnnualLeave",
        {
          "int": "4"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "total3mCompensation",
      "op": "math.divRound",
      "args": [
        "$n.total3mX4",
        {
          "int": "4"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "lookbackDenX4",
      "op": "math.mul",
      "args": [
        "$n.lookbackDays",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "avgDailyWage",
      "op": "math.divRound",
      "args": [
        "$n.total3mX4",
        "$n.lookbackDenX4"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ordThresholdX4",
      "op": "math.mul",
      "args": [
        "$n.checkedOrdinaryDaily",
        "$n.lookbackDenX4"
      ]
    },
    {
      "id": "usedOrdinaryWage",
      "op": "logic.gt",
      "args": [
        "$n.ordThresholdX4",
        "$n.total3mX4"
      ]
    },
    {
      "id": "appliedDailyWage",
      "op": "logic.if",
      "args": [
        "$n.usedOrdinaryWage",
        "$n.checkedOrdinaryDaily",
        "$n.avgDailyWage"
      ]
    },
    {
      "id": "total3mX4Mul30",
      "op": "math.mul",
      "args": [
        "$n.total3mX4",
        "$p.severanceMultiplierDays"
      ]
    },
    {
      "id": "sevFromAvgDen",
      "op": "math.mul",
      "args": [
        "$n.lookbackDenX4",
        "$p.yearBaseDays"
      ]
    },
    {
      "id": "sevFromAvg",
      "op": "math.mulDivRound",
      "args": [
        "$n.total3mX4Mul30",
        "$n.serviceDays",
        "$n.sevFromAvgDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ordMul30",
      "op": "math.mul",
      "args": [
        "$n.checkedOrdinaryDaily",
        "$p.severanceMultiplierDays"
      ]
    },
    {
      "id": "sevFromOrd",
      "op": "math.mulDivRound",
      "args": [
        "$n.ordMul30",
        "$n.serviceDays",
        "$p.yearBaseDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "provisionalSeverance",
      "op": "logic.if",
      "args": [
        "$n.usedOrdinaryWage",
        "$n.sevFromOrd",
        "$n.sevFromAvg"
      ]
    },
    {
      "id": "statutorySeverance",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.provisionalSeverance",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "holWageMinReq",
      "op": "logic.if",
      "args": [
        "$n.isHolidayMode",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "holHoursMinReq",
      "op": "logic.if",
      "args": [
        "$n.isHolidayMode",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "checkedHourlyWage",
      "op": "round.clamp",
      "args": [
        "$in.hourlyWage"
      ],
      "hardMin": "$n.holWageMinReq",
      "hardMax": "$p.maxMoneyKrw",
      "errorField": "hourlyWage"
    },
    {
      "id": "checkedWeeklyHours",
      "op": "round.clamp",
      "args": [
        "$in.weeklyHours"
      ],
      "hardMin": "$n.holHoursMinReq",
      "hardMax": "$p.maxWeeklyHoursHundredths",
      "errorField": "weeklyHours"
    },
    {
      "id": "checkedActualPaid",
      "op": "round.clamp",
      "args": [
        "$in.actualWeeklyPay"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMoneyKrw",
      "errorField": "actualWeeklyPay"
    },
    {
      "id": "checkedMinWage",
      "op": "round.clamp",
      "args": [
        "$in.minWage"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxMoneyKrw",
      "errorField": "minWage"
    },
    {
      "id": "holEligibleHours",
      "op": "logic.gte",
      "args": [
        "$n.checkedWeeklyHours",
        "$p.minWeeklyHoursHundredths"
      ]
    },
    {
      "id": "holFullAttendance",
      "op": "logic.eq",
      "args": [
        "$in.fullAttendance",
        {
          "literal": true
        }
      ]
    },
    {
      "id": "holEligible",
      "op": "logic.and",
      "args": [
        "$n.holEligibleHours",
        "$n.holFullAttendance"
      ]
    },
    {
      "id": "cappedHoursHundredths",
      "op": "math.min",
      "args": [
        "$n.checkedWeeklyHours",
        "$p.weeklyFullHoursHundredths"
      ]
    },
    {
      "id": "holidayHoursRaw",
      "op": "math.divRound",
      "args": [
        "$n.cappedHoursHundredths",
        {
          "int": "5"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "holidayHoursHundredths",
      "op": "logic.if",
      "args": [
        "$n.holEligible",
        "$n.holidayHoursRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "activeCappedHoursForPay",
      "op": "logic.if",
      "args": [
        "$n.holEligible",
        "$n.cappedHoursHundredths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "baseWeeklyPay",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedHourlyWage",
        "$n.checkedWeeklyHours",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "holidayPay",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedHourlyWage",
        "$n.activeCappedHoursForPay",
        {
          "int": "500"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "statutoryWeeklyTotal",
      "op": "math.add",
      "args": [
        "$n.baseWeeklyPay",
        "$n.holidayPay"
      ]
    },
    {
      "id": "effectiveHourlySafeDen",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.checkedWeeklyHours"
      ]
    },
    {
      "id": "effectiveHourlyRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.statutoryWeeklyTotal",
        {
          "int": "100"
        },
        "$n.effectiveHourlySafeDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasPositiveWeeklyHours",
      "op": "logic.gt",
      "args": [
        "$n.checkedWeeklyHours",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "effectiveHourly",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveWeeklyHours",
        "$n.effectiveHourlyRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "belowMinWage",
      "op": "logic.lt",
      "args": [
        "$n.checkedHourlyWage",
        "$n.checkedMinWage"
      ]
    },
    {
      "id": "rawMinWageGap",
      "op": "math.sub",
      "args": [
        "$n.checkedMinWage",
        "$n.checkedHourlyWage"
      ]
    },
    {
      "id": "minWageGapPerHour",
      "op": "logic.if",
      "args": [
        "$n.belowMinWage",
        "$n.rawMinWageGap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "minWageBaseWeekly",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedMinWage",
        "$n.checkedWeeklyHours",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "minWageHolidayPay",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedMinWage",
        "$n.activeCappedHoursForPay",
        {
          "int": "500"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "minWageStatutoryTotal",
      "op": "math.add",
      "args": [
        "$n.minWageBaseWeekly",
        "$n.minWageHolidayPay"
      ]
    },
    {
      "id": "monthlyHolidayEstimate",
      "op": "math.mulDivRound",
      "args": [
        "$n.holidayPay",
        "$p.weeksPerMonthNum",
        "$p.weeksPerMonthDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyTotalEstimate",
      "op": "math.mulDivRound",
      "args": [
        "$n.statutoryWeeklyTotal",
        "$p.weeksPerMonthNum",
        "$p.weeksPerMonthDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "referenceWeeklyTotal",
      "op": "math.max",
      "args": [
        "$n.statutoryWeeklyTotal",
        "$n.minWageStatutoryTotal"
      ]
    },
    {
      "id": "diffVsContract",
      "op": "math.sub",
      "args": [
        "$n.checkedActualPaid",
        "$n.statutoryWeeklyTotal"
      ]
    },
    {
      "id": "diffVsMinWage",
      "op": "math.sub",
      "args": [
        "$n.checkedActualPaid",
        "$n.minWageStatutoryTotal"
      ]
    },
    {
      "id": "diffVsRequired",
      "op": "math.sub",
      "args": [
        "$n.checkedActualPaid",
        "$n.referenceWeeklyTotal"
      ]
    },
    {
      "id": "isShortfall",
      "op": "logic.lt",
      "args": [
        "$n.diffVsRequired",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "underpaid",
      "op": "logic.and",
      "args": [
        "$in.hasActualWeeklyPay",
        "$n.isShortfall"
      ]
    },
    {
      "id": "negDiffVsRequired",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.diffVsRequired"
      ]
    },
    {
      "id": "shortfall",
      "op": "logic.if",
      "args": [
        "$n.underpaid",
        "$n.negDiffVsRequired",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "monthlyShortfallEstimate",
      "op": "math.mulDivRound",
      "args": [
        "$n.shortfall",
        "$p.weeksPerMonthNum",
        "$p.weeksPerMonthDen"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "serviceDays",
      "ref": "$n.serviceDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "lookbackDays",
      "ref": "$n.lookbackDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "eligibleByTenure",
      "ref": "$n.eligibleByTenure",
      "type": "boolean"
    },
    {
      "id": "eligibleByHours",
      "ref": "$n.eligibleByHours",
      "type": "boolean"
    },
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean"
    },
    {
      "id": "proratedBonus",
      "ref": "$n.proratedBonus",
      "type": "money"
    },
    {
      "id": "proratedLeave",
      "ref": "$n.proratedLeave",
      "type": "money"
    },
    {
      "id": "total3mCompensation",
      "ref": "$n.total3mCompensation",
      "type": "money"
    },
    {
      "id": "avgDailyWage",
      "ref": "$n.avgDailyWage",
      "type": "money"
    },
    {
      "id": "ordinaryDailyWage",
      "ref": "$n.checkedOrdinaryDaily",
      "type": "money"
    },
    {
      "id": "usedOrdinaryWage",
      "ref": "$n.usedOrdinaryWage",
      "type": "boolean"
    },
    {
      "id": "appliedDailyWage",
      "ref": "$n.appliedDailyWage",
      "type": "money"
    },
    {
      "id": "provisionalSeverance",
      "ref": "$n.provisionalSeverance",
      "type": "money"
    },
    {
      "id": "statutorySeverance",
      "ref": "$n.statutorySeverance",
      "type": "money"
    },
    {
      "id": "holEligibleHours",
      "ref": "$n.holEligibleHours",
      "type": "boolean"
    },
    {
      "id": "holEligible",
      "ref": "$n.holEligible",
      "type": "boolean"
    },
    {
      "id": "holidayHoursHundredths",
      "ref": "$n.holidayHoursHundredths",
      "type": "integer",
      "unit": "0.01h"
    },
    {
      "id": "baseWeeklyPay",
      "ref": "$n.baseWeeklyPay",
      "type": "money"
    },
    {
      "id": "holidayPay",
      "ref": "$n.holidayPay",
      "type": "money"
    },
    {
      "id": "statutoryWeeklyTotal",
      "ref": "$n.statutoryWeeklyTotal",
      "type": "money"
    },
    {
      "id": "effectiveHourly",
      "ref": "$n.effectiveHourly",
      "type": "money"
    },
    {
      "id": "belowMinWage",
      "ref": "$n.belowMinWage",
      "type": "boolean"
    },
    {
      "id": "minWageGapPerHour",
      "ref": "$n.minWageGapPerHour",
      "type": "money"
    },
    {
      "id": "minWageBaseWeekly",
      "ref": "$n.minWageBaseWeekly",
      "type": "money"
    },
    {
      "id": "minWageHolidayPay",
      "ref": "$n.minWageHolidayPay",
      "type": "money"
    },
    {
      "id": "minWageStatutoryTotal",
      "ref": "$n.minWageStatutoryTotal",
      "type": "money"
    },
    {
      "id": "monthlyHolidayEstimate",
      "ref": "$n.monthlyHolidayEstimate",
      "type": "money"
    },
    {
      "id": "monthlyTotalEstimate",
      "ref": "$n.monthlyTotalEstimate",
      "type": "money"
    },
    {
      "id": "diffVsContract",
      "ref": "$n.diffVsContract",
      "type": "money"
    },
    {
      "id": "diffVsMinWage",
      "ref": "$n.diffVsMinWage",
      "type": "money"
    },
    {
      "id": "diffVsRequired",
      "ref": "$n.diffVsRequired",
      "type": "money"
    },
    {
      "id": "underpaid",
      "ref": "$n.underpaid",
      "type": "boolean"
    },
    {
      "id": "shortfall",
      "ref": "$n.shortfall",
      "type": "money"
    },
    {
      "id": "monthlyShortfallEstimate",
      "ref": "$n.monthlyShortfallEstimate",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "statutorySeverance",
          "statutoryWeeklyTotal",
          "appliedDailyWage",
          "holidayPay"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "severance",
      "holiday"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "allowlist",
    "shareFields": [
      "mode",
      "startDate",
      "endDate",
      "weeklyHours15Plus",
      "weeklyHours",
      "fullAttendance"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "KR-SEV-LAW-01-365D-3M",
      "KR-SEV-LAW-02-364D-INELIGIBLE",
      "KR-SEV-LAW-03-730D-6M",
      "KR-SEV-LAW-04-ORDINARY-FLOOR",
      "KR-SEV-LAW-05-1095D-90D-13M5",
      "KR-SEV-BONUS-LEAVE-PRORATE",
      "KR-SEV-LEAP-365D-INELIGIBLE",
      "KR-SEV-MONTHEND-MAY31-FEB28",
      "KR-HOL-20H-MINWAGE-SHORTFALL",
      "KR-HOL-44H-CAPPED-8H",
      "KR-HOL-IEEE754-HALF-TIE-FIX"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
