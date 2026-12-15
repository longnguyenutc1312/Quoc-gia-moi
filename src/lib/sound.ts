let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 0.65;
  return Math.max(0, Math.min(1, volume));
}

export type StampSoundVariant = 'approve' | 'reject';

/**
 * 1. Đóng dấu "cộp" dứt khoát (phê duyệt / bác bỏ).
 * Giữ tương thích ngược với chữ ký cũ `playStampSound(enabled = true)`.
 */
export function playStampSound(
  enabledOrVariant: boolean | StampSoundVariant = true,
  sfxVolume = 0.65,
): void {
  if (enabledOrVariant === false) return;
  const variant: StampSoundVariant =
    enabledOrVariant === 'reject' ? 'reject' : 'approve';
  const vol = clampVolume(sfxVolume);
  if (vol <= 0) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const isReject = variant === 'reject';

    // Thân trầm của con dấu chạm mặt giấy/bàn
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isReject ? 128 : 162, now);
    osc.frequency.exponentialRampToValueAtTime(isReject ? 38 : 48, now + 0.09);

    oscGain.gain.setValueAtTime(0.45 * vol, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.125);

    // Tiếng va chạm khô ngắn
    const bufferSize = Math.floor(ctx.sampleRate * 0.038);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isReject ? 720 : 960, now);
    filter.Q.setValueAtTime(1.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3 * vol, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // Bỏ qua nếu trình duyệt chặn autoplay AudioContext
  }
}

/**
 * 2. Lật giấy hồ sơ nhẹ khi đổi tab hoặc qua Quý.
 */
export function playPageFlip(sfxVolume = 0.65): void {
  const vol = clampVolume(sfxVolume);
  if (vol <= 0) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.095;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + duration);
    filter.Q.setValueAtTime(0.9, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  } catch {
    // An toàn khi thiếu AudioContext
  }
}

/**
 * 3. Gõ búa gỗ 2 nhịp khi Quốc hội biểu quyết / Tòa án phán quyết.
 */
export function playGavelSound(sfxVolume = 0.65): void {
  const vol = clampVolume(sfxVolume);
  if (vol <= 0) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const beats = [0, 0.14];

    for (const offset of beats) {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(290, t);
      osc.frequency.exponentialRampToValueAtTime(105, t + 0.075);

      gain.gain.setValueAtTime(0.38 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.095);
    }
  } catch {
    // An toàn khi thiếu AudioContext
  }
}

/**
 * 4. Hồi âm trầm cảnh báo khi nổ Khủng hoảng / Chiến tranh.
 */
export function playCrisisAlert(sfxVolume = 0.65): void {
  const vol = clampVolume(sfxVolume);
  if (vol <= 0) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [110, 155.56]; // Quãng trầm căng thẳng

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 0.45);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2 * vol, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    }
  } catch {
    // An toàn khi thiếu AudioContext
  }
}

/**
 * 5. Hợp âm vinh danh khi đạt Thành tựu, ký Hiệp ước, Kỳ lân mới hoặc Chiến thắng.
 */
export function playSuccessChime(sfxVolume = 0.65): void {
  const vol = clampVolume(sfxVolume);
  if (vol <= 0) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22 * vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  } catch {
    // An toàn khi thiếu AudioContext
  }
}

/**
 * 6. Âm thanh nhỏ khi chốt ngân sách / trợ vốn.
 */
export function playCoinTick(sfxVolume = 0.65): void {
  const vol = clampVolume(sfxVolume);
  if (vol <= 0) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.setValueAtTime(2093, now + 0.035);

    gain.gain.setValueAtTime(0.2 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } catch {
    // An toàn khi thiếu AudioContext
  }
}

/**
 * 7. Tiếng bấm nút nhẹ.
 */
export function playUiClick(sfxVolume = 0.65): void {
  const vol = clampVolume(sfxVolume);
  if (vol <= 0) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.022);

    gain.gain.setValueAtTime(0.14 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // An toàn khi thiếu AudioContext
  }
}
