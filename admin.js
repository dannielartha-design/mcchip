document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');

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

    // Simple Delete Logic for demo
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this user?')) {
                e.target.closest('tr').remove();
            }
        }
    });
});