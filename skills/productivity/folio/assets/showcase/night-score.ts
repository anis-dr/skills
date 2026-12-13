// Eight bars at 120 bpm. Both parts share the same downbeat and loop length.
const rate = 24000;
const beat = 0.5;
const length = 32 * beat * rate;
const tau = Math.PI * 2;
const hz = (key: number) => 440 * 2 ** ((key - 69) / 12);

// Render the short loop once, including the tails that wrap past the last bar.
function parts(context: AudioContext) {
  const air = context.createBuffer(2, length, rate);
  const water = context.createBuffer(2, length, rate);

  function voice(buffer: AudioBuffer, at: number, duration: number, pan: number, sample: (t: number) => number) {
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    const start = Math.round(at * beat * rate);
    const l = Math.cos(pan * tau / 4);
    const r = Math.sin(pan * tau / 4);
    for (let i = 0; i < duration * rate; i++) {
      const index = (i + start) % length;
      const t = i / rate;
      const s = sample(t) * Math.min(1, t * 200, (duration - t) * 12);
      left[index] += s * l;
      right[index] += s * r;
    }
  }

  // The high notes echo on the other side of the pool after three eighths.
  function bell(at: number, key: number, pan: number, level: number) {
    const w = tau * hz(key);
    voice(air, at, 1.85, pan, t => {
      const ring = Math.sin(w * t) + .38 * Math.sin(2.006 * w * t) + .19 * Math.sin(4.17 * w * t) * Math.exp(-12 * t);
      return level * ring * Math.exp(-3.2 * t);
    });
  }

  const score = [
    { bass: 38, chord: [53, 57, 60, 64], tune: [81, 76, 72, 69, 76, 79, 81] },
    { bass: 34, chord: [53, 57, 60, 62], tune: [77, 72, 69, 74, 72, 69, 65] },
    { bass: 41, chord: [52, 57, 60, 67], tune: [76, 72, 69, 67, 72, 79, 84] },
    { bass: 36, chord: [55, 58, 62, 64], tune: [79, 76, 74, 70, 67, 74, 76] }
  ];

  score.forEach(({ bass, chord, tune }, bar) => {
    const start = bar * 8;
    tune.forEach((key, i) => {
      const at = start + [0, 1.5, 2, 3.75, 4.5, 5, 6.5][i];
      const pan = i % 2 ? .72 : .28;
      bell(at, key, pan, i % 3 === 0 ? .27 : .19);
      bell(at + .75, key, 1 - pan, .072);
    });

    chord.forEach((key, i) => {
      const w = tau * hz(key);
      voice(water, start + i * .09, 4.5, .2 + i * .2, t => {
        const swell = Math.sin(Math.PI * t / 4.5);
        return .066 * swell * (Math.sin(w * t) + .65 * Math.sin(1.003 * w * t));
      });
    });

    for (const at of [0, 3, 4, 6.5]) {
      const w = tau * hz(at === 6.5 ? bass + 12 : bass);
      voice(water, start + at, 1.45, .5, t => {
        const phase = w * t + 2.6 * (1 - Math.exp(-30 * t));
        return .31 * Math.exp(-2.6 * t) * (Math.sin(phase) + .45 * Math.sin(2 * phase) + .2 * Math.sin(3 * phase));
      });
    }
  });
  return [air, water];
}

export function createScore(depth: number) {
  const context = new AudioContext();
  const outputs = parts(context).map(buffer => {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = context.createGain();
    source.connect(gain).connect(context.destination);
    return { source, gain: gain.gain };
  });

  function mix(value: number) {
    const angle = value / 100 * Math.PI / 2;
    outputs[0].gain.setTargetAtTime(Math.cos(angle), context.currentTime, .035);
    outputs[1].gain.setTargetAtTime(Math.sin(angle), context.currentTime, .035);
  }

  const start = context.currentTime + .04;
  for (const { gain, source } of outputs) {
    gain.value = 0;
    source.start(start);
  }
  mix(depth);
  return { context, mix };
}
