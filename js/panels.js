// ===== PANELS: Content rendered when zooming into objects =====
window.CyberCafe = window.CyberCafe || {};

CyberCafe.Panels = (function () {
  const P = window.PORTFOLIO;

  function show(id) {
    const content = getContent(id);
    if (!content) return;

    const overlay = document.getElementById('panel-overlay');
    const panelContent = document.getElementById('panel-content');
    panelContent.innerHTML = content;
    overlay.classList.remove('hidden');

    // Animate skill bars if present
    setTimeout(() => {
      document.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });
    }, 100);
  }

  function getContent(id) {
    switch (id) {
      case 'entrance': return renderHome();
      case 'about': return renderAbout();
      case 'projects_1': return renderProject(0);
      case 'projects_2': return renderProject(1);
      case 'projects_3': return renderProject(2);
      case 'projects_4': return renderProject(3);
      case 'skills': return renderSkills();
      case 'contact': return renderContact();
      default: return null;
    }
  }

  function renderHome() {
    return `
      <div class="panel-header">
        <div class="panel-tag">// WELCOME TO THE CYBER CAFÉ</div>
        <div class="panel-title">${P.name}</div>
        <div class="panel-subtitle">${P.title}</div>
      </div>

      <div class="panel-section">
        <div class="panel-text">
          <p style="font-size:1.1rem; color: var(--neon-blue); text-shadow: 0 0 10px var(--neon-blue);">
            "${P.tagline}"
          </p>
          <p style="margin-top:16px;">${P.about.bio.split('\n\n')[0]}</p>
        </div>
      </div>

      <div class="stat-grid">
        ${P.stats.map(s => `
          <div class="stat-card">
            <span class="stat-number">${s.number}</span>
            <span class="stat-label">${s.label}</span>
          </div>
        `).join('')}
      </div>

      <div class="panel-section" style="margin-top:28px;">
        <div class="panel-section-title">// NAVIGATE THE CAFÉ</div>
        <div class="panel-text">
          <p>🖥️ <strong style="color:var(--neon-blue)">ABOUT PC</strong> — Learn about Dr. Mehta's background & philosophy</p>
          <p>💻 <strong style="color:var(--neon-pink)">PROJECT PCs</strong> — Explore innovation projects & research</p>
          <p>📺 <strong style="color:var(--neon-purple)">WALL SCREEN</strong> — View skills & expertise</p>
          <p>📟 <strong style="color:var(--neon-orange)">TERMINAL</strong> — Get in touch & collaborate</p>
          <p>⌨️ <strong style="color:var(--neon-green)">TYPING PC</strong> — Try the mini typing speed test!</p>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// RECOGNITION</div>
        <div class="tag-list">
          ${P.awards.slice(0, 3).map(a => `<span class="tag">${a.title} — ${a.year}</span>`).join('')}
        </div>
      </div>
    `;
  }

  function renderAbout() {
    return `
      <div class="panel-header">
        <div class="panel-tag">// ABOUT.EXE — LOADING PROFILE</div>
        <div class="panel-title">${P.name}</div>
        <div class="panel-subtitle">${P.title} · ${P.institution}</div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// BIO</div>
        <div class="panel-text">
          ${P.about.bio.split('\n\n').map(p => `<p>${p}</p>`).join('')}
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// TEACHING PHILOSOPHY</div>
        <div class="panel-text" style="border-left: 2px solid var(--neon-purple); padding-left: 16px; font-style: italic; color: var(--neon-blue);">
          "${P.about.philosophy}"
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// EDUCATION</div>
        ${P.about.education.map(e => `
          <div class="timeline-item">
            <div class="timeline-year">${e.year}</div>
            <div>
              <div class="timeline-content-title">${e.degree}</div>
              <div class="timeline-content-sub">${e.institution}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// EXPERIENCE</div>
        ${P.about.experience.map(e => `
          <div class="timeline-item">
            <div class="timeline-year" style="min-width:90px; font-size:0.7rem;">${e.year}</div>
            <div>
              <div class="timeline-content-title">${e.role}</div>
              <div class="timeline-content-sub">${e.org}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// AREAS OF EXPERTISE</div>
        <div class="tag-list">
          <span class="tag">Design Thinking</span>
          <span class="tag pink">Innovation Management</span>
          <span class="tag purple">Entrepreneurship Education</span>
          <span class="tag green">AI & Future Skills</span>
          <span class="tag">Human-Centered Design</span>
          <span class="tag pink">Systems Thinking</span>
          <span class="tag purple">UX Research</span>
          <span class="tag green">Startup Ecosystems</span>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// CONSULTANCY</div>
        ${P.consultancy.map(c => `
          <div class="timeline-item">
            <div class="timeline-year" style="min-width:90px; font-size:0.7rem;">${c.period}</div>
            <div>
              <div class="timeline-content-title">${c.org}</div>
              <div class="timeline-content-sub">${c.role}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderProject(index) {
    const proj = P.projects[index];
    if (!proj) return '<div class="panel-text">Project not found.</div>';

    const allProjects = P.projects;

    return `
      <div class="panel-header">
        <div class="panel-tag">// PROJECTS & INITIATIVES</div>
        <div class="panel-title">${proj.title}</div>
        <div class="panel-subtitle">${proj.category} · ${proj.year}</div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// OVERVIEW</div>
        <div class="panel-text"><p>${proj.description}</p></div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// IMPACT</div>
        <div class="panel-text" style="color: var(--neon-green); text-shadow: 0 0 8px var(--neon-green);">
          ${proj.impact}
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// TAGS</div>
        <div class="tag-list">
          ${proj.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// ALL PROJECTS</div>
        ${allProjects.map((p, i) => `
          <div class="project-card" style="${i === index ? 'border-color: var(--neon-blue);' : ''}">
            <div class="project-card-title">${i === index ? '▶ ' : ''}${p.title}</div>
            <div class="project-card-desc">${p.description.substring(0, 120)}...</div>
            <div class="tag-list">${p.tags.map(t => `<span class="tag" style="font-size:0.65rem;">${t}</span>`).join('')}</div>
          </div>
        `).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// RESEARCH & PUBLICATIONS</div>
        ${P.research.map(r => `
          <div class="timeline-item">
            <div class="timeline-year">${r.year}</div>
            <div>
              <div class="timeline-content-title">${r.title}</div>
              <div class="timeline-content-sub">${r.journal}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// BOOKS</div>
        ${P.books.map(b => `
          <div class="project-card">
            <div class="project-card-title">📖 ${b.title} (${b.year})</div>
            <div class="project-card-desc">${b.desc}</div>
            <div class="tag-list"><span class="tag purple">${b.publisher}</span></div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderSkills() {
    return `
      <div class="panel-header">
        <div class="panel-tag">// SKILLS.DAT — EXPERTISE MATRIX</div>
        <div class="panel-title">Areas of Expertise</div>
        <div class="panel-subtitle">Design Thinking · Innovation · AI · Entrepreneurship</div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// CORE COMPETENCIES</div>
        ${P.expertise.map(skill => `
          <div class="skill-bar-wrap">
            <div class="skill-bar-label">
              <span>${skill.name}</span>
              <span style="color: var(--neon-${skill.color})">${skill.level}%</span>
            </div>
            <div class="skill-bar-track">
              <div class="skill-bar-fill" data-width="${skill.level}" style="background: linear-gradient(90deg, var(--neon-${skill.color}), var(--neon-purple));"></div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// WORKSHOPS & TRAINING</div>
        ${P.workshops.map(w => `
          <div class="project-card">
            <div class="project-card-title">${w.title}</div>
            <div class="project-card-desc">
              <strong style="color:var(--neon-purple)">${w.type}</strong> · ${w.clients}
            </div>
            <div class="tag-list">
              <span class="tag green">${w.sessions} sessions</span>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// MENTORSHIP & IMPACT</div>
        ${P.mentorship.map(m => `
          <div class="timeline-item">
            <div class="timeline-year" style="min-width:80px; color: var(--neon-green);">✓</div>
            <div>
              <div class="timeline-content-title">${m.name}</div>
              <div class="timeline-content-sub">Founded by ${m.founder}</div>
              <div class="timeline-content-sub" style="color: var(--neon-green); margin-top:4px;">${m.outcome}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// AWARDS & RECOGNITION</div>
        ${P.awards.map(a => `
          <div class="timeline-item">
            <div class="timeline-year">${a.year}</div>
            <div>
              <div class="timeline-content-title">${a.title}</div>
              <div class="timeline-content-sub">${a.org}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderContact() {
    return `
      <div class="panel-header">
        <div class="panel-tag">// CONTACT.TERMINAL — ESTABLISH CONNECTION</div>
        <div class="panel-title">Get In Touch</div>
        <div class="panel-subtitle">Consulting · Speaking · Collaboration · Research</div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// DIRECT CONTACT</div>
        <div class="panel-text">
          <p>📧 <a href="mailto:${P.email}" style="color:var(--neon-blue); text-decoration:none;">${P.email}</a></p>
          <p>🔗 <a href="https://${P.linkedin}" target="_blank" style="color:var(--neon-blue); text-decoration:none;">${P.linkedin}</a></p>
          <p>🐦 <span style="color:var(--neon-blue);">${P.twitter}</span></p>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// SEND MESSAGE</div>
        <div class="contact-form">
          <input type="text" placeholder="Your Name" id="cf-name" />
          <input type="email" placeholder="Your Email" id="cf-email" />
          <input type="text" placeholder="Subject (Consulting / Speaking / Research / Other)" id="cf-subject" />
          <textarea rows="4" placeholder="Your message..." id="cf-message"></textarea>
          <button onclick="CyberCafe.Panels.submitContact()">[ TRANSMIT MESSAGE ]</button>
        </div>
        <div id="cf-status" style="margin-top:12px; font-size:0.8rem; color:var(--neon-green);"></div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// COLLABORATION AREAS</div>
        <div class="tag-list">
          <span class="tag">Corporate Training</span>
          <span class="tag pink">Keynote Speaking</span>
          <span class="tag purple">Research Collaboration</span>
          <span class="tag green">Startup Mentorship</span>
          <span class="tag">Curriculum Design</span>
          <span class="tag pink">Innovation Consulting</span>
          <span class="tag purple">Policy Advisory</span>
          <span class="tag green">Book / Media</span>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">// SOCIAL PRESENCE</div>
        <div class="social-links">
          <a class="social-link" href="https://${P.linkedin}" target="_blank">LinkedIn</a>
          <a class="social-link" href="#" target="_blank">ResearchGate</a>
          <a class="social-link" href="#" target="_blank">Google Scholar</a>
          <a class="social-link" href="#" target="_blank">Twitter/X</a>
          <a class="social-link" href="#" target="_blank">YouTube</a>
        </div>
      </div>
    `;
  }

  function submitContact() {
    const name = document.getElementById('cf-name').value;
    const email = document.getElementById('cf-email').value;
    const subject = document.getElementById('cf-subject').value;
    const message = document.getElementById('cf-message').value;
    const status = document.getElementById('cf-status');

    if (!name || !email || !message) {
      status.style.color = 'var(--neon-pink)';
      status.textContent = '⚠ Please fill in all required fields.';
      return;
    }

    status.style.color = 'var(--neon-green)';
    status.textContent = '✓ Message transmitted successfully. Dr. Mehta will respond within 48 hours.';

    // Clear form
    ['cf-name', 'cf-email', 'cf-subject', 'cf-message'].forEach(id => {
      document.getElementById(id).value = '';
    });
  }

  return { show, submitContact };
})();
