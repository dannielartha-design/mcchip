document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');
    const projectsContainer = document.getElementById('projectsContainer');
    const KPI_ENDPOINT = '/MICROCHIP/server/get_kpi.php';

    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // 1. Remove active class from all nav items
            navItems.forEach(i => i.classList.remove('active'));
            // 2. Add active class to clicked item
            this.classList.add('active');

            // 3. Hide all sections
            sections.forEach(section => section.style.display = 'none');

            // 4. Show the target section
            const targetId = this.getAttribute('data-target');
            document.getElementById(targetId).style.display = 'block';

            // 5. Update Header Title
            pageTitle.textContent = this.textContent.trim() + " Overview";
        });
    });

    function formatPercent(value) {
        if (Number.isNaN(value)) return '0%';
        return `${Math.max(0, Math.min(100, Math.round(value)))}%`;
    }

    function createProjectCard(project) {
        const totalSteps = Number(project.total_step) || 0;
        const totalIssues = Number(project.total_issues) || 0;
        const progress = totalSteps > 0
            ? ((totalSteps - totalIssues) / totalSteps) * 100
            : 0;

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <h3>${project.project_name}</h3>
            <p>Year: ${project.yy}</p>
            <p>Developer: ${project.developer}</p>
            <p>OTD: ${project.otd}</p>
            <p>Issues: ${totalIssues} / ${totalSteps}</p>
            <p>Progress: ${formatPercent(progress)}</p>
        `;
        return card;
    }

    function renderProjects(projects) {
        if (!projectsContainer) return;
        projectsContainer.innerHTML = '';

        if (!Array.isArray(projects) || projects.length === 0) {
            const emptyCard = document.createElement('div');
            emptyCard.className = 'card';
            emptyCard.innerHTML = `<h3>No KPI data found</h3>`;
            projectsContainer.appendChild(emptyCard);
            return;
        }

        projects.forEach(project => {
            projectsContainer.appendChild(createProjectCard(project));
        });
    }

    async function loadKpiProjects() {
        try {
            const response = await fetch(KPI_ENDPOINT);
            if (!response.ok) {
                throw new Error(`Failed to fetch KPI data: ${response.status}`);
            }
            const data = await response.json();
            console.log('KPI data:', data);
            renderProjects(data);
        } catch (error) {
            console.error(error);
            renderProjects([]);
        }
    }

    loadKpiProjects();

    // Simple Delete Logic for demo
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this user?')) {
                e.target.closest('tr').remove();
            }
        }
    });
});
