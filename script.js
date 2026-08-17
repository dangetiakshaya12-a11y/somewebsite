/* ==========================================================================
   Handmade Digital Memory Scrapbook for Amma's Birthday
   Interactive Logic, Storytelling Flow, Audio & Scrapbook Animations
   ========================================================================== */

(function () {
  'use strict';

  // --- App State ---
  const state = {
    currentPage: 1,
    noClickCount: 0,
    isMusicPlaying: false,
    audioCtx: null,
    musicInterval: null,
    candlesBlown: false,
    isBlowingInProgress: false,
    isMicListening: false,
    micStream: null,
    micAnalyser: null,
    micInterval: null,
    wasMusicPlayingBeforeVideo: false
  };

  const CORRECT_PASSWORD = '1208';

  // --- DOM References ---
  const pages = {
    1: document.getElementById('page-1'),
    2: document.getElementById('page-2'),
    3: document.getElementById('page-3'),
    4: document.getElementById('page-4'),
    5: document.getElementById('page-5'),
    'video': document.getElementById('page-video'),
    6: document.getElementById('page-6'),
    7: document.getElementById('page-7')
  };

  const ambientBg = document.getElementById('ambient-bg');
  const sparkleCanvas = document.getElementById('sparkle-canvas');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicIcon = document.getElementById('music-icon');
  const qrToggleBtn = document.getElementById('qr-toggle-btn');
  const qrModal = document.getElementById('qr-modal');
  const qrModalClose = document.getElementById('qr-modal-close');
  const qrCanvas = document.getElementById('qr-canvas');
  const qrUrlInput = document.getElementById('qr-url-input');
  const btnCopyUrl = document.getElementById('btn-copy-url');

  // Page 1 Elements
  const passwordInput = document.getElementById('password-input');
  const btnUnlock = document.getElementById('btn-unlock');
  const passErrorMsg = document.getElementById('pass-error-msg');
  const togglePwdVisibility = document.getElementById('toggle-pwd-visibility');

  // Page 2 Elements
  const btnWantYes = document.getElementById('btn-want-yes');
  const btnWantNo = document.getElementById('btn-want-no');
  const noReactionMsg = document.getElementById('no-reaction-msg');
  const choiceZone = document.getElementById('choice-zone');

  // Page 3 Elements
  const btnDareYes = document.getElementById('btn-dare-yes');

  // Page 4 Elements
  const btnLetterDone = document.getElementById('btn-letter-done');
  const letterPaperScroll = document.getElementById('letter-content');
  const memoryTransitionOverlay = document.getElementById('memory-transition-overlay');

  // Page 5 Elements
  const memoriesTeaser = document.getElementById('memories-teaser');
  const hangingMemoriesStage = document.getElementById('hanging-memories-stage');
  const btnMemoriesNext = document.getElementById('btn-memories-next');
  const photoCards = document.querySelectorAll('.hanging-polaroid-item');
  const photoModal = document.getElementById('photo-modal');
  const modalImg = document.getElementById('modal-img');
  const modalCaption = document.getElementById('modal-caption');
  const modalSubcaption = document.getElementById('modal-subcaption');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalHeartPop = document.getElementById('modal-heart-pop');

  // Page 6 Elements
  const hugBearsContainer = document.getElementById('hug-bears-container');
  const btnSendExtraHug = document.getElementById('btn-send-extra-hug');
  const btnHugNext = document.getElementById('btn-hug-next');

  // Page 7 Elements
  const cakeInteractiveStage = document.getElementById('cake-interactive-stage');
  const finalRevealStage = document.getElementById('final-reveal-stage');
  const cakeRotator = document.getElementById('cake-rotator');
  const windGustLayer = document.getElementById('wind-gust-layer');
  const btnBlowCandles = document.getElementById('btn-blow-candles');
  const btnMicBlow = document.getElementById('btn-mic-blow');
  const micStatusIcon = document.getElementById('mic-status-icon');
  const micStatusText = document.getElementById('mic-status-text');
  const blowingFeedbackMsg = document.getElementById('blowing-feedback-msg');
  const btnConfettiBlast = document.getElementById('btn-confetti-blast');
  const btnReplay = document.getElementById('btn-replay');

  const candles = [
    { flame: document.getElementById('flame-1'), smoke: document.getElementById('smoke-1') },
    { flame: document.getElementById('flame-2'), smoke: document.getElementById('smoke-2') },
    { flame: document.getElementById('flame-3'), smoke: document.getElementById('smoke-3') },
    { flame: document.getElementById('flame-4'), smoke: document.getElementById('smoke-4') },
    { flame: document.getElementById('flame-5'), smoke: document.getElementById('smoke-5') }
  ];

  /* ==========================================================================
     PAGE NAVIGATION ENGINE
     ========================================================================== */
  function goToPage(pageNumber) {
    if (!pages[pageNumber]) return;

    // Pause video if navigating away from video page
    if (state.currentPage === 'video') {
      const vid = document.getElementById('memories-video');
      if (vid && !vid.paused) {
        vid.pause();
      }
    }

    const currentElem = pages[state.currentPage];
    if (currentElem) {
      currentElem.classList.remove('active');
    }

    state.currentPage = pageNumber;
    const nextElem = pages[pageNumber];

    setTimeout(() => {
      nextElem.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      handlePageEnterHooks(pageNumber);
    }, 150);
  }

  function handlePageEnterHooks(pageNumber) {
    switch (pageNumber) {
      case 2:
        resetNoButtonState();
        break;
      case 4:
        if (letterPaperScroll) {
          letterPaperScroll.scrollTop = 0;
        }
        break;
      case 5:
        triggerMemoriesEntrance();
        break;
      case 'video':
        triggerVideoSectionEntrance();
        break;
      case 6:
        triggerBearHug();
        break;
      case 7:
        resetCakeExperience();
        break;
    }
  }

  /* ==========================================================================
     PAGE 1: PASSWORD LOGIC
     ========================================================================== */
  function verifyPassword() {
    const entered = passwordInput.value.trim();

    if (entered === CORRECT_PASSWORD) {
      passErrorMsg.textContent = '';
      passwordInput.classList.remove('error-shake');
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 40);
      
      // Auto-start gentle music on first user unlock interaction
      if (!state.isMusicPlaying) {
        toggleMusic();
      }

      goToPage(2);
    } else {
      passErrorMsg.textContent = 'Oops! Try the special date 💗 (1208)';
      passwordInput.classList.add('error-shake');
      setTimeout(() => passwordInput.classList.remove('error-shake'), 600);
      passwordInput.focus();
    }
  }

  if (btnUnlock) {
    btnUnlock.addEventListener('click', verifyPassword);
  }

  if (passwordInput) {
    passwordInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        verifyPassword();
      }
    });
  }

  if (togglePwdVisibility) {
    togglePwdVisibility.addEventListener('click', () => {
      const isPassword = passwordInput.type === 'password';
      passwordInput.type = isPassword ? 'text' : 'password';
      togglePwdVisibility.textContent = isPassword ? '🙈' : '👁️';
    });
  }

  // On-Screen Keypad Event Handlers
  const keypadButtons = document.querySelectorAll('.keypad-btn');
  keypadButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const key = btn.getAttribute('data-key');
      if (!key || !passwordInput) return;

      const rect = btn.getBoundingClientRect();
      triggerSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);

      if (key === 'clear') {
        passwordInput.value = passwordInput.value.slice(0, -1);
      } else if (key === 'enter') {
        verifyPassword();
      } else {
        if (passwordInput.value.length < 10) {
          passwordInput.value += key;
        }
        // Auto-check if 4 digits entered
        if (passwordInput.value === CORRECT_PASSWORD) {
          setTimeout(verifyPassword, 200);
        }
      }
    });
  });

  /* ==========================================================================
     PAGE 2: PLAYFUL RUNAWAY NO BUTTON
     ========================================================================== */
  const playfulNoMessages = [
    "No? Are you sure? 🙈",
    "Come on, Amma wants to see! 💗",
    "You can't click NO that easily! 😂",
    "Nope! Still running away! 🏃‍♀️💨",
    "Just click YES already! 🥰"
  ];

  function resetNoButtonState() {
    state.noClickCount = 0;
    if (btnWantNo) {
      btnWantNo.style.transform = 'translate(0, 0)';
    }
    if (noReactionMsg) {
      noReactionMsg.textContent = '';
    }
  }

  function evadeNoButton(e) {
    state.noClickCount++;
    const maxOffset = Math.min(120, window.innerWidth * 0.25);
    const randomX = (Math.random() - 0.5) * maxOffset * 2;
    const randomY = (Math.random() - 0.5) * 80;

    btnWantNo.style.transform = `translate(${randomX}px, ${randomY}px)`;

    const msgIndex = Math.min(state.noClickCount - 1, playfulNoMessages.length - 1);
    if (noReactionMsg) {
      noReactionMsg.textContent = playfulNoMessages[msgIndex];
    }
  }

  if (btnWantNo) {
    btnWantNo.addEventListener('mouseenter', evadeNoButton);
    btnWantNo.addEventListener('touchstart', (e) => {
      e.preventDefault();
      evadeNoButton(e);
    });
    btnWantNo.addEventListener('click', (e) => {
      e.preventDefault();
      evadeNoButton(e);
    });
  }

  if (btnWantYes) {
    btnWantYes.addEventListener('click', () => {
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 25);
      goToPage(3);
    });
  }

  /* ==========================================================================
     PAGE 3: ANGRY MOM SCREEN
     ========================================================================== */
  if (btnDareYes) {
    btnDareYes.addEventListener('click', () => {
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 30);
      goToPage(4);
    });
  }

  /* ==========================================================================
     PAGE 4: TELUGU LETTER & TRANSITION TO MEMORIES
     ========================================================================== */
  if (btnLetterDone) {
    btnLetterDone.addEventListener('click', () => {
      // Show cinematic transition overlay
      if (memoryTransitionOverlay) {
        memoryTransitionOverlay.classList.add('show');
        memoryTransitionOverlay.setAttribute('aria-hidden', 'false');

        setTimeout(() => {
          memoryTransitionOverlay.classList.remove('show');
          memoryTransitionOverlay.setAttribute('aria-hidden', 'true');
          goToPage(5);
        }, 2200);
      } else {
        goToPage(5);
      }
    });
  }

  /* ==========================================================================
     PAGE 5: HANGING MEMORIES SCRAPBOOK WALL (STAGGERED ENTRANCE & MODAL)
     ========================================================================== */
  function triggerMemoriesEntrance() {
    if (!memoriesTeaser || !hangingMemoriesStage) return;

    memoriesTeaser.style.display = 'block';
    hangingMemoriesStage.style.display = 'none';

    setTimeout(() => {
      memoriesTeaser.style.display = 'none';
      hangingMemoriesStage.style.display = 'block';
      hangingMemoriesStage.classList.add('animate-fade-scale');

      // Staggered reveal for polaroid items
      const items = hangingMemoriesStage.querySelectorAll('.hanging-polaroid-item, .pinned-sticky-note');
      items.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(25px)';
        setTimeout(() => {
          item.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
          item.style.opacity = '1';
          item.style.transform = '';
        }, 150 * index);
      });
    }, 1400);
  }

  // Polaroid click-to-zoom modal
  function openPhotoModal(imgSrc, captionText, subcaptionText) {
    if (!photoModal || !modalImg) return;

    modalImg.src = imgSrc;
    if (modalCaption) modalCaption.textContent = captionText || '';
    if (modalSubcaption) modalSubcaption.textContent = subcaptionText || '';

    photoModal.classList.add('active');
    photoModal.setAttribute('aria-hidden', 'false');

    // Pop heart animation
    if (modalHeartPop) {
      modalHeartPop.classList.remove('pop');
      void modalHeartPop.offsetWidth;
      modalHeartPop.classList.add('pop');
    }

    triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 20);
  }

  function closePhotoModal() {
    if (!photoModal) return;
    photoModal.classList.remove('active');
    photoModal.setAttribute('aria-hidden', 'true');
  }

  photoCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      // Don't trigger modal if clicking the file replacer
      if (e.target.closest('.replace-photo-badge') || e.target.classList.contains('custom-file-input')) {
        return;
      }
      const img = card.querySelector('.polaroid-image');
      const textElem = card.querySelector('.polaroid-text');
      const subtextElem = card.querySelector('.polaroid-subtext');

      const imgSrc = img ? img.src : '';
      const text = textElem ? textElem.textContent : '';
      const subtext = subtextElem ? subtextElem.textContent : '';

      openPhotoModal(imgSrc, text, subtext);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closePhotoModal);
  }

  if (photoModal) {
    photoModal.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-backdrop-blur') || e.target === photoModal) {
        closePhotoModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && photoModal && photoModal.classList.contains('active')) {
      closePhotoModal();
    }
  });

  // Dynamic Photo File Replacer
  document.querySelectorAll('.custom-file-input').forEach((input) => {
    input.addEventListener('change', function () {
      const targetId = this.getAttribute('data-target');
      const targetImg = document.getElementById(targetId);

      if (this.files && this.files[0] && targetImg) {
        const reader = new FileReader();
        reader.onload = function (e) {
          targetImg.src = e.target.result;
          triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 20);
        };
        reader.readAsDataURL(this.files[0]);
      }
    });
  });

  if (btnMemoriesNext) {
    btnMemoriesNext.addEventListener('click', () => {
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 25);
      goToPage('video');
    });
  }

  /* ==========================================================================
     MEMORIES VIDEO SECTION: CINEMATIC SCRAPBOOK VIDEO CONTROLLER
     ========================================================================== */
  const memoriesVideo = document.getElementById('memories-video');
  const videoPlayOverlay = document.getElementById('video-play-overlay');
  const btnPlayMemories = document.getElementById('btn-play-memories');
  const videoEndedOverlay = document.getElementById('video-ended-overlay');
  const videoPlaceholderNotice = document.getElementById('video-placeholder-notice');
  const videoTheaterWrapper = document.getElementById('video-theater-wrapper');
  const scrapbookVideoControls = document.getElementById('scrapbook-video-controls');
  const vidBtnPlaypause = document.getElementById('vid-btn-playpause');
  const vidIconPlaypause = document.getElementById('vid-icon-playpause');
  const vidProgressBar = document.getElementById('vid-progress-bar');
  const vidProgressFill = document.getElementById('vid-progress-fill');
  const vidTimeDisplay = document.getElementById('vid-time-display');
  const vidBtnMute = document.getElementById('vid-btn-mute');
  const vidIconMute = document.getElementById('vid-icon-mute');
  const vidBtnFullscreen = document.getElementById('vid-btn-fullscreen');
  const videoClimaxCard = document.getElementById('video-climax-card');
  const climaxMsg1 = document.getElementById('climax-msg-1');
  const climaxMsg2 = document.getElementById('climax-msg-2');
  const videoContinueActions = document.getElementById('video-continue-actions');
  const btnVideoToHug = document.getElementById('btn-video-to-hug');
  const btnVideoReplay = document.getElementById('btn-video-replay');
  const videoPickerMain = document.getElementById('video-picker-input-main');
  const videoPickerFallback = document.getElementById('video-picker-input-fallback');

  let controlsHideTimeout = null;

  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function triggerVideoSectionEntrance() {
    triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.35, 25);
    
    // Check if video source is loaded or ready
    if (memoriesVideo) {
      if (memoriesVideo.readyState >= 1) {
        if (videoPlaceholderNotice) videoPlaceholderNotice.style.display = 'none';
      }
    }
  }

  function startVideoPlayback() {
    if (!memoriesVideo) return;

    // Pause ambient background melody so personal video audio is clear
    if (state.isMusicPlaying) {
      state.wasMusicPlayingBeforeVideo = true;
      toggleMusic();
    }

    // Reset any end dimming / overlays
    memoriesVideo.classList.remove('video-ended-dim');
    if (videoEndedOverlay) videoEndedOverlay.classList.remove('show');
    if (videoPlayOverlay) videoPlayOverlay.classList.add('hide');

    memoriesVideo.play().then(() => {
      if (vidIconPlaypause) vidIconPlaypause.textContent = '⏸';
      if (videoPlaceholderNotice) videoPlaceholderNotice.style.display = 'none';
    }).catch((err) => {
      console.warn('Video playback error or file not yet placed:', err);
      if (videoPlaceholderNotice) videoPlaceholderNotice.style.display = 'flex';
      if (videoPlayOverlay) videoPlayOverlay.classList.remove('hide');
    });
  }

  function pauseVideoPlayback() {
    if (!memoriesVideo) return;
    memoriesVideo.pause();
    if (vidIconPlaypause) vidIconPlaypause.textContent = '▶';
    if (videoPlayOverlay && memoriesVideo.currentTime < 1) {
      videoPlayOverlay.classList.remove('hide');
    }
  }

  function toggleVideoPlayback() {
    if (!memoriesVideo) return;
    if (memoriesVideo.paused || memoriesVideo.ended) {
      startVideoPlayback();
    } else {
      pauseVideoPlayback();
    }
  }

  if (btnPlayMemories) {
    btnPlayMemories.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.5, 20);
      startVideoPlayback();
    });
  }

  if (vidBtnPlaypause) {
    vidBtnPlaypause.addEventListener('click', toggleVideoPlayback);
  }

  if (memoriesVideo) {
    memoriesVideo.addEventListener('click', toggleVideoPlayback);

    memoriesVideo.addEventListener('timeupdate', () => {
      if (!memoriesVideo.duration) return;
      const progress = (memoriesVideo.currentTime / memoriesVideo.duration) * 100;
      if (vidProgressBar) vidProgressBar.value = progress;
      if (vidProgressFill) vidProgressFill.style.width = `${progress}%`;
      if (vidTimeDisplay) {
        vidTimeDisplay.textContent = `${formatTime(memoriesVideo.currentTime)} / ${formatTime(memoriesVideo.duration)}`;
      }
    });

    memoriesVideo.addEventListener('loadedmetadata', () => {
      if (vidTimeDisplay) {
        vidTimeDisplay.textContent = `0:00 / ${formatTime(memoriesVideo.duration)}`;
      }
      if (videoPlaceholderNotice) videoPlaceholderNotice.style.display = 'none';
    });

    memoriesVideo.addEventListener('error', () => {
      if (videoPlaceholderNotice) videoPlaceholderNotice.style.display = 'flex';
    });

    // ========================================
    // VIDEO END ANIMATION & EMOTIONAL SEQUENCE
    // ========================================
    memoriesVideo.addEventListener('ended', () => {
      // 1. Slowly fade video brightness
      memoriesVideo.classList.add('video-ended-dim');

      // 2. Add soft pink overlay & floating hearts
      if (videoEndedOverlay) {
        videoEndedOverlay.classList.add('show');
      }

      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.45, 35);

      // 3. Show emotional message card with sequential reveal
      if (videoClimaxCard) {
        videoClimaxCard.style.display = 'block';

        // Reset reveals
        if (climaxMsg1) climaxMsg1.classList.remove('revealed');
        if (climaxMsg2) climaxMsg2.classList.remove('revealed');
        if (videoContinueActions) videoContinueActions.classList.remove('revealed');

        // Reveal Line 1: "That was only a few of our memories... 🥹💗"
        setTimeout(() => {
          if (climaxMsg1) {
            climaxMsg1.classList.add('revealed');
            triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.7, 15);
          }
        }, 700);

        // Reveal Line 2: "There are still a million more memories I want to make with you, Amma."
        setTimeout(() => {
          if (climaxMsg2) {
            climaxMsg2.classList.add('revealed');
            triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.75, 20);
          }
        }, 2200);

        // Reveal Continue Button: "🧸 Continue to Your Virtual Hug"
        setTimeout(() => {
          if (videoContinueActions) {
            videoContinueActions.classList.add('revealed');
            triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.85, 30);
          }
        }, 3600);
      }
    });
  }

  // Scrubber control
  if (vidProgressBar && memoriesVideo) {
    vidProgressBar.addEventListener('input', (e) => {
      if (!memoriesVideo.duration) return;
      const targetTime = (e.target.value / 100) * memoriesVideo.duration;
      memoriesVideo.currentTime = targetTime;
      if (vidProgressFill) vidProgressFill.style.width = `${e.target.value}%`;
    });
  }

  // Mute control
  if (vidBtnMute && memoriesVideo) {
    vidBtnMute.addEventListener('click', () => {
      memoriesVideo.muted = !memoriesVideo.muted;
      if (vidIconMute) {
        vidIconMute.textContent = memoriesVideo.muted ? '🔇' : '🔊';
      }
    });
  }

  // Fullscreen control
  if (vidBtnFullscreen && videoTheaterWrapper) {
    vidBtnFullscreen.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        if (videoTheaterWrapper.requestFullscreen) {
          videoTheaterWrapper.requestFullscreen();
        } else if (memoriesVideo.webkitRequestFullscreen) {
          memoriesVideo.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
    });
  }

  // Auto-hide controls when playing
  function handleControlsActivity() {
    if (!scrapbookVideoControls) return;
    scrapbookVideoControls.classList.remove('hide-autohide');
    if (controlsHideTimeout) clearTimeout(controlsHideTimeout);

    if (memoriesVideo && !memoriesVideo.paused && !memoriesVideo.ended) {
      controlsHideTimeout = setTimeout(() => {
        scrapbookVideoControls.classList.add('hide-autohide');
      }, 3000);
    }
  }

  if (videoTheaterWrapper) {
    videoTheaterWrapper.addEventListener('mousemove', handleControlsActivity);
    videoTheaterWrapper.addEventListener('touchstart', handleControlsActivity);
  }

  // Video File Replacer (Main & Fallback)
  function handleVideoFileSelect(e) {
    const file = e.target.files && e.target.files[0];
    if (file && memoriesVideo) {
      const fileUrl = URL.createObjectURL(file);
      memoriesVideo.src = fileUrl;
      memoriesVideo.load();
      if (videoPlaceholderNotice) videoPlaceholderNotice.style.display = 'none';
      if (videoPlayOverlay) videoPlayOverlay.classList.remove('hide');
      if (videoClimaxCard) videoClimaxCard.style.display = 'none';
      memoriesVideo.classList.remove('video-ended-dim');
      if (videoEndedOverlay) videoEndedOverlay.classList.remove('show');
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.5, 30);
    }
  }

  if (videoPickerMain) {
    videoPickerMain.addEventListener('change', handleVideoFileSelect);
  }
  if (videoPickerFallback) {
    videoPickerFallback.addEventListener('change', handleVideoFileSelect);
  }

  // Replay Movie Button
  if (btnVideoReplay && memoriesVideo) {
    btnVideoReplay.addEventListener('click', () => {
      memoriesVideo.currentTime = 0;
      memoriesVideo.classList.remove('video-ended-dim');
      if (videoEndedOverlay) videoEndedOverlay.classList.remove('show');
      if (videoClimaxCard) videoClimaxCard.style.display = 'none';
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.5, 20);
      startVideoPlayback();
    });
  }

  // Continue to Virtual Hug Button
  if (btnVideoToHug) {
    btnVideoToHug.addEventListener('click', () => {
      if (memoriesVideo && !memoriesVideo.paused) {
        memoriesVideo.pause();
      }
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 35);
      goToPage(6);
    });
  }

  /* ==========================================================================
     PAGE 6: VIRTUAL TEDDY BEAR HUG
     ========================================================================== */
  function triggerBearHug() {
    if (!hugBearsContainer) return;
    hugBearsContainer.classList.remove('hugging');
    void hugBearsContainer.offsetWidth;

    setTimeout(() => {
      hugBearsContainer.classList.add('hugging');
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.45, 30);
    }, 400);
  }

  if (btnSendExtraHug) {
    btnSendExtraHug.addEventListener('click', () => {
      triggerBearHug();
    });
  }

  if (btnHugNext) {
    btnHugNext.addEventListener('click', () => {
      triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 25);
      goToPage(7);
    });
  }

  /* ==========================================================================
     PAGE 7: INTERACTIVE BIRTHDAY CAKE & GRAND REVEAL
     ========================================================================== */
  function resetCakeExperience() {
    state.candlesBlown = false;
    state.isBlowingInProgress = false;

    if (cakeInteractiveStage) cakeInteractiveStage.style.display = 'block';
    if (finalRevealStage) finalRevealStage.style.display = 'none';

    if (cakeRotator) cakeRotator.classList.remove('stopped');
    if (windGustLayer) windGustLayer.classList.remove('active');
    if (btnBlowCandles) {
      btnBlowCandles.disabled = false;
      btnBlowCandles.style.opacity = '1';
    }
    if (blowingFeedbackMsg) blowingFeedbackMsg.textContent = '';

    // Relight candles
    candles.forEach((c) => {
      if (c.flame) c.flame.classList.remove('extinguished');
      if (c.smoke) c.smoke.classList.remove('rise');
    });
  }

  function blowOutCandles() {
    if (state.candlesBlown || state.isBlowingInProgress) return;
    state.isBlowingInProgress = true;

    if (btnBlowCandles) {
      btnBlowCandles.disabled = true;
      btnBlowCandles.style.opacity = '0.7';
    }

    if (blowingFeedbackMsg) {
      blowingFeedbackMsg.textContent = '🌬️ Amma is blowing out the candles... ✨';
    }

    if (windGustLayer) windGustLayer.classList.add('active');

    // Extinguish candles one by one
    candles.forEach((c, index) => {
      setTimeout(() => {
        if (c.flame) c.flame.classList.add('extinguished');
        if (c.smoke) {
          c.smoke.classList.remove('rise');
          void c.smoke.offsetWidth;
          c.smoke.classList.add('rise');
        }
      }, 350 * index);
    });

    // Complete blowing sequence
    setTimeout(() => {
      state.candlesBlown = true;
      state.isBlowingInProgress = false;

      if (windGustLayer) windGustLayer.classList.remove('active');
      if (cakeRotator) cakeRotator.classList.add('stopped');
      if (blowingFeedbackMsg) blowingFeedbackMsg.textContent = '🎉 Your wish is on its way to the stars! 💖';

      // Launch full confetti & sparkle storm
      triggerMassiveCelebration();

      // Transition to Grand Final Reveal
      setTimeout(() => {
        if (cakeInteractiveStage) cakeInteractiveStage.style.display = 'none';
        if (finalRevealStage) {
          finalRevealStage.style.display = 'block';
          finalRevealStage.classList.add('animate-fade-scale');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 2200);
    }, 350 * candles.length + 600);
  }

  if (btnBlowCandles) {
    btnBlowCandles.addEventListener('click', blowOutCandles);
  }

  // Optional Microphone Blow Detection
  function toggleMicrophoneBlowing() {
    if (state.isMicListening) {
      stopMicrophone();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (blowingFeedbackMsg) {
        blowingFeedbackMsg.textContent = 'Microphone access is not supported in this browser. Please use the button! 🌬️';
      }
      return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then((stream) => {
        state.isMicListening = true;
        state.micStream = stream;
        if (btnMicBlow) btnMicBlow.classList.add('listening');
        if (micStatusIcon) micStatusIcon.textContent = '🔴';
        if (micStatusText) micStatusText.textContent = 'Listening... Blow into mic!';

        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const analyser = audioCtx.createAnalyser();
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);
        analyser.fftSize = 256;
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        state.micInterval = setInterval(() => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const averageVolume = sum / dataArray.length;

          // Detected breath threshold
          if (averageVolume > 48) {
            blowOutCandles();
            stopMicrophone();
          }
        }, 100);
      })
      .catch((err) => {
        if (blowingFeedbackMsg) {
          blowingFeedbackMsg.textContent = 'Mic permission was denied. Tap "Blow the Candles" button! 💗';
        }
      });
  }

  function stopMicrophone() {
    state.isMicListening = false;
    if (state.micStream) {
      state.micStream.getTracks().forEach((track) => track.stop());
      state.micStream = null;
    }
    if (state.micInterval) {
      clearInterval(state.micInterval);
      state.micInterval = null;
    }
    if (btnMicBlow) btnMicBlow.classList.remove('listening');
    if (micStatusIcon) micStatusIcon.textContent = '🎙️';
    if (micStatusText) micStatusText.textContent = 'Or tap to blow into microphone';
  }

  if (btnMicBlow) {
    btnMicBlow.addEventListener('click', toggleMicrophoneBlowing);
  }

  if (btnConfettiBlast) {
    btnConfettiBlast.addEventListener('click', () => {
      triggerMassiveCelebration();
    });
  }

  if (btnReplay) {
    btnReplay.addEventListener('click', () => {
      goToPage(1);
    });
  }

  /* ==========================================================================
     CANVAS CONFETTI & SPARKLE SYSTEM
     ========================================================================== */
  const confettiParticles = [];
  const sparkleParticles = [];

  function initCanvases() {
    if (sparkleCanvas) {
      sparkleCanvas.width = window.innerWidth;
      sparkleCanvas.height = window.innerHeight;
    }
    if (confettiCanvas) {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }

    window.addEventListener('resize', () => {
      if (sparkleCanvas) {
        sparkleCanvas.width = window.innerWidth;
        sparkleCanvas.height = window.innerHeight;
      }
      if (confettiCanvas) {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
      }
    });
  }

  function triggerSparkleBurst(x, y, count = 25) {
    const colors = ['#f472b6', '#ec4899', '#fcd34d', '#fbbf24', '#ffffff', '#fda4af'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      sparkleParticles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 5 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: Math.random() * 0.02 + 0.015
      });
    }
  }

  function triggerMassiveCelebration() {
    const colors = ['#ec4899', '#f472b6', '#fbbf24', '#f59e0b', '#be185d', '#fed7aa', '#ffffff'];
    const shapes = ['circle', 'rect', 'heart'];

    for (let i = 0; i < 160; i++) {
      confettiParticles.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 200,
        y: window.innerHeight * 0.4 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 16,
        vy: Math.random() * -14 - 4,
        size: Math.random() * 8 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        life: 1,
        decay: Math.random() * 0.007 + 0.004,
        gravity: 0.28
      });
    }

    triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 60);
  }

  function renderParticles() {
    // Render Sparkles
    if (sparkleCanvas) {
      const ctx = sparkleCanvas.getContext('2d');
      ctx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);

      for (let i = sparkleParticles.length - 1; i >= 0; i--) {
        const p = sparkleParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          sparkleParticles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Render Confetti
    if (confettiCanvas) {
      const ctx = confettiCanvas.getContext('2d');
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      for (let i = confettiParticles.length - 1; i >= 0; i--) {
        const p = confettiParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.rotationSpeed;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > confettiCanvas.height + 40) {
          confettiParticles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'heart') {
          ctx.font = `${p.size * 1.5}px sans-serif`;
          ctx.fillText('💖', -p.size / 2, p.size / 2);
        }

        ctx.restore();
      }
    }

    requestAnimationFrame(renderParticles);
  }

  /* ==========================================================================
     AMBIENT FLOATING HEARTS GENERATOR
     ========================================================================= */
  function createAmbientFloatingHearts() {
    if (!ambientBg) return;
    const emojis = ['💗', '💖', '🌸', '✨', '💕', '🌷'];

    setInterval(() => {
      if (document.hidden) return;
      const heart = document.createElement('div');
      heart.className = 'floating-heart-particle';
      heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      heart.style.left = Math.random() * 96 + '%';
      heart.style.fontSize = Math.random() * 1.2 + 0.9 + 'rem';
      heart.style.animationDuration = Math.random() * 6 + 9 + 's';

      ambientBg.appendChild(heart);

      setTimeout(() => {
        heart.remove();
      }, 15000);
    }, 1800);
  }

  /* ==========================================================================
     GENTLE PROCEDURAL ROMANTIC MUSIC (WEB AUDIO API SYNTHESIS)
     ========================================================================== */
  function playMelodyNote(freq, startTime, duration) {
    if (!state.audioCtx) return;

    try {
      const osc = state.audioCtx.createOscillator();
      const gainNode = state.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gainNode.gain.setValueAtTime(0.001, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.12, startTime + 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gainNode);
      gainNode.connect(state.audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    } catch (e) {
      console.warn('Audio synthesis error:', e);
    }
  }

  function startGentleMusic() {
    if (!state.audioCtx) {
      state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }

    // Gentle Romantic Birthday Arpeggio Progression
    const chords = [
      [261.63, 329.63, 392.00, 523.25], // C Major
      [220.00, 261.63, 329.63, 440.00], // A Minor
      [174.61, 220.00, 261.63, 349.23], // F Major
      [196.00, 246.94, 293.66, 392.00]  // G Major
    ];

    let chordIdx = 0;
    let noteIdx = 0;

    state.musicInterval = setInterval(() => {
      if (!state.isMusicPlaying || !state.audioCtx) return;

      const chord = chords[chordIdx];
      const freq = chord[noteIdx];
      const now = state.audioCtx.currentTime;

      playMelodyNote(freq, now, 0.9);

      noteIdx++;
      if (noteIdx >= chord.length) {
        noteIdx = 0;
        chordIdx = (chordIdx + 1) % chords.length;
      }
    }, 450);
  }

  function stopGentleMusic() {
    if (state.musicInterval) {
      clearInterval(state.musicInterval);
      state.musicInterval = null;
    }
  }

  function toggleMusic() {
    state.isMusicPlaying = !state.isMusicPlaying;

    if (state.isMusicPlaying) {
      startGentleMusic();
      if (musicToggleBtn) musicToggleBtn.classList.add('playing');
      if (musicIcon) musicIcon.textContent = '🎶';
    } else {
      stopGentleMusic();
      if (musicToggleBtn) musicToggleBtn.classList.remove('playing');
      if (musicIcon) musicIcon.textContent = '🎵';
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', toggleMusic);
  }

  /* ==========================================================================
     QR CODE GENERATOR FOR MOBILE SCANNER
     ========================================================================== */
  // Minimal self-contained QR Code Generator (Byte mode, Version 1-5, Level M/L)
  const QRCodeLib = (function () {
    // Galois Field GF(256) log and anti-log tables
    const EXP_TABLE = new Uint8Array(256);
    const LOG_TABLE = new Uint8Array(256);
    for (let i = 0, x = 1; i < 256; i++) {
      EXP_TABLE[i] = x;
      LOG_TABLE[x] = i;
      x = (x << 1) ^ (x >= 128 ? 0x11d : 0);
    }

    function glog(n) { if (n < 1) throw new Error(); return LOG_TABLE[n]; }
    function gexp(n) { return EXP_TABLE[n % 255]; }

    function getPolynomial(numCoeffs) {
      let poly = [1];
      for (let i = 0; i < numCoeffs; i++) {
        const next = [1, gexp(i)];
        const res = new Array(poly.length + next.length - 1).fill(0);
        for (let j = 0; j < poly.length; j++) {
          for (let k = 0; k < next.length; k++) {
            res[j + k] ^= gexp(glog(poly[j]) + glog(next[k]));
          }
        }
        poly = res;
      }
      return poly;
    }

    function rsEncode(data, numEcBytes) {
      const poly = getPolynomial(numEcBytes);
      const msg = new Array(data.length + numEcBytes).fill(0);
      for (let i = 0; i < data.length; i++) msg[i] = data[i];

      for (let i = 0; i < data.length; i++) {
        const coeff = msg[i];
        if (coeff !== 0) {
          const logCoeff = glog(coeff);
          for (let j = 0; j < poly.length; j++) {
            msg[i + j] ^= gexp(logCoeff + glog(poly[j]));
          }
        }
      }
      return msg.slice(data.length);
    }

    function generateMatrix(text) {
      // Determine version (for short URLs, Version 3/4 is ~29x29 or 33x33)
      const utf8Bytes = new TextEncoder().encode(text);
      let version = 3;
      let capacity = 44; // V3-M capacity in bytes
      if (utf8Bytes.length > 34) {
        version = 4;
        capacity = 64; // V4-M
      }
      if (utf8Bytes.length > 58) {
        version = 6;
        capacity = 108; // V6-M
      }

      const size = 17 + version * 4;
      const matrix = Array.from({ length: size }, () => Array(size).fill(null));
      const isReserved = Array.from({ length: size }, () => Array(size).fill(false));

      // 1. Finder patterns (7x7) at 3 corners
      function drawFinder(row, col) {
        for (let r = 0; r < 7; r++) {
          for (let c = 0; c < 7; c++) {
            const isBorder = (r === 0 || r === 6 || c === 0 || c === 6);
            const isCenter = (r >= 2 && r <= 4 && c >= 2 && c <= 4);
            matrix[row + r][col + c] = (isBorder || isCenter) ? 1 : 0;
            isReserved[row + r][col + c] = true;
          }
        }
        // Separators around finders
        for (let r = -1; r <= 7; r++) {
          for (let c = -1; c <= 7; c++) {
            const tr = row + r, tc = col + c;
            if (tr >= 0 && tr < size && tc >= 0 && tc < size && !isReserved[tr][tc]) {
              matrix[tr][tc] = 0;
              isReserved[tr][tc] = true;
            }
          }
        }
      }

      drawFinder(0, 0);
      drawFinder(0, size - 7);
      drawFinder(size - 7, 0);

      // 2. Timing patterns
      for (let i = 8; i < size - 8; i++) {
        if (!isReserved[6][i]) {
          matrix[6][i] = (i % 2 === 0) ? 1 : 0;
          isReserved[6][i] = true;
        }
        if (!isReserved[i][6]) {
          matrix[i][6] = (i % 2 === 0) ? 1 : 0;
          isReserved[i][6] = true;
        }
      }

      // 3. Alignment patterns for Version >= 2
      const alignPositions = {
        3: [6, 22],
        4: [6, 26],
        6: [6, 34]
      }[version] || [6, 22];

      for (const r of alignPositions) {
        for (const c of alignPositions) {
          if (isReserved[r][c]) continue;
          for (let ar = -2; ar <= 2; ar++) {
            for (let ac = -2; ac <= 2; ac++) {
              const isOuter = (Math.abs(ar) === 2 || Math.abs(ac) === 2);
              const isCenter = (ar === 0 && ac === 0);
              matrix[r + ar][c + ac] = (isOuter || isCenter) ? 1 : 0;
              isReserved[r + ar][c + ac] = true;
            }
          }
        }
      }

      // 4. Reserve format info
      for (let i = 0; i < 9; i++) {
        if (i < size && !isReserved[8][i]) { isReserved[8][i] = true; matrix[8][i] = 0; }
        if (i < size && !isReserved[i][8]) { isReserved[i][8] = true; matrix[i][8] = 0; }
      }
      for (let i = 0; i < 8; i++) {
        if (!isReserved[8][size - 1 - i]) { isReserved[8][size - 1 - i] = true; matrix[8][size - 1 - i] = 0; }
        if (!isReserved[size - 1 - i][8]) { isReserved[size - 1 - i][8] = true; matrix[size - 1 - i][8] = 0; }
      }
      matrix[size - 8][8] = 1;
      isReserved[size - 8][8] = true;

      // 5. Build Bitstream (8-bit Byte Mode: 0100 + Length + Bytes)
      const bitBuffer = [];
      function pushBits(val, len) {
        for (let i = len - 1; i >= 0; i--) {
          bitBuffer.push((val >> i) & 1);
        }
      }

      pushBits(0b0100, 4); // Byte mode
      pushBits(utf8Bytes.length, 8); // Character count
      for (const byte of utf8Bytes) {
        pushBits(byte, 8);
      }
      pushBits(0, 4); // Terminator

      while (bitBuffer.length % 8 !== 0) bitBuffer.push(0);
      const dataBytes = [];
      for (let i = 0; i < bitBuffer.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | bitBuffer[i + j];
        dataBytes.push(b);
      }

      // Pad bytes
      const padBytes = [0xec, 0x11];
      let padIdx = 0;
      while (dataBytes.length < capacity) {
        dataBytes.push(padBytes[padIdx % 2]);
        padIdx++;
      }

      // Error Correction
      const ecCount = { 3: 26, 4: 36, 6: 48 }[version] || 26;
      const ecBytes = rsEncode(dataBytes, ecCount);
      const fullData = dataBytes.concat(ecBytes);

      // 6. Place Data Modules
      const fullBits = [];
      for (const byte of fullData) {
        for (let i = 7; i >= 0; i--) fullBits.push((byte >> i) & 1);
      }

      let bitIdx = 0;
      let right = size - 1;
      let upward = true;

      while (right > 0) {
        if (right === 6) right--; // Skip vertical timing line
        for (let vertical = 0; vertical < size; vertical++) {
          const row = upward ? (size - 1 - vertical) : vertical;
          for (let c = 0; c < 2; c++) {
            const col = right - c;
            if (!isReserved[row][col]) {
              const bit = bitIdx < fullBits.length ? fullBits[bitIdx++] : 0;
              // Standard QR Mask 0: (row + col) % 2 === 0
              const mask = (row + col) % 2 === 0;
              matrix[row][col] = (bit ^ (mask ? 1 : 0));
            }
          }
        }
        upward = !upward;
        right -= 2;
      }

      // Format Information for Mask 0 / Level M: 0b101010000010010
      const formatBits = [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0];
      for (let i = 0; i < 6; i++) matrix[8][i] = formatBits[i];
      matrix[8][7] = formatBits[6];
      matrix[8][8] = formatBits[7];
      matrix[7][8] = formatBits[8];
      for (let i = 9; i < 15; i++) matrix[14 - i][8] = formatBits[i];

      for (let i = 0; i < 8; i++) matrix[size - 1 - i][8] = formatBits[i];
      for (let i = 8; i < 15; i++) matrix[8][size - 15 + i] = formatBits[i];

      return matrix;
    }

    function render(text, canvas) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const matrix = generateMatrix(text);
      const moduleCount = matrix.length;
      const margin = 2;
      const totalModules = moduleCount + margin * 2;
      const cellSize = Math.floor(canvas.width / totalModules);
      const offset = Math.floor((canvas.width - cellSize * totalModules) / 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#be185d'; // Deep rose QR module color for romantic aesthetic
      for (let r = 0; r < moduleCount; r++) {
        for (let c = 0; c < moduleCount; c++) {
          if (matrix[r][c] === 1) {
            const x = offset + (c + margin) * cellSize;
            const y = offset + (r + margin) * cellSize;
            ctx.fillRect(x, y, cellSize, cellSize);
          }
        }
      }
    }

    return { render };
  })();

  // QR Modal Management & Link Copying
  function updateAndRenderQRCode() {
    // Fetch local network IP from server
    fetch('/api/network-url')
      .then((res) => res.json())
      .then((data) => {
        const targetUrl = data.url || window.location.href;
        if (qrUrlInput) qrUrlInput.value = targetUrl;
        QRCodeLib.render(targetUrl, qrCanvas);
      })
      .catch(() => {
        const fallbackUrl = window.location.href;
        if (qrUrlInput) qrUrlInput.value = fallbackUrl;
        QRCodeLib.render(fallbackUrl, qrCanvas);
      });
  }

  function openQRModal() {
    if (!qrModal) return;
    updateAndRenderQRCode();
    qrModal.classList.add('active');
    qrModal.setAttribute('aria-hidden', 'false');
    triggerSparkleBurst(window.innerWidth / 2, window.innerHeight / 2, 20);
  }

  function closeQRModal() {
    if (!qrModal) return;
    qrModal.classList.remove('active');
    qrModal.setAttribute('aria-hidden', 'true');
  }

  if (qrToggleBtn) {
    qrToggleBtn.addEventListener('click', openQRModal);
  }

  if (qrModalClose) {
    qrModalClose.addEventListener('click', closeQRModal);
  }

  if (qrModal) {
    qrModal.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-backdrop-blur') || e.target === qrModal) {
        closeQRModal();
      }
    });
  }

  if (btnCopyUrl && qrUrlInput) {
    btnCopyUrl.addEventListener('click', () => {
      qrUrlInput.select();
      navigator.clipboard.writeText(qrUrlInput.value)
        .then(() => {
          btnCopyUrl.textContent = 'Copied! 💖';
          triggerSparkleBurst(window.innerWidth / 2, window.innerHeight * 0.6, 15);
          setTimeout(() => {
            btnCopyUrl.textContent = '📋 Copy';
          }, 2000);
        })
        .catch(() => {
          document.execCommand('copy');
          btnCopyUrl.textContent = 'Copied! 💖';
          setTimeout(() => {
            btnCopyUrl.textContent = '📋 Copy';
          }, 2000);
        });
    });
  }

  /* ==========================================================================
     INITIALIZATION
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initCanvases();
    createAmbientFloatingHearts();
    requestAnimationFrame(renderParticles);
    updateAndRenderQRCode();
  });

})();
