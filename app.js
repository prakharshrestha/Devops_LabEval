// Financial Tracker Application
// Data stored in memory

let transactions = [];
let monthlyGoal = 0;
let nextId = 1;

const categories = ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Healthcare', 'Education', 'Other'];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Set default dates to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('income-date').value = today;
    document.getElementById('expense-date').value = today;
    
    // Setup form handlers
    document.getElementById('income-form').addEventListener('submit', handleIncomeSubmit);
    document.getElementById('expense-form').addEventListener('submit', handleExpenseSubmit);
    
    // Initial render
    updateDashboard();
});

// Navigation
function showPage(pageName) {
    // Hide all pages
    const pages = document.querySelectorAll('.page-section');
    pages.forEach(page => page.classList.remove('active'));
    
    // Remove active class from all nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Show selected page
    document.getElementById(pageName + '-page').classList.add('active');
    
    // Add active class to clicked nav link
    const activeLink = document.querySelector(`[data-page="${pageName}"]`);
    if (activeLink) activeLink.classList.add('active');
    
    // Update page-specific content
    if (pageName === 'savings') updateSavingsPage();
    if (pageName === 'goals') updateGoalsPage();
    if (pageName === 'analysis') updateAnalysisPage();
}

// Modal Functions
function openIncomeModal() {
    document.getElementById('income-modal').classList.add('active');
    document.getElementById('income-amount').focus();
}

function closeIncomeModal() {
    document.getElementById('income-modal').classList.remove('active');
    document.getElementById('income-form').reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('income-date').value = today;
}

function openExpenseModal() {
    document.getElementById('expense-modal').classList.add('active');
    document.getElementById('expense-amount').focus();
}

function closeExpenseModal() {
    document.getElementById('expense-modal').classList.remove('active');
    document.getElementById('expense-form').reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('expense-date').value = today;
}

// Handle Income Form Submit
function handleIncomeSubmit(e) {
    e.preventDefault();
    
    const amount = parseFloat(document.getElementById('income-amount').value);
    const description = document.getElementById('income-description').value;
    const date = document.getElementById('income-date').value;
    
    if (amount <= 0) {
        alert('Amount must be greater than 0');
        return;
    }
    
    const transaction = {
        id: nextId++,
        type: 'income',
        amount: amount,
        description: description,
        date: date,
        category: null,
        timestamp: new Date().getTime()
    };
    
    transactions.unshift(transaction);
    updateDashboard();
    closeIncomeModal();
    showNotification('Income added successfully!', 'success');
}

// Handle Expense Form Submit
function handleExpenseSubmit(e) {
    e.preventDefault();
    
    const amount = parseFloat(document.getElementById('expense-amount').value);
    const description = document.getElementById('expense-description').value;
    const category = document.getElementById('expense-category').value;
    const date = document.getElementById('expense-date').value;
    
    if (amount <= 0) {
        alert('Amount must be greater than 0');
        return;
    }
    
    const transaction = {
        id: nextId++,
        type: 'expense',
        amount: amount,
        description: description,
        date: date,
        category: category,
        timestamp: new Date().getTime()
    };
    
    transactions.unshift(transaction);
    updateDashboard();
    closeExpenseModal();
    showNotification('Expense added successfully!', 'success');
}

// Delete Transaction
function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        updateDashboard();
        showNotification('Transaction deleted', 'info');
    }
}

// Clear All Transactions
function clearAllTransactions() {
    if (confirm('Are you sure you want to clear all transactions? This cannot be undone!')) {
        transactions = [];
        updateDashboard();
        showNotification('All transactions cleared', 'info');
    }
}

// Calculate Totals
function calculateTotals() {
    let totalIncome = 0;
    let totalExpenses = 0;
    
    transactions.forEach(t => {
        if (t.type === 'income') {
            totalIncome += t.amount;
        } else if (t.type === 'expense') {
            totalExpenses += t.amount;
        }
    });
    
    return {
        income: totalIncome,
        expenses: totalExpenses,
        balance: totalIncome - totalExpenses
    };
}

