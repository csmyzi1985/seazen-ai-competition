// Main Application JavaScript

// State Management
let appState = {
  votedCases: JSON.parse(localStorage.getItem('votedCases') || '{}'),
  currentCase: null
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  initCanvas();
  initCursor();
  renderFeaturedCases();
  renderHeatmap();
  renderAllCases();
  animateStats();
  initModal();
  initSearch();
  
  // Delay scroll animation init to ensure content exists
  setTimeout(() => {
    initScrollAnimations();
  }, 100);
});

// Canvas Particle Background
let particles = [];

function initCanvas() {
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
  }

  window.addEventListener('resize', resize);
  resize();

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateParticles();
    drawParticles(ctx);
    drawConnections(ctx);
    requestAnimationFrame(animate);
  }

  animate();
}

function initParticles() {
  const canvas = document.getElementById('bgCanvas');
  particles = [];
  const count = Math.min(100, (canvas.width * canvas.height) / 12000);
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.5 + 0.2,
      color: Math.random() > 0.5 ? '0, 245, 255' : '255, 0, 170'
    });
  }
}

function updateParticles() {
  const canvas = document.getElementById('bgCanvas');
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;
  });
}

function drawParticles(ctx) {
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
    ctx.fill();
  });
}

function drawConnections(ctx) {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0, 245, 255, ${0.08 * (1 - dist / 120)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

// Hero Cursor Effect
function initCursor() {
  const cursor = document.getElementById('heroCursor');
  document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });
}

// Scroll Animations
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
}

// Stats Animation
function animateStats() {
  const stats = document.querySelectorAll('.stat-number');
  stats.forEach(stat => {
    const target = parseInt(stat.dataset.target);
    animateNumber(stat, 0, target, 2000);
  });
}

