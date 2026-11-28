document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('#nav-bar a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Load projects dynamically from projects.json
    const projectsList = document.getElementById('projects-list');
    if (projectsList) {
        fetch('projects.json')
            .then(res => res.json())
            .then(projects => {
                projectsList.innerHTML = '';
                projects.forEach(proj => {
                    const card = document.createElement('div');
                    card.className = 'project-card';
                    card.innerHTML = `
                        <div class="project-icon">${proj.icon || '🚀'}</div>
                        <h3>${proj.projectName}</h3>
                        <p>${proj.projectDescription}</p>
                        <div class="project-tags">
                            ${(proj.tags || []).map(t => `<span class="project-tag">${t}</span>`).join('')}
                        </div>
                    `;
                    projectsList.appendChild(card);
                });
            })
            .catch(err => {
                console.error("Error loading projects.json:", err);
            });
    }

    // Handle contact form submission
    const contactForm = document.getElementById('contact-form-el');
    const statusMsg = document.getElementById('form-status');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();

            if (statusMsg) {
                statusMsg.textContent = `Thank you ${name}! Your message has been sent successfully. ✨`;
                statusMsg.style.color = '#10b981';
            }

            contactForm.reset();
        });
    }
});