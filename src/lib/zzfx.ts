// ZzFX - Zuper Zmall Zound Zynth - Micro Edition
// MIT License - Copyright 2019 Frank Force
// https://github.com/KilledByAPixel/ZzFX

/**
 * ZzFXM - Zuper Zmall Zound Zynth Music Renderer
 * MIT License - Copyright 2019 Frank Force
 */

// This is a micro version of zzfx.
// It is smaller and has a slightly different API.
// It is not recommended to use this directly.
// Use the full version of zzfx instead.
// But it is here if you want it.

type ZzFXWindow = Window & {
    zzfx?: (...params: (number | undefined)[]) => void;
    zzfxV?: number;
    zzfxX?: AudioContext;
}

/**
 * @param volume
 * @param randomness
 * @param frequency
 * @param attack
 * @param sustain
 * @param release
 * @param shape
 * @param shapeCurve
 * @param slide
 * @param deltaSlide
 * @param pitchJump
 * @param pitchJumpTime
 * @param repeatTime
 * @param noise
 * @param modulation
 * @param bitCrush
 * @param delay
 * @param sustainVolume
 * @param decay
 * @param tremolo
 */
export const zzfx = (...params: (number | undefined)[]) => {
  // Guard against SSR
  if (typeof window === 'undefined') {
    return;
  }
  const zzfxWindow = window as ZzFXWindow;

  if (!zzfxWindow.zzfx) {
    zzfxWindow.zzfxV = 0.3; // volume
    zzfxWindow.zzfx = (...t) => {
      const e = zzfxWindow;
      const V = e.zzfxV;
      const x = e.zzfxX;
      if (!x) {
        return;
      }
      const G = x.createGain();
      const C = x.createGain();
      const L = x.createGain();
      const P = x.createGain();
      G.connect(C);
      C.connect(L);
      L.connect(P);
      P.connect(x.destination);
      P.gain.value = 0;
      const F = (n: AudioParam, v: number, t = 0) => {
        if (n) {
          n.setValueAtTime(v!, x.currentTime + t);
        }
      };
      const R = (n?: number, t = 0) => {
        if (n) {
          n.cancelScheduledValues(x.currentTime + t);
        }
      };
      const A = (c: AudioNode, t = 0) => c.disconnect(t);
      const b = (d: number, T: number, S: number, f: number, v: number) =>
        setTimeout(
          () =>
            d && --d
              ? b(d, T, S, f, v)
              : (A(G, 1), A(P, 1), A(C, 1), A(L, 1)),
          T * S * f * v
        );
      let [
        p,
        a,
        z,
        o,
        s,
        B,
        h,
        I,
        m,
        M,
        q,
        Q,
        J,
        d,
        E,
        w,
        y,
        N,
        H,
        u,
      ] = t.map((n) => n || 0);
      let Z =
        (p *= (2 * Math.PI) / x.sampleRate) *
        (a > 0 ? 1 - 1e-9 : 1 + 1e-9) ** (a * 99);
      o = x.currentTime + o;
      s = o + s;
      B = s + B;
      N = N ? B + N : 0;
      H = (H * x.sampleRate) / 2;
      u *= 500;
      y = y ? 1 - y : 0;
      J *= 2e4;
      I *= 2e4;
      m = m < 0 ? o - m : o + m;
      q = q < 0 ? B + q : B - q;
      F(L.gain, 0, Math.max(0, o - 0.1));
      F(L.gain, 1, o);
      F(C.gain, 0, B + 0.1);
      F(C.gain, V, B);
      F(C.gain, V, s);
      F(C.gain, V * y, B);
      F(C.gain, 0, N || B + 0.1);
      m = Math.min(q, m);
      Q = Q ? m + Q : 0;
      t = [w, E, d];
      for (let g = 0; g < 3; g++) {
        if (t[g]) {
          const S = x.createBufferSource();
          const W = x.sampleRate;
          const k = W * t[g];
          const D = x.createBuffer(1, k, W);
          const U = D.getChannelData(0);
          for (let j = 0; j < k; j++) {
            U[j] = 2 * Math.random() - 1;
          }
          S.buffer = D;
          S.loop = true;
          S.connect(G);
          F(S.playbackRate, H / 2 / W, Math.max(0, m - 0.1));
          S.start(Math.max(0, m - 0.1));
          F(S.playbackRate, H / W, m);
          F(S.playbackRate, H / W / (t[g] ** 2), q);
          F(S.playbackRate, 0, q + 0.1);
        }
      }
      for (let K = 0; K < J; K++) {
        const v = K / J;
        const T = x.createOscillator();
        const f = x.createGain();
        const S = ([1, I, -I][h % 3] || 0) / J;
        T.connect(f);
        f.connect(G);
        F(T.frequency, Z + S * K, o);
        F(f.gain, w ? 0 : 1 - v, o);
        F(f.gain, 0, s + (B - s) * (v ** 3));
        if (E) {
          F(f.gain, (v * 9) % 1, o);
        }
        if (d) {
          F(f.gain, 1 - ((v * 9) % 1), o);
        }
        if (M) {
          F(T.frequency, z + M * Math.sin((v * 2 * Math.PI * J) / x.sampleRate), o);
        }
        if (u) {
          const X = x.createOscillator();
          X.connect(f.gain);
          F(X.frequency, u * (v ** 2), o);
          X.type = 'triangle';
          X.start(o);
          F(X.frequency, 0, B);
        }
        T.start(o);
        T.stop(N || B + 0.1);
        if (K == J - 1) {
          b(d, t[0] || 0, t[1] || 0, t[2] || 0, 1);
        }
      }
    };
    zzfxWindow.zzfxX = new AudioContext();
  }
  zzfxWindow.zzfx(...params);
};
