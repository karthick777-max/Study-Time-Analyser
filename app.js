// Study Time Analyzer - Main Application Logic
// ============================================

// Sample data structure
let studyData = [
    { date: '2025-01-01', subject: 'Math', hours: 2.0, score: 78 },
    { date: '2025-01-01', subject: 'Physics', hours: 1.5, score: 72 },
    { date: '2025-01-01', subject: 'Chemistry', hours: 1.0, score: 68 },
    { date: '2025-01-02', subject: 'Math', hours: 2.5, score: 82 },
    { date: '2025-01-02', subject: 'English', hours: 1.5, score: 75 },
    { date: '2025-01-02', subject: 'Chemistry', hours: 2.0, score: 80 },
    { date: '2025-01-03', subject: 'Physics', hours: 3.0, score: 88 },
    { date: '2025-01-03', subject: 'Math', hours: 2.0, score: 85 },
    { date: '2025-01-03', subject: 'English', hours: 1.0, score: 70 },
    { date: '2025-01-04', subject: 'Chemistry', hours: 2.5, score: 86 },
    { date: '2025-01-04', subject: 'Physics', hours: 2.0, score: 78 },
    { date: '2025-01-04', subject: 'Math', hours: 3.5, score: 92 },
    { date: '2025-01-05', subject: 'English', hours: 2.0, score: 82 },
    { date: '2025-01-05', subject: 'Chemistry', hours: 1.5, score: 75 },
    { date: '2025-01-05', subject: 'Physics', hours: 2.5, score: 84 },
    { date: '2025-01-06', subject: 'Math', hours: 4.0, score: 95 },
    { date: '2025-01-06', subject: 'English', hours: 2.5, score: 88 },
    { date: '2025-01-06', subject: 'Physics', hours: 1.0, score: 72 },
    { date: '2025-01-07', subject: 'Chemistry', hours: 3.0, score: 90 },
    { date: '2025-01-07', subject: 'Math', hours: 2.5, score: 87 },
];

// Chart instances
let charts = {};

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    loadDataFromStorage();
    updateDashboard();
    initializeCharts();
    populateTable();
    generateInsights();
    updateFilterOptions();
    
    // Set today's date as default in form
    document.getElementById('date').valueAsDate = new Date();
});

// Load data from localStorage
function loadDataFromStorage() {
    const stored = localStorage.getItem('studyData');
    if (stored) {
        studyData = JSON.parse(stored);
    }
}

// Save data to localStorage
function saveDataToStorage() {
    localStorage.setItem('studyData', JSON.stringify(studyData));
}

// Calculate statistics
function calculateStats() {
    const totalHours = studyData.reduce((sum, item) => sum + item.hours, 0);
    const avgScore = studyData.reduce((sum, item) => sum + item.score, 0) / studyData.length;
    const productivity = studyData.reduce((sum, item) => sum + (item.score / item.hours), 0) / studyData.length;
    const subjects = [...new Set(studyData.map(item => item.subject))];
    
    return {
        totalHours: totalHours.toFixed(1),
        avgScore: avgScore.toFixed(1),
        productivity: productivity.toFixed(1),
        subjectCount: subjects.length
    };
}

// Update dashboard stats
function updateDashboard() {
    const stats = calculateStats();
    
    animateValue('totalHours', 0, parseFloat(stats.totalHours), 1000, 1);
    animateValue('avgScore', 0, parseFloat(stats.avgScore), 1000, 1, '%');
    animateValue('productivity', 0, parseFloat(stats.productivity), 1000, 1);
    animateValue('subjects', 0, stats.subjectCount, 1000, 0);
}

// Animate number counting
function animateValue(id, start, end, duration, decimals = 0, suffix = '') {
    const element = document.getElementById(id);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = current.toFixed(decimals) + suffix;
    }, 16);
}

// Initialize all charts
function initializeCharts() {
    createTrendChart();
    createDistributionChart();
    createPerformanceChart();
    createCorrelationChart();
    createProductivityChart();
}

// Trend Chart - Study hours over time
function createTrendChart() {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    // Group data by date
    const dateMap = {};
    studyData.forEach(item => {
        if (!dateMap[item.date]) {
            dateMap[item.date] = 0;
        }
        dateMap[item.date] += item.hours;
    });
    
    const dates = Object.keys(dateMap).sort();
    const hours = dates.map(date => dateMap[date]);
    
    charts.trend = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates.map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
            datasets: [{
                label: 'Study Hours',
                data: hours,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(102, 126, 234, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `${context.parsed.y.toFixed(1)} hours`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8',
                        callback: (value) => value + 'h'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                }
            }
        }
    });
}

