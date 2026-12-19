document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic Guest Name from URL (?to=Nama+Tamu)
  const params = new URLSearchParams(window.location.search);
  const guestParam = params.get('to');
  const guestNameEl = document.getElementById('guest-name');

  if (guestParam && guestNameEl) {
    guestNameEl.textContent = guestParam.trim();
  }

  // 2. Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.scroll-reveal').forEach((el) => io.observe(el));

  // 4. Countdown
  const cd = document.querySelector('.countdown');
  if (cd) {
    const target = new Date(cd.dataset.target).getTime();
    const els = {};
    cd.querySelectorAll('[data-unit]').forEach((el) => (els[el.dataset.unit] = el));
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      els.days.textContent = pad(Math.floor(diff / 86400000));
      els.hours.textContent = pad(Math.floor(diff / 3600000) % 24);
      els.minutes.textContent = pad(Math.floor(diff / 60000) % 60);
      els.seconds.textContent = pad(Math.floor(diff / 1000) % 60);
    };
    tick();
    setInterval(tick, 1000);
  }

  // 5. RSVP & Wishes (disimpan di localStorage; ganti dengan API jika perlu)
  const form = document.getElementById('rsvp-form');
  const list = document.getElementById('wish-list');
  if (form && list) {
    const KEY = 'falin-faris-wishes';
    const seed = [
      { name: 'Sukarno & Sitikusmini', attend: 'Tidak Hadir', message: 'Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.', time: Date.now() - 7200000 },
    ];
    const load = () => JSON.parse(localStorage.getItem(KEY) || 'null') || seed;
    const ago = (t) => {
      const m = Math.floor((Date.now() - t) / 60000);
      if (m < 1) return 'baru saja';
      if (m < 60) return `${m} menit lalu`;
      const h = Math.floor(m / 60);
      return h < 24 ? `${h} jam lalu` : `${Math.floor(h / 24)} hari lalu`;
    };
    const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const render = () => {
      list.innerHTML = load().map((w) => `
        <li class="wish-item">
          <div class="wish-head">
            <span class="wish-name">${esc(w.name)}</span>
            <span class="wish-badge ${w.attend === 'Hadir' ? '' : 'absent'}">${esc(w.attend)}</span>
          </div>
          <p class="wish-msg">${esc(w.message)}</p>
          <span class="wish-time">${ago(w.time)}</span>
        </li>`).join('');
    };

    if (guestParam) form.name.value = guestParam.trim();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = load();
      data.unshift({
        name: form.name.value.trim(),
        attend: form.attend.value,
        guests: form.guests.value,
        message: form.message.value.trim(),
        time: Date.now(),
      });
      localStorage.setItem(KEY, JSON.stringify(data));
      form.message.value = '';
      render();
    });
    render();
  }

  // 6. Copy Rekening Wedding Gift
  const copyBtn = document.getElementById('copy-rekening-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const text = copyBtn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.textContent = 'Copied!';
          setTimeout(() => (copyBtn.textContent = 'Copy'), 2000);
        });
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => (copyBtn.textContent = 'Copy'), 2000);
      }
    });
  }

  // 3. Envelope Open Interaction & Music
  const openBtn = document.getElementById('open-envelope-btn');
  const coverSection = document.getElementById('cover-section');
  const invitationContent = document.getElementById('invitation-content');
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');

  if (openBtn && coverSection && invitationContent) {
    openBtn.addEventListener('click', () => {
      openBtn.classList.add('is-opening');

      if (bgMusic) {
        bgMusic.play().catch(() => {});
        if (musicToggle) musicToggle.classList.remove('hidden');
      }

      setTimeout(() => {
        coverSection.classList.add('is-closing');
      }, 450);

      setTimeout(() => {
        coverSection.classList.add('hidden');
        invitationContent.classList.remove('hidden');
        invitationContent.setAttribute('aria-hidden', 'false');
        window.scrollTo(0, 0);
        requestAnimationFrame(() => invitationContent.classList.add('is-visible'));
      }, 1100);
    });
  }

  if (musicToggle && bgMusic) {
    musicToggle.addEventListener('click', () => {
      if (bgMusic.paused) {
        bgMusic.play().catch(() => {});
        musicToggle.textContent = '🔊';
      } else {
        bgMusic.pause();
        musicToggle.textContent = '🔇';
      }
    });
  }
});
