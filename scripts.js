const reveals = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  reveals.forEach((element) => observer.observe(element));
} else {
  reveals.forEach((element) => element.classList.add("is-visible"));
}

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

const players = document.querySelectorAll("[data-player]");

players.forEach((player) => {
  const video = player.querySelector("video");
  const playButtons = player.querySelectorAll("[data-play-toggle]");
  const muteButton = player.querySelector("[data-mute-toggle]");
  const fullscreenButton = player.querySelector("[data-fullscreen-toggle]");
  const progress = player.querySelector("[data-progress]");
  const currentTime = player.querySelector("[data-current]");
  const durationTime = player.querySelector("[data-duration]");
  const overlayText = player.querySelector(".launch-player__overlay-text");

  const syncPlayState = () => {
    const playing = !video.paused && !video.ended;
    player.classList.toggle("is-playing", playing);
    if (overlayText) {
      overlayText.textContent = playing ? "Pause" : "Launchvideo";
    }

    playButtons.forEach((button) => {
      button.setAttribute("aria-label", playing ? "Video pausieren" : "Video abspielen");
    });
  };

  const syncMuteState = () => {
    const muted = video.muted || video.volume === 0;
    player.classList.toggle("is-muted", muted);
    muteButton.setAttribute("aria-label", muted ? "Ton einschalten" : "Ton stummschalten");
  };

  const syncProgress = () => {
    if (!progress || !currentTime || !durationTime) {
      return;
    }

    currentTime.textContent = formatTime(video.currentTime);
    durationTime.textContent = formatTime(video.duration);

    if (Number.isFinite(video.duration) && video.duration > 0) {
      progress.value = String((video.currentTime / video.duration) * 1000);
    } else {
      progress.value = "0";
    }
  };

  const togglePlay = async () => {
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
      }

      try {
        await video.play();
      } catch {
        // Ignore autoplay / gesture restrictions.
      }
      return;
    }

    video.pause();
  };

  playButtons.forEach((button) => {
    button.addEventListener("click", togglePlay);
  });

  muteButton?.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) {
      video.volume = 1;
    }
    syncMuteState();
  });

  fullscreenButton?.addEventListener("click", async () => {
    const target = player.requestFullscreen ? player : video;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    if (target.requestFullscreen) {
      await target.requestFullscreen();
    }
  });

  progress?.addEventListener("input", () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }

    video.currentTime = (Number(progress.value) / 1000) * video.duration;
    syncProgress();
  });

  video.addEventListener("loadedmetadata", syncProgress);
  video.addEventListener("timeupdate", syncProgress);
  video.addEventListener("play", syncPlayState);
  video.addEventListener("pause", syncPlayState);
  video.addEventListener("volumechange", syncMuteState);
  video.addEventListener("ended", syncPlayState);

  video.addEventListener("click", togglePlay);

  syncPlayState();
  syncMuteState();
  syncProgress();
});
