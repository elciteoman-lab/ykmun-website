(() => {
    'use strict';

    // The MUN opens on this date, at 09:00 local time. Change this one line to
    // move the countdown; everything else derives from it.
    const TARGET = new Date('2027-01-15T09:00:00+03:00');
    const DAY_MS = 86400000;

    const slots = Array.from(document.querySelectorAll('.window'));
    const live = document.getElementById('countdown-text');

    let lastText = '';
    let lastLang = '';

    function midnight(date) {
        const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
        const value = type => Number(parts.find(p => p.type === type).value);
        return Date.UTC(value('year'), value('month') - 1, value('day'));
    }

    function daysLeft(now) {
        // Calendar days between today and the opening day, so the figure steps
        // over at local midnight rather than drifting by 24h blocks (DST).
        return Math.round((midnight(TARGET) - midnight(now)) / DAY_MS);
    }

    function render(now) {
        const days = daysLeft(now);
        const isTr = (document.documentElement.lang || '').startsWith('tr');

        if (now >= TARGET) {
            slots.forEach((slot) => {
                slot.textContent = '0';
            });
            if (lastText !== 'done' || lastLang !== isTr) {
                lastText = 'done';
                lastLang = isTr;
                live.textContent = isTr ? 'YKMUN başladı.' : 'YKMUN has begun.';
            }
            return;
        }

        const text = String(Math.max(0, days));
        if (text === lastText && lastLang === isTr) return;
        lastText = text;
        lastLang = isTr;

        // The plate has three painted cards, so the day count is zero-padded to
        // three digits. A count above 999 would overflow the windows and needs
        // revisiting then, not now.
        const padded = text.padStart(3, '0');
        slots.forEach((slot, i) => {
            slot.textContent = padded[i];
        });

        live.textContent = isTr
            ? (days + ' gün kaldı.')
            : (days + (days === 1 ? ' day left.' : ' days left.'));
    }

    function tick() {
        render(new Date());
        // Re-check on the next minute: the figure only changes at midnight, but
        // this keeps the page correct after a sleep or a clock change.
        setTimeout(tick, 60000 - (Date.now() % 60000));
    }

    window.addEventListener('ykmun:lang', () => {
        lastText = '';
        lastLang = '';
        render(new Date());
    });

    tick();
})();