// Distribution Chart - Pie chart of study time by subject
function createDistributionChart() {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    
    // Group by subject
    const subjectMap = {};
    studyData.forEach(item => {
        if (!subjectMap[item.subject]) {
            subjectMap[item.subject] = 0;
        }
        subjectMap[item.subject] += item.hours;
    });
    
    const subjects = Object.keys(subjectMap);
    const hours = Object.values(subjectMap);
    
    const colors = [
        '#667eea', '#764ba2', '#f093fb', '#4facfe',
        '#00f2fe', '#43e97b', '#38f9d7', '#fa709a'
    ];
    
    charts.distribution = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: subjects,
            datasets: [{
                data: hours,
                backgroundColor: colors.slice(0, subjects.length),
                borderColor: '#1e293b',
                borderWidth: 3,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#cbd5e1',
                        padding: 15,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(102, 126, 234, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: (context) => {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed.toFixed(1)}h (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Performance Chart - Average scores by subject
function createPerformanceChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    // Calculate average scores by subject
    const subjectScores = {};
    const subjectCounts = {};
    
    studyData.forEach(item => {
        if (!subjectScores[item.subject]) {
            subjectScores[item.subject] = 0;
            subjectCounts[item.subject] = 0;
        }
        subjectScores[item.subject] += item.score;
        subjectCounts[item.subject]++;
    });
    
    const subjects = Object.keys(subjectScores);
    const avgScores = subjects.map(subject => 
        subjectScores[subject] / subjectCounts[subject]
    );
    
    charts.performance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjects,
            datasets: [{
                label: 'Average Score',
                data: avgScores,
                backgroundColor: subjects.map((_, i) => {
                    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];
                    return colors[i % colors.length];
                }),
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(102, 126, 234, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `${context.parsed.y.toFixed(1)}%`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8',
                        callback: (value) => value + '%'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                }
            }
        }
    });
}

// Correlation Chart - Scatter plot of hours vs scores
function createCorrelationChart() {
    const ctx = document.getElementById('correlationChart').getContext('2d');
    
    const scatterData = studyData.map(item => ({
        x: item.hours,
        y: item.score
    }));
    
    // Calculate correlation coefficient
    const correlation = calculateCorrelation(
        studyData.map(d => d.hours),
        studyData.map(d => d.score)
    );
    
    document.getElementById('correlationBadge').textContent = 
        `Correlation: ${correlation.toFixed(3)}`;
    
    charts.correlation = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Study Sessions',
                data: scatterData,
                backgroundColor: 'rgba(102, 126, 234, 0.6)',
                borderColor: '#667eea',
                borderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(102, 126, 234, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => [
                            `Hours: ${context.parsed.x.toFixed(1)}`,
                            `Score: ${context.parsed.y}%`
                        ]
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Test Score (%)',
                        color: '#cbd5e1',
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Study Hours',
                        color: '#cbd5e1',
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                }
            }
        }
    });
}

// Productivity Chart - Points per hour by subject
function createProductivityChart() {
    const ctx = document.getElementById('productivityChart').getContext('2d');
    
    // Calculate productivity by subject
    const subjectProd = {};
    const subjectCounts = {};
    
    studyData.forEach(item => {
        const prod = item.score / item.hours;
        if (!subjectProd[item.subject]) {
            subjectProd[item.subject] = 0;
            subjectCounts[item.subject] = 0;
        }
        subjectProd[item.subject] += prod;
        subjectCounts[item.subject]++;
    });
    
    const subjects = Object.keys(subjectProd);
    const productivity = subjects.map(subject => 
        subjectProd[subject] / subjectCounts[subject]
    );
    
    // Sort by productivity
    const sorted = subjects.map((subject, i) => ({
        subject,
        productivity: productivity[i]
    })).sort((a, b) => b.productivity - a.productivity);
    
    charts.productivity = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sorted.map(item => item.subject),
            datasets: [{
                label: 'Productivity',
                data: sorted.map(item => item.productivity),
                backgroundColor: sorted.map(item => {
                    if (item.productivity > 35) return '#10b981';
                    if (item.productivity > 30) return '#3b82f6';
                    if (item.productivity > 25) return '#f59e0b';
                    return '#ef4444';
                }),
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    titleColor: '#f1f5f9',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(102, 126, 234, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `${context.parsed.x.toFixed(1)} pts/hr`
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                },
                y: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                }
            }
        }
    });
}

