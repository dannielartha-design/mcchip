document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');
    const darkModeToggle = document.querySelector('#settings-section input[type="checkbox"]');
    const API_BASE = '../server/api';

    let projectProgressChartInstance = null;
    let testResultChartInstance = null;
    let issueSeverityChartInstance = null;

    function safeGetChart() {
        return typeof window.Chart !== 'undefined' ? window.Chart : null;
    }

    function getActiveProjectProgressFromTable() {
        const rows = document.querySelectorAll('#dashboard-section table.data-table tbody tr');
        const labels = [];
        const values = [];

        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length < 4) return;

            const projectName = (cells[0]?.textContent || '').trim();
            const statusText = (cells[2]?.textContent || '').trim().toLowerCase();

            // Only "Active" projects for the bar chart.
            if (!statusText.includes('active')) return;

            const progressEl = cells[3]?.querySelector('.progress');
            const widthStyle = progressEl?.style?.width || '';
            const match = widthStyle.match(/(\d+(?:\.\d+)?)%/);
            const percent = match ? Number(match[1]) : 0;

            if (projectName) {
                labels.push(projectName);
                values.push(percent);
            }
        });

        // Fallback demo data if there are no active projects in the table yet.
        if (labels.length === 0) {
            return {
                labels: ['MCU Firmware Update v2.1', 'IoT Gateway Prototype'],
                values: [65, 40],
            };
        }

        return { labels, values };
    }

    function getTestResultsFromTable() {
        const rows = document.querySelectorAll('#test-cases-section table.test-table tbody tr');
        let pass = 0;
        let fail = 0;
        let skipped = 0;

        rows.forEach(row => {
            const statusCell = row.querySelector('.test-status');
            const statusText = (statusCell?.textContent || '').trim().toLowerCase();
            if (statusText.includes('pass')) pass += 1;
            else if (statusText.includes('fail')) fail += 1;
            else skipped += 1;
        });

        if (pass + fail + skipped === 0) {
            pass = 24;
            fail = 3;
            skipped = 2;
        }

        return { pass, fail, skipped };
    }

    function getIssueSeverityTrendData() {
        // Demo trend (weekly). Replace with real backend values when available.
        return {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            critical: [5, 4, 6, 3, 2, 2, 1],
            low: [12, 10, 14, 9, 8, 6, 5],
        };
    }

    function renderChartsIfPossible() {
        const Chart = safeGetChart();
        if (!Chart) return;

        const projectCanvas = document.getElementById('projectProgressChart');
        const testCanvas = document.getElementById('testResultChart');
        const issueCanvas = document.getElementById('issueSeverityChart');
        if (!projectCanvas || !testCanvas || !issueCanvas) return;

        // Destroy existing (avoids duplicate rendering if called again).
        projectProgressChartInstance?.destroy();
        testResultChartInstance?.destroy();
        issueSeverityChartInstance?.destroy();

        const progress = getActiveProjectProgressFromTable();
        projectProgressChartInstance = new Chart(projectCanvas, {
            type: 'bar',
            data: {
                labels: progress.labels,
                datasets: [{
                    label: 'Completion %',
                    data: progress.values,
                    backgroundColor: '#2563eb',
                    borderRadius: 8,
                    barThickness: 18,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.raw}%`,
                        },
                    },
                },
                scales: {
                    x: {
                        min: 0,
                        max: 100,
                        ticks: {
                            callback: value => `${value}%`,
                        },
                        grid: { color: 'rgba(148, 163, 184, 0.25)' },
                    },
                    y: {
                        grid: { display: false },
                    },
                },
            },
        });

        const testResults = getTestResultsFromTable();
        testResultChartInstance = new Chart(testCanvas, {
            type: 'doughnut',
            data: {
                labels: ['Pass', 'Fail', 'Skipped/Pending'],
                datasets: [{
                    data: [testResults.pass, testResults.fail, testResults.skipped],
                    backgroundColor: ['#22c55e', '#ef4444', '#94a3b8'],
                    borderWidth: 0,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: { position: 'bottom' },
                },
            },
        });

        const issueTrend = getIssueSeverityTrendData();
        issueSeverityChartInstance = new Chart(issueCanvas, {
            type: 'line',
            data: {
                labels: issueTrend.labels,
                datasets: [
                    {
                        label: 'Critical',
                        data: issueTrend.critical,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.15)',
                        tension: 0.35,
                        fill: true,
                        pointRadius: 3,
                    },
                    {
                        label: 'Low',
                        data: issueTrend.low,
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.12)',
                        tension: 0.35,
                        fill: true,
                        pointRadius: 3,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' },
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { precision: 0 },
                        grid: { color: 'rgba(148, 163, 184, 0.25)' },
                    },
                    x: {
                        grid: { display: false },
                    },
                },
            },
        });
    }

    async function fetchJson(path, options = {}) {
        const response = await fetch(path, options);
        if (!response.ok) {
            throw new Error(`Request failed: ${response.status}`);
        }
        return response.json();
    }

    function formatDate(value) {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    }

    function formatDateTime(value) {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return value;
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    }

    function updateStatCards(projects, testCases) {
        const statCards = document.querySelectorAll('#dashboard-section .stat-cards .card');
        if (statCards.length < 3) return;

        const activeProjects = projects.filter(p => (p.status || '').toLowerCase() === 'active').length;
        const passCount = testCases.filter(t => (t.status || '').toLowerCase() === 'pass').length;
        const successRate = testCases.length ? Math.round((passCount / testCases.length) * 100) : 0;

        statCards[1].querySelector('p').textContent = String(activeProjects);
        statCards[2].querySelector('p').textContent = `${successRate}%`;
    }

    function renderDashboardProjects(projects) {
        const tbody = document.querySelector('#dashboard-section table.data-table tbody');
        if (!tbody) return;
        tbody.innerHTML = '';

        projects.forEach(project => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${project.name}</td>
                <td>${project.manager}</td>
                <td><span class="badge ${project.status?.toLowerCase() || 'active'}">${project.status}</span></td>
                <td>
                    <div class="progress-bar"><div class="progress" style="width: ${project.progress}%;"></div></div>
                </td>
                <td>${project.issues_count}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderProjectCards(projects) {
        const grid = document.querySelector('#projects-section .project-grid');
        if (!grid) return;
        grid.innerHTML = '';

        projects.forEach(project => {
            const card = document.createElement('article');
            card.className = 'project-card';
            card.innerHTML = `
                <div class="project-title">${project.name}</div>
                <div class="project-desc">${project.description || ''}</div>
                <div class="project-row">
                    <span>Status</span>
                    <span class="badge ${project.status?.toLowerCase() || 'active'}">${project.status}</span>
                </div>
                <div class="project-row project-progress">
                    <span>Progress</span>
                    <div class="progress-bar"><div class="progress" style="width: ${project.progress}%;"></div></div>
                    <span class="progress-value">${project.progress}%</span>
                </div>
                <div class="project-footer">
                    <span>Manager: <strong>${project.manager}</strong></span>
                    <span>End: <strong>${project.end_date ? formatDate(project.end_date) : 'TBD'}</strong></span>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    function renderIssues(issues) {
        const tbody = document.querySelector('#issues-section .issues-table tbody');
        if (!tbody) return;
        tbody.innerHTML = '';

        const statusClassMap = {
            'open': 'status-open',
            'in progress': 'status-progress',
            'resolved': 'status-resolved',
        };

        const severityClassMap = {
            'critical': 'severity-critical',
            'high': 'severity-high',
            'medium': 'severity-medium',
            'low': 'severity-low',
        };

        issues.forEach(issue => {
            const severityKey = (issue.severity || '').toLowerCase();
            const statusKey = (issue.status || '').toLowerCase();
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <span class="severity-pill ${severityClassMap[severityKey] || ''}">
                        <span class="severity-dot"></span>${issue.severity}
                    </span>
                </td>
                <td>${issue.title}</td>
                <td class="issue-project">${issue.project_name || ''}</td>
                <td><span class="status-pill ${statusClassMap[statusKey] || ''}">${issue.status}</span></td>
                <td>${issue.assignee || ''}</td>
                <td class="issue-date">${issue.created_at ? formatDate(issue.created_at) : ''}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderTestSuites(testCases) {
        const section = document.getElementById('test-cases-section');
        if (!section) return;
        section.querySelectorAll('.test-suite').forEach(el => el.remove());

        const grouped = new Map();
        testCases.forEach(testCase => {
            const key = testCase.project_name || 'General';
            if (!grouped.has(key)) grouped.set(key, []);
            grouped.get(key).push(testCase);
        });

        grouped.forEach((list, projectName) => {
            const suite = document.createElement('div');
            suite.className = 'test-suite';

            const passCount = list.filter(item => (item.status || '').toLowerCase() === 'pass').length;
            const failCount = list.filter(item => (item.status || '').toLowerCase() === 'fail').length;
            const passRate = list.length ? Math.round((passCount / list.length) * 100) : 0;

            suite.innerHTML = `
                <div class="test-suite-header">
                    <span>${projectName}</span>
                    <div class="suite-meta">
                        <span class="passed">${passCount} Passed</span>
                        <span class="failed">${failCount} Failed</span>
                        <span>Pass Rate: ${passRate}%</span>
                    </div>
                </div>
                <table class="test-table">
                    <thead>
                        <tr>
                            <th>Status</th>
                            <th>Test Name</th>
                            <th>Executed At</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${list.map(item => `
                            <tr>
                                <td class="test-status ${item.status?.toLowerCase() === 'pass' ? 'pass' : item.status?.toLowerCase() === 'fail' ? 'fail' : 'warn'}">${item.status}</td>
                                <td>${item.test_name}</td>
                                <td>${item.executed_at ? formatDateTime(item.executed_at) : ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;

            section.appendChild(suite);
        });
    }

    function renderReports(reports) {
        const report = reports[0];
        if (!report) return;

        const card = document.querySelector('#reports-section .report-card');
        if (!card) return;
        const titleEl = card.querySelector('.report-title');
        const subtitleEl = card.querySelector('.report-subtitle');
        const reportMeta = card.querySelector('.report-meta');
        const metricValues = card.querySelectorAll('.metric-value');

        if (titleEl) titleEl.textContent = report.title;
        if (subtitleEl) subtitleEl.textContent = report.subtitle || '';

        if (reportMeta) {
            const metaItems = reportMeta.querySelectorAll('div');
            if (metaItems.length >= 4) {
                metaItems[1].textContent = report.report_date ? formatDate(report.report_date) : '';
                metaItems[3].textContent = report.generated_by || '';
            }
        }

        if (metricValues.length >= 3) {
            metricValues[0].textContent = report.active_projects ?? 0;
            metricValues[1].textContent = report.total_issues ?? 0;
            metricValues[2].textContent = report.tests_passed ?? 0;
        }
    }

    async function loadDashboardData() {
        try {
            const [projects, issues, testCases, reports] = await Promise.all([
                fetchJson(`${API_BASE}/projects.php`),
                fetchJson(`${API_BASE}/issues.php`),
                fetchJson(`${API_BASE}/test_cases.php`),
                fetchJson(`${API_BASE}/reports.php`),
            ]);

            renderDashboardProjects(projects);
            renderProjectCards(projects);
            renderIssues(issues);
            renderTestSuites(testCases);
            renderReports(reports);
            updateStatCards(projects, testCases);
            renderChartsIfPossible();
        } catch (err) {
            console.warn('Failed to load dashboard data', err);
        }
    }

    function setupDashboardCalendar() {
        const calendarGrid = document.getElementById('dashboard-calendar');
        const monthLabel = document.querySelector('.calendar-month');
        const dateLabel = document.querySelector('.calendar-date');
        const menuButton = document.querySelector('[data-calendar-menu]');
        const menuPanel = document.querySelector('.calendar-menu-panel');
        const monthSelect = document.getElementById('calendar-month-select');
        const yearSelect = document.getElementById('calendar-year-select');
        const applyButton = document.querySelector('.calendar-apply-btn');
        const controls = document.querySelectorAll('[data-calendar]');
        if (!calendarGrid || !monthLabel) return;

        const today = new Date();
        const calendarViewDate = new Date(today.getFullYear(), today.getMonth(), 1);

        function isSameDay(a, b) {
            return a.getFullYear() === b.getFullYear()
                && a.getMonth() === b.getMonth()
                && a.getDate() === b.getDate();
        }

        function renderCalendar(viewDate) {
            const year = viewDate.getFullYear();
            const month = viewDate.getMonth();
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);
            const startOffset = firstDay.getDay();
            const totalDays = lastDay.getDate();
            const prevMonthDays = new Date(year, month, 0).getDate();
            const totalCells = Math.ceil((startOffset + totalDays) / 7) * 7;

            monthLabel.textContent = firstDay.toLocaleString('en-US', { month: 'long', year: 'numeric' });
            calendarGrid.innerHTML = '';

            for (let i = 0; i < totalCells; i += 1) {
                let dayNumber = i - startOffset + 1;
                let isMuted = false;
                let cellDate;

                if (dayNumber < 1) {
                    dayNumber = prevMonthDays + dayNumber;
                    cellDate = new Date(year, month - 1, dayNumber);
                    isMuted = true;
                } else if (dayNumber > totalDays) {
                    dayNumber -= totalDays;
                    cellDate = new Date(year, month + 1, dayNumber);
                    isMuted = true;
                } else {
                    cellDate = new Date(year, month, dayNumber);
                }

                const dayEl = document.createElement('div');
                dayEl.className = 'calendar-day';
                if (isMuted) dayEl.classList.add('is-muted');
                if (isSameDay(cellDate, today)) dayEl.classList.add('is-today');

                const numberEl = document.createElement('div');
                numberEl.className = 'calendar-day-number';
                numberEl.textContent = String(dayNumber);
                dayEl.appendChild(numberEl);

                calendarGrid.appendChild(dayEl);
            }

            if (monthSelect) monthSelect.value = String(month);
            if (yearSelect) yearSelect.value = String(year);
        }

        controls.forEach(control => {
            control.addEventListener('click', () => {
                const direction = control.getAttribute('data-calendar');
                const delta = direction === 'prev' ? -1 : 1;
                calendarViewDate.setMonth(calendarViewDate.getMonth() + delta);
                renderCalendar(calendarViewDate);
            });
        });

        if (monthSelect && yearSelect) {
            const monthNames = Array.from({ length: 12 }, (_, idx) =>
                new Date(2000, idx, 1).toLocaleString('en-US', { month: 'long' })
            );
            monthNames.forEach((name, idx) => {
                const opt = document.createElement('option');
                opt.value = String(idx);
                opt.textContent = name;
                monthSelect.appendChild(opt);
            });

            const currentYear = today.getFullYear();
            for (let y = currentYear - 5; y <= currentYear + 5; y += 1) {
                const opt = document.createElement('option');
                opt.value = String(y);
                opt.textContent = String(y);
                yearSelect.appendChild(opt);
            }
        }

        if (menuButton && menuPanel) {
            menuButton.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = menuPanel.classList.toggle('is-open');
                menuButton.setAttribute('aria-expanded', String(isOpen));
            });

            document.addEventListener('click', (e) => {
                if (!menuPanel.classList.contains('is-open')) return;
                if (menuPanel.contains(e.target) || menuButton.contains(e.target)) return;
                menuPanel.classList.remove('is-open');
                menuButton.setAttribute('aria-expanded', 'false');
            });
        }

        if (applyButton && monthSelect && yearSelect) {
            applyButton.addEventListener('click', () => {
                const nextMonth = Number(monthSelect.value);
                const nextYear = Number(yearSelect.value);
                if (Number.isNaN(nextMonth) || Number.isNaN(nextYear)) return;
                calendarViewDate.setFullYear(nextYear, nextMonth, 1);
                renderCalendar(calendarViewDate);
                if (menuPanel && menuButton) {
                    menuPanel.classList.remove('is-open');
                    menuButton.setAttribute('aria-expanded', 'false');
                }
            });
        }

        if (dateLabel) {
            dateLabel.textContent = today.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
            });
        }

        renderCalendar(calendarViewDate);
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        document.body.classList.toggle('dark-mode', isDark);
        if (darkModeToggle) {
            darkModeToggle.checked = isDark;
        }
        try {
            localStorage.setItem('kpi-theme', isDark ? 'dark' : 'light');
        } catch (e) {
            // ignore storage errors
        }
    }

    // Load saved theme preference
    let savedTheme = 'light';
    try {
        const stored = localStorage.getItem('kpi-theme');
        if (stored === 'dark' || stored === 'light') {
            savedTheme = stored;
        }
    } catch (e) {
        // ignore
    }
    applyTheme(savedTheme);

    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', (e) => {
            const nextTheme = e.target.checked ? 'dark' : 'light';
            applyTheme(nextTheme);
        });
    }

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();

            // 1. Update active class sa sidebar
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            // 2. Itago lahat ng sections
            sections.forEach(section => section.style.display = 'none');

            // 3. Ipakita ang target section
            const targetId = this.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            if(targetSection) {
                targetSection.style.display = 'block';
            }

            // 4. Update ang title sa Header
            const linkText = this.querySelector('a').innerText.replace(/[^\w\s]/gi, '').trim();
            pageTitle.textContent = linkText;
        });
    });

    // Initial chart render on dashboard load.
    renderChartsIfPossible();
    setupDashboardCalendar();
    loadDashboardData();
});
