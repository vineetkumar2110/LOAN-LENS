import {
  checkHealth,
  deleteLoanRecord,
  fetchSavedLoans,
  postCompareLoans,
  postEmiCalculation,
  saveLoanRecord,
} from './api.js';
import {
  calculateLocalLoan,
  compareLocalLoans,
  formatINR,
  formatINR2,
  formatMonths,
  formatPercent,
  validateLoanInput,
} from './calculator.js';

const state = {
  apiOnline: false,
  lastLoan: null,
  lastResult: null,
  showAllSchedule: false,
};

const $ = (id) => document.getElementById(id);

function setApiStatus(online) {
  state.apiOnline = online;
  const badge = $('api-status');
  const text = $('api-status-text');
  badge.classList.toggle('is-online', online);
  badge.classList.toggle('is-offline', !online);
  text.textContent = online ? 'CE2 API Connected' : 'CE2 Offline (Local Math)';
}

function showAlert(el, message, kind = 'error') {
  el.textContent = message;
  el.classList.remove('hidden', 'alert-error', 'alert-success');
  el.classList.add(kind === 'success' ? 'alert-success' : 'alert-error');
}

function hideAlert(el) {
  el.classList.add('hidden');
  el.textContent = '';
}

function readCalculatorForm() {
  return {
    principal: $('calc-principal').value,
    annualRate: $('calc-rate').value,
    months: $('calc-months').value,
    processingFee: $('calc-fee').value,
    processingFeeType: $('calc-fee-type').value,
    otherCharges: $('calc-other').value,
  };
}

function clearFieldErrors() {
  const map = {
    principal: ['calc-principal', 'err-calc-principal'],
    annualRate: ['calc-rate', 'err-calc-rate'],
    months: ['calc-months', 'err-calc-months'],
    processingFee: ['calc-fee', 'err-calc-fee'],
    otherCharges: ['calc-other', 'err-calc-other'],
  };
  Object.values(map).forEach(([inputId, errId]) => {
    $(inputId).classList.remove('input-invalid');
    $(errId).textContent = '';
  });
}

function showFieldErrors(errors) {
  const map = {
    principal: ['calc-principal', 'err-calc-principal'],
    annualRate: ['calc-rate', 'err-calc-rate'],
    months: ['calc-months', 'err-calc-months'],
    processingFee: ['calc-fee', 'err-calc-fee'],
    otherCharges: ['calc-other', 'err-calc-other'],
  };
  Object.entries(errors).forEach(([key, msg]) => {
    if (!map[key]) return;
    const [inputId, errId] = map[key];
    $(inputId).classList.add('input-invalid');
    $(errId).textContent = msg;
  });
}

function updateTenureUI() {
  const m = Number($('calc-months').value);
  $('calc-tenure-hint').textContent = Number.isInteger(m) && m > 0 ? formatMonths(m) : 'Enter whole months (1–120)';
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('is-selected', Number(btn.dataset.months) === m);
  });
}

function renderSchedule(schedule) {
  const tbody = $('schedule-body');
  const toggleBtn = $('toggle-schedule-btn');
  const preview = state.showAllSchedule ? schedule : schedule.slice(0, 12);

  tbody.innerHTML = preview
    .map(
      (row) => `
      <tr>
        <td>${row.month}</td>
        <td>${formatINR2(row.payment)}</td>
        <td>${formatINR2(row.principal)}</td>
        <td>${formatINR2(row.interest)}</td>
        <td>${formatINR2(row.balance)}</td>
      </tr>`,
    )
    .join('');

  if (schedule.length > 12) {
    toggleBtn.classList.remove('hidden');
    toggleBtn.textContent = state.showAllSchedule ? 'Show first 12 months' : `Show all ${schedule.length} months`;
  } else {
    toggleBtn.classList.add('hidden');
  }
}

function renderEmiResults(loan, result, sourceLabel) {
  state.lastLoan = loan;
  state.lastResult = result;

  $('res-emi').textContent = formatINR(result.emi);
  $('res-source').textContent = sourceLabel;
  $('res-interest').textContent = formatINR(result.totalInterest);
  $('res-charges').textContent = formatINR(result.upfrontCharges);
  $('res-charges-note').textContent = `Fee ${formatINR(result.upfrontFee)} + other ${formatINR(loan.otherCharges)}`;
  $('res-borrowing-cost').textContent = formatINR(result.totalBorrowingCost);
  $('res-total-payable').textContent = formatINR(result.totalPayable);
  $('res-net-disbursed').textContent = `Net disbursed: ${formatINR(result.netDisbursed)}`;
  $('res-effective-rate').textContent = formatPercent(result.effectiveRate);
  $('res-advertised-rate').textContent = `Advertised: ${formatPercent(loan.annualRate)}`;

  const totalOutflow = loan.principal + result.totalInterest + result.upfrontCharges;
  const pct = (val) => (totalOutflow > 0 ? ((val / totalOutflow) * 100).toFixed(2) : 0);

  $('bar-principal').style.width = `${pct(loan.principal)}%`;
  $('bar-interest').style.width = `${pct(result.totalInterest)}%`;
  $('bar-fees').style.width = `${pct(result.upfrontCharges)}%`;

  $('leg-principal').textContent = `${formatINR(loan.principal)} (${pct(loan.principal)}%)`;
  $('leg-interest').textContent = `${formatINR(result.totalInterest)} (${pct(result.totalInterest)}%)`;
  $('leg-fees').textContent = `${formatINR(result.upfrontCharges)} (${pct(result.upfrontCharges)}%)`;

  renderSchedule(result.schedule);
}

