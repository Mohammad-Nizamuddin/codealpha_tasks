const songs = [
  {
    title: "Midnight Dreams",
    artist: "Luna Echo",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/midnight/400/400"
  },
  {
    title: "Golden Hour",
    artist: "Solar Wave",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/golden/400/400"
  },
  {
    title: "Neon Pulse",
    artist: "Cyber Rhythm",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/neon/400/400"
  },
  {
    title: "Ocean Breeze",
    artist: "Coastal Vibes",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    cover: "https://picsum.photos/seed/ocean/400/400"
  },
  {
    title: "Starlight",
    artist: "Nova Collective",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    cover: "https://picsum.photos/seed/starlight/400/400"
  }
];

const audio = document.getElementById("audio");
const albumArt = document.getElementById("albumArt");
const albumGlow = document.getElementById("albumGlow");
const albumArtWrapper = document.querySelector(".album-art-wrapper");
const songTitle = document.getElementById("songTitle");
const artistName = document.getElementById("artistName");
const currentTimeEl = document.getElementById("currentTime");
const totalDurationEl = document.getElementById("totalDuration");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const progressHandle = document.getElementById("progressHandle");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const iconPlay = playPauseBtn.querySelector(".icon-play");
const iconPause = playPauseBtn.querySelector(".icon-pause");
const volumeSlider = document.getElementById("volumeSlider");
const volumePercent = document.getElementById("volumePercent");
const muteBtn = document.getElementById("muteBtn");
const iconVolume = muteBtn.querySelector(".icon-volume");
const iconMuted = muteBtn.querySelector(".icon-muted");
const playlistEl = document.getElementById("playlist");
const playlistSidebar = document.getElementById("playlistSidebar");
const playlistToggle = document.getElementById("playlistToggle");
const sidebarClose = document.getElementById("sidebarClose");
const overlay = document.getElementById("overlay");

let currentIndex = 0;
let isPlaying = false;
let isDragging = false;
let didDrag = false;
let wasMuted = false;
let previousVolume = 70;
let loadToken = 0;