// Calculate correlation coefficient
function calculateCorrelation(x, y) {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
}

// Generate AI insights
function generateInsights() {
    const container = document.getElementById('insightsContainer');
    container.innerHTML = '';
    
    const insights = [];
    
    // Calculate various metrics
    const stats = calculateStats();
    const avgHoursPerDay = parseFloat(stats.totalHours) / new Set(studyData.map(d => d.date)).size;
    
    // Correlation insight
    const correlation = calculateCorrelation(
        studyData.map(d => d.hours),
        studyData.map(d => d.score)
    );
    
    if (correlation > 0.7) {
        insights.push({
            type: 'success',
            icon: '📈',
            title: 'Strong Positive Correlation',
            description: `Your study hours strongly correlate with test scores (${correlation.toFixed(2)}). Keep up the consistent effort!`
        });
    } else if (correlation > 0.4) {
        insights.push({
            type: 'info',
            icon: '📊',
            title: 'Moderate Correlation',
            description: `There's a moderate link between study time and scores (${correlation.toFixed(2)}). Focus on study quality alongside quantity.`
        });
    } else {
        insights.push({
            type: 'warning',
            icon: '⚠️',
            title: 'Weak Correlation',
            description: `Study hours show weak correlation with scores (${correlation.toFixed(2)}). Consider reviewing your study methods.`
        });
    }
    
    // Study time insight
    if (avgHoursPerDay < 2) {
        insights.push({
            type: 'warning',
            icon: '⏰',
            title: 'Low Study Time',
            description: `You're averaging ${avgHoursPerDay.toFixed(1)} hours per day. Consider increasing to 3-4 hours for better results.`
        });
    } else if (avgHoursPerDay > 8) {
        insights.push({
            type: 'danger',
            icon: '🔥',
            title: 'Potential Burnout Risk',
            description: `You're studying ${avgHoursPerDay.toFixed(1)} hours daily. Remember: quality over quantity. Take breaks!`
        });
    } else {
        insights.push({
            type: 'success',
            icon: '✅',
            title: 'Balanced Study Schedule',
            description: `Your ${avgHoursPerDay.toFixed(1)} hours per day is well-balanced. Maintain this consistency!`
        });
    }
    
    // Best performing subject
    const subjectScores = {};
    const subjectCounts = {};
    studyData.forEach(item => {
        if (!subjectScores[item.subject]) {
            subjectScores[item.subject] = 0;
            subjectCounts[item.subject] = 0;
        }
        subjectScores[item.subject] += item.score;
        subjectCounts[item.subject]++;
    });
    
    const avgScores = Object.keys(subjectScores).map(subject => ({
        subject,
        avg: subjectScores[subject] / subjectCounts[subject]
    }));
    
    avgScores.sort((a, b) => b.avg - a.avg);
    
    if (avgScores.length > 0) {
        insights.push({
            type: 'success',
            icon: '🏆',
            title: 'Top Performer',
            description: `${avgScores[0].subject} is your strongest subject with an average of ${avgScores[0].avg.toFixed(1)}%. Excellent work!`
        });
        
        if (avgScores.length > 1) {
            const last = avgScores[avgScores.length - 1];
            if (last.avg < 75) {
                insights.push({
                    type: 'info',
                    icon: '💡',
                    title: 'Improvement Opportunity',
                    description: `${last.subject} needs attention (${last.avg.toFixed(1)}% avg). Consider allocating more focused study time.`
                });
            }
        }
    }
    
    // Render insights
    insights.forEach(insight => {
        const card = document.createElement('div');
        card.className = `insight-card ${insight.type}`;
        card.innerHTML = `
            <div class="insight-icon">${insight.icon}</div>
            <h4 class="insight-title">${insight.title}</h4>
            <p class="insight-description">${insight.description}</p>
        `;
        container.appendChild(card);
    });
}

// Populate data table
function populateTable() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    // Sort by date descending
    const sorted = [...studyData].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    sorted.forEach((item, index) => {
        const productivity = item.score / item.hours;
        let prodClass = 'low';
        if (productivity > 35) prodClass = 'excellent';
        else if (productivity > 30) prodClass = 'high';
        else if (productivity > 25) prodClass = 'medium';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(item.date).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            })}</td>
            <td><strong>${item.subject}</strong></td>
            <td>${item.hours.toFixed(1)} hrs</td>
            <td>${item.score}%</td>
            <td><span class="productivity-badge ${prodClass}">${productivity.toFixed(1)}</span></td>
            <td class="action-btns">
                <button class="icon-btn" onclick="editEntry(${index})" title="Edit">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
                    </svg>
                </button>
                <button class="icon-btn delete" onclick="deleteEntry(${index})" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                        <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                    </svg>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Update filter options
