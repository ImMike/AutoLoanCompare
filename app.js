// Auto Loan Compare - Payment Calculator App

const COLORS = ['color-1', 'color-2', 'color-3', 'color-4'];
const LOAN_TERMS = [24, 36, 48, 60, 72, 84];

// Common US state sales tax rates
const STATE_TAX_RATES = {
    'AL': 2.0, 'AK': 0, 'AZ': 5.6, 'AR': 6.5, 'CA': 7.25,
    'CO': 2.9, 'CT': 6.35, 'DE': 0, 'FL': 6.0, 'GA': 4.0,
    'HI': 4.0, 'ID': 6.0, 'IL': 6.25, 'IN': 7.0, 'IA': 6.0,
    'KS': 6.5, 'KY': 6.0, 'LA': 4.45, 'ME': 5.5, 'MD': 6.0,
    'MA': 6.25, 'MI': 6.0, 'MN': 6.875, 'MS': 5.0, 'MO': 4.225,
    'MT': 0, 'NE': 5.5, 'NV': 6.85, 'NH': 0, 'NJ': 6.625,
    'NM': 4.0, 'NY': 4.0, 'NC': 3.0, 'ND': 5.0, 'OH': 5.75,
    'OK': 4.5, 'OR': 0, 'PA': 6.0, 'RI': 7.0, 'SC': 6.0,
    'SD': 4.5, 'TN': 7.0, 'TX': 6.25, 'UT': 6.1, 'VT': 6.0,
    'VA': 4.15, 'WA': 6.5, 'WV': 6.0, 'WI': 5.0, 'WY': 4.0, 'DC': 6.0
};

let scenarios = [];
let nextId = 1;
let activeScheduleId = null;
let activeChartId = null;
let paymentChart = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    addScenario(); // Start with one scenario
    document.getElementById('addScenario').addEventListener('click', addScenario);
});

function addScenario() {
    if (scenarios.length >= 4) {
        showToast('Maximum 4 scenarios allowed');
        return;
    }

    const id = nextId++;
    const colorIndex = scenarios.length % COLORS.length;
    
    const scenario = {
        id,
        colorClass: COLORS[colorIndex],
        vehiclePrice: 35000,
        tradeInValue: 0,
        downPayment: 5000,
        apr: 6.9,
        loanTerm: 60,
        incentives: 0,
        stateTaxRate: 6.0,
        docFee: 300,
        titleRegFee: 150,
        extendedWarranty: 0,
        extraPrincipal: 0
    };
    
    scenarios.push(scenario);
    renderScenarioCard(scenario);
    updateComparison();
}