function formatTime(seconds) {
  if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function isAudioReady() {
  return audio.duration && isFinite(audio.duration);
}

function resetProgressUI() {
  progressFill.style.width = "0%";
  progressHandle.style.left = "0%";
  currentTimeEl.textContent = "0:00";
  totalDurationEl.textContent = "--:--";
}

function loadSong(index, shouldPlay = false) {
  currentIndex = index;
  const song = songs[index];
  const token = ++loadToken;

  audio.pause();
  audio.src = song.src;
  audio.load();

  albumArt.src = song.cover;
  albumArt.alt = `${song.title} album cover`;
  songTitle.textContent = song.title;
  artistName.textContent = song.artist;
  albumGlow.style.background = `url(${song.cover}) center/cover`;

  resetProgressUI();
  updatePlaylistHighlight();

  if (!shouldPlay) return;

  const startPlayback = () => {
    if (token !== loadToken) return;
    play();
  };

  if (audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
    startPlayback();
  } else {
    audio.addEventListener("canplay", startPlayback, { once: true });
  }
}

function updatePlaylistHighlight() {
  document.querySelectorAll(".playlist-item").forEach((item, i) => {
    item.classList.toggle("active", i === currentIndex);
  });
}

function renderPlaylist() {
  playlistEl.innerHTML = songs
    .map(
      (song, i) => `
    <li class="playlist-item${i === currentIndex ? " active" : ""}" data-index="${i}">
      <img class="playlist-item-cover" src="${song.cover}" alt="${song.title}">
      <div class="playlist-item-info">
        <div class="playlist-item-title">${song.title}</div>
        <div class="playlist-item-artist">${song.artist}</div>
      </div>
      <span class="playlist-item-duration" data-duration-index="${i}">--:--</span>
    </li>
  `
    )
    .join("");

  playlistEl.querySelectorAll(".playlist-item").forEach((item) => {
    item.addEventListener("click", () => {
      const index = parseInt(item.dataset.index, 10);
      loadSong(index, true);
    });
  });

  preloadDurations();
}

function preloadDurations() {
  songs.forEach((song, i) => {
    const tempAudio = new Audio(song.src);
    tempAudio.addEventListener("loadedmetadata", () => {
      const el = document.querySelector(`[data-duration-index="${i}"]`);
      if (el) el.textContent = formatTime(tempAudio.duration);
    });
  });
}

function setPlayingUI(playing) {
  isPlaying = playing;
  iconPlay.classList.toggle("hidden", playing);
  iconPause.classList.toggle("hidden", !playing);
  playPauseBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  albumArtWrapper.classList.toggle("playing", playing);
}

function play() {
  const playPromise = audio.play();
  setPlayingUI(true);

  if (playPromise !== undefined) {
    playPromise.catch((err) => {
      if (err.name === "AbortError") return;
      setPlayingUI(false);
    });
  }
}

function pause() {
  audio.pause();
  setPlayingUI(false);
}

function togglePlayPause() {
  if (isPlaying) {
    pause();
  } else {
    play();
  }
}

function nextSong() {
  loadSong((currentIndex + 1) % songs.length, true);
}

function prevSong() {
  if (isAudioReady() && audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  loadSong((currentIndex - 1 + songs.length) % songs.length, true);
}

function updateProgress() {
  if (isDragging || !isAudioReady()) return;

  const { currentTime, duration } = audio;
  const percent = (currentTime / duration) * 100;
  progressFill.style.width = `${percent}%`;
  progressHandle.style.left = `${percent}%`;
  currentTimeEl.textContent = formatTime(currentTime);
}

function seekTo(clientX) {
  if (!isAudioReady()) return;

  const rect = progressBar.getBoundingClientRect();
  const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const newTime = percent * audio.duration;

  if (!isFinite(newTime)) return;

  audio.currentTime = newTime;
  progressFill.style.width = `${percent * 100}%`;
  progressHandle.style.left = `${percent * 100}%`;
  currentTimeEl.textContent = formatTime(newTime);
}

function setVolume(value) {
  const vol = value / 100;
  audio.volume = vol;
  volumeSlider.value = value;
  volumePercent.textContent = `${value}%`;

  if (vol === 0) {
    iconVolume.classList.add("hidden");
    iconMuted.classList.remove("hidden");
    muteBtn.setAttribute("aria-label", "Unmute");
  } else {
    iconVolume.classList.remove("hidden");
    iconMuted.classList.add("hidden");
    muteBtn.setAttribute("aria-label", "Mute");
  }
}

function toggleMute() {
  if (audio.volume > 0) {
    previousVolume = parseInt(volumeSlider.value, 10) || 70;
    setVolume(0);
    wasMuted = true;
  } else {
    setVolume(wasMuted ? previousVolume : 70);
    wasMuted = false;
  }
}

function openSidebar() {
  playlistSidebar.classList.add("open");
  overlay.classList.add("visible");
}

function closeSidebar() {
  playlistSidebar.classList.remove("open");
  overlay.classList.remove("visible");
}

// Event Listeners
playPauseBtn.addEventListener("click", togglePlayPause);
prevBtn.addEventListener("click", prevSong);
nextBtn.addEventListener("click", nextSong);

audio.addEventListener("timeupdate", updateProgress);

audio.addEventListener("loadedmetadata", () => {
  totalDurationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("ended", nextSong);

progressBar.addEventListener("click", (e) => {
  if (didDrag) return;
  seekTo(e.clientX);
});

progressBar.addEventListener("mousedown", (e) => {
  isDragging = true;
  didDrag = false;
  progressBar.classList.add("dragging");
  seekTo(e.clientX);
});

document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  didDrag = true;
  seekTo(e.clientX);
});

document.addEventListener("mouseup", () => {
  isDragging = false;
  progressBar.classList.remove("dragging");
  setTimeout(() => {
    didDrag = false;
  }, 0);
});

progressBar.addEventListener("touchstart", (e) => {
  isDragging = true;
  didDrag = false;
  progressBar.classList.add("dragging");
  seekTo(e.touches[0].clientX);
});

document.addEventListener("touchmove", (e) => {
  if (!isDragging) return;
  didDrag = true;
  seekTo(e.touches[0].clientX);
});

document.addEventListener("touchend", () => {
  isDragging = false;
  progressBar.classList.remove("dragging");
  setTimeout(() => {
    didDrag = false;
  }, 0);
});

volumeSlider.addEventListener("input", (e) => {
  setVolume(parseInt(e.target.value, 10));
  if (parseInt(e.target.value, 10) > 0) wasMuted = false;
});

muteBtn.addEventListener("click", toggleMute);

document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;

  switch (e.code) {
    case "Space":
      e.preventDefault();
      togglePlayPause();
      break;
    case "ArrowRight":
      e.preventDefault();
      nextSong();
      break;
    case "ArrowLeft":
      e.preventDefault();
      prevSong();
      break;
  }
});

playlistToggle.addEventListener("click", openSidebar);
sidebarClose.addEventListener("click", closeSidebar);
overlay.addEventListener("click", closeSidebar);

// Initialize
renderPlaylist();
loadSong(0);
setVolume(70);
