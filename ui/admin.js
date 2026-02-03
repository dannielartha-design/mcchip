document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');
    const darkModeToggle = document.querySelector('#settings-section input[type="checkbox"]');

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
        const rows = document.querySelectorAll('#test-cases-section table.data-table tbody tr');
        let pass = 0;
        let fail = 0;
        let skipped = 0;

        rows.forEach(row => {
            const icon = row.querySelector('.status-check');
            if (!icon) {
                skipped += 1;
                return;
            }

            if (icon.classList.contains('green')) pass += 1;
            else if (icon.classList.contains('red')) fail += 1;
            else skipped += 1;
        });

        // Fallback demo data if table is empty.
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
});