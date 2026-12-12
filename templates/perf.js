/*
 * Social Empires - adaptive quality loader.
 * Picks a Flash/Ruffle render quality from the PC's specs plus a short live
 * frame-rate probe, so weak PCs get fast settings and strong PCs keep full quality.
 * Manual override: ?quality=low|medium|high  (saved), or ?quality=auto to reset.
 */
(function () {
    var KEY = "se_quality";
    var TIERS = ["low", "medium", "high"];

    function gpuName() {
        try {
            var c = document.createElement("canvas");
            var gl = c.getContext("webgl") || c.getContext("experimental-webgl");
            if (!gl) return "none";
            var ext = gl.getExtension("WEBGL_debug_renderer_info");
            return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
        } catch (e) { return "unknown"; }
    }

    function specScore() {
        var s = 0, why = [];
        var cores = navigator.hardwareConcurrency || 4;
        var mem = navigator.deviceMemory || 4;
        var gpu = gpuName();
        if (cores <= 2) { s -= 2; why.push(cores + " cores"); }
        else if (cores >= 8) { s += 1; }
        if (mem <= 2) { s -= 2; why.push(mem + "GB RAM"); }
        else if (mem >= 8) { s += 1; }
        if (/swiftshader|llvmpipe|software|basic render|none/i.test(gpu)) { s -= 3; why.push("no GPU accel"); }
        else if (/intel.*(hd|uhd|iris)|mali|adreno|vega 3|vega 8/i.test(gpu)) { s -= 1; why.push("integrated GPU"); }
        else if (/nvidia|geforce|radeon rx|radeon pro|rtx|gtx/i.test(gpu)) { s += 1; }
        return { score: s, cores: cores, mem: mem, gpu: gpu, why: why };
    }

    // Measure real frame rate for ~600ms, then call back with fps.
    function probeFps(done) {
        var frames = 0, start = null;
        function tick(t) {
            if (start === null) start = t;
            frames++;
            if (t - start < 600) requestAnimationFrame(tick);
            else done(frames / ((t - start) / 1000));
        }
        requestAnimationFrame(tick);
    }

    function pick(info, fps) {
        var s = info.score;
        if (fps && fps < 30) s -= 3;
        else if (fps && fps < 50) s -= 1;
        return s <= -1 ? "low" : (s <= 1 ? "medium" : "high");
    }

    function saved() {
        var q = null;
        try {
            var m = /[?&]quality=(\w+)/.exec(location.search);
            if (m) {
                if (m[1] === "auto") localStorage.removeItem(KEY);
                else if (TIERS.indexOf(m[1]) >= 0) localStorage.setItem(KEY, m[1]);
            }
            q = localStorage.getItem(KEY);
        } catch (e) {}
        return TIERS.indexOf(q) >= 0 ? q : null;
    }

    function resolve(cb) {
        var forced = saved();
        var info = specScore();
        if (forced) return cb(forced, info, "manual");
        probeFps(function (fps) { cb(pick(info, fps), info, "auto (" + Math.round(fps) + " fps probe)"); });
    }

    function badge(host, q, info, mode) {
        var d = document.createElement("div");
        d.style.cssText = "font:11px tahoma,verdana,sans-serif;color:#444;margin:4px 0;";
        d.innerHTML = "Graphics: <b>" + q + "</b> - " + mode + " - " + info.cores + " cores, " + info.mem +
            "GB, " + info.gpu.replace(/[<>&]/g, "") +
            " &nbsp;[<a href='?quality=low'>low</a> | <a href='?quality=medium'>medium</a> | " +
            "<a href='?quality=high'>high</a> | <a href='?quality=auto'>auto</a>]";
        host.parentNode.insertBefore(d, host);
    }

    window.SEPerf = {
        // Flash Player / Flash browser: markup holds the <embed> with __QUALITY__ placeholder.
        mountFlash: function (host, markup) {
            resolve(function (q, info, mode) {
                host.innerHTML = markup.replace(/__QUALITY__/g, q);
                badge(host, q, info, mode);
            });
        },
        // Ruffle: calls cb(extraLoadOptions) to merge into player.load().
        ruffleOptions: function (host, cb) {
            resolve(function (q, info, mode) {
                badge(host, q, info, mode);
                cb({
                    quality: q,
                    preferredRenderer: q === "low" ? "webgl" : undefined,
                    warnOnUnsupportedContent: false
                });
            });
        }
    };
})();