async function runEmiCalculator() {
  clearFieldErrors();
  hideAlert($('emi-form-error'));

  const validation = validateLoanInput(readCalculatorForm());
  if (!validation.valid) {
    showFieldErrors(validation.errors);
    showAlert($('emi-form-error'), Object.values(validation.errors)[0]);
    return;
  }

  try {
    const res = await postEmiCalculation(validation.loan);
    setApiStatus(true);
    state.showAllSchedule = false;
    renderEmiResults(res.inputs.loan, res.result, 'Calculated by CE2 API');
  } catch {
    setApiStatus(false);
    state.showAllSchedule = false;
    renderEmiResults(validation.loan, calculateLocalLoan(validation.loan), 'Calculated locally (CE2 offline)');
  }
}

function readOffer(prefix) {
  return {
    principal: $(`${prefix}-principal`).value,
    annualRate: $(`${prefix}-rate`).value,
    months: $(`${prefix}-months`).value,
    processingFee: $(`${prefix}-fee`).value,
    processingFeeType: $(`${prefix}-fee-type`).value,
    otherCharges: $(`${prefix}-other`).value,
  };
}

function renderComparison(loanA, loanB, result) {
  const title =
    result.winner === 'tie' ? 'Both offers cost about the same' : `Offer ${result.winner} is the cheaper loan`;
  $('compare-winner-title').textContent = title;
  $('compare-insights').innerHTML = result.insights.map((i) => `<li>${i.message}</li>`).join('');

  const rows = [
    { label: 'Advertised Interest Rate', a: formatPercent(loanA.annualRate), b: formatPercent(loanB.annualRate) },
    { label: 'Tenure', a: formatMonths(loanA.months), b: formatMonths(loanB.months) },
    { label: 'Monthly EMI', a: formatINR(result.a.emi), b: formatINR(result.b.emi), numA: result.a.emi, numB: result.b.emi },
    {
      label: 'Total Interest',
      a: formatINR(result.a.totalInterest),
      b: formatINR(result.b.totalInterest),
      numA: result.a.totalInterest,
      numB: result.b.totalInterest,
    },
    {
      label: 'Upfront Charges',
      a: formatINR(result.a.upfrontCharges),
      b: formatINR(result.b.upfrontCharges),
      numA: result.a.upfrontCharges,
      numB: result.b.upfrontCharges,
    },
    {
      label: 'Total Borrowing Cost',
      a: formatINR(result.a.totalBorrowingCost),
      b: formatINR(result.b.totalBorrowingCost),
      numA: result.a.totalBorrowingCost,
      numB: result.b.totalBorrowingCost,
      highlight: true,
    },
    {
      label: 'Effective Annual Rate',
      a: formatPercent(result.a.effectiveRate),
      b: formatPercent(result.b.effectiveRate),
      numA: result.a.effectiveRate,
      numB: result.b.effectiveRate,
    },
  ];

  $('compare-table-body').innerHTML = rows
    .map((r) => {
      const hasNums = typeof r.numA === 'number' && typeof r.numB === 'number';
      const aBest = hasNums && r.numA < r.numB ? 'best-cell' : '';
      const bBest = hasNums && r.numB < r.numA ? 'best-cell' : '';
      return `
        <tr class="${r.highlight ? 'row-highlight' : ''}">
          <td>${r.label}</td>
          <td class="${aBest}">${r.a}</td>
          <td class="${bBest}">${r.b}</td>
        </tr>`;
    })
    .join('');
}

async function runComparison() {
  hideAlert($('compare-form-error'));
  const valA = validateLoanInput(readOffer('a'), 'Offer A: ');
  const valB = validateLoanInput(readOffer('b'), 'Offer B: ');
  if (!valA.valid || !valB.valid) {
    const firstErr = Object.values({ ...valA.errors, ...valB.errors })[0];
    showAlert($('compare-form-error'), firstErr);
    return;
  }

  try {
    const res = await postCompareLoans(valA.loan, valB.loan);
    setApiStatus(true);
    renderComparison(res.inputs.loanA, res.inputs.loanB, res.result);
  } catch {
    setApiStatus(false);
    renderComparison(valA.loan, valB.loan, compareLocalLoans(valA.loan, valB.loan));
  }
}

