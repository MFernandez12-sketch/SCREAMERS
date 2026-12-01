(function () {
    // ---------- Settings ----------
    const FORM_SELECTOR = 'form[method="post"]';   // the contact form
    const POPUP_MS      = 3800;   // how long the pop-up text stays
    const TIMEOUT_MS    = 8000;   // no reply from the server by then = failed
    const VOLUME        = 0.6;    // 0 - 1
    // ------------------------------

    const form = document.querySelector(FORM_SELECTOR);
    if (!form) return;

    let popup = null;
    let hideTimer = null;
    let sending = false;

    function getPopup() {
        if (popup) return popup;
        popup = document.createElement('div');
        popup.id = 'send-fail-popup';
        popup.setAttribute('role', 'alert');
        popup.innerHTML = '<strong></strong><span></span>';
        popup.addEventListener('click', hidePopup);
        document.body.appendChild(popup);
        return popup;
    }

    function showPopup(title, text, ok) {
        const p = getPopup();
        p.querySelector('strong').textContent = title;
        p.querySelector('span').textContent = text;
        p.classList.toggle('ok', !!ok);
        p.classList.remove('show');
        void p.offsetWidth;            // restart the animation if it is already showing
        p.classList.add('show');
        clearTimeout(hideTimer);
        hideTimer = setTimeout(hidePopup, POPUP_MS);
    }

    function hidePopup() {
        if (popup) popup.classList.remove('show');
    }

    // Short synthesized scream (about 0.9 seconds), no audio file needed
    function scream(ctx) {
        const now = ctx.currentTime;
        const dur = 0.9;

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(VOLUME, now + 0.03);
        master.gain.setValueAtTime(VOLUME, now + 0.5);
        master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        master.connect(ctx.destination);

        const shaper = ctx.createWaveShaper();
        const curve = new Float32Array(1024);
        for (let i = 0; i < curve.length; i++) {
            curve[i] = Math.tanh((i / 512 - 1) * 4);
        }
        shaper.curve = curve;
        shaper.connect(master);

        const pre = ctx.createGain();
        pre.gain.value = 0.5;
        pre.connect(shaper);

        // Voice: two detuned saw waves rising fast, then sagging, with vibrato
        const voice = ctx.createGain();
        [[850, 5], [2300, 7]].forEach(function (f) {       // vocal formants
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = f[0];
            bp.Q.value = f[1];
            voice.connect(bp);
            bp.connect(pre);
        });
        [1, 1.015].forEach(function (detune) {
            const osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(420 * detune, now);
            osc.frequency.linearRampToValueAtTime(1150 * detune, now + 0.18);
            osc.frequency.linearRampToValueAtTime(760 * detune, now + dur);

            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.frequency.value = 28;
            lfoGain.gain.value = 40;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);

            osc.connect(voice);
            osc.start(now); osc.stop(now + dur);
            lfo.start(now); lfo.stop(now + dur);
        });

        // Breathy rasp
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2500;
        const ng = ctx.createGain();
        ng.gain.value = 0.12;
        noise.connect(hp); hp.connect(ng); ng.connect(pre);
        noise.start(now);
    }

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (sending) return;
        sending = true;

        // Create the audio context inside the click so the browser allows sound later
        let ctx = null;
        try {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            ctx.resume();
        } catch (err) { /* no audio available */ }

        const controller = new AbortController();
        const timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);

        try {
            const res = await fetch(form.action, {
                method: (form.method || 'post').toUpperCase(),
                body: new FormData(form),
                signal: controller.signal
            });
            if (!res.ok) throw new Error('Server replied ' + res.status);

            form.reset();
            showPopup('Message sent', 'Thanks for reaching out.', true);
            if (ctx) ctx.close();
        } catch (err) {
            if (ctx) {
                scream(ctx);
                setTimeout(function () { ctx.close(); }, 1500);
            }
            showPopup('Message failed to send', 'Something in the dark swallowed it. Try again.', false);
        } finally {
            clearTimeout(timer);
            sending = false;
        }
    });
})();
