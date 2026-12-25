(() => {
    'use strict';

    const STEPS = ['intro', 'celebrate', 'cake', 'gifts', 'moments', 'finale'];
    const NICKNAMES = [
        'Anshit Gareeb Edition ✨',
        'Certified Legend Mode 🏆',
        'CEO of Good Vibes ⚡',
        'Zero Budget, Infinite Aura 👑',
        'Birthday Boy VIP 🎂'
    ];

    const state = {
        stepIndex: 0,
        soundEnabled: true,
        sealOpened: false,
        nicknameIndex: 0,
        candlesOut: new Set(),
        cakeCut: false,
        micStream: null,
        micRaf: null,
        currentSlide: 0,
        lanternCount: 0
    };

    /* =========================================================
       DOM REFERENCES
       ========================================================= */
    const cosmosCanvas = document.getElementById('cosmosCanvas');
    const cosmosCtx = cosmosCanvas.getContext('2d');
    const confettiCanvas = document.getElementById('confettiCanvas');
    const confettiCtx = confettiCanvas.getContext('2d');

    const progressFill = document.getElementById('progressFill');
    const stepBadge = document.getElementById('stepBadge');
    const chapterSections = document.querySelectorAll('.chapter');
    const soundToggle = document.getElementById('soundToggle');
    const confettiBurstBtn = document.getElementById('confettiBurstBtn');
    const toastEl = document.getElementById('toast');

    // Step 1: Envelope
    const envelopeCard = document.getElementById('envelopeCard');
    const openSealBtn = document.getElementById('openSealBtn');
    const introHint = document.getElementById('introHint');
    const enterDayBtn = document.getElementById('enterDayBtn');

    // Step 2: Skyworks
    const nicknameToggle = document.getElementById('nicknameToggle');
    const nicknameText = document.getElementById('nicknameText');
    const grandFireworksBtn = document.getElementById('grandFireworksBtn');
    const toCakeBtn = document.getElementById('toCakeBtn');

    // Step 3: Cake
    const cakeStatusBadge = document.getElementById('cakeStatusBadge');
    const cakeBody = document.getElementById('cakeBody');
    const candleButtons = document.querySelectorAll('.candle');
    const micBlowBtn = document.getElementById('micBlowBtn');
    const breathMeter = document.getElementById('breathMeter');
    const breathFill = document.getElementById('breathFill');
    const blowAllBtn = document.getElementById('blowAllBtn');
    const wishForm = document.getElementById('wishForm');
    const wishInput = document.getElementById('wishInput');
    const cutCakeBtn = document.getElementById('cutCakeBtn');
    const servedSlice = document.getElementById('servedSlice');
    const toGiftsBtn = document.getElementById('toGiftsBtn');

    // Step 4: Scratch Cards
    const revealAllScratchBtn = document.getElementById('revealAllScratchBtn');
    const toMomentsBtn = document.getElementById('toMomentsBtn');

    // Step 5: Spotlight / Moment Cards
    const momentViewport = document.getElementById('momentViewport');
    const prevMomentBtn = document.getElementById('prevMomentBtn');
    const nextMomentBtn = document.getElementById('nextMomentBtn');
    const momentDots = document.getElementById('momentDots');
    const toFinaleBtn = document.getElementById('toFinaleBtn');

    // Step 6: Finale
    const lanternForm = document.getElementById('lanternForm');
    const lanternTextInput = document.getElementById('lanternTextInput');
    const presetChips = document.querySelectorAll('.chip');
    const lanternCountEl = document.getElementById('lanternCount');
    const megaCelebrateBtn = document.getElementById('megaCelebrateBtn');
    const replayBtn = document.getElementById('replayBtn');

    /* =========================================================
       POPULATE ANSHIT'S PHOTO TARGETS
       ========================================================= */
    if (window.ANSHIT_PHOTO_DATA) {
        document.querySelectorAll('.anshit-photo-target').forEach((img) => {
            img.src = window.ANSHIT_PHOTO_DATA;
        });
    }

    /* =========================================================
       TOAST HELPER
       ========================================================= */
    let toastTimer = null;
    function showToast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('is-visible');
        }, 3000);
    }

    /* =========================================================
       SYNTHESIZED WEB AUDIO ENGINE
       ========================================================= */
    const SoundEngine = {
        ctx: null,
        melodyTimers: [],

        ensureContext() {
            if (!state.soundEnabled) return null;
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return null;
                this.ctx = new AudioCtx();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            return this.ctx;
        },

        playTone(freq, startOffset, duration, type = 'sine', peak = 0.12) {
            const ctx = this.ensureContext();
            if (!ctx) return;

            const now = ctx.currentTime + startOffset;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + duration + 0.03);
        },

        playChime() {
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((n, idx) => this.playTone(n, idx * 0.08, 0.48, 'triangle', 0.11));
        },

        playBlow() {
            const ctx = this.ensureContext();
            if (!ctx) return;
            const bufferSize = ctx.sampleRate * 0.18;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 900;

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.14, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            noise.start();
        },

        playFireworkPop() {
            const ctx = this.ensureContext();
            if (!ctx) return;
            this.playTone(130, 0, 0.18, 'sine', 0.1);
            this.playTone(620 + Math.random() * 260, 0.02, 0.14, 'triangle', 0.04);
        },

        stopMelody() {
            this.melodyTimers.forEach(clearTimeout);
            this.melodyTimers = [];
        },

        playHappyBirthday() {
            if (!state.soundEnabled) return;
            this.stopMelody();
            const song = [
                [261.63, 0.3], [261.63, 0.25], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
                [261.63, 0.3], [261.63, 0.25], [293.66, 0.5], [261.63, 0.5], [392.00, 0.5], [349.23, 0.9],
                [261.63, 0.3], [261.63, 0.25], [523.25, 0.5], [440.00, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.85],
                [466.16, 0.3], [466.16, 0.25], [440.00, 0.5], [349.23, 0.5], [392.00, 0.5], [349.23, 1.05]
            ];

            let offset = 0;
            song.forEach(([freq, dur]) => {
                const timer = setTimeout(() => {
                    if (!state.soundEnabled) return;
                    this.playTone(freq, 0, dur * 0.95, 'triangle', 0.11);
                    this.playTone(freq * 0.5, 0, dur * 0.8, 'sine', 0.05);
                }, offset * 1000);
                this.melodyTimers.push(timer);
                offset += dur;
            });
        }
    };

    soundToggle.addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        soundToggle.textContent = state.soundEnabled ? '🔊' : '🔇';
        soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
        if (!state.soundEnabled) {
            SoundEngine.stopMelody();
            showToast('Sound muted');
        } else {
            SoundEngine.playChime();
            showToast('Sound enabled');
        }
    });

    /* =========================================================
       COSMOS & CONFETTI CANVASES
       ========================================================= */
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars = [];
    const petals = [];
    const sparks = [];
    const fireworks = [];
    const shootingStars = [];
    const lanterns = [];
    const confetti = [];

    function resizeCanvases() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        [cosmosCanvas, confettiCanvas].forEach((canvas) => {
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
        });

        cosmosCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initAmbientSky() {
        stars.length = 0;
        petals.length = 0;

        const starCount = width < 600 ? 85 : 130;
        for (let i = 0; i < starCount; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 1.5 + 0.4,
                phase: Math.random() * Math.PI * 2,
                speed: 0.015 + Math.random() * 0.03,
                tint: Math.random() > 0.7 ? '#ffd166' : '#ffffff'
            });
        }

        const petalCount = width < 600 ? 16 : 24;
        for (let i = 0; i < petalCount; i++) {
            petals.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: 5 + Math.random() * 6,
                vy: 0.4 + Math.random() * 0.8,
                vx: (Math.random() - 0.5) * 0.5,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.03,
                color: Math.random() > 0.45 ? 'rgba(255, 110, 168, 0.42)' : 'rgba(255, 209, 102, 0.35)'
            });
        }
    }

    const PALETTE = ['#ffd166', '#ff4d8d', '#7bdff2', '#c77dff', '#ffffff', '#ff9ebb'];

    function launchFirework(targetX = width * (0.15 + Math.random() * 0.7), targetY = height * (0.14 + Math.random() * 0.38), forceHeart = false) {
        const startX = width * (0.2 + Math.random() * 0.6);
        const startY = height + 10;
        const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        fireworks.push({
            x: startX,
            y: startY,
            tx: targetX,
            ty: targetY,
            vx: (targetX - startX) / 26,
            vy: (targetY - startY) / 26,
            life: 26,
            color,
            heart: forceHeart || Math.random() < 0.28,
            exploded: false,
            particles: []
        });
    }

    function explodeFirework(fw) {
        fw.exploded = true;
        SoundEngine.playFireworkPop();

        if (fw.heart) {
            const total = 60;
            for (let i = 0; i < total; i++) {
                const t = (i / total) * Math.PI * 2;
                const hx = 16 * Math.pow(Math.sin(t), 3);
                const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                fw.particles.push({
                    x: fw.x,
                    y: fw.y,
                    vx: hx * 0.22,
                    vy: hy * 0.22,
                    alpha: 1,
                    decay: 0.016 + Math.random() * 0.008,
                    size: 2.2,
                    color: '#ff6ba8'
                });
            }
        } else {
            const count = 56;
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 1.5 + Math.random() * 4.4;
                fw.particles.push({
                    x: fw.x,
                    y: fw.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    alpha: 1,
                    decay: 0.015 + Math.random() * 0.01,
                    size: 1.8 + Math.random() * 1.8,
                    color: Math.random() > 0.25 ? fw.color : '#ffffff'
                });
            }
        }
    }

    function launchFireworksVolley(count = 7) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                launchFirework(undefined, undefined, i % 3 === 0);
            }, i * 240);
        }
    }

    function launchShootingStar(wishText) {
        shootingStars.push({
            x: -40,
            y: height * (0.16 + Math.random() * 0.22),
            vx: 10,
            vy: 2.5,
            text: wishText
        });
    }

    function launchLantern(text) {
        lanterns.push({
            x: width * (0.16 + Math.random() * 0.68),
            y: height + 30,
            vy: -(0.85 + Math.random() * 0.6),
            swayPhase: Math.random() * Math.PI * 2,
            scale: 0.85 + Math.random() * 0.3,
            text
        });
    }

    function burstConfetti(originX = width / 2, originY = height / 2, count = 70) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 7.5;
            confetti.push({
                x: originX,
                y: originY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 3.5,
                w: 6 + Math.random() * 5,
                h: 4 + Math.random() * 7,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.24,
                color: PALETTE[Math.floor(Math.random() * PALETTE.length)]
            });
        }
    }

    function renderLoop() {
        cosmosCtx.clearRect(0, 0, width, height);

        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.phase += s.speed;
            cosmosCtx.globalAlpha = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(s.phase));
            cosmosCtx.fillStyle = s.tint;
            cosmosCtx.beginPath();
            cosmosCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            cosmosCtx.fill();
        }
        cosmosCtx.globalAlpha = 1;

        for (let i = 0; i < petals.length; i++) {
            const p = petals[i];
            p.y += p.vy;
            p.x += p.vx + Math.sin(p.y * 0.018) * 0.35;
            p.rot += p.vRot;
            if (p.y > height + 20) {
                p.y = -15;
                p.x = Math.random() * width;
            }
            cosmosCtx.save();
            cosmosCtx.translate(p.x, p.y);
            cosmosCtx.rotate(p.rot);
            cosmosCtx.fillStyle = p.color;
            cosmosCtx.beginPath();
            cosmosCtx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
            cosmosCtx.fill();
            cosmosCtx.restore();
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.alpha -= 0.032;
            if (sp.alpha <= 0) {
                sparks.splice(i, 1);
                continue;
            }
            cosmosCtx.globalAlpha = sp.alpha;
            cosmosCtx.fillStyle = sp.color;
            cosmosCtx.beginPath();
            cosmosCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
            cosmosCtx.fill();
        }
        cosmosCtx.globalAlpha = 1;

        for (let i = fireworks.length - 1; i >= 0; i--) {
            const fw = fireworks[i];
            if (!fw.exploded) {
                fw.x += fw.vx;
                fw.y += fw.vy;
                fw.life -= 1;
                cosmosCtx.fillStyle = fw.color;
                cosmosCtx.beginPath();
                cosmosCtx.arc(fw.x, fw.y, 2.8, 0, Math.PI * 2);
                cosmosCtx.fill();
                if (fw.life <= 0) explodeFirework(fw);
            } else {
                for (let j = fw.particles.length - 1; j >= 0; j--) {
                    const pt = fw.particles[j];
                    pt.vy += 0.055;
                    pt.vx *= 0.97;
                    pt.vy *= 0.97;
                    pt.x += pt.vx;
                    pt.y += pt.vy;
                    pt.alpha -= pt.decay;
                    if (pt.alpha <= 0) {
                        fw.particles.splice(j, 1);
                        continue;
                    }
                    cosmosCtx.globalAlpha = pt.alpha;
                    cosmosCtx.fillStyle = pt.color;
                    cosmosCtx.beginPath();
                    cosmosCtx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
                    cosmosCtx.fill();
                }
                cosmosCtx.globalAlpha = 1;
                if (fw.particles.length === 0) fireworks.splice(i, 1);
            }
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            st.x += st.vx;
            st.y += st.vy;
            if (st.x > width + 180) {
                shootingStars.splice(i, 1);
                continue;
            }
            const grad = cosmosCtx.createLinearGradient(st.x - 90, st.y - 22, st.x, st.y);
            grad.addColorStop(0, 'rgba(255, 209, 102, 0)');
            grad.addColorStop(1, 'rgba(255, 238, 175, 0.95)');
            cosmosCtx.strokeStyle = grad;
            cosmosCtx.lineWidth = 3;
            cosmosCtx.beginPath();
            cosmosCtx.moveTo(st.x - 90, st.y - 22);
            cosmosCtx.lineTo(st.x, st.y);
            cosmosCtx.stroke();

            cosmosCtx.fillStyle = '#ffffff';
            cosmosCtx.beginPath();
            cosmosCtx.arc(st.x, st.y, 4, 0, Math.PI * 2);
            cosmosCtx.fill();

            if (st.text) {
                cosmosCtx.font = '600 13px "Plus Jakarta Sans", sans-serif';
                cosmosCtx.fillStyle = '#ffe7a8';
                cosmosCtx.fillText(st.text, st.x - 20, st.y - 12);
            }
        }

        for (let i = lanterns.length - 1; i >= 0; i--) {
            const ln = lanterns[i];
            ln.y += ln.vy;
            ln.swayPhase += 0.02;
            const drawX = ln.x + Math.sin(ln.swayPhase) * 14;
            if (ln.y < -100) {
                lanterns.splice(i, 1);
                continue;
            }
            cosmosCtx.save();
            cosmosCtx.translate(drawX, ln.y);
            cosmosCtx.scale(ln.scale, ln.scale);

            const glow = cosmosCtx.createRadialGradient(0, 0, 4, 0, 0, 40);
            glow.addColorStop(0, 'rgba(255, 214, 120, 0.72)');
            glow.addColorStop(1, 'rgba(255, 95, 109, 0)');
            cosmosCtx.fillStyle = glow;
            cosmosCtx.beginPath();
            cosmosCtx.arc(0, 0, 40, 0, Math.PI * 2);
            cosmosCtx.fill();

            const bodyGrad = cosmosCtx.createLinearGradient(0, -24, 0, 18);
            bodyGrad.addColorStop(0, '#ff8e53');
            bodyGrad.addColorStop(1, '#ffd166');
            cosmosCtx.fillStyle = bodyGrad;
            cosmosCtx.beginPath();
            cosmosCtx.moveTo(-14, -22);
            cosmosCtx.lineTo(14, -22);
            cosmosCtx.lineTo(10, 16);
            cosmosCtx.lineTo(-10, 16);
            cosmosCtx.closePath();
            cosmosCtx.fill();

            cosmosCtx.fillStyle = '#fff9d6';
            cosmosCtx.beginPath();
            cosmosCtx.arc(0, 12, 4, 0, Math.PI * 2);
            cosmosCtx.fill();

            if (ln.text) {
                cosmosCtx.font = '600 12px "Plus Jakarta Sans", sans-serif';
                cosmosCtx.textAlign = 'center';
                cosmosCtx.fillStyle = 'rgba(255, 240, 200, 0.92)';
                cosmosCtx.fillText(ln.text, 0, 34);
            }
            cosmosCtx.restore();
        }

        confettiCtx.clearRect(0, 0, width, height);
        for (let i = confetti.length - 1; i >= 0; i--) {
            const c = confetti[i];
            c.vy += 0.16;
            c.vx *= 0.985;
            c.x += c.vx;
            c.y += c.vy;
            c.rot += c.vRot;
            if (c.y > height + 30) {
                confetti.splice(i, 1);
                continue;
            }
            confettiCtx.save();
            confettiCtx.translate(c.x, c.y);
            confettiCtx.rotate(c.rot);
            confettiCtx.fillStyle = c.color;
            confettiCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            confettiCtx.restore();
        }

        requestAnimationFrame(renderLoop);
    }

    window.addEventListener('pointermove', (e) => {
        if (Math.random() > 0.45) return;
        sparks.push({
            x: e.clientX,
            y: e.clientY,
            vx: (Math.random() - 0.5) * 1.1,
            vy: (Math.random() - 0.5) * 1.1 - 0.3,
            r: 1 + Math.random() * 1.7,
            alpha: 0.72,
            color: Math.random() > 0.5 ? '#ffd166' : '#ff7eb6'
        });
    });

    document.addEventListener('click', (e) => {
        const currentName = STEPS[state.stepIndex];
        if (currentName !== 'celebrate' && currentName !== 'finale') return;
        if (e.target.closest('button, a, input, .glass-card, .step-hud, .portrait-halo')) return;
        launchFirework(e.clientX, e.clientY, Math.random() < 0.35);
    });

    confettiBurstBtn.addEventListener('click', () => {
        SoundEngine.playChime();
        burstConfetti(width * 0.5, height * 0.35, 75);
    });

    /* =========================================================
       STRICT STEP-BY-STEP PROGRESSION
       ========================================================= */
    function goToStep(index) {
        if (index < 0 || index >= STEPS.length) return;
        state.stepIndex = index;
        const stepName = STEPS[index];

        if (stepName !== 'cake') {
            stopMicBlow();
        }

        chapterSections.forEach((sec, idx) => {
            const isTarget = idx === index;
            sec.classList.toggle('is-active', isTarget);
            sec.setAttribute('aria-hidden', String(!isTarget));
        });

        stepBadge.textContent = `Step ${index + 1} of ${STEPS.length}`;
        progressFill.style.width = `${((index + 1) / STEPS.length) * 100}%`;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (stepName === 'celebrate') {
            launchFireworksVolley(5);
        } else if (stepName === 'gifts') {
            requestAnimationFrame(initScratchCanvases);
        } else if (stepName === 'finale' && state.lanternCount === 0) {
            setTimeout(() => releaseLanternWithText('Happy Birthday Anshit ✨'), 350);
        }
    }

    /* =========================================================
       STEP 1: ENVELOPE
       ========================================================= */
    function openEnvelope() {
        if (state.sealOpened) return;
        state.sealOpened = true;
        envelopeCard.classList.add('is-open');
        introHint.textContent = 'Invitation unwrapped! Tap below to begin ✨';
        enterDayBtn.classList.remove('is-hidden');

        SoundEngine.playChime();
        burstConfetti(width * 0.5, height * 0.45, 70);
    }

    openSealBtn.addEventListener('click', openEnvelope);
    enterDayBtn.addEventListener('click', () => {
        SoundEngine.playChime();
        goToStep(1);
    });

    /* =========================================================
       STEP 2: SKYWORKS
       ========================================================= */
    nicknameToggle.addEventListener('click', () => {
        state.nicknameIndex = (state.nicknameIndex + 1) % NICKNAMES.length;
        nicknameText.textContent = NICKNAMES[state.nicknameIndex];
        SoundEngine.playTone(720, 0, 0.14, 'triangle', 0.08);
    });

    grandFireworksBtn.addEventListener('click', () => {
        launchFireworksVolley(8);
        burstConfetti(width * 0.5, height * 0.3, 55);
    });

    toCakeBtn.addEventListener('click', () => goToStep(2));

    /* =========================================================
       STEP 3: INTERACTIVE CAKE, MIC BLOW & SLICING
       ========================================================= */
    function extinguishCandle(btn) {
        const idx = btn.dataset.candle;
        if (state.candlesOut.has(idx)) return;
        state.candlesOut.add(idx);
        btn.classList.remove('is-blowing');
        btn.classList.add('is-out');
        SoundEngine.playBlow();

        if (state.candlesOut.size === candleButtons.length) {
            onAllCandlesOut();
        }
    }

    function onAllCandlesOut() {
        stopMicBlow();
        cakeStatusBadge.textContent = 'Make a wish & tap Cut the Cake!';
        blowAllBtn.classList.add('is-hidden');
        micBlowBtn.classList.add('is-hidden');
        wishForm.classList.remove('is-hidden');
        cutCakeBtn.classList.remove('is-hidden');
        cakeBody.classList.add('is-cuttable');
        burstConfetti(width * 0.5, height * 0.42, 45);
        showToast('All candles out! Make a wish & cut the cake!');
    }

    candleButtons.forEach((btn) => {
        btn.addEventListener('click', () => extinguishCandle(btn));
    });

    blowAllBtn.addEventListener('click', () => {
        const remaining = Array.from(candleButtons).filter((b) => !state.candlesOut.has(b.dataset.candle));
        remaining.forEach((btn, i) => {
            setTimeout(() => extinguishCandle(btn), i * 130);
        });
    });

    async function toggleMicBlow() {
        if (state.micStream) {
            stopMicBlow();
            return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showToast('Microphone not supported here—tap the candles instead!');
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            state.micStream = stream;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioCtx();
            const src = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            src.connect(analyser);

            const data = new Uint8Array(analyser.frequencyBinCount);
            micBlowBtn.classList.add('is-recording');
            micBlowBtn.innerHTML = '<span>🎙️ Listening... (Blow!)</span>';
            breathMeter.classList.remove('is-hidden');

            let blowFrames = 0;
            const detect = () => {
                if (!state.micStream) return;
                analyser.getByteFrequencyData(data);
                let sum = 0;
                for (let i = 0; i < data.length; i++) sum += data[i];
                const avg = sum / data.length;
                const pct = Math.min(100, Math.round((avg / 75) * 100));
                breathFill.style.width = `${pct}%`;

                const lit = Array.from(candleButtons).filter((b) => !state.candlesOut.has(b.dataset.candle));
                if (avg > 28) {
                    lit.forEach((b) => b.classList.add('is-blowing'));
                    blowFrames++;
                    if (blowFrames % 6 === 0 && lit.length > 0) {
                        extinguishCandle(lit[0]);
                    }
                } else {
                    lit.forEach((b) => b.classList.remove('is-blowing'));
                }
                state.micRaf = requestAnimationFrame(detect);
            };
            detect();
        } catch {
            showToast('Mic access denied—tap the candles or "Blow All Candles"!');
        }
    }

    function stopMicBlow() {
        if (state.micRaf) {
            cancelAnimationFrame(state.micRaf);
            state.micRaf = null;
        }
        if (state.micStream) {
            state.micStream.getTracks().forEach((t) => t.stop());
            state.micStream = null;
        }
        micBlowBtn.classList.remove('is-recording');
        micBlowBtn.innerHTML = '<span>🎙️ Blow via Mic</span>';
        breathMeter.classList.add('is-hidden');
        breathFill.style.width = '0%';
    }

    micBlowBtn.addEventListener('click', toggleMicBlow);

    wishForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = wishInput.value.trim() || 'A year full of magic ✨';
        launchShootingStar(text);
        SoundEngine.playChime();
        wishInput.value = '';
        showToast('Wish launched into the stars!');
    });

    function performCakeCut() {
        if (state.candlesOut.size < candleButtons.length || state.cakeCut) return;
        state.cakeCut = true;
        cakeBody.classList.remove('is-cuttable');
        cakeBody.classList.add('is-cut');
        servedSlice.classList.remove('is-hidden');
        cutCakeBtn.classList.add('is-hidden');
        toGiftsBtn.classList.remove('is-hidden');
        cakeStatusBadge.textContent = 'Cake cut! Happy Birthday, Anshit! 🎉';

        burstConfetti(width * 0.5, height * 0.5, 90);
        launchFireworksVolley(4);
        SoundEngine.playHappyBirthday();
    }

    cutCakeBtn.addEventListener('click', performCakeCut);
    cakeBody.addEventListener('click', (e) => {
        if (e.target.closest('.candle')) return;
        performCakeCut();
    });

    toGiftsBtn.addEventListener('click', () => goToStep(3));

    /* =========================================================
       STEP 4: SCRATCH CARDS
       ========================================================= */
    function paintFoil(canvas) {
        const rect = canvas.parentElement.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        canvas.width = Math.floor(rect.width);
        canvas.height = Math.floor(rect.height);
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, '#ffd166');
        grad.addColorStop(0.45, '#f4a261');
        grad.addColorStop(0.7, '#ffe7a8');
        grad.addColorStop(1, '#e76f51');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 8;
        for (let x = -canvas.height; x < canvas.width + canvas.height; x += 28) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + canvas.height, canvas.height);
            ctx.stroke();
        }

        ctx.fillStyle = '#2d1200';
        ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨ SCRATCH TO REVEAL ✨', canvas.width / 2, canvas.height / 2 - 4);
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Swipe with finger or mouse', canvas.width / 2, canvas.height / 2 + 18);
    }

    function checkScratchReveal(card, canvas) {
        if (card.classList.contains('is-revealed')) return;
        const ctx = canvas.getContext('2d');
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let cleared = 0;
        let sampled = 0;
        for (let i = 3; i < pixels.length; i += 32) {
            sampled++;
            if (pixels[i] === 0) cleared++;
        }
        if (sampled > 0 && cleared / sampled > 0.4) {
            revealScratchCard(card);
        }
    }

    function revealScratchCard(card) {
        if (card.classList.contains('is-revealed')) return;
        card.classList.add('is-revealed');
        SoundEngine.playChime();
        const rect = card.getBoundingClientRect();
        burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 32);
    }

    function initScratchCanvases() {
        document.querySelectorAll('.scratch-canvas').forEach((canvas) => {
            const card = canvas.closest('.scratch-card');
            if (card.classList.contains('is-revealed') || canvas.dataset.ready === '1') return;

            paintFoil(canvas);
            if (canvas.width === 0) return;
            canvas.dataset.ready = '1';

            let drawing = false;
            const scratchAt = (clientX, clientY) => {
                const rect = canvas.getBoundingClientRect();
                const x = clientX - rect.left;
                const y = clientY - rect.top;
                const ctx = canvas.getContext('2d');
                ctx.globalCompositeOperation = 'destination-out';
                ctx.beginPath();
                ctx.arc(x, y, 24, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
            };

            canvas.addEventListener('pointerdown', (e) => {
                drawing = true;
                canvas.setPointerCapture(e.pointerId);
                scratchAt(e.clientX, e.clientY);
            });
            canvas.addEventListener('pointermove', (e) => {
                if (!drawing) return;
                scratchAt(e.clientX, e.clientY);
                if (Math.random() < 0.25) checkScratchReveal(card, canvas);
            });
            const endDraw = () => {
                if (!drawing) return;
                drawing = false;
                checkScratchReveal(card, canvas);
            };
            canvas.addEventListener('pointerup', endDraw);
            canvas.addEventListener('pointercancel', endDraw);
        });
    }

    revealAllScratchBtn.addEventListener('click', () => {
        document.querySelectorAll('.scratch-card').forEach((card, i) => {
            setTimeout(() => revealScratchCard(card), i * 160);
        });
    });

    toMomentsBtn.addEventListener('click', () => goToStep(4));

    /* =========================================================
       STEP 5: SPOTLIGHT & MOMENT CARDS
       ========================================================= */
    function setSlide(index) {
        const slides = momentViewport.querySelectorAll('.moment-slide');
        const dots = momentDots.querySelectorAll('.dot');
        if (slides.length === 0) return;

        state.currentSlide = (index + slides.length) % slides.length;
        slides.forEach((s, idx) => s.classList.toggle('is-active', idx === state.currentSlide));
        dots.forEach((d, idx) => d.classList.toggle('is-active', idx === state.currentSlide));
    }

    prevMomentBtn.addEventListener('click', () => setSlide(state.currentSlide - 1));
    nextMomentBtn.addEventListener('click', () => setSlide(state.currentSlide + 1));
    momentDots.addEventListener('click', (e) => {
        const dot = e.target.closest('.dot');
        if (dot) setSlide(Number(dot.dataset.slide));
    });

    let touchStartX = 0;
    momentViewport.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });
    momentViewport.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) {
            setSlide(state.currentSlide + (dx < 0 ? 1 : -1));
        }
    }, { passive: true });

    toFinaleBtn.addEventListener('click', () => goToStep(5));

    /* =========================================================
       STEP 6: LANTERNS & REPLAY
       ========================================================= */
    function releaseLanternWithText(text) {
        launchLantern(text);
        state.lanternCount += 1;
        lanternCountEl.textContent = String(state.lanternCount);
        SoundEngine.playTone(587.33, 0, 0.32, 'sine', 0.08);
    }

    lanternForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const wish = lanternTextInput.value.trim() || 'Happy Birthday Anshit ✨';
        releaseLanternWithText(wish);
        lanternTextInput.value = '';
        showToast('Lantern released into the sky!');
    });

    presetChips.forEach((chip) => {
        chip.addEventListener('click', () => {
            releaseLanternWithText(chip.dataset.wish);
        });
    });

    megaCelebrateBtn.addEventListener('click', () => {
        launchFireworksVolley(10);
        burstConfetti(width * 0.5, height * 0.35, 100);
        SoundEngine.playHappyBirthday();
        ['Happy Birthday!', 'Stay Legendary ✨', 'Best Year Ahead 🚀'].forEach((msg, i) => {
            setTimeout(() => releaseLanternWithText(msg), i * 350);
        });
    });

    replayBtn.addEventListener('click', () => {
        SoundEngine.stopMelody();
        state.sealOpened = false;
        envelopeCard.classList.remove('is-open');
        introHint.textContent = 'Tap the golden wax seal to unwrap';
        enterDayBtn.classList.add('is-hidden');

        state.candlesOut.clear();
        state.cakeCut = false;
        candleButtons.forEach((b) => b.classList.remove('is-out', 'is-blowing'));
        cakeBody.classList.remove('is-cut', 'is-cuttable');
        servedSlice.classList.add('is-hidden');
        cakeStatusBadge.textContent = 'Tap all 5 candles (or blow via mic)';
        blowAllBtn.classList.remove('is-hidden');
        micBlowBtn.classList.remove('is-hidden');
        wishForm.classList.add('is-hidden');
        cutCakeBtn.classList.add('is-hidden');
        toGiftsBtn.classList.add('is-hidden');

        document.querySelectorAll('.scratch-card').forEach((card) => {
            card.classList.remove('is-revealed');
            const canvas = card.querySelector('.scratch-canvas');
            delete canvas.dataset.ready;
        });

        setSlide(0);
        goToStep(0);
    });

    /* =========================================================
       INIT
       ========================================================= */
    window.addEventListener('resize', () => {
        resizeCanvases();
        if (STEPS[state.stepIndex] === 'gifts') {
            initScratchCanvases();
        }
    });

    resizeCanvases();
    initAmbientSky();
    renderLoop();
    goToStep(0);
})();
