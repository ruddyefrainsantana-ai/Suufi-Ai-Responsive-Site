const state = {
  snippets: [
    '(X·Y) + (X·¬Y) → X',
    '(A + B)(A + ¬B) → A',
    '((P ⊕ Q) · Q) → P·¬Q',
    'MUX(A, B, 1) → B',
  ],
  snippetIndex: 0,
  demoData: [],
  chatLog: [
    { role: 'system', content: 'Chat with sources. Cite or flag at any time.' },
    { role: 'assistant', content: 'Hi! Ask about logic simplification, mental-health corpora, or co-op workflows.' },
  ],
};

const qs = (selector, parent = document) => parent.querySelector(selector);
const qsa = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const initNav = () => {
  const toggle = qs('#navToggle');
  const menu = qs('#navMenu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('show');
  });

  qsa('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
};

const initHeroSnippet = () => {
  const button = qsa('[data-action="cycle-snippet"]');
  button.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.snippetIndex = (state.snippetIndex + 1) % state.snippets.length;
      const snippet = state.snippets[state.snippetIndex];
      qs('#heroSnippet').textContent = snippet;
    });
  });
};

const fetchDemoData = async () => {
  try {
    const response = await fetch('assets/demo-data.json');
    const json = await response.json();
    state.demoData = json.entries;
    populateCarousel(json.entries);
    populateTeam(json.team);
    populateSources(json.sources);
  } catch (error) {
    console.warn('Fallback demo data', error);
    const fallback = {
      entries: [
        { title: 'Fallback logic compression', summary: 'Reduces AND depth by 21%', tags: ['logic', 'eda'] },
      ],
      team: [],
      sources: [],
    };
    state.demoData = fallback.entries;
    populateCarousel(fallback.entries);
  }
};

const populateCarousel = (entries) => {
  const track = qs('#searchCarousel');
  if (!track) return;
  track.innerHTML = '';
  const duplicated = [...entries, ...entries];
  duplicated.forEach((entry) => {
    const card = document.createElement('article');
    card.className = 'card mini';
    card.innerHTML = `<h4>${entry.title}</h4><p>${entry.summary}</p><small>${entry.tags.join(', ')}</small>`;
    track.appendChild(card);
  });
};

const showSkeletons = (container) => {
  const template = qs('#skeletonCard');
  container.innerHTML = '';
  Array.from({ length: 3 }).forEach(() => {
    const clone = template.content.cloneNode(true);
    container.appendChild(clone);
  });
};

const initSearch = () => {
  const form = qs('#searchForm');
  const results = qs('#searchResults');
  if (!form || !results) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showSkeletons(results);
    setTimeout(() => {
      const filters = qsa('input[name="filter"]:checked').map((input) => input.value);
      const query = qs('#searchInput').value;
      const matches = state.demoData
        .filter((entry) => filters.some((filter) => entry.sources?.includes(filter)))
        .slice(0, 3);
      results.innerHTML = matches
        .map(
          (item) => `
          <article class="card">
            <h3>${item.title}</h3>
            <p>${item.summary}</p>
            <p class="mono">${item.metrics}</p>
            <button class="btn tiny" data-action="expand-result">Show details</button>
            <div class="result-details" hidden>
              <p>${item.details}</p>
            </div>
          </article>
        `
        )
        .join('');
      qsa('[data-action="expand-result"]', results).forEach((button) => {
        button.addEventListener('click', () => {
          const region = button.nextElementSibling;
          const hidden = region.hasAttribute('hidden');
          if (hidden) {
            region.removeAttribute('hidden');
            button.textContent = 'Hide details';
          } else {
            region.setAttribute('hidden', '');
            button.textContent = 'Show details';
          }
        });
      });
    }, 900);
  });
};

const drawNetlist = () => {
  const canvas = qs('#netlistCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  const nodes = Array.from({ length: 8 }).map((_, index) => ({
    x: 40 + index * 35,
    y: 80 + Math.sin(index) * 40,
  }));
  ctx.strokeStyle = 'rgba(0, 179, 166, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  nodes.forEach((node, idx) => {
    if (idx === 0) {
      ctx.moveTo(node.x, node.y);
    } else {
      ctx.lineTo(node.x, node.y);
    }
  });
  ctx.stroke();
  nodes.forEach((node) => {
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath();
    ctx.arc(node.x, node.y, 6, 0, Math.PI * 2);
    ctx.fill();
  });
};

