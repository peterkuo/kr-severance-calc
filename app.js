'use strict';

(() => {
  const el = id => document.getElementById(id);
  const LANG_KEY = 'kr-severance-calc.language';
  const STATE_KEY = 'kr-severance-calc.state.v1';
  const SCHEMA_VERSION = 1;

  const SAMPLE_STATE = {
    schemaVersion: SCHEMA_VERSION,
    tab: 'severance',
    severance: {
      startDate: '2025-01-02',
      endDate: '2026-12-26',
      wage3m: '9000000',
      annualBonus: '2400000',
      annualLeavePay: '300000',
      ordinaryDailyWage: '',
      weeklyHours15Plus: true
    },
    holiday: {
      hourlyWage: '10320',
      weeklyHours: '20',
      fullAttendance: true,
      actualWeeklyPay: '215000'
    }
  };

  const EMPTY_STATE = {
    schemaVersion: SCHEMA_VERSION,
    tab: 'severance',
    severance: {
      startDate: '2025-01-02',
      endDate: '2026-12-26',
      wage3m: '',
      annualBonus: '',
      annualLeavePay: '',
      ordinaryDailyWage: '',
      weeklyHours15Plus: true
    },
    holiday: {
      hourlyWage: '10320',
      weeklyHours: '',
      fullAttendance: true,
      actualWeeklyPay: ''
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeTextField(v, maxLen = 20) {
    if (v === null || v === undefined) return '';
    return String(v).slice(0, maxLen);
  }

  function normalizeState(raw) {
    const base = clone(SAMPLE_STATE);
    if (!raw || typeof raw !== 'object') return base;
    if (raw.tab === 'severance' || raw.tab === 'holiday') base.tab = raw.tab;
    if (raw.severance && typeof raw.severance === 'object') {
      const s = raw.severance;
      if (window.KrPayCalc.parseISODate(s.startDate) !== null) base.severance.startDate = s.startDate;
      if (window.KrPayCalc.parseISODate(s.endDate) !== null) base.severance.endDate = s.endDate;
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

  function loadInitialState() {
    if (location.hash && location.hash.length > 1) {
      try {
        const params = new URLSearchParams(location.hash.slice(1));
        const fromHash = clone(SAMPLE_STATE);
        let touched = false;
        const tab = params.get('tab');
        if (tab === 'severance' || tab === 'holiday') { fromHash.tab = tab; touched = true; }
        if (params.has('start') && window.KrPayCalc.parseISODate(params.get('start')) !== null) {
          fromHash.severance.startDate = params.get('start'); touched = true;
        }
        if (params.has('end') && window.KrPayCalc.parseISODate(params.get('end')) !== null) {
          fromHash.severance.endDate = params.get('end'); touched = true;
        }
        if (params.has('w3m')) { fromHash.severance.wage3m = sanitizeTextField(params.get('w3m')); touched = true; }
        if (params.has('bonus')) { fromHash.severance.annualBonus = sanitizeTextField(params.get('bonus')); touched = true; }
        if (params.has('leave')) { fromHash.severance.annualLeavePay = sanitizeTextField(params.get('leave')); touched = true; }
        if (params.has('ord')) { fromHash.severance.ordinaryDailyWage = sanitizeTextField(params.get('ord')); touched = true; }
        if (params.has('h15')) { fromHash.severance.weeklyHours15Plus = params.get('h15') !== '0'; touched = true; }
        if (params.has('hw')) { fromHash.holiday.hourlyWage = sanitizeTextField(params.get('hw')); touched = true; }
        if (params.has('wh')) { fromHash.holiday.weeklyHours = sanitizeTextField(params.get('wh')); touched = true; }
        if (params.has('att')) { fromHash.holiday.fullAttendance = params.get('att') !== '0'; touched = true; }
        if (params.has('paid')) { fromHash.holiday.actualWeeklyPay = sanitizeTextField(params.get('paid')); touched = true; }
        if (touched) return fromHash;
      } catch { /* ignore invalid hash */ }
    }
    try {
      const saved = localStorage.getItem(STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return normalizeState(parsed);
      }
    } catch { /* corrupt or restricted storage: fall back safely */ }
    return clone(SAMPLE_STATE);
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch { /* ignore storage quota or private mode */ }
  }

  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  let toastTimer = 0;
  let undoSnapshot = null;
  let userDirty = false;
  window.hasUnsavedEdits = () => userDirty;

  function hideToast() {
    clearTimeout(toastTimer);
    if (!toast) return;
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }

  function showToast(message, options = {}) {
    if (!toast) return;
    const durationMs = options.durationMs ?? 1800;
    clearTimeout(toastTimer);
    toast.replaceChildren();
    const span = document.createElement('span');
    span.textContent = String(message ?? '');
    toast.append(span);
    if (typeof options.onUndo === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = options.undoLabel || 'Undo';
      btn.onclick = () => {
        hideToast();
        options.onUndo();
      };
      toast.append(btn);
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, durationMs);
  }

  // Language setup (ko + en, safe fallback to en)
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  el('version').textContent = RELEASE;
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function fmtNum(n) {
    return Math.round(n).toLocaleString(currentLang() === 'ko' ? 'ko-KR' : 'en-US');
  }

  function fmtWon(n) {
    const lang = currentLang();
    return lang === 'ko' ? `${fmtNum(n)}원` : `₩${fmtNum(n)}`;
  }

  function translate() {
    const code = currentLang();
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) {
      el(id)?.setAttribute('aria-label', t[id]);
    }
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key] !== undefined) node.textContent = t[key];
    }
    const titleText = t.appTitle;
    document.title = titleText;
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'kr-severance-calc', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    renderResult();
  }

  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });

  el('help').onclick = () => dialog.showModal();

  // State binding
  let state = loadInitialState();

  function applyStateToInputs() {
    const isSev = state.tab === 'severance';
    el('tabSeverance').setAttribute('aria-selected', String(isSev));
    el('tabHoliday').setAttribute('aria-selected', String(!isSev));
    el('panelSeverance').hidden = !isSev;
    el('panelHoliday').hidden = isSev;

    el('sevStart').value = state.severance.startDate;
    el('sevEnd').value = state.severance.endDate;
    el('sevWage3m').value = state.severance.wage3m;
    el('sevBonus').value = state.severance.annualBonus;
    el('sevLeave').value = state.severance.annualLeavePay;
    el('sevOrdinary').value = state.severance.ordinaryDailyWage;
    el('sevHours15').checked = state.severance.weeklyHours15Plus;

    el('holWage').value = state.holiday.hourlyWage;
    el('holHours').value = state.holiday.weeklyHours;
    el('holAttendance').checked = state.holiday.fullAttendance;
    el('holActualPaid').value = state.holiday.actualWeeklyPay;
  }

  function addRow(list, label, value, tone = '') {
    const row = document.createElement('div');
    row.className = 'ledger-row' + (tone ? ' ' + tone : '');
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    list.append(row);
  }

  function addBadge(container, text, kind) {
    const b = document.createElement('span');
    b.className = 'badge ' + kind;
    b.textContent = text;
    container.append(b);
  }

  let lastCopyText = '';

  function renderResult() {
    const code = currentLang();
    const t = messages[code] || messages.en;
    const badges = el('statusBadges');
    const ledger = el('ledgerRows');
    const msgEl = el('resultMessage');
    const amountEl = el('primaryAmount');
    const labelEl = el('resultLabel');

    badges.replaceChildren();
    ledger.replaceChildren();
    msgEl.hidden = true;
    msgEl.textContent = '';

    if (state.tab === 'severance') {
      labelEl.textContent = t.sevResultLabel;
      const res = window.KrPayCalc.calculateSeverance(state.severance);
      if (!res.valid) {
        amountEl.textContent = fmtWon(0);
        msgEl.textContent = t.invalidDatesMsg;
        msgEl.hidden = false;
        lastCopyText = `${t.appTitle} — ${t.invalidDatesMsg}`;
        return;
      }

      amountEl.textContent = fmtWon(res.statutorySeverance);
      if (res.eligible) {
        addBadge(badges, t.statusEligible, 'pass');
      } else if (!res.eligibleByTenure && !res.eligibleByHours) {
        addBadge(badges, t.statusIneligibleBoth, 'warn');
      } else if (!res.eligibleByTenure) {
        addBadge(badges, t.statusIneligibleTenure, 'warn');
      } else {
        addBadge(badges, t.statusIneligibleHours, 'warn');
      }
      if (res.usedOrdinaryWage) {
        addBadge(badges, t.statusOrdinaryApplied, 'pass');
      }

      addRow(ledger, t.rowServicePeriod, `${res.startDate} ~ ${res.lastWorkday} (${fmtNum(res.serviceDays)}${t.unitDays})`);
      addRow(ledger, t.rowLookbackPeriod, `${res.lookbackStart} ~ ${res.lookbackEnd} (${res.lookbackDays}${t.unitDays})`);
      addRow(ledger, t.rowWage3m, fmtWon(res.wage3m));
      addRow(ledger, t.rowProratedBonus, fmtWon(res.proratedBonus));
      addRow(ledger, t.rowProratedLeave, fmtWon(res.proratedLeave));
      addRow(ledger, t.rowTotal3m, fmtWon(res.total3mCompensation));
      addRow(ledger, t.rowAvgDaily, fmtWon(res.avgDailyWage));
      addRow(ledger, t.rowAppliedDaily, fmtWon(res.appliedDailyWage));
      if (!res.eligible && res.provisionalSeverance > 0) {
        addRow(ledger, t.rowProvisional, fmtWon(res.provisionalSeverance), 'is-alert');
      }

      lastCopyText = [
        `[${t.appTitle} · ${t.tabSeverance}]`,
        `${t.sevResultLabel}: ${fmtWon(res.statutorySeverance)}`,
        `${t.rowServicePeriod}: ${res.startDate} ~ ${res.lastWorkday} (${res.serviceDays}${t.unitDays})`,
        `${t.rowLookbackPeriod}: ${res.lookbackStart} ~ ${res.lookbackEnd} (${res.lookbackDays}${t.unitDays})`,
        `${t.rowTotal3m}: ${fmtWon(res.total3mCompensation)}`,
        `${t.rowAppliedDaily}: ${fmtWon(res.appliedDailyWage)}`,
        t.disclaimer
      ].join('\n');
    } else {
      labelEl.textContent = t.holResultLabel;
      const res = window.KrPayCalc.auditHolidayPay(state.holiday);
      if (!res.valid) {
        amountEl.textContent = fmtWon(0);
        msgEl.textContent = t.missingHolMsg;
        msgEl.hidden = false;
        lastCopyText = `${t.appTitle} — ${t.missingHolMsg}`;
        return;
      }

      amountEl.textContent = fmtWon(res.statutoryWeeklyTotal);
      if (res.auditStatus === 'eligible') addBadge(badges, t.statusHolEligible, 'pass');
      else if (res.auditStatus === 'under15h') addBadge(badges, t.statusHolUnder15, 'warn');
      else addBadge(badges, t.statusHolAbsent, 'warn');

      if (res.belowMinWage) addBadge(badges, t.statusMinWageWarn, 'danger');
      if (res.paidAudit) {
        if (res.paidAudit.underpaid) addBadge(badges, t.statusUnderpaid, 'danger');
        else addBadge(badges, t.statusPaidOk, 'pass');
      }

      addRow(ledger, t.rowBaseWeekly, fmtWon(res.baseWeeklyPay));
      addRow(ledger, t.rowHolidayHours, `${res.holidayHours} ${t.unitHours}`);
      addRow(ledger, t.rowHolidayPay, fmtWon(res.holidayPay));
      addRow(ledger, t.rowEffectiveHourly, fmtWon(res.effectiveHourly));
      addRow(ledger, t.rowMonthlyHoliday, fmtWon(res.monthlyHolidayEstimate));
      if (res.belowMinWage) {
        addRow(ledger, t.rowMinWageBenchmark, fmtWon(res.minWageStatutoryTotal), 'is-alert');
      }
      if (res.paidAudit) {
        const diff = res.paidAudit.diffVsRequired;
        const sign = diff >= 0 ? '+' : '-';
        addRow(
          ledger,
          t.rowPaidCompare,
          `${fmtWon(res.paidAudit.actualWeeklyPay)} (${sign}${fmtWon(Math.abs(diff))})`,
          diff < 0 ? 'is-alert' : 'is-pass'
        );
        if (res.paidAudit.underpaid) {
          addRow(ledger, t.rowMonthlyShortfall, fmtWon(res.paidAudit.monthlyShortfallEstimate), 'is-alert');
        }
      }

      lastCopyText = [
        `[${t.appTitle} · ${t.tabHoliday}]`,
        `${t.holResultLabel}: ${fmtWon(res.statutoryWeeklyTotal)}`,
        `${t.rowBaseWeekly}: ${fmtWon(res.baseWeeklyPay)}`,
        `${t.rowHolidayHours}: ${res.holidayHours} ${t.unitHours}`,
        `${t.rowHolidayPay}: ${fmtWon(res.holidayPay)}`,
        `${t.rowEffectiveHourly}: ${fmtWon(res.effectiveHourly)}`,
        t.disclaimer
      ].join('\n');
    }
  }

  function buildShareUrl() {
    const params = new URLSearchParams();
    params.set('tab', state.tab);
    if (state.tab === 'severance') {
      params.set('start', state.severance.startDate);
      params.set('end', state.severance.endDate);
      if (state.severance.wage3m) params.set('w3m', state.severance.wage3m);
      if (state.severance.annualBonus) params.set('bonus', state.severance.annualBonus);
      if (state.severance.annualLeavePay) params.set('leave', state.severance.annualLeavePay);
      if (state.severance.ordinaryDailyWage) params.set('ord', state.severance.ordinaryDailyWage);
      params.set('h15', state.severance.weeklyHours15Plus ? '1' : '0');
    } else {
      if (state.holiday.hourlyWage) params.set('hw', state.holiday.hourlyWage);
      if (state.holiday.weeklyHours) params.set('wh', state.holiday.weeklyHours);
      params.set('att', state.holiday.fullAttendance ? '1' : '0');
      if (state.holiday.actualWeeklyPay) params.set('paid', state.holiday.actualWeeklyPay);
    }
    if (location.protocol === 'file:') return 'https://peterkuo.github.io/kr-severance-calc/#' + params.toString();
    return location.origin + location.pathname + '#' + params.toString();
  }

  function setTab(tab) {
    state.tab = tab;
    saveState();
    applyStateToInputs();
    renderResult();
  }

  el('tabSeverance').onclick = () => setTab('severance');
  el('tabHoliday').onclick = () => setTab('holiday');

  function bindInput(id, section, key, isBool = false) {
    const node = el(id);
    node.addEventListener('input', () => {
      userDirty = true;
      state[section][key] = isBool ? node.checked : node.value;
      saveState();
      renderResult();
    });
    if (isBool || node.type === 'date') {
      node.addEventListener('change', () => {
        userDirty = true;
        state[section][key] = isBool ? node.checked : node.value;
        saveState();
        renderResult();
      });
    }
  }

  bindInput('sevStart', 'severance', 'startDate');
  bindInput('sevEnd', 'severance', 'endDate');
  bindInput('sevWage3m', 'severance', 'wage3m');
  bindInput('sevBonus', 'severance', 'annualBonus');
  bindInput('sevLeave', 'severance', 'annualLeavePay');
  bindInput('sevOrdinary', 'severance', 'ordinaryDailyWage');
  bindInput('sevHours15', 'severance', 'weeklyHours15Plus', true);

  bindInput('holWage', 'holiday', 'hourlyWage');
  bindInput('holHours', 'holiday', 'weeklyHours');
  bindInput('holAttendance', 'holiday', 'fullAttendance', true);
  bindInput('holActualPaid', 'holiday', 'actualWeeklyPay');

  el('applyMinWage').onclick = () => {
    userDirty = true;
    state.holiday.hourlyWage = String(window.KrPayCalc.MIN_WAGE_2026);
    el('holWage').value = state.holiday.hourlyWage;
    saveState();
    renderResult();
  };

  for (const id of ['preset15h', 'preset20h', 'preset40h']) {
    const btn = el(id);
    btn.onclick = () => {
      userDirty = true;
      state.holiday.weeklyHours = btn.dataset.hours;
      el('holHours').value = btn.dataset.hours;
      saveState();
      renderResult();
    };
  }

  el('loadSample').onclick = () => {
    const prevTab = state.tab;
    state = clone(SAMPLE_STATE);
    state.tab = prevTab;
    userDirty = true;
    saveState();
    applyStateToInputs();
    renderResult();
    showToast((messages[currentLang()] || messages.en).sampleLoaded);
  };

  el('reset').onclick = () => {
    const t = messages[currentLang()] || messages.en;
    undoSnapshot = clone(state);
    const prevTab = state.tab;
    state = clone(EMPTY_STATE);
    state.tab = prevTab;
    userDirty = false;
    saveState();
    applyStateToInputs();
    renderResult();
    showToast(t.resetDone, {
      durationMs: 4200,
      undoLabel: t.undo,
      onUndo: () => {
        if (!undoSnapshot) return;
        state = undoSnapshot;
        undoSnapshot = null;
        saveState();
        applyStateToInputs();
        renderResult();
      }
    });
  };

  async function writeClipboard(text) {
    if (!navigator.clipboard?.writeText) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  el('copySummary').onclick = async () => {
    const t = messages[currentLang()] || messages.en;
    const ok = await writeClipboard(lastCopyText);
    showToast(ok ? t.copied : t.copyFailed);
  };

  el('shareLink').onclick = async () => {
    const t = messages[currentLang()] || messages.en;
    const url = buildShareUrl();
    const shareText = lastCopyText + '\n' + url;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t.appTitle, text: lastCopyText, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await writeClipboard(shareText);
    showToast(ok ? t.shareCopied : t.copyFailed);
  };

  // Global error escape hatch per robustness baseline
  function showRecoveryBanner() {
    const msgEl = el('resultMessage');
    if (msgEl) {
      msgEl.textContent = 'Unexpected error occurred. Try reloading or clearing saved inputs.';
      msgEl.hidden = false;
    }
  }
  window.addEventListener('error', showRecoveryBanner);
  window.addEventListener('unhandledrejection', showRecoveryBanner);

  applyStateToInputs();
  translate();
})();
