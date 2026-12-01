(function () {
    // ---------- Settings ----------
    const GIF_SRC   = 'assets/jumpscare.gif';
    const SHOW_MS   = 2200;   // how long the scare stays on screen
    const REVEAL_AT = 1700;   // ms from click until the gif appears (the "lag" period)
    const LOUDNESS  = 1.0;    // 0 - 1 (master volume of the bangs)
    const TRIGGERS  = '.jumpscare-trigger a';   // links that set it off
    // ------------------------------

    const overlay = document.getElementById('jumpscare');
    const lag     = document.getElementById('lag-overlay');
    if (!overlay || !lag) return;

    const img   = overlay.querySelector('img');
    const links = document.querySelectorAll(TRIGGERS);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let busy = false;

    // Freeze the page for a moment so it feels like the browser is lagging
    function freeze(ms) {
        const end = performance.now() + ms;
        while (performance.now() < end) { /* block main thread */ }
    }

    function distortionCurve(amount) {
        const n = 44100, curve = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            const x = (i * 2) / n - 1;
            curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
        }
        return curve;
    }

    function bang(ctx, out, when, power) {
        // Noise crack
        const len = Math.floor(ctx.sampleRate * 0.35);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1800;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(power, when);
        ng.gain.exponentialRampToValueAtTime(0.001, when + 0.3);
        noise.connect(lp); lp.connect(ng); ng.connect(out);
        noise.start(when);

        // Low thump
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, when);
        osc.frequency.exponentialRampToValueAtTime(35, when + 0.25);
        const og = ctx.createGain();
        og.gain.setValueAtTime(power * 1.2, when);
        og.gain.exponentialRampToValueAtTime(0.001, when + 0.35);
        osc.connect(og); og.connect(out);
        osc.start(when); osc.stop(when + 0.4);
    }

    function playBangs(ctx) {
        const master = ctx.createGain();
        master.gain.value = LOUDNESS;
        const shaper = ctx.createWaveShaper();
        shaper.curve = distortionCurve(60);
        shaper.oversample = '4x';
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.ratio.value = 12;
        master.connect(shaper); shaper.connect(comp); comp.connect(ctx.destination);

        const t0 = ctx.currentTime + 0.02;
        // [offset in seconds, power]
        [[0, 1], [0.18, 0.8], [0.5, 1], [0.62, 0.9], [1.0, 1], [1.12, 0.8],
         [1.25, 0.9], [1.6, 1], [1.75, 0.9], [1.9, 1]].forEach(function (b) {
            bang(ctx, master, t0 + b[0], b[1]);
        });
    }

    function run(url) {
        if (busy) return;
        busy = true;

        // The audio context must be created inside the click so the browser allows sound
        let ctx = null;
        try {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            ctx.resume();
        } catch (e) { /* no audio available */ }

        // Phase 1: fake lag (spinner + real main-thread freezes). The gif loads quietly meanwhile.
        lag.classList.add('active');
        img.src = GIF_SRC + '?t=' + Date.now();   // fresh src so the gif always starts from frame 1

        if (!reduceMotion) {
            setTimeout(function () { freeze(350); }, 250);
            setTimeout(function () { freeze(500); }, 900);
            setTimeout(function () { freeze(200); }, 1400);
        }

        // Phase 2: scare
        setTimeout(function () {
            lag.classList.remove('active');
            overlay.classList.add('active');
            if (ctx) playBangs(ctx);

            // Phase 3: finish and open the link
            setTimeout(function () {
                overlay.classList.remove('active');
                if (ctx) ctx.close();
                busy = false;
                const w = window.open(url, '_blank', 'noopener,noreferrer');
                if (!w) window.location.href = url;   // popup blocked -> open in the same tab
            }, SHOW_MS);
        }, reduceMotion ? 400 : REVEAL_AT);
    }

    links.forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            run(link.href);
        });
    });
})();