const initDemoForm = () => {
  const form = qs('#logicDemoForm');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = qs('#booleanInput').value;
    const gates = Math.max(2, Math.floor(input.length / 2));
    const depth = Math.max(1, Math.floor(gates / 4));
    const energy = (gates * 0.012).toFixed(2);
    const area = (gates * 1.4).toFixed(1);
    qs('#demoGates').textContent = gates <= 0 ? '--' : `${gates} → ${Math.max(1, gates - 2)}`;
    qs('#demoDepth').textContent = `${depth} → ${Math.max(1, depth - 1)}`;
    qs('#demoEnergy').textContent = `${energy} pJ`;
    qs('#demoArea').textContent = `${area} μm²`;
    qs('#demoNetlist').textContent = `simplify{\n  input: ${input}\n  optimized: ${input.replace('~', '¬')}\n}`;
    qs('#transformationLink').href = 'assets/demo-data.json';
  });
};

const initPaperWriter = () => {
  const form = qs('#paperWriterForm');
  const output = qs('#paperWriterOutput');
  if (!form || !output) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const topic = formData.get('topic');
    const audience = formData.get('audience');
    const tone = formData.get('tone');
    output.innerHTML = `
      <p><strong>Topic:</strong> ${topic}</p>
      <ol>
        <li>Problem framing (${tone})</li>
        <li>Methodology tuned for ${audience.toUpperCase()}</li>
        <li>Results + metrics + Zotero link</li>
        <li>Human-AI collaboration plan</li>
      </ol>
    `;
  });
};

const initExportButtons = () => {
  qsa('[data-action="export-data"]').forEach((button) => {
    button.addEventListener('click', () => {
      const format = button.dataset.format;
      const content = 'circuit_id,gate_count,depth\nL1,128,6\nL2,64,4';
      const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/vnd.ms-excel' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `suufi-export.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    });
  });
};

const initCitationManager = () => {
  const select = qs('#citationStyle');
  const output = qs('#citationOutput');
  if (!select || !output) return;
  const citation = (style) =>
    style === 'apa'
      ? 'Santana, R. E. (2025). Neural boolean simplification for energy-first chips. Suufi Ai Research.'
      : 'R. E. Santana, "Neural boolean simplification for energy-first chips," Suufi Ai, 2025.';
  output.value = citation(select.value);
  select.addEventListener('change', () => {
    output.value = citation(select.value);
  });
};

const initAskRuddy = () => {
  const button = qs('#askRuddySubmit');
  const input = qs('#askRuddyInput');
  const mode = qs('#askRuddyMode');
  const response = qs('#askRuddyResponse');
  if (!button) return;
  button.addEventListener('click', () => {
    if (!input.value.trim()) return;
    const persona = mode.checked ? 'AI' : 'Human';
    response.textContent = `${persona} says: we logged your question and will follow up with reproducible traces.`;
    input.value = '';
  });
};

const toggleModal = (id, open) => {
  const modal = qs(id);
  if (!modal) return;
  if (open) {
    modal.hidden = false;
    modal.dataset.open = 'true';
  } else {
    modal.hidden = true;
    delete modal.dataset.open;
  }
};

const initModals = () => {
  qsa('[data-action="open-contact"]').forEach((button) =>
    button.addEventListener('click', () => toggleModal('#contactModal', true))
  );
  qsa('[data-action="close-modal"]').forEach((button) =>
    button.addEventListener('click', () => toggleModal(`#${button.closest('.modal').id}`, false))
  );
  qs('#chatLauncher')?.addEventListener('click', () => toggleModal('#chatModal', true));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      qsa('.modal[data-open="true"]').forEach((modal) => toggleModal(`#${modal.id}`, false));
    }
  });
};

const initScrollCta = () => {
  qsa('[data-action="scroll-demos"]').forEach((button) =>
    button.addEventListener('click', () => qs('#demos')?.scrollIntoView({ behavior: 'smooth' }))
  );
};

