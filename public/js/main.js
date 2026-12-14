(function () {
  "use strict";

  var esc = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ---------- device drawings ---------- */
  function phone(p) {
    var screen = p.image
      ? '<div class="scr shot"><img src="' + esc(p.image) + '" alt="" loading="lazy"></div>'
      : '<div class="scr"><div class="hd" style="background:' + p.c1 + '"></div><div class="hb" style="background:linear-gradient(135deg,' + p.c1 + "," + p.c2 + ')"></div>' +
        '<div class="row"><i style="background:' + p.c2 + '"></i><s></s></div><div class="row"><i style="background:' + p.c1 + '"></i><s></s></div>' +
        '<div class="row"><i style="background:' + p.c2 + '"></i><s></s></div><div class="btn" style="background:' + p.c1 + '"></div></div>';
    return '<div class="phone"><span class="notch"></span>' + screen + "</div>";
  }
  function web(p) {
    var screen = p.image
      ? '<div class="scr shot"><img src="' + esc(p.image) + '" alt="" loading="lazy"></div>'
      : '<div class="scr"><div class="nv"><b style="background:' + p.c1 + '"></b><span><i></i><i></i><i></i></span></div>' +
        '<div class="big" style="background:linear-gradient(120deg,' + p.c1 + "," + p.c2 + ')"><i></i><i></i></div><div class="tiles"><i></i><i></i><i></i></div></div>';
    return '<div class="webf"><div class="wb"><i></i><i></i><i></i></div>' + screen + "</div>";
  }

  /* ---------- hero devices (decorative, independent of the project list) ---------- */
  var stage = document.getElementById("stage");
  if (stage) {
    stage.innerHTML = web({ c1: "#1d3a5f", c2: "#e8b04a" }) + phone({ c1: "#7a4b2a", c2: "#d99a5b" });
    stage.insertAdjacentHTML("beforeend", '<img class="hero-jet" src="img/f15.webp" alt="" width="1000" height="573">');
  }

  /* ---------- projects ---------- */
  var projects = window.JETFIRE_PROJECTS || [];
  var grid = document.getElementById("work-grid");
  if (grid) {
    grid.innerHTML = projects.map(function (p) {
      var c1 = p.c1 || "#1d3a5f";
      var tags = (p.sample ? '<span class="smp">Sample</span>' : "") +
        '<span>' + (p.type === "app" ? "App" : "Website") + (p.label ? " · " + esc(p.label) : "") + "</span>" +
        (p.result ? '<span class="res">' + esc(p.result) + "</span>" : "");
      var title = p.url
        ? (/^https?:/.test(p.url)
          ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.name) + " ↗</a>"
          : '<a href="' + esc(p.url) + '">' + esc(p.name) + " →</a>")
        : esc(p.name);
      return '<article class="card" data-type="' + (p.type === "app" ? "app" : "web") + '">' +
        '<div class="vis" style="background:radial-gradient(circle at 50% 115%,' + c1 + 'aa,transparent 65%),#0b1220">' +
        (p.type === "app" ? phone(p) : web(p)) + "</div>" +
        '<div class="meta"><div class="tagrow">' + tags + "</div><h3>" + title + "</h3><p>" + esc(p.blurb) + "</p></div></article>";
    }).join("");
    var note = document.getElementById("sample-note");
    if (note) note.hidden = !projects.some(function (p) { return p.sample; });
  }

  var filters = document.getElementById("filters");
  if (filters) {
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      filters.querySelectorAll("button").forEach(function (x) {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      document.querySelectorAll(".card").forEach(function (c) {
        c.hidden = !(b.dataset.f === "all" || c.dataset.type === b.dataset.f);
      });
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById("menu-btn");
  var menu = document.getElementById("menu");
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menuBtn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------- request form ---------- */
  var form = document.getElementById("rq");
  if (form) {
    var next = document.getElementById("next");
    var back = document.getElementById("back");
    var prog = document.getElementById("prog");
    var err = document.getElementById("rq-error");
    var step = 0;

    var showError = function (msg) { err.textContent = msg || ""; err.hidden = !msg; };

    var syncGroup = function (group) {
      var target = document.getElementById(group.dataset.target);
      if (!target) return;
      var vals = Array.prototype.map.call(group.querySelectorAll(".on"), function (b) {
        return b.dataset.value || b.textContent.trim();
      });
      target.value = vals.join(", ");
    };

    var show = function () {
      form.querySelectorAll(".rq-step").forEach(function (s) { s.hidden = +s.dataset.step !== step; });
      back.hidden = step === 0 || step === 4;
      next.textContent = step === 3 ? "Send request" : step === 4 ? "Start another request" : "Continue";
      prog.style.width = (step === 4 ? 100 : (step + 1) * 25) + "%";
    };

    var validate = function () {
      if (step === 0 && !document.getElementById("f-type").value) {
        return "Choose what you'd like us to build to continue.";
      }
      if (step === 3) {
        var name = document.getElementById("name");
        var email = document.getElementById("email");
        if (!name.value.trim()) { name.focus(); return "Enter your name so we know who to reply to."; }
        if (!email.value.trim() || !email.checkValidity()) { email.focus(); return "Enter a valid email address so we can send your estimate."; }
      }
      return "";
    };

    var submit = function () {
      next.disabled = true;
      next.textContent = "Sending…";
      return fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (res) {
          return res.json().catch(function () { return { ok: false }; }).then(function (data) {
            if (!res.ok || !data.ok) {
              var e = new Error("send failed");
              e.userMessage = data && data.error;
              throw e;
            }
          });
        })
        .finally(function () { next.disabled = false; });
    };

    form.addEventListener("click", function (e) {
      var b = e.target.closest(".rq-card,.rq-chip");
      if (!b) return;
      var group = b.parentElement;
      if (group.hasAttribute("data-single")) {
        group.querySelectorAll(".on").forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("on");
      } else {
        b.classList.toggle("on");
      }
      b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false");
      syncGroup(group);
      showError("");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (step === 4) {
        form.reset();
        form.querySelectorAll(".on").forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
        form.querySelectorAll("[data-target]").forEach(syncGroup);
        step = 0; show(); return;
      }
      var problem = validate();
      if (problem) { showError(problem); return; }
      showError("");
      if (step < 3) { step++; show(); return; }
      submit()
        .then(function () { step = 4; show(); form.querySelector(".rq-done").focus(); })
        .catch(function (e) {
          show();
          if (window.turnstile && window.turnstile.reset) window.turnstile.reset();
          showError((e && e.userMessage) || "Your request didn't send. Check your connection and try again, or email us at hello@jetfireapps.com.");
        });
    });

    back.addEventListener("click", function () { showError(""); step = Math.max(0, step - 1); show(); });
    show();
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- contrails: continue the jet's two thrust streaks along its flight path ---------- */
  (function () {
    var wrap = document.querySelector(".hero-wrap");
    var svg = document.querySelector(".hero-contrail");
    var jet = document.querySelector(".hero-jet");
    if (!wrap || !svg || !jet) return;
    // Streak tips in the jet image's own pixels (image is 1417 x 812 at full size)
    var TIPS = [[2, 730], [80, 800.6]];
    var BACK = [-0.853, 0.522];             // pointing backward along the streaks (about 31.5 degrees)
    function f(n) { return Math.round(n * 10) / 10; }
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function draw() {
      var W = wrap.getBoundingClientRect(), J = jet.getBoundingClientRect();
      if (!J.width) return;
      var k = J.width / 460, sx = J.width / 1417, sy = J.height / 812;
      svg.setAttribute("viewBox", "0 0 " + f(W.width) + " " + f(W.height));
      var out = '<defs><filter id="cb1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + f(2.2 * k) + '"/></filter>' +
                '<filter id="cb2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="' + f(9 * k) + '"/></filter>';
      var paths = "";
      TIPS.forEach(function (t, i) {
        var tx = J.left - W.left + t[0] * sx, ty = J.top - W.top + t[1] * sy;
        var s0 = [tx - 26 * k * BACK[0], ty - 26 * k * BACK[1]];          // start inside the streak so they blend
        var p1 = [s0[0] + 150 * k * BACK[0], s0[1] + 150 * k * BACK[1]];  // leave at the streak's angle
        var p3 = [s0[0] - 330 * k, s0[1] + 130 * k];                       // flatter further back: the climb-out
        var p2 = [p3[0] + 90 * k, p3[1]];
        function pathD(dx, dy) {
          return "M" + f(s0[0] + dx) + " " + f(s0[1] + dy) + " C" + f(p1[0] + dx) + " " + f(p1[1] + dy) + " " + f(p2[0] + dx) + " " + f(p2[1] + dy) + " " + f(p3[0] + dx) + " " + f(p3[1] + dy);
        }
        var d = pathD(0, 0);
        var g = ' gradientUnits="userSpaceOnUse" x1="' + f(s0[0]) + '" y1="' + f(s0[1]) + '" x2="' + f(p3[0]) + '" y2="' + f(p3[1]) + '"';
        out += '<linearGradient id="cc' + i + '"' + g + '><stop offset="0" stop-color="#a9b4ff" stop-opacity=".9"/><stop offset=".18" stop-color="#8f8cf0" stop-opacity=".55"/><stop offset=".55" stop-color="#6f7fe0" stop-opacity=".16"/><stop offset="1" stop-color="#6f7fe0" stop-opacity="0"/></linearGradient>' +
               '<linearGradient id="ch' + i + '"' + g + '><stop offset="0" stop-color="#8fa0ff" stop-opacity="0"/><stop offset=".2" stop-color="#8fa0ff" stop-opacity=".28"/><stop offset=".6" stop-color="#7b6cff" stop-opacity=".1"/><stop offset="1" stop-color="#7b6cff" stop-opacity="0"/></linearGradient>';
        paths += '<path d="' + d + '" fill="none" stroke="url(#ch' + i + ')" stroke-width="' + f(26 * k) + '" stroke-linecap="round" filter="url(#cb2)"/>' +
                 '<path d="' + d + '" fill="none" stroke="url(#cc' + i + ')" stroke-width="' + f(4.5 * k) + '" stroke-linecap="round" filter="url(#cb1)"/>';
        if (!reduce) {
          // 1s and 0s streaming out of the thrust along three lanes of this contrail
          [-1, 0, 1].forEach(function (lane, li) {
            var ox = lane * 5 * k * -BACK[1], oy = lane * 5 * k * BACK[0];   // offset perpendicular to the flight path
            var id = "cp" + i + "_" + li;
            out += '<path id="' + id + '" d="' + pathD(ox, oy) + '" fill="none"/>';
            var n = 6, dur = 2.4 + li * 0.35 + i * 0.2;
            for (var q = 0; q < n; q++) {
              var begin = -((q + li / 3) * dur / n);
              var digit = Math.random() < 0.5 ? "0" : "1";
              paths += '<text font-family="IBM Plex Mono, ui-monospace, monospace" font-size="' + f(9 * k) + '" fill="#c9d6ff" text-anchor="middle" opacity="0">' + digit +
                '<animateMotion dur="' + dur + 's" begin="' + f(begin) + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0;1" keyTimes="0;1"><mpath href="#' + id + '"/></animateMotion>' +
                '<animate attributeName="opacity" values="0;.95;.7;0" keyTimes="0;.08;.45;1" dur="' + dur + 's" begin="' + f(begin) + 's" repeatCount="indefinite"/>' +
                '<animate attributeName="font-size" values="' + f(10 * k) + ";" + f(7 * k) + '" dur="' + dur + 's" begin="' + f(begin) + 's" repeatCount="indefinite"/></text>';
            }
          });
        }
      });
      svg.innerHTML = out + "</defs>" + paths;
    }
    if (jet.complete) draw(); else jet.addEventListener("load", draw);
    window.addEventListener("resize", draw);
  })();
})();
