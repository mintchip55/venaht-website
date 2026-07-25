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

// The Audio Player Logic

document.addEventListener('DOMContentLoaded', () => {
  const player = document.getElementById('audio-player');
  const audio = document.getElementById('player-audio');
  const toggleBtn = document.getElementById('player-toggle');
  const prevBtn = document.getElementById('player-prev');
  const nextBtn = document.getElementById('player-next');
  const closeBtn = document.getElementById('player-close');
  const trackLabel = document.getElementById('player-track');
  const albumLabel = document.getElementById('player-album');
  const artImg = document.getElementById('player-art');
  const countLabel = document.getElementById('player-count');
  const barFill = document.getElementById('player-bar-fill');
  const bar = document.querySelector('.player-bar');

  const lyricsBtn = document.getElementById('player-lyrics-btn');
  const lyricsPanel = document.getElementById('lyrics-panel');
  const lyricsContent = document.getElementById('lyrics-content');
  const lyricsTrackName = document.getElementById('lyrics-track-name');

  const playlistBtn = document.getElementById('player-playlist-btn');
  const playlistPanel = document.getElementById('playlist-panel');
  const playlistList = document.getElementById('playlist-list');
  const playlistAlbumName = document.getElementById('playlist-album-name');

  const volumeBtn = document.getElementById('player-volume-btn');
  const volumeSlider = document.getElementById('player-volume-slider');

  if (!player || !audio) return;

  let queue = [];
  let index = 0;
  let albumName = '';
  let albumArt = '';

  function renderPlaylist() {
    playlistList.innerHTML = '';
    queue.forEach((track, i) => {
      const li = document.createElement('li');
      li.className = 'playlist-row' + (i === index ? ' is-current' : '');
      li.innerHTML = `
        <span class="track-index">${i === index ? '&#9658;' : i + 1}</span>
        <span class="track-name">${track.title}</span>
      `;
      li.addEventListener('click', () => loadTrack(i));
      playlistList.appendChild(li);
    });
  }

  function loadTrack(i, autoplay = true) {
    if (i < 0 || i >= queue.length) return;
    index = i;
    const track = queue[index];

    audio.src = track.src;
    trackLabel.textContent = track.title;
    lyricsTrackName.textContent = track.title;
    lyricsContent.textContent = track.lyrics && track.lyrics.trim()
      ? track.lyrics
      : 'Lyrics unavailable.';

    countLabel.textContent = queue.length > 1 ? `${index + 1} / ${queue.length}` : '';
    nextBtn.style.visibility = queue.length > 1 ? 'visible' : 'hidden';
    prevBtn.style.visibility = queue.length > 1 ? 'visible' : 'hidden';

    renderPlaylist();
    if (autoplay) audio.play();
  }

  function openPanel(panel) {
    [lyricsPanel, playlistPanel].forEach(p => {
      const isTarget = p === panel;
      p.classList.toggle('open', isTarget);
      p.setAttribute('aria-hidden', isTarget ? 'false' : 'true');
    });
    lyricsBtn.setAttribute('aria-expanded', panel === lyricsPanel ? 'true' : 'false');
    playlistBtn.setAttribute('aria-expanded', panel === playlistPanel ? 'true' : 'false');
  }

  function closePanels() {
    [lyricsPanel, playlistPanel].forEach(p => {
      p.classList.remove('open');
      p.setAttribute('aria-hidden', 'true');
    });
    lyricsBtn.setAttribute('aria-expanded', 'false');
    playlistBtn.setAttribute('aria-expanded', 'false');
  }

document.querySelectorAll('[data-release], [data-track], [data-playlist]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();

    if (link.hasAttribute('data-release')) {
      const release = VENAHT_RELEASES[link.getAttribute('data-release')];
      if (!release) return;
      queue = release.tracks;
      albumName = release.album;
      albumArt = release.art;
    } else if (link.hasAttribute('data-playlist')) {
      queue = JSON.parse(link.getAttribute('data-playlist'));
      albumName = link.getAttribute('data-album') || '';
      albumArt = link.getAttribute('data-art') || '';
    } else {
      queue = [{
        src: link.getAttribute('data-track'),
        title: link.getAttribute('data-title') || 'Untitled',
        lyrics: link.getAttribute('data-lyrics') || ''
      }];
      albumName = link.getAttribute('data-album') || '';
      albumArt = link.getAttribute('data-art') || '';
    }

      albumLabel.textContent = albumName ? `Now playing from ${albumName}` : '';
      playlistAlbumName.textContent = albumName || 'this release';
      artImg.src = albumArt;
      artImg.alt = albumName ? `${albumName} cover art` : '';

      closePanels();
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

  lyricsBtn.addEventListener('click', () => {
    lyricsPanel.classList.contains('open') ? closePanels() : openPanel(lyricsPanel);
  });
  playlistBtn.addEventListener('click', () => {
    playlistPanel.classList.contains('open') ? closePanels() : openPanel(playlistPanel);
  });
  document.querySelectorAll('[data-close-panel]').forEach(btn => {
    btn.addEventListener('click', closePanels);
  });

  volumeSlider.addEventListener('input', () => {
    audio.volume = parseFloat(volumeSlider.value);
    audio.muted = audio.volume === 0;
  });
  volumeBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    volumeSlider.value = audio.muted ? 0 : (audio.volume || 1);
  });

  closeBtn.addEventListener('click', () => {
    audio.pause();
    player.classList.remove('open');
    player.setAttribute('aria-hidden', 'true');
    closePanels();
  });
});