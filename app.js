'use strict';

(() => {
  const el = id => document.getElementById(id);
  const calc = window.KrPayCalc;
  const LANG_KEY = calc.STORAGE_KEYS.lang;
  const SCHEMA_VERSION = 2;

  const storageAdapter = {
    getItem: k => { try { return localStorage.getItem(k); } catch { return null; } },
    setItem: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    removeItem: k => { try { localStorage.removeItem(k); } catch {} }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeTextField(v, maxLen = 20) {
    if (v === null || v === undefined) return '';
    return String(v).slice(0, maxLen);
  }

  function loadInitialState() {
    if (location.hash && location.hash.length > 1) {
      try {
        const params = new URLSearchParams(location.hash.slice(1));
        const fromHash = clone(calc.SAMPLE_STATE);
        let touched = false;
        const tab = params.get('tab');
        if (tab === 'severance' || tab === 'holiday') { fromHash.tab = tab; touched = true; }
        if (params.has('start') && calc.parseISODate(params.get('start')) !== null) {
          fromHash.severance.startDate = params.get('start'); touched = true;
        }
        if (params.has('end') && calc.parseISODate(params.get('end')) !== null) {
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
      const migrated = calc.migrateAndLoadState(storageAdapter);
      return migrated.state || clone(calc.SAMPLE_STATE);
    } catch { /* corrupt or restricted storage: fall back safely */ }
    return clone(calc.SAMPLE_STATE);
  }

  function saveState() {
    state.schemaVersion = SCHEMA_VERSION;
    state.revision = (Number.isInteger(state.revision) ? state.revision : 0) + 1;
    try {
      calc.saveStateDualWrite(storageAdapter, state);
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

  function fmtDays(n) {
    const code = currentLang();
    const t = messages[code] || messages.en;
    return code === 'ko' ? `${fmtNum(n)}${t.unitDays}` : `${fmtNum(n)} ${t.unitDays}`;
  }

  function fmtWon(n) {
    const lang = currentLang();
    return lang === 'ko' ? `${fmtNum(n)}원` : `₩${fmtNum(n)}`;
  }

  function updateLawReviewBanner() {
    const banner = el('lawReviewNotice');
    if (!banner) return;
    const notice = calc.checkReviewDue();
    const t = messages[currentLang()] || messages.en;
    if (notice?.due) {
      banner.textContent = t.lawReviewBanner;
      banner.hidden = false;
    } else {
      banner.textContent = '';
      banner.hidden = true;
    }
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
    document.title = t.appTitle;
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'kr-severance-calc', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    updateLawReviewBanner();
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
  el('mobileKpiStrip').onclick = () => {
    el('resultCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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

  function addRow(list, label, value, tone = '', subValue = '') {
    const row = document.createElement('div');
    row.className = 'ledger-row' + (tone ? ' ' + tone : '');
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    if (subValue) {
      const sub = document.createElement('small');
      sub.textContent = subValue;
      dd.append(sub);
    }
    row.append(dt, dd);
    list.append(row);
  }

  function addBadge(container, text, kind) {
    const b = document.createElement('span');
    b.className = 'badge ' + kind;
    b.textContent = text;
    container.append(b);
  }

  function setFieldError(inputId, errorId, message) {
    const input = el(inputId);
    const note = el(errorId);
    if (!input || !note) return;
    if (message) {
      note.textContent = message;
      note.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-errormessage', errorId);
    } else {
      note.textContent = '';
      note.hidden = true;
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-errormessage');
    }
  }

  function setOutputsRetracted(message, labelText) {
    const amountEl = el('primaryAmount');
    const mobileAmt = el('mobileKpiAmount');
    const mobileLbl = el('mobileKpiLabel');
    const msgEl = el('resultMessage');
    amountEl.textContent = '—';
    mobileAmt.textContent = '—';
    mobileLbl.textContent = labelText;
    msgEl.textContent = message;
    msgEl.hidden = false;
    el('copySummary').disabled = true;
    el('shareLink').disabled = true;
    lastCopyText = '';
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
    const mobileAmt = el('mobileKpiAmount');
    const mobileLbl = el('mobileKpiLabel');

    badges.replaceChildren();
    ledger.replaceChildren();
    msgEl.hidden = true;
    msgEl.textContent = '';
    setFieldError('sevEnd', 'sevDateError', '');
    setFieldError('holWage', 'holWageError', '');
    setFieldError('holHours', 'holHoursError', '');
    el('copySummary').disabled = false;
    el('shareLink').disabled = false;

    if (state.tab === 'severance') {
      labelEl.textContent = t.sevResultLabel;
      mobileLbl.textContent = t.sevResultShort;
      const res = calc.calculateSeverance(state.severance);
      if (!res.valid) {
        const msg = res.reason === 'invalidDates' ? t.invalidDatesMsg : t.invalidInputMsg;
        if (res.reason === 'invalidDates') setFieldError('sevEnd', 'sevDateError', msg);
        setOutputsRetracted(msg, t.sevResultShort);
        return;
      }

      const formatted = fmtWon(res.statutorySeverance);
      amountEl.textContent = formatted;
      mobileAmt.textContent = formatted;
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

      addRow(ledger, t.rowServicePeriod, `${res.startDate} ~ ${res.lastWorkday}`, '', fmtDays(res.serviceDays));
      addRow(ledger, t.rowLookbackPeriod, `${res.lookbackStart} ~ ${res.lookbackEnd}`, '', fmtDays(res.lookbackDays));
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
        `${t.sevResultLabel}: ${formatted}`,
        `${t.rowServicePeriod}: ${res.startDate} ~ ${res.lastWorkday} (${fmtDays(res.serviceDays)})`,
        `${t.rowLookbackPeriod}: ${res.lookbackStart} ~ ${res.lookbackEnd} (${fmtDays(res.lookbackDays)})`,
        `${t.rowTotal3m}: ${fmtWon(res.total3mCompensation)}`,
        `${t.rowAppliedDaily}: ${fmtWon(res.appliedDailyWage)}`,
        t.disclaimer
      ].join('\n');
    } else {
      labelEl.textContent = t.holResultLabel;
      mobileLbl.textContent = t.holResultShort;
      const res = calc.auditHolidayPay(state.holiday);
      if (!res.valid) {
        const isWageErr = res.errorField === 'hourlyWage';
        const isHoursErr = res.errorField === 'weeklyHours';
        const errMsg = isWageErr ? t.missingWageMsg : (isHoursErr ? t.missingHolMsg : t.invalidInputMsg);
        if (isWageErr) setFieldError('holWage', 'holWageError', errMsg);
        if (isHoursErr) setFieldError('holHours', 'holHoursError', errMsg);
        setOutputsRetracted(errMsg, t.holResultShort);
        return;
      }

      const formatted = fmtWon(res.statutoryWeeklyTotal);
      amountEl.textContent = formatted;
      mobileAmt.textContent = formatted;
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
        `${t.holResultLabel}: ${formatted}`,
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
    state.holiday.hourlyWage = String(calc.MIN_WAGE_2026);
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
    state = clone(calc.SAMPLE_STATE);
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
    state = clone(calc.EMPTY_STATE);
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
    if (!(navigator.clipboard?.writeText || typeof document.execCommand === 'function')) return false;
    try {
      await copyWithSelection(text);
      return true;
    } catch {
      return false;
    }
  }

  el('copySummary').onclick = async () => {
    if (!lastCopyText) return;
    const t = messages[currentLang()] || messages.en;
    const ok = await writeClipboard(lastCopyText);
    showToast(ok ? t.copied : t.copyFailed);
  };

  el('shareLink').onclick = async () => {
    if (!lastCopyText) return;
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

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