function renderScenarioCard(scenario) {
    const container = document.getElementById('scenarios');
    const card = document.createElement('div');
    card.className = 'scenario-card';
    card.id = `scenario-${scenario.id}`;
    card.style.animationDelay = `${scenarios.length * 0.1}s`;
    
    // Generate state options
    const stateOptions = Object.entries(STATE_TAX_RATES)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([state, rate]) => `<option value="${rate}" ${rate === scenario.stateTaxRate ? 'selected' : ''}>${state} (${rate}%)</option>`)
        .join('');
    
    card.innerHTML = `
        <div class="scenario-header">
            <div class="scenario-title">
                <div class="scenario-number ${scenario.colorClass}">${scenarios.length}</div>
                <span class="scenario-label">Scenario ${scenarios.length}</span>
            </div>
            <button class="delete-btn" onclick="deleteScenario(${scenario.id})" title="Remove scenario">×</button>
        </div>
        
        <div class="form-grid">
            <div class="form-group full-width">
                <label>Vehicle Price</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.vehiclePrice}" 
                           onchange="updateScenario(${scenario.id}, 'vehiclePrice', this.value)"
                           min="0" step="500">
                </div>
            </div>
            
            <div class="form-group">
                <label>Trade-In Value</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.tradeInValue}"
                           onchange="updateScenario(${scenario.id}, 'tradeInValue', this.value)"
                           min="0" step="500">
                </div>
            </div>
            
            <div class="form-group">
                <label>Down Payment</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.downPayment}"
                           onchange="updateScenario(${scenario.id}, 'downPayment', this.value)"
                           min="0" step="500">
                </div>
            </div>
            
            <div class="form-group">
                <label>APR Rate</label>
                <div class="input-wrapper">
                    <input type="number" class="has-suffix" value="${scenario.apr}"
                           onchange="updateScenario(${scenario.id}, 'apr', this.value)"
                           min="0" max="30" step="0.1">
                    <span class="input-suffix">%</span>
                </div>
            </div>
            
            <div class="form-group">
                <label>Loan Term</label>
                <select onchange="updateScenario(${scenario.id}, 'loanTerm', this.value)">
                    ${LOAN_TERMS.map(term => `
                        <option value="${term}" ${term === scenario.loanTerm ? 'selected' : ''}>
                            ${term} months (${term / 12} yrs)
                        </option>
                    `).join('')}
                </select>
            </div>
            
            <div class="form-group">
                <label>Incentives / Rebates</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.incentives}"
                           onchange="updateScenario(${scenario.id}, 'incentives', this.value)"
                           min="0" step="100">
                </div>
            </div>
            
            <div class="form-group full-width">
                <label>State Sales Tax</label>
                <select onchange="updateScenario(${scenario.id}, 'stateTaxRate', this.value)">
                    <option value="0">No Tax (0%)</option>
                    ${stateOptions}
                </select>
            </div>
            
            <div class="form-group full-width extra-payment-group">
                <label>🎯 Extra Monthly Principal Payment</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.extraPrincipal}"
                           onchange="updateScenario(${scenario.id}, 'extraPrincipal', this.value)"
                           min="0" step="25"
                           placeholder="Pay off faster!">
                </div>
            </div>
        </div>
        
        <button class="fees-toggle" onclick="toggleFees(${scenario.id})">
            <span>Additional Fees (Doc, Title, Warranty)</span>
            <span class="toggle-icon">▼</span>
        </button>
        
        <div class="fees-content" id="fees-${scenario.id}">
            <div class="form-group">
                <label>Doc/Dealer Fee</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.docFee}"
                           onchange="updateScenario(${scenario.id}, 'docFee', this.value)"
                           min="0" step="50">
                </div>
            </div>
            
            <div class="form-group">
                <label>Title & Registration</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.titleRegFee}"
                           onchange="updateScenario(${scenario.id}, 'titleRegFee', this.value)"
                           min="0" step="25">
                </div>
            </div>
            
            <div class="form-group full-width">
                <label>Extended Warranty</label>
                <div class="input-wrapper">
                    <span class="input-prefix">$</span>
                    <input type="number" class="has-prefix" value="${scenario.extendedWarranty}"
                           onchange="updateScenario(${scenario.id}, 'extendedWarranty', this.value)"
                           min="0" step="100">
                </div>
            </div>
        </div>
    `;
    
    container.appendChild(card);
}

function toggleFees(id) {
    const feesContent = document.getElementById(`fees-${id}`);
    const toggleBtn = feesContent.previousElementSibling;
    
    feesContent.classList.toggle('open');
    toggleBtn.classList.toggle('open');
}

function updateScenario(id, field, value) {
    const scenario = scenarios.find(s => s.id === id);
    if (scenario) {
        scenario[field] = parseFloat(value) || 0;
        updateComparison();
    }
}

function deleteScenario(id) {
    if (scenarios.length <= 1) {
        showToast('Need at least one scenario');
        return;
    }
    
    scenarios = scenarios.filter(s => s.id !== id);
    document.getElementById(`scenario-${id}`).remove();
    
    // Renumber remaining scenarios
    const cards = document.querySelectorAll('.scenario-card');
    cards.forEach((card, index) => {
        const numberEl = card.querySelector('.scenario-number');
        const labelEl = card.querySelector('.scenario-label');
        numberEl.textContent = index + 1;
        numberEl.className = `scenario-number ${COLORS[index % COLORS.length]}`;
        labelEl.textContent = `Scenario ${index + 1}`;
        
        // Update scenario colorClass
        const scenarioId = parseInt(card.id.replace('scenario-', ''));
        const scenario = scenarios.find(s => s.id === scenarioId);
        if (scenario) {
            scenario.colorClass = COLORS[index % COLORS.length];
        }
    });
    
    updateComparison();
}