const initNotebookActions = () => {
  qsa('[data-action="run-notebook"]').forEach((button) =>
    button.addEventListener('click', () => button.insertAdjacentText('afterend', ' · Running (mock)...'))
  );
  qsa('[data-action="refresh-notebook"]').forEach((button) =>
    button.addEventListener('click', () => button.insertAdjacentText('afterend', ' · Refreshed'))
  );
  qsa('[data-action="export-notebook"]').forEach((button) =>
    button.addEventListener('click', () => {
      const format = button.dataset.format;
      const blob = new Blob(['time,metric\n0,1\n1,0.8'], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `notebook.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    })
  );
};

const populateTeam = (team = []) => {
  const grid = qs('#teamGrid');
  if (!grid) return;
  grid.innerHTML = '';
  team.forEach((member) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <h3>${member.name}</h3>
      <p>${member.role}</p>
      <p>${member.focus}</p>
      <span class="mono">${member.affiliation}</span>
    `;
    grid.appendChild(card);
  });
};

const initChatModal = () => {
  const tabs = qsa('.chat-tabs button');
  const panels = qsa('.chat-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.setAttribute('aria-selected', 'false'));
      panels.forEach((panel) => panel.hidden = true);
      tab.setAttribute('aria-selected', 'true');
      qs(`.chat-panel[data-panel="${tab.dataset.tab}"]`).hidden = false;
    });
  });
  const log = qs('#chatLog');
  const renderLog = () => {
    log.innerHTML = state.chatLog
      .map((entry) => `<div class="message ${entry.role === 'user' ? 'user' : 'assistant'}">${entry.content}</div>`)
      .join('');
    log.scrollTop = log.scrollHeight;
  };
  renderLog();
  qs('#chatSend')?.addEventListener('click', () => {
    const input = qs('#chatInput');
    if (!input.value.trim()) return;
    state.chatLog.push({ role: 'user', content: input.value });
    state.chatLog.push({ role: 'assistant', content: 'Source attached · energy savings logged.' });
    input.value = '';
    renderLog();
  });
  qs('#chatExport')?.addEventListener('click', () => {
    const blob = new Blob([state.chatLog.map((line) => `${line.role}: ${line.content}`).join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chat-transcript.txt';
    a.click();
    URL.revokeObjectURL(url);
  });
};

const populateSources = (sources = []) => {
  const list = qs('#sourceList');
  if (!list) return;
  list.innerHTML = '';
  sources.forEach((source) => {
    const li = document.createElement('li');
    li.className = 'source-item';
    li.innerHTML = `
      <div>
        <strong>${source.title}</strong>
        <p class="mono">${source.link}</p>
      </div>
      <button class="btn tiny" data-id="${source.id}">Flag</button>
    `;
    list.appendChild(li);
  });
  qsa('.source-item button', list).forEach((button) => {
    button.addEventListener('click', () => {
      button.textContent = 'Flagged';
      button.disabled = true;
    });
  });
};

const initForms = () => {
  const contactForm = qs('#contactForm');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert('Thanks! We will reach out within 24h.');
    event.target.reset();
  });
  qs('#modalContactForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    alert('Demo request received. Watch for an email.');
    toggleModal('#contactModal', false);
    event.target.reset();
  });
  const grantorForm = qs('#grantorForm');
  const grantorLink = qs('#grantorLink');
  grantorForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    grantorLink.innerHTML = `<a href="assets/research-proposal.pdf" download>Download research proposal (PDF)</a>`;
  });
};

const initGrantorPortal = () => {
  const dataRoomBtn = qsa('[data-action="open-data-room"]');
  dataRoomBtn.forEach((btn) =>
    btn.addEventListener('click', () => {
      alert('Data room locked. Email investors@suufi.ai for signed URL.');
    })
  );
};

const initAudio = () => {
  const audio = qs('#whaleAudio');
  const toggle = qs('#whaleToggle');
  const playAudio = async () => {
    if (!audio) return;
    try {
      await audio.play();
      toggle.textContent = 'Pause whale songs';
      toggle.setAttribute('aria-pressed', 'true');
    } catch (error) {
      toggle.textContent = 'Tap to enable whale songs';
    }
  };
  if (audio) {
    playAudio();
    toggle?.addEventListener('click', () => {
      if (audio.paused) {
        audio.play();
        toggle.textContent = 'Pause whale songs';
      } else {
        audio.pause();
        toggle.textContent = 'Resume whale songs';
      }
    });
  }
};

const initWhaleNotice = () => {
  const toggle = qs('#whaleToggle');
  if (!toggle) return;
  toggle.addEventListener('focus', () => toggle.classList.add('active'));
};

const initStickyYear = () => {
  const year = qs('#year');
  if (year) year.textContent = new Date().getFullYear();
};

const initTransformationMetrics = () => {
  const gate = qs('#metricGate');
  const depth = qs('#metricDepth');
  const energy = qs('#metricEnergy');
  setInterval(() => {
    gate.textContent = `${Math.round(-20 - Math.random() * 20)}%`;
    depth.textContent = `${Math.round(-10 - Math.random() * 15)}%`;
    energy.textContent = `${Math.round(-30 - Math.random() * 20)}%`;
  }, 4000);
};

const initGrantWidgets = () => {
  const linkNotebookBtn = qsa('[data-action="link-notebook"]');
  linkNotebookBtn.forEach((btn) =>
    btn.addEventListener('click', () => alert('Notebook linked. Export via CSV/XLSX anytime.'))
  );
};

const init = () => {
  initNav();
  initHeroSnippet();
  fetchDemoData();
  initSearch();
  drawNetlist();
  initDemoForm();
  initPaperWriter();
  initExportButtons();
  initCitationManager();
  initAskRuddy();
  initModals();
  initScrollCta();
  initNotebookActions();
  initChatModal();
  initForms();
  initGrantorPortal();
  initAudio();
  initWhaleNotice();
  initStickyYear();
  initTransformationMetrics();
  initGrantWidgets();
};

document.addEventListener('DOMContentLoaded', init);
