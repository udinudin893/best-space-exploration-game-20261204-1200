// KESTREL — Deep Chart Survey: sound.
// Every sound is synthesized with WebAudio — no audio files, no network.
// A soft engine hum, a scan ping, a discovery chime and a mining clink.

export function makeSound() {
  const sound = {
    ctx: null,
    hum: null,
    humGain: null,
    enabled: true,
    muted: false,
  };

  sound.ensure = function ensure() {
    if (sound.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      sound.ctx = new AudioCtx();
      // The engine hum: two detuned oscillators, kept very quiet.
      const osc1 = sound.ctx.createOscillator();
      const osc2 = sound.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc1.frequency.value = 52;
      osc2.frequency.value = 55;
      sound.humGain = sound.ctx.createGain();
      sound.humGain.gain.value = 0;
      const filter = sound.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(sound.humGain);
      sound.humGain.connect(sound.ctx.destination);
      osc1.start();
      osc2.start();
      sound.hum = { osc1, osc2 };
    } catch (err) {
      sound.enabled = false;
    }
  };

  sound.setThrust = function setThrust(on) {
    if (!sound.ctx || !sound.humGain) return;
    const target = on && !sound.muted ? 0.05 : 0;
    sound.humGain.gain.setTargetAtTime(target, sound.ctx.currentTime, 0.12);
  };

  sound.blip = function blip(freq, seconds, type, volume) {
    if (!sound.ctx || sound.muted) return;
    const t = sound.ctx.currentTime;
    const osc = sound.ctx.createOscillator();
    const gain = sound.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(volume || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(gain);
    gain.connect(sound.ctx.destination);
    osc.start(t);
    osc.stop(t + seconds);
  };

  sound.scanPing = function scanPing() {
    sound.blip(880, 0.5, 'sine', 0.1);
    setTimeout(() => sound.blip(1320, 0.4, 'sine', 0.07), 120);
  };

  sound.discovery = function discovery() {
    sound.blip(523, 0.35, 'triangle', 0.14);
    setTimeout(() => sound.blip(659, 0.35, 'triangle', 0.14), 110);
    setTimeout(() => sound.blip(784, 0.6, 'triangle', 0.16), 220);
  };

  sound.clink = function clink() {
    sound.blip(1900, 0.12, 'square', 0.05);
  };

  sound.alarm = function alarm() {
    sound.blip(220, 0.4, 'sawtooth', 0.08);
    setTimeout(() => sound.blip(180, 0.4, 'sawtooth', 0.08), 200);
  };

  return sound;
}
