/* ============== SCROLL PROGRESS ============== */
const scrollBar = document.getElementById('scrollProgress');
function updateScroll() {
  const h = document.documentElement;
  const pct = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
  scrollBar.style.width = pct + '%';
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
}
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

/* ============== CURSOR GLOW ============== */
const glow = document.getElementById('cursorGlow');
let mx = 0, my = 0, gx = 0, gy = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
function animGlow() {
  gx += (mx - gx) * 0.12;
  gy += (my - gy) * 0.12;
  glow.style.left = gx + 'px';
  glow.style.top = gy + 'px';
  requestAnimationFrame(animGlow);
}
animGlow();

/* ============== WORD-BY-WORD HEADLINE SPLIT ============== */
(function splitHeadline() {
  const el = document.getElementById('heroHeadline');
  if (!el) return;
  const html = el.innerHTML;
  // Split top-level text nodes into word spans, preserving inner spans
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const out = [];
  let i = 0;
  tmp.childNodes.forEach(node => {
    if (node.nodeType === 3) {
      node.textContent.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { out.push(w); return; }
        out.push(`<span class="word" style="transition-delay:${i*0.06}s">${w}</span>`);
        i++;
      });
    } else if (node.nodeType === 1) {
      const text = node.textContent;
      const cls = node.getAttribute('class') || '';
      text.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { out.push(w); return; }
        out.push(`<span class="word ${cls}" style="transition-delay:${i*0.06}s">${w}</span>`);
        i++;
      });
    }
  });
  el.innerHTML = out.join('');
})();

/* ============== SCROLL REVEAL ============== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // also trigger word-reveal if applicable
      if (entry.target.classList.contains('word-reveal')) {
        entry.target.classList.add('visible');
      }
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal, .word-reveal').forEach(el => revealObserver.observe(el));

/* ============== MAGNETIC BUTTONS ============== */
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x*0.18}px, ${y*0.25}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
  // Ripple on click
  btn.addEventListener('click', e => {
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
});

/* ============== CARD MOUSE-TRACKING SPOTLIGHT ============== */
document.querySelectorAll('.track-mouse, .product-card, .elig-card, .problem-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
  });
});

/* ============== FLOATING COINS ============== */
(function spawnCoins() {
  const container = document.getElementById('floatingCoins');
  if (!container) return;
  const symbols = ['₹', '₹', '$', '€', '₹'];
  function spawn() {
    const c = document.createElement('div');
    c.className = 'coin';
    c.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    c.style.left = Math.random() * 100 + '%';
    c.style.bottom = '0';
    c.style.fontSize = (16 + Math.random() * 28) + 'px';
    c.style.animationDuration = (6 + Math.random() * 6) + 's';
    container.appendChild(c);
    setTimeout(() => c.remove(), 14000);
  }
  for (let i = 0; i < 3; i++) setTimeout(spawn, i * 1500);
  setInterval(spawn, 1800);
})();

/* ============== HERO PARALLAX BLOBS ============== */
(function parallax() {
  const blobs = document.querySelectorAll('.hero .blob, .final-cta .blob');
  let raf;
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const y = window.scrollY;
      blobs.forEach((b, i) => {
        const speed = (i % 2 === 0) ? 0.15 : -0.1;
        b.style.transform = `translate3d(0, ${y * speed}px, 0)`;
      });
      raf = null;
    });
  }, { passive: true });
})();

/* ============== PROBLEM DIVIDER TRIGGER ============== */
const problemGrid = document.getElementById('problemGrid');
if (problemGrid) {
  const divObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        problemGrid.classList.add('pb-visible');
        divObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  divObs.observe(problemGrid);
}

/* ============== SECTION CURSOR LABEL ============== */
(function() {
  const label    = document.getElementById('sectionCursorLabel');
  const labelText = document.getElementById('sectionCursorText');
  const countEl  = document.getElementById('sclCount');
  if (!label || !labelText || !countEl) return;

  // Build section → name map from section-tag text + overrides
  const sectionMap = new Map();
  const heroEl = document.querySelector('.hero');
  if (heroEl) sectionMap.set(heroEl, 'Instant Loans');
  document.querySelectorAll('section').forEach(sec => {
    const tag = sec.querySelector('.section-tag');
    if (tag) {
      const txt = tag.textContent.trim();
      if (txt) sectionMap.set(sec, txt);
    }
  });
  [['#products','Our Products'],['#how-it-works','How It Works'],
   ['#calculator','Loan Calculator'],['#eligibility','Eligibility'],
   ['.final-cta','Apply Now']].forEach(([sel, name]) => {
    const el = document.querySelector(sel);
    if (el) sectionMap.set(el, name);
  });

  // State
  let labelX = 0, labelY = 0, tX = 0, tY = 0;
  let currentSection = null;   // currently hovered section key
  let switchCount    = 0;      // how many unique sections visited
  let countdown      = 0;      // current countdown value (3,2,1)
  let hideTimer      = null;   // setTimeout for 1-second ticks
  let gone           = false;  // permanently hidden after 3 switches

  // Smooth cursor follow
  (function animLabel() {
    labelX += (tX - labelX) * 0.14;
    labelY += (tY - labelY) * 0.14;
    label.style.left = labelX + 'px';
    label.style.top  = labelY + 'px';
    requestAnimationFrame(animLabel);
  })();

  document.addEventListener('mousemove', e => {
    tX = e.clientX;
    tY = e.clientY;
    if (gone) return;

    // Find section under cursor
    let found = null;
    sectionMap.forEach((name, el) => {
      const r = el.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom &&
          e.clientX >= r.left && e.clientX <= r.right) {
        found = { el, name };
      }
    });

    if (!found) { hideLabel(); return; }

    // New section entered
    if (found.el !== currentSection) {
      currentSection = found.el;
      switchCount++;

      // After 3 unique sections → never show again
      if (switchCount > 3) { gone = true; hideLabel(); return; }

      // Show with countdown from 3 down to (4 - switchCount)
      startCountdown(found.name, 4 - switchCount);
    }
  });

  document.addEventListener('mouseleave', () => hideLabel());

  function startCountdown(name, seconds) {
    clearTimeout(hideTimer);
    labelText.textContent = name;
    countdown = seconds;
    countEl.textContent = countdown;
    label.classList.add('show');
    tick();
  }

  function tick() {
    hideTimer = setTimeout(() => {
      countdown--;
      if (countdown <= 0) {
        hideLabel();
      } else {
        countEl.textContent = countdown;
        tick();
      }
    }, 1000);
  }

  function hideLabel() {
    clearTimeout(hideTimer);
    label.classList.remove('show');
    countEl.textContent = '';
  }
})();

