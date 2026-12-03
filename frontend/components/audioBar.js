/**
 * Controls per-step MP3 voice narration, looping ambient background music, and MP3 downloads.
 */
export function createAudioBar(elements) {
  const voiceAudio = new Audio();
  voiceAudio.preload = 'metadata';

  const musicAudio = new Audio('/assets/audio/bg-music.mp3');
  musicAudio.loop = true;
  musicAudio.preload = 'none';
  musicAudio.volume = 0.2;

  let currentStepId = 'step-1';
  let isVoicePlaying = false;
  let isMusicOn = false;

  function setStatus(message, isError = false) {
    elements.audioStatus.textContent = message;
    elements.audioStatus.classList.toggle('is-error', isError);
  }

  function updateButtons() {
    elements.voiceToggle.textContent = isVoicePlaying ? 'Pause Voice MP3' : 'Play Voice MP3';
    elements.voiceToggle.setAttribute('aria-pressed', String(isVoicePlaying));
    elements.voiceToggle.classList.toggle('p', isVoicePlaying);

    elements.musicToggle.textContent = isMusicOn ? 'BG Music: On' : 'BG Music: Off';
    elements.musicToggle.setAttribute('aria-pressed', String(isMusicOn));
    elements.musicToggle.classList.toggle('is-active', isMusicOn);
  }

  function setStep(step) {
    if (!step) {
      return;
    }

    const wasPlaying = isVoicePlaying;
    currentStepId = step.id;
    const voiceUrl = `/assets/audio/${step.id}.mp3`;

    voiceAudio.pause();
    voiceAudio.src = voiceUrl;
    voiceAudio.currentTime = 0;
    isVoicePlaying = false;

    elements.downloadVoice.href = voiceUrl;
    elements.downloadVoice.download = `${step.id}-voice.mp3`;

    if (wasPlaying) {
      voiceAudio
        .play()
        .then(() => {
          isVoicePlaying = true;
          updateButtons();
          setStatus(`Playing ${step.tab} voice MP3`);
        })
        .catch(() => {
          updateButtons();
          setStatus('Audio playback blocked — click Play Voice MP3', true);
        });
    } else {
      updateButtons();
      setStatus(`Ready: ${step.tab} voice MP3`);
    }
  }

  elements.voiceToggle.addEventListener('click', () => {
    if (isVoicePlaying) {
      voiceAudio.pause();
      isVoicePlaying = false;
      updateButtons();
      setStatus('Voice paused');
      return;
    }

    if (!voiceAudio.src) {
      voiceAudio.src = `/assets/audio/${currentStepId}.mp3`;
    }

    voiceAudio
      .play()
      .then(() => {
        isVoicePlaying = true;
        updateButtons();
        setStatus(`Playing ${currentStepId} voice MP3`);
      })
      .catch(() => {
        isVoicePlaying = false;
        updateButtons();
        setStatus('Unable to play voice MP3', true);
      });
  });

  elements.musicToggle.addEventListener('click', () => {
    if (isMusicOn) {
      musicAudio.pause();
      isMusicOn = false;
      updateButtons();
      setStatus(isVoicePlaying ? `Playing ${currentStepId} voice MP3` : 'Background music off');
      return;
    }

    musicAudio
      .play()
      .then(() => {
        isMusicOn = true;
        updateButtons();
        setStatus('Background music playing');
      })
      .catch(() => {
        isMusicOn = false;
        updateButtons();
        setStatus('Unable to play background music MP3', true);
      });
  });

  elements.musicVolume.addEventListener('input', () => {
    const vol = Number(elements.musicVolume.value);
    if (!Number.isNaN(vol)) {
      musicAudio.volume = Math.max(0, Math.min(1, vol / 100));
    }
  });

  voiceAudio.addEventListener('ended', () => {
    isVoicePlaying = false;
    updateButtons();
    setStatus('Voice narration finished');
  });

  voiceAudio.addEventListener('error', () => {
    isVoicePlaying = false;
    updateButtons();
    setStatus('Could not load step voice MP3', true);
  });

  musicAudio.addEventListener('error', () => {
    isMusicOn = false;
    updateButtons();
    setStatus('Could not load background music MP3', true);
  });

  updateButtons();

  return { setStep };
}
