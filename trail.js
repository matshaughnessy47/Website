/* Cartographic dashed cursor trail (mouse devices only) */
(function () {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [];
    var LIFE = 750;
    var raf = null;

    function resize() {
        cv.width = innerWidth * dpr;
        cv.height = innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    addEventListener('resize', resize);

    addEventListener('mousemove', function (e) {
        var last = pts[pts.length - 1];
        if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) > 4) {
            pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        }
        if (!raf) raf = requestAnimationFrame(draw);
    }, { passive: true });

    function draw(now) {
        raf = null;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        while (pts.length && now - pts[0].t > LIFE) pts.shift();
        if (pts.length < 2) return;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash([7, 6]);
        for (var i = 1; i < pts.length; i++) {
            var a = pts[i - 1], b = pts[i];
            var age = 1 - (now - b.t) / LIFE;
            ctx.globalAlpha = Math.max(0, age) * 0.75;
            ctx.strokeStyle = '#6B3E26';
            ctx.lineWidth = 1.6;
            ctx.lineDashOffset = -i * 4;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        var h = pts[pts.length - 1];
        ctx.globalAlpha = Math.max(0, 1 - (now - h.t) / LIFE) * 0.8;
        ctx.fillStyle = '#B5532A';
        ctx.beginPath();
        ctx.arc(h.x, h.y, 2.6, 0, 6.283);
        ctx.fill();
        ctx.globalAlpha = 1;
        raf = requestAnimationFrame(draw);
    }
})();