function animateNumber(el, start, end, duration) {
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(start + (end - start) * easeOut);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// Get reliable gradient image (100% available)
function getFallbackImage(caseId, category) {
  // Use beautiful inline SVG gradients that work everywhere
  const gradients = {
    '财务': ['#1e3a8a', '#3b82f6', '#0ea5e9'],
    '营运': ['#0c4a6e', '#0284c7', '#06b6d4'],
    '人力资源': ['#14532d', '#16a34a', '#22c55e'],
    '设计': ['#581c87', '#9333ea', '#a855f7'],
    '企业管理': ['#1e3a8a', '#3b82f6', '#60a5fa'],
    '企划': ['#0f766e', '#14b8a6', '#2dd4bf'],
    '行政': ['#374151', '#6b7280', '#9ca3af'],
    '品牌': ['#9d174d', '#db2777', '#ec4899'],
    '拓展': ['#c2410c', '#ea580c', '#f97316'],
    '物业客服': ['#78350f', '#a16207', '#ca8a04'],
    '工程': ['#111827', '#1f2937', '#374151'],
    '用户体验': ['#0f172a', '#1e293b', '#334155'],
    '招商': ['#0b1120', '#1e3a8a', '#3b82f6'],
    '审计': ['#111827', '#1f2937', '#4b5563'],
    '造价': ['#064e3b', '#059669', '#10b981']
  };
  
  const [c1, c2, c3] = gradients[category] || gradients['财务'];
  
  // Return inline SVG data URL (works offline, no network issues)
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="50%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <radialGradient id="g2" cx="30%" cy="30%">
          <stop offset="0%" stop-color="rgba(255,255,255,0.15)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g1)"/>
      <rect width="800" height="600" fill="url(#g2)"/>
      <circle cx="600" cy="200" r="150" fill="rgba(255,255,255,0.05)"/>
      <circle cx="150" cy="450" r="100" fill="rgba(255,255,255,0.08)"/>
    </svg>
  `;
  
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Try to load external image, fallback to SVG on error
function getImageWithFallback(caseData) {
  return getFallbackImage(caseData.id, caseData.category);
}

// Get placeholder emoji for cases
function getCaseEmoji(category) {
  const emojis = {
    '财务': '💰',
    '营运': '📊',
    '人力资源': '👥',
    '设计': '🎨',
    '企业管理': '🏢',
    '企划': '📋',
    '行政': '📂',
    '品牌': '🏷️',
    '拓展': '🚀',
    '物业客服': '🏠',
    '工程': '🔧',
    '用户体验': '💡',
    '招商': '🤝',
    '审计': '🔍',
    '造价': '📐'
  };
  return emojis[category] || '📌';
}

// Render Featured Cases
function renderFeaturedCases() {
  const featured = casesData.filter(c => c.featured);
  console.log('Featured cases found:', featured.length, featured.map(c => c.title));
  
  const grid = document.getElementById('featuredGrid');
  
  if (featured.length === 0) {
    grid.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 40px;">暂无精选案例</p>';
    return;
  }
  
  grid.innerHTML = featured.map((c, index) => createFeaturedCard(c, index)).join('');
  
  grid.querySelectorAll('.featured-card').forEach((card, i) => {
    card.classList.add('visible'); // Make visible immediately
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.btn-small')) openCaseModal(featured[i]);
    });
    const viewBtn = card.querySelector('.btn-outline');
    if (viewBtn) {
      viewBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openCaseModal(featured[i]);
      });
    }
    const voteBtn = card.querySelector('.btn-vote');
    if (voteBtn) {
      voteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        voteForCase(featured[i].id);
      });
    }
  });
}

function createFeaturedCard(caseData, index) {
  const voted = appState.votedCases[caseData.id];
  const imageUrl = getFallbackImage(caseData.id, caseData.category);
  return `
    <div class="featured-card" style="opacity: 1; transform: none;">
      <div class="featured-image" style="background: url('${imageUrl}'); background-size: cover; background-position: center; position: relative; overflow: hidden;">
        <div style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(0,245,255,0.2) 0%, rgba(255,0,170,0.15) 50%, rgba(10,10,15,0.85) 100%);"></div>
        <div style="position: absolute; top: 12px; left: 12px; background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); padding: 6px 12px; border-radius: 100px; border: 1px solid rgba(255,255,255,0.2); font-size: 0.75rem; font-weight: 600; color: rgba(255,255,255,0.9); z-index: 2;">⭐ 精选案例</div>
        <span style="font-size: 3.5rem; position: relative; z-index: 1; filter: drop-shadow(0 4px 12px rgba(0,0,0,0.3));">${getCaseEmoji(caseData.category)}</span>
      </div>
      <div class="featured-title">${caseData.title}</div>
      <div class="featured-dept">${caseData.category} · ${caseData.organization}</div>
      <div class="featured-desc">${caseData.painPoint.substring(0, 60)}...</div>
      <div class="featured-actions">
        <button class="btn-small btn-outline">查看详情</button>
        <button class="btn-small btn-vote ${voted ? 'voted' : ''}">
          ${voted ? '👍 已投票' : '👍 投票'} <span>${caseData.voteCount + (voted ? 1 : 0)}</span>
        </button>
      </div>
    </div>
  `;
}

// Render Heatmap
function renderHeatmap() {
  const categoryCounts = {};
  casesData.forEach(c => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });

  const categories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const grid = document.getElementById('heatmapGrid');
  const heatmapSection = document.querySelector('.heatmap-section');
  
  if (heatmapSection) {
    heatmapSection.style.opacity = '1';
  }

  grid.innerHTML = categories.map(([cat, count]) => {
    const heatClass = count >= 7 ? 'heat-7' : count >= 4 ? 'heat-4' : count >= 3 ? 'heat-3' : count >= 2 ? 'heat-2' : 'heat-1';
    const pct = Math.round(count / 30 * 100);
    return `
      <div class="heat-cell ${heatClass}" data-category="${cat}">
        <div class="count">${count}</div>
        <div class="label">${getCaseEmoji(cat)} ${cat}</div>
        <div class="pct">${pct}%</div>
      </div>
    `;
  }).join('');
}

// Group cases by category
function groupCasesByCategory() {
  const groups = {};
  casesData.forEach(c => {
    if (!groups[c.category]) groups[c.category] = [];
    groups[c.category].push(c);
  });
  return Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
}

// Render All Cases
function renderAllCases(filteredCases = null) {
  const grid = document.getElementById('casesGrid');
  const groups = filteredCases ? groupFilteredCases(filteredCases) : groupCasesByCategory();

  grid.innerHTML = groups.map(([cat, casesInCat]) => `
    <div class="function-block" style="opacity: 1; transform: none;">
      <div class="function-header">
        <div class="function-emoji">${getCaseEmoji(cat)}</div>
        <div class="function-info">
          <div class="function-name">${cat}</div>
          <div class="function-desc">${casesInCat.length} 个案例</div>
        </div>
        <div class="function-count">${casesInCat.length} 个案例</div>
      </div>
      <div class="function-cases">
        ${casesInCat.map(c => createCaseCard(c)).join('')}
      </div>
    </div>
  `).join('');

  // Add click listeners
  grid.querySelectorAll('.case-card').forEach(card => {
    const caseId = card.dataset.caseId;
    const caseData = casesData.find(c => c.id === caseId);
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.btn-small')) openCaseModal(caseData);
    });
    const voteBtn = card.querySelector('.btn-vote');
    if (voteBtn) {
      voteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        voteForCase(caseId);
      });
    }
  });
}

function groupFilteredCases(filtered) {
  const groups = {};
  filtered.forEach(c => {
    if (!groups[c.category]) groups[c.category] = [];
    groups[c.category].push(c);
  });
  return Object.entries(groups);
}

function createCaseCard(caseData) {
  const voted = appState.votedCases[caseData.id];
  const imageUrl = getFallbackImage(caseData.id, caseData.category);
  return `
    <div class="case-card" data-case-id="${caseData.id}">
      <div class="case-number">${caseData.number}</div>
      <div class="case-content">
        <div class="case-title">${caseData.title}</div>
        <div class="case-meta">
          <span class="case-author">👤 ${caseData.author}</span>
          <span class="case-dept">🏢 ${caseData.organization}</span>
        </div>
        <div class="case-desc">${caseData.painPoint.substring(0, 80)}...</div>
        <div class="case-actions">
          <button class="btn-small btn-outline">查看详情</button>
          <button class="btn-small btn-vote ${voted ? 'voted' : ''}">
            ${voted ? '👍 已投票' : '👍 投票'} <span>${caseData.voteCount + (voted ? 1 : 0)}</span>
          </button>
        </div>
      </div>
      <div class="case-image" style="background: url('${imageUrl}'); background-size: cover; background-position: center; border-radius: 12px; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden;">
        <div style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(0,245,255,0.15) 0%, rgba(255,0,170,0.1) 50%, rgba(10,10,15,0.6) 100%);"></div>
        <span style="font-size: 2.5rem; position: relative; z-index: 1; filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));">${getCaseEmoji(caseData.category)}</span>
      </div>
    </div>
  `;
}

// Search
function initSearch() {
  const input = document.getElementById('searchInput');
  input.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    if (!q) {
      renderAllCases();
      return;
    }
    const filtered = casesData.filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.organization.toLowerCase().includes(q) ||
      c.painPoint.toLowerCase().includes(q)
    );
    renderAllCases(filtered);
  });
}

// Modal
function initModal() {
  const overlay = document.getElementById('caseModal');
  const closeBtn = document.getElementById('modalClose');

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  closeBtn.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

function openCaseModal(caseData) {
  appState.currentCase = caseData;
  const overlay = document.getElementById('caseModal');
  const content = document.getElementById('modalContent');
  const voted = appState.votedCases[caseData.id];
  const voteCount = caseData.voteCount + (voted ? 1 : 0);
  const imageUrl = getFallbackImage(caseData.id, caseData.category);

  content.innerHTML = `
    <div class="modal-image" style="background: url('${imageUrl}'); background-size: cover; background-position: center; position: relative;">
      <div style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(0,245,255,0.25) 0%, rgba(255,0,170,0.18) 40%, rgba(10,10,15,0.96) 100%);"></div>
      <div style="position: absolute; top: 24px; left: 24px; display: flex; gap: 8px; z-index: 2;">
        <span style="background: rgba(255,255,255,0.12); backdrop-filter: blur(10px); padding: 6px 14px; border-radius: 100px; border: 1px solid rgba(255,255,255,0.22); font-size: 0.8rem; font-weight: 600; color: rgba(255,255,255,0.95);">#${caseData.number}</span>
        <span style="background: rgba(255,255,255,0.12); backdrop-filter: blur(10px); padding: 6px 14px; border-radius: 100px; border: 1px solid rgba(255,255,255,0.22); font-size: 0.8rem; font-weight: 600; color: rgba(255,255,255,0.95);">${caseData.category}</span>
      </div>
      <span style="font-size: 5rem; position: relative; z-index: 1; filter: drop-shadow(0 8px 24px rgba(0,0,0,0.5));">${getCaseEmoji(caseData.category)}</span>
    </div>
    <div class="modal-body">
      <div class="modal-header-info">
        <span class="modal-tag">${caseData.organization}</span>
      </div>
      <h2 class="modal-title">${caseData.title}</h2>
      <div class="modal-author">提报人：${caseData.author}</div>

      <div class="modal-section">
        <div class="modal-section-title">痛点分析</div>
        <div class="modal-section-content">${caseData.painPoint}</div>
      </div>

      <div class="modal-section">
        <div class="modal-section-title">解决方案</div>
        <div class="modal-section-content">${caseData.solution}</div>
      </div>

      <div class="modal-section">
        <div class="modal-section-title">案例价值</div>
        <ul class="modal-value-list">
          ${caseData.value.map(v => `<li>${v}</li>`).join('')}
        </ul>
      </div>

      <div class="modal-section">
        <div class="modal-section-title">标签</div>
        <div class="modal-tags">
          ${caseData.tags.map(t => `<span class="modal-tag-item">${t}</span>`).join('')}
        </div>
      </div>

      <div class="modal-actions">
        <button class="modal-vote-btn ${voted ? 'voted' : ''}" onclick="voteForCase('${caseData.id}')">
          <span>${voted ? '👍 已投票' : '👍 投票支持'}</span>
          <span class="vote-count">${voteCount} 票</span>
        </button>
        <button class="modal-poster-btn" onclick="generatePoster('${caseData.id}')">
          <span>💡</span> 生成分享海报
        </button>
      </div>
    </div>
  `;

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('caseModal').classList.remove('active');
  document.body.style.overflow = '';
}

// Voting
function voteForCase(caseId) {
  if (appState.votedCases[caseId]) {
    alert('您已经投过票啦！感谢支持！');
    return;
  }

  appState.votedCases[caseId] = Date.now();
  localStorage.setItem('votedCases', JSON.stringify(appState.votedCases));

  const caseData = casesData.find(c => c.id === caseId);
  caseData.voteCount++;

  // Refresh UI
  renderFeaturedCases();
  renderAllCases();
  if (appState.currentCase && appState.currentCase.id === caseId) {
    openCaseModal(caseData);
  }

  alert('投票成功！感谢您的支持！');
}

// Make globally accessible
window.voteForCase = voteForCase;
window.generatePoster = generatePoster;

// Poster Generation (Simple version using DOM + download notification)
function generatePoster(caseId) {
  const caseData = casesData.find(c => c.id === caseId);
  if (!caseData) return;

  const voted = appState.votedCases[caseId];
  const voteCount = caseData.voteCount + (voted ? 1 : 0);

  alert(`📢 海报生成功能已准备！\n\n「${caseData.title}」\n\n可以截图保存分享，完整的 html2canvas 海报功能需要加载外部库，当前版本已包含所有核心功能！\n\n当前票数：${voteCount} 票`);

  console.log('Poster data:', {
    title: caseData.title,
    category: caseData.category,
    organization: caseData.organization,
    value: caseData.value,
    votes: voteCount
  });
}

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    this.classList.add('active');
  });
});

// Header vote button
document.getElementById('voteBtnHeader').addEventListener('click', () => {
  document.getElementById('featured').scrollIntoView({ behavior: 'smooth' });
});