/* ============== CALCULATOR ============== */
const loanAmt = document.getElementById('loanAmt');
const loanTerm = document.getElementById('loanTerm');
const loanRate = document.getElementById('loanRate');
const loanAmtLabel = document.getElementById('loanAmtLabel');
const loanTermLabel = document.getElementById('loanTermLabel');
const loanRateLabel = document.getElementById('loanRateLabel');

function formatINR(n) { return n.toLocaleString('en-IN'); }

// Animated counter for the EMI display
let emiAnim = { current: 3400, target: 3400, raf: null };
let totalRepayAnim = { current: 10201, target: 10201, raf: null };
let totalIntAnim = { current: 201, target: 201, raf: null };

function animateNumber(state, el, prefix) {
  cancelAnimationFrame(state.raf);
  const start = state.current;
  const end = state.target;
  const t0 = performance.now();
  const dur = 380;
  function tick(now) {
    const t = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    state.current = start + (end - start) * eased;
    el.textContent = (prefix || '') + formatINR(Math.round(state.current));
    if (t < 1) state.raf = requestAnimationFrame(tick);
  }
  state.raf = requestAnimationFrame(tick);
}

function bumpLabel(el) {
  el.classList.add('bump');
  clearTimeout(el._bumpT);
  el._bumpT = setTimeout(() => el.classList.remove('bump'), 180);
}

function updateCalc(animate) {
  const P = parseInt(loanAmt.value);
  const N = parseInt(loanTerm.value);
  const annualRate = parseFloat(loanRate.value);
  const R = annualRate / 12 / 100;

  loanAmtLabel.textContent = '₹' + formatINR(P);
  loanTermLabel.textContent = N + ' months';
  loanRateLabel.textContent = annualRate + '% (per annum)';

  let emi;
  if (R === 0) { emi = P / N; }
  else { emi = P * R * Math.pow(1 + R, N) / (Math.pow(1 + R, N) - 1); }
  const totalRepay = emi * N;
  const totalInterest = totalRepay - P;

  emiAnim.target = Math.round(emi);
  totalRepayAnim.target = Math.round(totalRepay);
  totalIntAnim.target = Math.round(totalInterest);

  if (animate) {
    animateNumber(emiAnim, document.getElementById('emiValue'), '');
    animateNumber(totalRepayAnim, document.getElementById('totalRepay'), '₹ ');
    animateNumber(totalIntAnim, document.getElementById('totalInterest'), '₹ ');
  } else {
    document.getElementById('emiValue').textContent = formatINR(Math.round(emi));
    document.getElementById('totalRepay').textContent = '₹ ' + formatINR(Math.round(totalRepay));
    document.getElementById('totalInterest').textContent = '₹ ' + formatINR(Math.round(totalInterest));
    emiAnim.current = emiAnim.target;
    totalRepayAnim.current = totalRepayAnim.target;
    totalIntAnim.current = totalIntAnim.target;
  }

  [loanAmt, loanTerm, loanRate].forEach(s => {
    const pct = (s.value - s.min) / (s.max - s.min) * 100;
    s.style.background = `linear-gradient(90deg, #309f48 ${pct}%, #e8e8e8 ${pct}%)`;
  });
}

[loanAmt, loanTerm, loanRate].forEach((slider, idx) => {
  const labels = [loanAmtLabel, loanTermLabel, loanRateLabel];
  slider.addEventListener('input', () => {
    bumpLabel(labels[idx]);
    updateCalc(true);
  });
});
updateCalc(false);

/* ============== TRIGGER COUNT-UP ON SCROLL INTO CALC ============== */
const calcSection = document.getElementById('calculator');
if (calcSection) {
  let triggered = false;
  const calcObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !triggered) {
        triggered = true;
        // Animate from 0 → current
        emiAnim.current = 0;
        totalRepayAnim.current = 0;
        totalIntAnim.current = 0;
        animateNumber(emiAnim, document.getElementById('emiValue'), '');
        animateNumber(totalRepayAnim, document.getElementById('totalRepay'), '₹ ');
        animateNumber(totalIntAnim, document.getElementById('totalInterest'), '₹ ');
      }
    });
  }, { threshold: 0.3 });
  calcObs.observe(calcSection);
}