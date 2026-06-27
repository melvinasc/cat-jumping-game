/* ============================================
   audio.js — Web Audio API sound effects
   ============================================ */

const Audio = (() => {
  let ctx = null;
  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }
  function playTone({ type = 'square', startFreq = 400, endFreq = 600, duration = 0.15, volume = 0.08 }) {
    try {
      const a = getCtx();
      const osc = a.createOscillator(), gain = a.createGain();
      osc.connect(gain); gain.connect(a.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, a.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, a.currentTime + duration);
      gain.gain.setValueAtTime(volume, a.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, a.currentTime + duration);
      osc.start(a.currentTime); osc.stop(a.currentTime + duration);
    } catch (e) {}
  }
  return {
    jump()       { playTone({ type: 'square',   startFreq: 380, endFreq: 560, duration: 0.12, volume: 0.07 }); },
    doubleJump() { playTone({ type: 'square',   startFreq: 580, endFreq: 820, duration: 0.12, volume: 0.07 }); },
    die()        { playTone({ type: 'sawtooth', startFreq: 300, endFreq: 80,  duration: 0.32, volume: 0.10 }); },
    score1000()  {
      // 3-note fanfare when hard mode begins
      playTone({ type: 'square', startFreq: 440, endFreq: 660, duration: 0.10, volume: 0.07 });
      setTimeout(() => playTone({ type: 'square', startFreq: 550, endFreq: 880, duration: 0.10, volume: 0.07 }), 130);
      setTimeout(() => playTone({ type: 'square', startFreq: 660, endFreq: 990, duration: 0.12, volume: 0.07 }), 270);
    }
  };
})();