function updateFilterOptions() {
    const select = document.getElementById('filterSubject');
    const subjects = [...new Set(studyData.map(item => item.subject))].sort();
    
    select.innerHTML = '<option value="">All Subjects</option>';
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        select.appendChild(option);
    });
}

// Modal functions
function showAddDataModal() {
    document.getElementById('addDataModal').classList.add('active');
}

function closeModal() {
    document.getElementById('addDataModal').classList.remove('active');
    document.getElementById('addDataForm').reset();
    document.getElementById('date').valueAsDate = new Date();
}

// Add study session
function addStudySession(event) {
    event.preventDefault();
    
    const newEntry = {
        date: document.getElementById('date').value,
        subject: document.getElementById('subject').value,
        hours: parseFloat(document.getElementById('hours').value),
        score: parseInt(document.getElementById('score').value)
    };
    
    studyData.push(newEntry);
    saveDataToStorage();
    
    // Update everything
    updateDashboard();
    Object.values(charts).forEach(chart => chart.destroy());
    initializeCharts();
    populateTable();
    generateInsights();
    updateFilterOptions();
    
    closeModal();
    
    // Show success message
    showNotification('Study session added successfully!', 'success');
}

// Delete entry
function deleteEntry(index) {
    if (confirm('Are you sure you want to delete this entry?')) {
        studyData.splice(index, 1);
        saveDataToStorage();
        
        updateDashboard();
        Object.values(charts).forEach(chart => chart.destroy());
        initializeCharts();
        populateTable();
        generateInsights();
        updateFilterOptions();
        
        showNotification('Entry deleted successfully!', 'success');
    }
}

// Edit entry (simplified - opens modal with data)
function editEntry(index) {
    // For now, just show an alert
    alert('Edit functionality coming soon! For now, delete and re-add the entry.');
}

// Filter table
function filterTable() {
    const subject = document.getElementById('filterSubject').value;
    const search = document.getElementById('searchInput').value.toLowerCase();
    
    const rows = document.querySelectorAll('#tableBody tr');
    rows.forEach(row => {
        const subjectCell = row.cells[1].textContent;
        const matchesSubject = !subject || subjectCell.includes(subject);
        const matchesSearch = !search || row.textContent.toLowerCase().includes(search);
        
        row.style.display = matchesSubject && matchesSearch ? '' : 'none';
    });
}

// Search functionality
document.getElementById('searchInput')?.addEventListener('input', filterTable);

// Export data
function exportData() {
    const csv = [
        ['Date', 'Subject', 'Study_Hours', 'Test_Score'],
        ...studyData.map(item => [item.date, item.subject, item.hours, item.score])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study_data_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported successfully!', 'success');
}

// Import data
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = (event) => {
            try {
                const lines = event.target.result.split('\n');
                const newData = [];
                
                for (let i = 1; i < lines.length; i++) {
                    const line = lines[i].trim();
                    if (!line) continue;
                    
                    const [date, subject, hours, score] = line.split(',');
                    newData.push({
                        date: date.trim(),
                        subject: subject.trim(),
                        hours: parseFloat(hours),
                        score: parseInt(score)
                    });
                }
                
                studyData = newData;
                saveDataToStorage();
                
                updateDashboard();
                Object.values(charts).forEach(chart => chart.destroy());
                initializeCharts();
                populateTable();
                generateInsights();
                updateFilterOptions();
                
                showNotification(`Imported ${newData.length} entries successfully!`, 'success');
            } catch (error) {
                showNotification('Error importing file. Please check the format.', 'error');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// Show notification
function showNotification(message, type = 'info') {
    // Simple alert for now - can be enhanced with a toast notification system
    alert(message);
}

// Update trend chart based on period selection
function updateTrendChart() {
    // This would filter data based on selected period
    // For now, just recreate the chart
    charts.trend.destroy();
    createTrendChart();
}

// Smooth scroll for navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        
        // Update active state
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
    });
});

// Close modal on outside click
document.getElementById('addDataModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'addDataModal') {
        closeModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape to close modal
    if (e.key === 'Escape') {
        closeModal();
    }
    
    // Ctrl/Cmd + K to open add modal
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        showAddDataModal();
    }
});