function loadLoanIntoForm(loan) {
  $('calc-principal').value = loan.principal;
  $('calc-rate').value = loan.annualRate;
  $('calc-months').value = loan.months;
  $('calc-fee').value = loan.processingFee;
  $('calc-fee-type').value = loan.processingFeeType;
  $('calc-other').value = loan.otherCharges;
  updateTenureUI();
  switchTab('calculator');
  runEmiCalculator();
}

async function loadSavedLoans() {
  const container = $('saved-loans-list');
  const feedback = $('saved-feedback');
  hideAlert(feedback);

  try {
    const data = await fetchSavedLoans();
    setApiStatus(true);
    const loans = data.loans || [];
    $('saved-count').textContent = String(loans.length);

    if (loans.length === 0) {
      container.innerHTML = '<p class="muted-text">No saved loans yet. Calculate a loan and save it to MongoDB via CE2.</p>';
      return;
    }

    container.innerHTML = '';
    loans.forEach((item) => {
      const row = document.createElement('article');
      row.className = 'saved-item';
      row.innerHTML = `
        <div>
          <p class="saved-title">${escapeHtml(item.label)}${item.lender ? ` · <span class="muted-text">${escapeHtml(item.lender)}</span>` : ''}</p>
          <p class="saved-meta tabular">
            ${formatINR(item.principal)} @ ${formatPercent(item.annualRate)} for ${formatMonths(item.months)}
            · EMI ${formatINR(item.emi)} · True Cost ${formatINR(item.totalBorrowingCost)} (Effective ${formatPercent(item.effectiveRate)})
          </p>
        </div>
        <div class="saved-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-action="load">Load</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="delete">Delete</button>
        </div>
      `;
      row.querySelector('[data-action="load"]').addEventListener('click', () => loadLoanIntoForm(item));
      row.querySelector('[data-action="delete"]').addEventListener('click', async () => {
        try {
          await deleteLoanRecord(item.id);
          await loadSavedLoans();
        } catch (err) {
          showAlert(feedback, err.message);
        }
      });
      container.appendChild(row);
    });
  } catch (err) {
    setApiStatus(false);
    $('saved-count').textContent = '0';
    container.innerHTML = '';
    showAlert(feedback, `Could not load saved loans from CE2 (${err.message}). Start CE2 on port 5000 and click Refresh.`);
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function switchTab(tabName) {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `tab-${tabName}`);
  });
}

function bindEvents() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
      if (btn.dataset.tab === 'saved') loadSavedLoans();
    });
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('calc-months').value = btn.dataset.months;
      updateTenureUI();
      runEmiCalculator();
    });
  });

  $('calc-months').addEventListener('input', updateTenureUI);

  $('emi-form').addEventListener('submit', (e) => {
    e.preventDefault();
    runEmiCalculator();
  });

  $('emi-reset-btn').addEventListener('click', () => {
    $('calc-principal').value = 500000;
    $('calc-rate').value = 12;
    $('calc-months').value = 36;
    $('calc-fee').value = 2;
    $('calc-fee-type').value = 'percent';
    $('calc-other').value = 500;
    updateTenureUI();
    runEmiCalculator();
  });

  $('toggle-schedule-btn').addEventListener('click', () => {
    if (!state.lastResult) return;
    state.showAllSchedule = !state.showAllSchedule;
    renderSchedule(state.lastResult.schedule);
  });

  $('save-loan-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = $('save-feedback');
    hideAlert(feedback);

    const label = $('save-label').value.trim();
    const lender = $('save-lender').value.trim();
    if (label.length < 2) {
      showAlert(feedback, 'Please enter a loan label (at least 2 characters).');
      return;
    }
    if (!state.lastLoan) {
      showAlert(feedback, 'Calculate a valid loan first before saving.');
      return;
    }

    try {
      await saveLoanRecord({ label, lender, loan: state.lastLoan });
      $('save-label').value = '';
      $('save-lender').value = '';
      showAlert(feedback, 'Saved loan record to MongoDB via CE2.', 'success');
      await loadSavedLoans();
    } catch (err) {
      showAlert(feedback, `Could not save to CE2: ${err.message}`);
    }
  });

  $('compare-form').addEventListener('submit', (e) => {
    e.preventDefault();
    runComparison();
  });

  $('refresh-loans-btn').addEventListener('click', loadSavedLoans);
}

async function init() {
  bindEvents();
  updateTenureUI();

  try {
    await checkHealth();
    setApiStatus(true);
  } catch {
    setApiStatus(false);
  }

  await runEmiCalculator();
  await runComparison();
  await loadSavedLoans();
}

init();