function calculateLoan(scenario) {
    // Calculate taxable amount (typically vehicle price minus trade-in)
    const taxableAmount = Math.max(0, scenario.vehiclePrice - scenario.tradeInValue);
    const salesTax = taxableAmount * (scenario.stateTaxRate / 100);
    
    // Total amount to finance
    const totalCost = scenario.vehiclePrice + salesTax + scenario.docFee + 
                      scenario.titleRegFee + scenario.extendedWarranty;
    const principal = totalCost - scenario.tradeInValue - scenario.downPayment - scenario.incentives;
    
    const monthlyRate = (scenario.apr / 100) / 12;
    const numPayments = scenario.loanTerm;
    const extraPrincipal = scenario.extraPrincipal || 0;
    
    if (principal <= 0) {
        return {
            monthlyPayment: 0,
            totalPayment: 0,
            totalInterest: 0,
            principal: Math.max(0, principal),
            salesTax,
            totalFees: scenario.docFee + scenario.titleRegFee + scenario.extendedWarranty,
            actualPayments: 0,
            monthsSaved: 0,
            interestSaved: 0,
            amortization: []
        };
    }
    
    let baseMonthlyPayment;
    if (monthlyRate === 0) {
        baseMonthlyPayment = principal / numPayments;
    } else {
        baseMonthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                         (Math.pow(1 + monthlyRate, numPayments) - 1);
    }
    
    // Generate amortization schedule with extra payments
    const amortization = [];
    let balance = principal;
    let totalInterest = 0;
    let paymentNum = 0;
    
    while (balance > 0.01 && paymentNum < numPayments * 2) { // Safety limit
        paymentNum++;
        const interestPayment = balance * monthlyRate;
        let principalPayment = baseMonthlyPayment - interestPayment;
        let extraPayment = Math.min(extraPrincipal, balance - principalPayment);
        
        // Handle final payment
        if (principalPayment + extraPayment >= balance) {
            principalPayment = balance;
            extraPayment = 0;
            balance = 0;
        } else {
            balance -= (principalPayment + extraPayment);
        }
        
        totalInterest += interestPayment;
        
        amortization.push({
            payment: paymentNum,
            monthlyPayment: principalPayment + interestPayment + (extraPayment > 0 ? extraPayment : 0),
            basePrincipal: principalPayment,
            extra: extraPayment,
            interest: interestPayment,
            balance: Math.max(0, balance)
        });
        
        if (balance <= 0) break;
    }
    
    const actualPayments = amortization.length;
    const monthsSaved = numPayments - actualPayments;
    
    // Calculate interest without extra payments for comparison
    let interestWithoutExtra = 0;
    let tempBalance = principal;
    for (let i = 0; i < numPayments && tempBalance > 0; i++) {
        const interest = tempBalance * monthlyRate;
        const principalPmt = baseMonthlyPayment - interest;
        interestWithoutExtra += interest;
        tempBalance -= principalPmt;
    }
    
    const interestSaved = interestWithoutExtra - totalInterest;
    const totalPayment = amortization.reduce((sum, p) => sum + p.monthlyPayment, 0);
    
    return {
        monthlyPayment: baseMonthlyPayment,
        totalMonthlyWithExtra: baseMonthlyPayment + extraPrincipal,
        totalPayment,
        totalInterest,
        principal,
        salesTax,
        totalFees: scenario.docFee + scenario.titleRegFee + scenario.extendedWarranty,
        actualPayments,
        monthsSaved,
        interestSaved,
        amortization
    };
}

