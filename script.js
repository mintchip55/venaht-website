document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
});

//The Audio Play Logic

document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  const audio = document.getElementById('player-audio');
  const toggleBtn = document.getElementById('player-toggle');
  const prevBtn = document.getElementById('player-prev');
  const nextBtn = document.getElementById('player-next');
  const closeBtn = document.getElementById('player-close');
  const trackLabel = document.getElementById('player-track');
  const countLabel = document.getElementById('player-count');
  const barFill = document.getElementById('player-bar-fill');
  const bar = document.querySelector('.player-bar');

  if (!player || !audio) return;

  let queue = [];      // [{src, title}, ...]
  let index = 0;

  function loadTrack(i, autoplay = true) {
    if (i < 0 || i >= queue.length) return;
    index = i;
    audio.src = queue[index].src;
    trackLabel.textContent = queue[index].title;
    countLabel.textContent = queue.length > 1 ? `${index + 1} / ${queue.length}` : '';
    nextBtn.style.visibility = queue.length > 1 ? 'visible' : 'hidden';
    prevBtn.style.visibility = queue.length > 1 ? 'visible' : 'hidden';
    if (autoplay) audio.play();
  }

  // Single track: data-track + data-title
  // Album/playlist: data-playlist='[{"src":"...","title":"..."}, ...]'
  document.querySelectorAll('[data-track], [data-playlist]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();

      if (link.hasAttribute('data-playlist')) {
        queue = JSON.parse(link.getAttribute('data-playlist'));
      } else {
        queue = [{
          src: link.getAttribute('data-track'),
          title: link.getAttribute('data-title') || 'Untitled'
        }];
      }

      loadTrack(0);
      player.classList.add('open');
      player.setAttribute('aria-hidden', 'false');
    });
  });

  toggleBtn.addEventListener('click', () => {
    if (audio.paused) { audio.play(); } else { audio.pause(); }
  });

  prevBtn.addEventListener('click', () => loadTrack(index - 1));
  nextBtn.addEventListener('click', () => loadTrack(index + 1));

  audio.addEventListener('ended', () => {
    if (index + 1 < queue.length) loadTrack(index + 1);
  });

  audio.addEventListener('play', () => { toggleBtn.innerHTML = '&#10073;&#10073;'; });
  audio.addEventListener('pause', () => { toggleBtn.innerHTML = '&#9658;'; });

  audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
      barFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
    }
  });

  bar.addEventListener('click', (e) => {
    const rect = bar.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  });

  closeBtn.addEventListener('click', () => {
    audio.pause();
    player.classList.remove('open');
    player.setAttribute('aria-hidden', 'true');
  });
});



//The Lyrics Overlay Logic

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('lyricsOverlay');
  const overlayTitle = document.getElementById('lyricsTitle');
  const overlayText = document.getElementById('lyricsText');

  function openOverlay(title, lyrics) {
    overlayTitle.textContent = title || '';
    overlayText.textContent = lyrics || 'Lyrics coming soon.';
    overlay.style.display = 'flex';
    // force a reflow so the browser registers the display change
    // before opacity/transform kick in, so the transition actually plays
    void overlay.offsetWidth;
    overlay.classList.add('open');
  }

  function closeOverlay() {
    overlay.classList.remove('open');
    overlay.addEventListener('transitionend', function handler(e) {
      if (e.propertyName === 'opacity' && !overlay.classList.contains('open')) {
        overlay.style.display = 'none';
        overlay.removeEventListener('transitionend', handler);
      }
    });
  }

  if (overlay) {
    document.querySelectorAll('.lyrics-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        openOverlay(link.dataset.title, link.dataset.lyrics);
      });
    });

    document.getElementById('lyricsClose').addEventListener('click', closeOverlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeOverlay();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeOverlay();
    });
  }
});