// Format Currency
function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Update Dashboard
function updateDashboard() {
    const totals = calculateTotals();
    
    // Update summary cards
    document.getElementById('total-income').textContent = formatCurrency(totals.income);
    document.getElementById('total-expenses').textContent = formatCurrency(totals.expenses);
    document.getElementById('current-balance').textContent = formatCurrency(totals.balance);
    
    // Update transaction list
    const transactionList = document.getElementById('transaction-list');
    
    if (transactions.length === 0) {
        transactionList.innerHTML = '<p class="text-center text-gray-500 py-8">No transactions yet. Add your first transaction!</p>';
        return;
    }
    
    transactionList.innerHTML = transactions.map(t => {
        const isIncome = t.type === 'income';
        const bgColor = isIncome ? 'bg-green-50' : 'bg-red-50';
        const textColor = isIncome ? 'text-green-600' : 'text-red-600';
        const icon = isIncome ? '💰' : '💸';
        
        return `
            <div class="transaction-item ${bgColor} p-4 rounded-lg flex items-center justify-between">
                <div class="flex items-center gap-4 flex-1">
                    <span class="text-2xl">${icon}</span>
                    <div class="flex-1">
                        <div class="flex items-center gap-2">
                            <h4 class="font-semibold text-gray-800">${t.description}</h4>
                            ${t.category ? `<span class="text-xs bg-white px-2 py-1 rounded-full text-gray-600">${t.category}</span>` : ''}
                        </div>
                        <p class="text-sm text-gray-600">${formatDate(t.date)}</p>
                    </div>
                </div>
                <div class="flex items-center gap-4">
                    <span class="text-xl font-bold ${textColor}">${isIncome ? '+' : '-'}${formatCurrency(t.amount)}</span>
                    <button onclick="deleteTransaction(${t.id})" class="delete-btn btn-hover bg-red-500 text-white px-3 py-1 rounded text-sm font-semibold">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Update Savings Page
function updateSavingsPage() {
    const totals = calculateTotals();
    
    document.getElementById('savings-expenses').textContent = formatCurrency(totals.expenses);
    document.getElementById('savings-amount').textContent = formatCurrency(totals.balance);
    
    // Calculate savings rate
    const savingsRate = totals.income > 0 ? ((totals.balance / totals.income) * 100) : 0;
    document.getElementById('savings-rate').textContent = savingsRate.toFixed(1) + '%';
    document.getElementById('savings-rate-bar').style.width = Math.min(savingsRate, 100) + '%';
    
    // Category breakdown
    const categoryTotals = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
        if (!categoryTotals[t.category]) {
            categoryTotals[t.category] = 0;
        }
        categoryTotals[t.category] += t.amount;
    });
    
    const categoryBreakdown = document.getElementById('category-breakdown');
    
    if (Object.keys(categoryTotals).length === 0) {
        categoryBreakdown.innerHTML = '<p class="text-gray-500 text-center py-4">No expenses recorded yet</p>';
        return;
    }
    
    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    const maxAmount = sortedCategories[0][1];
    
    categoryBreakdown.innerHTML = sortedCategories.map(([category, amount]) => {
        const percentage = (amount / totals.expenses) * 100;
        const barWidth = (amount / maxAmount) * 100;
        
        return `
            <div class="p-4 bg-white rounded-lg">
                <div class="flex justify-between mb-2">
                    <span class="font-semibold text-gray-700">${category}</span>
                    <span class="font-bold text-red-500">${formatCurrency(amount)} (${percentage.toFixed(1)}%)</span>
                </div>
                <div class="bg-gray-200 rounded-full h-3">
                    <div class="chart-bar bg-red-500 h-3 rounded-full" style="width: ${barWidth}%;"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Set Goal
function setGoal() {
    const goalInput = document.getElementById('goal-input');
    const goal = parseFloat(goalInput.value);
    
    if (isNaN(goal) || goal <= 0) {
        alert('Please enter a valid goal amount');
        return;
    }
    
    monthlyGoal = goal;
    document.getElementById('current-goal').textContent = formatCurrency(monthlyGoal);
    updateGoalsPage();
    showNotification('Goal set successfully!', 'success');
}

// Update Goals Page
function updateGoalsPage() {
    // Get current month transactions
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const monthTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
    });
    
    let monthIncome = 0;
    let monthExpenses = 0;
    
    monthTransactions.forEach(t => {
        if (t.type === 'income') {
            monthIncome += t.amount;
        } else if (t.type === 'expense') {
            monthExpenses += t.amount;
        }
    });
    
    const monthSavings = monthIncome - monthExpenses;
    
    document.getElementById('month-income').textContent = formatCurrency(monthIncome);
    document.getElementById('month-expenses').textContent = formatCurrency(monthExpenses);
    document.getElementById('month-savings').textContent = formatCurrency(monthSavings);
    
    // Update goal progress
    if (monthlyGoal > 0) {
        const progress = (monthSavings / monthlyGoal) * 100;
        const progressCapped = Math.min(progress, 100);
        
        document.getElementById('goal-percentage').textContent = progress.toFixed(1) + '%';
        document.getElementById('goal-progress-bar').style.width = progressCapped + '%';
        document.getElementById('goal-progress-bar').textContent = progressCapped.toFixed(0) + '%';
        
        const goalStatus = document.getElementById('goal-status');
        if (progress >= 100) {
            goalStatus.textContent = '🎉 Congratulations! You\'ve achieved your savings goal!';
            goalStatus.style.color = '#66BB6A';
        } else if (progress >= 75) {
            goalStatus.textContent = '👍 Great job! You\'re on track to meet your goal!';
            goalStatus.style.color = '#4A90E2';
        } else if (progress >= 50) {
            goalStatus.textContent = '💪 Keep going! You\'re halfway there!';
            goalStatus.style.color = '#F59E0B';
        } else if (progress > 0) {
            goalStatus.textContent = '📈 You\'ve started saving. Keep it up!';
            goalStatus.style.color = '#EF4444';
        } else {
            goalStatus.textContent = '⚠️ You need to save more to reach your goal.';
            goalStatus.style.color = '#EF4444';
        }
    } else {
        document.getElementById('goal-percentage').textContent = '0%';
        document.getElementById('goal-progress-bar').style.width = '0%';
        document.getElementById('goal-status').textContent = 'Set a monthly goal to track your progress';
    }
}

// Update Analysis Page
function updateAnalysisPage() {
    // Calculate statistics
    const totals = calculateTotals();
    document.getElementById('total-transactions').textContent = transactions.length;
    
    // Get monthly data
    const monthlyData = {};
    
    transactions.forEach(t => {
        const date = new Date(t.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { income: 0, expenses: 0 };
        }
        
        if (t.type === 'income') {
            monthlyData[monthKey].income += t.amount;
        } else if (t.type === 'expense') {
            monthlyData[monthKey].expenses += t.amount;
        }
    });
    
    // Calculate average expense
    const months = Object.keys(monthlyData);
    if (months.length > 0) {
        const totalExpenses = Object.values(monthlyData).reduce((sum, m) => sum + m.expenses, 0);
        const avgExpense = totalExpenses / months.length;
        document.getElementById('avg-expense').textContent = formatCurrency(avgExpense);
        
        // Find highest expense month
        let highestMonth = null;
        let highestAmount = 0;
        
        months.forEach(month => {
            if (monthlyData[month].expenses > highestAmount) {
                highestAmount = monthlyData[month].expenses;
                highestMonth = month;
            }
        });
        
        if (highestMonth) {
            const [year, month] = highestMonth.split('-');
            const date = new Date(year, parseInt(month) - 1);
            document.getElementById('highest-month').textContent = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
        }
    } else {
        document.getElementById('avg-expense').textContent = '₹0';
        document.getElementById('highest-month').textContent = 'N/A';
    }
    
    // Render monthly chart
    renderMonthlyChart(monthlyData);
    
    // Render category chart
    renderCategoryChart();
}

// Render Monthly Chart
function renderMonthlyChart(monthlyData) {
    const chartContainer = document.getElementById('monthly-chart');
    
    const months = Object.keys(monthlyData).sort();
    
    if (months.length === 0) {
        chartContainer.innerHTML = '<p class="text-gray-500 text-center py-8">No data available yet</p>';
        return;
    }
    
    // Get last 6 months or all available
    const displayMonths = months.slice(-6);
    
    // Find max value for scaling
    let maxValue = 0;
    displayMonths.forEach(month => {
        maxValue = Math.max(maxValue, monthlyData[month].income, monthlyData[month].expenses);
    });
    
    chartContainer.innerHTML = `
        <div class="space-y-6">
            ${displayMonths.map(month => {
                const [year, monthNum] = month.split('-');
                const date = new Date(year, parseInt(monthNum) - 1);
                const monthName = date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
                
                const income = monthlyData[month].income;
                const expenses = monthlyData[month].expenses;
                
                const incomeWidth = maxValue > 0 ? (income / maxValue * 100) : 0;
                const expensesWidth = maxValue > 0 ? (expenses / maxValue * 100) : 0;
                
                return `
                    <div>
                        <div class="font-semibold text-gray-700 mb-2">${monthName}</div>
                        <div class="space-y-2">
                            <div>
                                <div class="flex justify-between text-sm mb-1">
                                    <span class="text-green-600">Income</span>
                                    <span class="font-bold text-green-600">${formatCurrency(income)}</span>
                                </div>
                                <div class="bg-gray-200 rounded-full h-6">
                                    <div class="chart-bar h-6 rounded-full" style="width: ${incomeWidth}%; background: #66BB6A;"></div>
                                </div>
                            </div>
                            <div>
                                <div class="flex justify-between text-sm mb-1">
                                    <span class="text-red-600">Expenses</span>
                                    <span class="font-bold text-red-600">${formatCurrency(expenses)}</span>
                                </div>
                                <div class="bg-gray-200 rounded-full h-6">
                                    <div class="chart-bar h-6 rounded-full" style="width: ${expensesWidth}%; background: #EF4444;"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// Render Category Chart
function renderCategoryChart() {
    const chartContainer = document.getElementById('category-chart');
    
    const categoryTotals = {};
    let totalExpenses = 0;
    
    transactions.filter(t => t.type === 'expense').forEach(t => {
        if (!categoryTotals[t.category]) {
            categoryTotals[t.category] = 0;
        }
        categoryTotals[t.category] += t.amount;
        totalExpenses += t.amount;
    });
    
    if (totalExpenses === 0) {
        chartContainer.innerHTML = '<p class="text-gray-500 text-center py-8">No expense data available yet</p>';
        return;
    }
    
    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    
    const colors = ['#4A90E2', '#66BB6A', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#10B981', '#F97316'];
    
    chartContainer.innerHTML = `
        <div class="space-y-4">
            ${sortedCategories.map(([category, amount], index) => {
                const percentage = (amount / totalExpenses) * 100;
                const color = colors[index % colors.length];
                
                return `
                    <div>
                        <div class="flex justify-between mb-2">
                            <span class="font-semibold text-gray-700">${category}</span>
                            <span class="font-bold" style="color: ${color};">${formatCurrency(amount)} (${percentage.toFixed(1)}%)</span>
                        </div>
                        <div class="bg-gray-200 rounded-full h-8">
                            <div class="chart-bar h-8 rounded-full flex items-center px-3 text-white text-sm font-semibold" style="width: ${percentage}%; background: ${color};">
                                ${percentage > 10 ? percentage.toFixed(0) + '%' : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// Calculate Tax
function calculateTax() {
    const salary = parseFloat(document.getElementById('salary-input').value);
    const additionalDeductions = parseFloat(document.getElementById('deductions-input').value) || 0;
    
    if (isNaN(salary) || salary <= 0) {
        alert('Please enter a valid salary amount');
        return;
    }
    
    const standardDeduction = 50000;
    const taxableIncome = Math.max(0, salary - standardDeduction - additionalDeductions);
    
    let tax = 0;
    
    // Old regime tax calculation
    if (taxableIncome > 1000000) {
        tax += (taxableIncome - 1000000) * 0.30;
        tax += (500000) * 0.20;
        tax += (250000) * 0.05;
    } else if (taxableIncome > 500000) {
        tax += (taxableIncome - 500000) * 0.20;
        tax += (250000) * 0.05;
    } else if (taxableIncome > 250000) {
        tax += (taxableIncome - 250000) * 0.05;
    }
    
    const effectiveTaxRate = salary > 0 ? (tax / salary * 100) : 0;
    const netSalary = salary - tax;
    const monthlySalary = netSalary / 12;
    
    // Display results
    document.getElementById('gross-salary').textContent = formatCurrency(salary);
    document.getElementById('standard-deduction').textContent = '-' + formatCurrency(standardDeduction);
    document.getElementById('other-deductions').textContent = additionalDeductions > 0 ? '-' + formatCurrency(additionalDeductions) : '₹0';
    document.getElementById('taxable-income').textContent = formatCurrency(taxableIncome);
    document.getElementById('tax-amount').textContent = formatCurrency(tax);
    document.getElementById('tax-rate').textContent = effectiveTaxRate.toFixed(2) + '%';
    document.getElementById('net-salary').textContent = formatCurrency(netSalary);
    document.getElementById('monthly-salary').textContent = formatCurrency(monthlySalary);
    
    document.getElementById('tax-results').classList.remove('hidden');
    
    showNotification('Tax calculated successfully!', 'success');
}

// Show Notification
function showNotification(message, type) {
    const color = type === 'success' ? '#66BB6A' : type === 'error' ? '#EF4444' : '#4A90E2';
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${color};
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes fadeOut {
        from {
            opacity: 1;
        }
        to {
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);