function updateComparison() {
    const grid = document.getElementById('comparisonGrid');
    const section = document.getElementById('comparisonSection');
    
    if (scenarios.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    
    // Calculate all scenarios
    const results = scenarios.map((scenario, index) => ({
        ...scenario,
        index: index + 1,
        ...calculateLoan(scenario)
    }));
    
    // Find best deal (lowest total payment with positive principal)
    const validResults = results.filter(r => r.principal > 0);
    const bestDeal = validResults.length > 0 
        ? validResults.reduce((min, r) => r.totalPayment < min.totalPayment ? r : min)
        : null;
    
    grid.innerHTML = results.map((result, i) => `
        <div class="comparison-card ${result.colorClass} ${bestDeal && result.id === bestDeal.id ? 'best-deal' : ''}" 
             style="animation-delay: ${i * 0.1}s">
            ${bestDeal && result.id === bestDeal.id ? '<span class="best-badge">Best Deal</span>' : ''}
            
            <div class="comparison-header">
                <div class="comparison-title">Scenario ${result.index}</div>
                <div class="comparison-subtitle">
                    ${result.actualPayments} payments @ ${result.apr}% APR
                    ${result.monthsSaved > 0 ? `<br><span style="color: var(--accent-teal)">🎯 ${result.monthsSaved} months saved!</span>` : ''}
                </div>
            </div>
            
            <div class="monthly-payment">
                <div class="monthly-label">Monthly Payment</div>
                <div class="monthly-amount">${formatCurrency(result.totalMonthlyWithExtra || result.monthlyPayment)}</div>
                ${result.extraPrincipal > 0 ? `<div style="font-size: 0.75rem; color: var(--accent-teal); margin-top: 0.25rem;">Includes $${result.extraPrincipal} extra principal</div>` : ''}
            </div>
            
            <div class="comparison-stats">
                <div class="stat-item">
                    <div class="stat-label">Amount Financed</div>
                    <div class="stat-value">${formatCurrency(result.principal)}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Sales Tax</div>
                    <div class="stat-value">${formatCurrency(result.salesTax)}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Total Interest</div>
                    <div class="stat-value negative">${formatCurrency(result.totalInterest)}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Interest Saved</div>
                    <div class="stat-value positive">${formatCurrency(result.interestSaved)}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Total Fees</div>
                    <div class="stat-value">${formatCurrency(result.totalFees)}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Total Cost</div>
                    <div class="stat-value">${formatCurrency(result.totalPayment + result.downPayment + result.tradeInValue)}</div>
                </div>
            </div>
        </div>
    `).join('');
    
    // Update chart and schedule tabs
    updateChartTabs(results);
    updateScheduleTabs(results);
}

function updateChartTabs(results) {
    const tabsContainer = document.getElementById('chartTabs');
    const chartSection = document.getElementById('chartSection');
    
    if (results.length === 0 || results.every(r => r.principal <= 0)) {
        chartSection.style.display = 'none';
        return;
    }
    
    chartSection.style.display = 'block';
    
    const validResults = results.filter(r => r.principal > 0);
    if (!activeChartId || !validResults.find(r => r.id === activeChartId)) {
        activeChartId = validResults[0]?.id;
    }
    
    tabsContainer.innerHTML = validResults.map((result, i) => `
        <button class="chart-tab ${result.id === activeChartId ? 'active' : ''}"
                onclick="showChart(${result.id})"
                style="animation-delay: ${i * 0.05}s">
            Scenario ${result.index}
        </button>
    `).join('');
    
    const activeResult = results.find(r => r.id === activeChartId);
    if (activeResult) {
        renderChart(activeResult.amortization);
    }
}

function showChart(id) {
    activeChartId = id;
    
    document.querySelectorAll('.chart-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const scenario = scenarios.find(s => s.id === id);
    if (scenario) {
        const result = calculateLoan(scenario);
        renderChart(result.amortization);
    }
}

function renderChart(amortization) {
    const ctx = document.getElementById('paymentChart').getContext('2d');
    
    if (paymentChart) {
        paymentChart.destroy();
    }
    
    // Sample data points for readability (max 24 points)
    const sampleRate = Math.max(1, Math.floor(amortization.length / 24));
    const sampledData = amortization.filter((_, i) => i % sampleRate === 0 || i === amortization.length - 1);
    
    const labels = sampledData.map(d => `Mo ${d.payment}`);
    const principalData = sampledData.map(d => d.basePrincipal + d.extra);
    const interestData = sampledData.map(d => d.interest);
    const balanceData = sampledData.map(d => d.balance);
    
    paymentChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                {
                    label: 'Principal',
                    data: principalData,
                    backgroundColor: 'rgba(20, 184, 166, 0.8)',
                    borderColor: 'rgb(20, 184, 166)',
                    borderWidth: 1,
                    stack: 'payment',
                    yAxisID: 'y'
                },
                {
                    label: 'Interest',
                    data: interestData,
                    backgroundColor: 'rgba(244, 63, 94, 0.8)',
                    borderColor: 'rgb(244, 63, 94)',
                    borderWidth: 1,
                    stack: 'payment',
                    yAxisID: 'y'
                },
                {
                    label: 'Balance',
                    data: balanceData,
                    type: 'line',
                    backgroundColor: 'rgba(14, 165, 233, 0.1)',
                    borderColor: 'rgb(14, 165, 233)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#94a3b8',
                    borderColor: '#1e293b',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(30, 41, 59, 0.5)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#64748b',
                        maxRotation: 45
                    }
                },
                y: {
                    position: 'left',
                    grid: {
                        color: 'rgba(30, 41, 59, 0.5)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#64748b',
                        callback: value => '$' + value.toLocaleString()
                    },
                    title: {
                        display: true,
                        text: 'Payment Split',
                        color: '#94a3b8'
                    }
                },
                y1: {
                    position: 'right',
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#0ea5e9',
                        callback: value => '$' + (value / 1000).toFixed(0) + 'k'
                    },
                    title: {
                        display: true,
                        text: 'Balance',
                        color: '#0ea5e9'
                    }
                }
            }
        }
    });
}

function updateScheduleTabs(results) {
    const tabsContainer = document.getElementById('scheduleTabs');
    const scheduleSection = document.getElementById('scheduleSection');
    
    if (results.length === 0 || results.every(r => r.principal <= 0)) {
        scheduleSection.style.display = 'none';
        return;
    }
    
    scheduleSection.style.display = 'block';
    
    // Set active tab to first valid scenario if current is invalid
    const validResults = results.filter(r => r.principal > 0);
    if (!activeScheduleId || !validResults.find(r => r.id === activeScheduleId)) {
        activeScheduleId = validResults[0]?.id;
    }
    
    tabsContainer.innerHTML = validResults.map((result, i) => `
        <button class="schedule-tab ${result.id === activeScheduleId ? 'active' : ''}"
                onclick="showSchedule(${result.id})"
                style="animation-delay: ${i * 0.05}s">
            Scenario ${result.index}
        </button>
    `).join('');
    
    // Show schedule for active tab
    const activeResult = results.find(r => r.id === activeScheduleId);
    if (activeResult) {
        renderScheduleTable(activeResult.amortization);
    }
}

function showSchedule(id) {
    activeScheduleId = id;
    
    // Update tab states
    document.querySelectorAll('.schedule-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Re-render with new active scenario
    const scenario = scenarios.find(s => s.id === id);
    if (scenario) {
        const result = calculateLoan(scenario);
        renderScheduleTable(result.amortization);
    }
}

function renderScheduleTable(amortization) {
    const tbody = document.getElementById('scheduleBody');
    
    tbody.innerHTML = amortization.map((row, i) => `
        <tr style="animation-delay: ${Math.min(i * 0.02, 0.5)}s">
            <td>${row.payment}</td>
            <td>${formatCurrency(row.monthlyPayment)}</td>
            <td>${formatCurrency(row.basePrincipal)}</td>
            <td>${formatCurrency(row.interest)}</td>
            <td style="color: ${row.extra > 0 ? 'var(--accent-teal)' : 'inherit'}">${row.extra > 0 ? formatCurrency(row.extra) : '—'}</td>
            <td>${formatCurrency(row.balance)}</td>
        </tr>
    `).join('');
}

function formatCurrency(amount) {
    if (isNaN(amount) || !isFinite(amount)) return '$0.00';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function showToast(message) {
    // Simple toast notification
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 2rem;
        left: 50%;
        transform: translateX(-50%);
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        color: var(--text-primary);
        padding: 0.75rem 1.5rem;
        border-radius: 10px;
        font-size: 0.9rem;
        z-index: 1000;
        animation: fadeInUp 0.3s ease-out;
    `;
    
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}
