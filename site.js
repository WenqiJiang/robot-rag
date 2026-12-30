/* RoboDB project page. Plain JavaScript, no dependencies.
   Reads every number from window.PAPER (data.js). */
(function () {
  "use strict";
  var P = window.PAPER;
  if (!P) { return; }
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  };
  var SETTINGS = ["none", "irrelevant", "robodb", "own"];
  var TASKS3 = ["towel", "cup", "tag"];

  /* ---- 1. numbers in the text: <span data-v="headline.success.none">47</span> ---- */
  function lookup(path) {
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, P);
  }
  $$("[data-v]").forEach(function (span) {
    var v = lookup(span.dataset.v);
    if (v === undefined) { console.warn("data.js has no value for", span.dataset.v); return; }
    if (span.textContent.trim() !== String(v)) {
      console.warn("index.html fallback for " + span.dataset.v + " was '" + span.textContent + "', data.js says '" + v + "'");
    }
    span.textContent = v;
  });
  /* ---- 2. links: a button is "coming soon" until its address is in data.js ---- */
  function enable(id, href, label) {
    var a = $(id);
    if (!a || !href) { return; }
    a.href = href; a.rel = "noopener"; a.removeAttribute("aria-disabled"); a.textContent = "";
    a.appendChild(document.createTextNode(label[0] + " "));
    a.appendChild(el("small", null, label[1]));
  }
  enable("#paper-link", P.links.arxiv, ["Paper", "arXiv"]);
  enable("#github-link", P.links.github, ["GitHub", "code"]);

  /* ---- 3. Table 2: the influence of the prompt ---- */
  var ptable = $("#prompt-table");
  if (ptable && P.prompt) {
    var NAMES = { towel: "Towel", cup: "Cup", tag: "Key tag" };
    var thead = el("thead"), r1 = el("tr"), r2 = el("tr");
    r1.appendChild(el("th"));
    TASKS3.forEach(function (t) { var th = el("th", null, NAMES[t]); th.colSpan = 2; th.scope = "colgroup"; r1.appendChild(th); });
    r2.appendChild(el("th", "ins", "Instruction"));
    TASKS3.forEach(function () { r2.appendChild(el("th", null, "First")); r2.appendChild(el("th", null, "Any")); });
    thead.appendChild(r1); thead.appendChild(r2); ptable.appendChild(thead);
    var tbody = el("tbody");
    var addGroup = function (name) {
      var tr = el("tr", "grp"), th = el("th", null, name);
      th.colSpan = 7; th.scope = "colgroup"; tr.appendChild(th); tbody.appendChild(tr);
    };
    var addRow = function (instruction, cells) {
      var tr = el("tr"), th = el("th", "ins", instruction); th.scope = "row"; tr.appendChild(th);
      TASKS3.forEach(function (t) {
        tr.appendChild(el("td", "first", String(cells[t].first)));
        tr.appendChild(el("td", "any", String(cells[t].any)));
      });
      tbody.appendChild(tr);
    };
    addGroup(P.settings.none.name); addRow("–", P.prompt.nodemo);
    ["robodb", "irrelevant"].forEach(function (g) {
      addGroup(P.settings[g].name);
      ["none", "free", "adapt", "strict"].forEach(function (ins) {
        addRow(ins.charAt(0).toUpperCase() + ins.slice(1), P.prompt[g][ins]);
      });
    });
    ptable.appendChild(tbody);
  }

  /* ---- 4. clips: fetched only when they come near the screen ---- */
  /* Where the media are. Another host of this page sets PAPER.media (robodb.app keeps them in one flat folder). */
  var MEDIA = P.media || { video: "assets/video/", poster: "assets/poster/", demo: "assets/img/demos/" };
  function clip(task, layout, setting) { return MEDIA.video + task + "_" + setting + "_" + layout + ".mp4"; }
  function poster(task, layout, setting) { return MEDIA.poster + task + "_" + setting + "_" + layout + ".jpg"; }
  var lazy = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { load(e.target); lazy.unobserve(e.target); }
    });
  }, { rootMargin: "300px 0px" }) : null;
  function load(v) {
    if (v.dataset.src && !v.getAttribute("src")) { v.preload = "metadata"; v.src = v.dataset.src; }
  }
  function watch(v) { if (lazy) { lazy.observe(v); } else { load(v); } }
  $$("video[data-src]").forEach(watch);

  /* The pair at the top plays by itself while it is on screen. */
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && "IntersectionObserver" in window) {
    var heroSeen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { load(v); if (!v.dataset.userPaused) { v.play().catch(function () {}); } }
        else { v.pause(); }
      });
    }, { threshold: 0.5 });
    $$("video.hero-clip").forEach(function (v) {
      v.addEventListener("pause", function () { if (v.getBoundingClientRect().top < window.innerHeight && v.getBoundingClientRect().bottom > 0 && !v.ended) { v.dataset.userPaused = "1"; } });
      v.addEventListener("play", function () { delete v.dataset.userPaused; });
      heroSeen.observe(v);
    });
  }

  /* "Play both" / "Play all": start or pause every clip of a group together. */
  function wireGroup(button, getVideos, labels) {
    var playing = function () { return getVideos().some(function (v) { return !v.paused && !v.ended; }); };
    var label = function () { button.textContent = playing() ? labels[1] : labels[0]; };
    button.addEventListener("click", function () {
      var vs = getVideos();
      if (playing()) { vs.forEach(function (v) { v.pause(); }); }
      else { vs.forEach(function (v) { load(v); if (v.ended) { v.currentTime = 0; } v.play().catch(function () {}); }); }
    });
    return label;
  }
  $$("[data-group]").forEach(function (group) {
    var btn = $(".play-all", group); if (!btn) { return; }
    var vids = function () { return $$("video", group); };
    var label = wireGroup(btn, vids, ["Play both", "Pause both"]);
    vids().forEach(function (v) { ["play", "pause", "ended"].forEach(function (ev) { v.addEventListener(ev, label); }); });
  });

  /* ---- 5. all runs: task tabs, the paper's numbers for the task, layout picker ---- */
  var ex = $("#explorer");
  if (ex) {
    var state = { task: null, layout: 1 };
    var table = $("#ex-table"), tableNote = $("#ex-table-note");
    var videos = $("#ex-videos"), demos = $("#ex-demos"), demosWrap = $("#ex-demos-wrap");
    var layoutBar = $("#ex-layouts"), playBtn = $("#ex-play");
    var exVideos = function () { return $$("video", videos); };
    var playLabel = wireGroup(playBtn, exVideos, ["Play all", "Pause all"]);
    $("#ex-restart").addEventListener("click", function () {
      exVideos().forEach(function (v) { load(v); v.currentTime = 0; v.play().catch(function () {}); });
    });
    for (var i = 1; i <= P.setup.layouts; i++) {
      var b = el("button", null, String(i)); b.type = "button"; b.dataset.l = i;
      b.setAttribute("aria-label", "Layout " + i);
      b.addEventListener("click", function () { pick(state.task, +this.dataset.l); });
      layoutBar.appendChild(b);
    }
    $$(".toggle button", ex).forEach(function (tab) {
      tab.addEventListener("click", function () { pick(tab.dataset.task, state.layout); });
    });

    var head = function (cols) {
      var tr = el("tr");
      cols.forEach(function (c) { var th = el("th", c[1] || null, c[0]); th.scope = "col"; tr.appendChild(th); });
      var thead = el("thead"); thead.appendChild(tr); return thead;
    };
    var rowHead = function (tr, s) {                    /* the full name, and a short one for narrow screens */
      var th = el("th"); th.scope = "row";
      th.appendChild(el("span", "long", P.settings[s].name)); th.appendChild(el("span", "short", P.settings[s].short));
      tr.appendChild(th);
    };
    var layoutCell = function (text, ok) {
      var td = el("td", "lay"), cell = el("button", "cell" + (ok ? " ok" : ""), text);
      cell.type = "button"; td.appendChild(cell); return td;
    };

    /* What the paper reports for the task: Figure 2 for the three tasks, Table 3 for the card,
       the calls of each run for the pen. */
    function drawTable(task) {
      var T = P.tasks[task], body = el("tbody"), cols, l;
      table.textContent = "";
      if (T.scores) {                                   /* card: progress score on each layout */
        cols = [["Context setting"]];
        for (l = 1; l <= P.setup.layouts; l++) { cols.push(["L" + l, "lay"]); }
        cols.push(["Success", "rnum"]);
        P.clips[task].forEach(function (s) {
          var tr = el("tr", s === "robodb" ? "robodb" : null); rowHead(tr, s);
          T.scores[s].forEach(function (score, k) {
            var td = layoutCell(String(score), score === 100), cell = td.firstChild;
            cell.dataset.l = k + 1;
            cell.setAttribute("aria-label", P.settings[s].name + ", layout " + (k + 1) + ": progress score " + score + ". Watch this layout");
            cell.addEventListener("click", function () { pick(state.task, +this.dataset.l); });
            tr.appendChild(td);
          });
          tr.appendChild(el("td", "rnum", T.success[s] + "%"));
          body.appendChild(tr);
        });
        tableNote.textContent = "Progress score on each layout, where 100 means that the card is on the plate, and the share of successful layouts. Click a score to watch its layout.";
      } else if (T.calls) {                             /* pen: model calls of each run */
        cols = [["Context setting"]];
        for (l = 1; l <= P.setup.layouts; l++) { cols.push(["L" + l, "lay"]); }
        cols.push(["Success", "rnum"]);
        var tr = el("tr"); rowHead(tr, "none");
        T.calls.forEach(function (n, k) {
          var td = layoutCell(String(n), true), cell = td.firstChild;
          cell.dataset.l = k + 1;
          cell.setAttribute("aria-label", "Layout " + (k + 1) + ": " + n + " model calls. Watch this layout");
          cell.addEventListener("click", function () { pick(state.task, +this.dataset.l); });
          tr.appendChild(td);
        });
        tr.appendChild(el("td", "rnum", T.success.none + "%"));
        body.appendChild(tr);
        tableNote.textContent = "Model calls of the run on each layout. The agent succeeded in all five.";
      } else {                                          /* towel, cup, key tag: Figure 2 */
        cols = [["Context setting"], ["Success", "rnum"], ["Mean progress score", "rnum"], ["Optimal plan first", "rnum"]];
        P.clips[task].forEach(function (s) {
          var tr = el("tr", s === "robodb" ? "robodb" : null); rowHead(tr, s);
          tr.appendChild(el("td", "rnum", T.success[s] + "%"));
          tr.appendChild(el("td", "rnum", String(T.progress[s])));
          tr.appendChild(el("td", "rnum", T.plan[s] + "%"));
          body.appendChild(tr);
        });
        tableNote.textContent = "Over the five layouts of this task, one run per layout and context setting. Optimal plan first: cases in which the optimal plan is the first plan in the agent's notes.";
      }
      table.appendChild(head(cols)); table.appendChild(body);
    }

    function drawLayout(task, layout) {
      exVideos().forEach(function (v) { v.pause(); });
      videos.textContent = ""; demos.textContent = "";
      var T = P.tasks[task], settings = P.clips[task], shown = {};
      videos.className = "vgrid" + (settings.length === 1 ? " one" : "");
      settings.forEach(function (s) {
        var name = P.settings[s].name;
        var fig = el("figure", "run" + (s === "robodb" ? " robodb" : "")), cap = el("figcaption");
        cap.appendChild(el("b", null, name));
        if (T.scores) {
          var sc = el("span", "run-score"); sc.appendChild(el("b", null, String(T.scores[s][layout - 1])));
          sc.appendChild(document.createTextNode("of 100")); cap.appendChild(sc);
        } else if (T.calls) {
          cap.appendChild(el("span", "rd-tag", T.calls[layout - 1] + " model calls"));
        }
        fig.appendChild(cap);
        var v = el("video");
        v.muted = true; v.controls = true; v.preload = "none";
        v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
        v.poster = poster(task, layout, s); v.dataset.src = clip(task, layout, s);
        v.setAttribute("aria-label", T.name + ", layout " + layout + ", " + name);
        ["play", "pause", "ended"].forEach(function (ev) { v.addEventListener(ev, playLabel); });
        fig.appendChild(v); watch(v);
        videos.appendChild(fig);

        var key = ((P.shown[task] || {})[s] || [])[layout - 1];
        if (key && !shown[key]) {
          shown[key] = true;
          var d = P.demos[key], dfig = el("figure"), dcap = el("figcaption");
          dcap.appendChild(el("b", null, name));
          var src = el("span", "src");
          if (d.own) { src.textContent = "Recorded by us on the robot and scene of the experiments."; }
          else {
            src.appendChild(document.createTextNode("Episode " + d.episode + " of "));
            var a = el("a", null, d.repo); a.href = "https://huggingface.co/datasets/" + d.repo; a.rel = "noopener";
            src.appendChild(a);
            src.appendChild(document.createTextNode(", a public dataset on Hugging Face, Apache-2.0."));
          }
          dcap.appendChild(src); dfig.appendChild(dcap);
          var img = el("img"); img.loading = "lazy"; img.width = 1929; img.height = 363;
          img.src = MEDIA.demo + key + ".jpg";
          img.alt = "Frames of the demonstration";
          var strip = el("div", "strip"); strip.tabIndex = 0; strip.appendChild(img);
          dfig.appendChild(strip); demos.appendChild(dfig);
        }
      });
      demosWrap.hidden = !demos.children.length;
      playLabel();
    }

    function pick(task, layout) {
      var newTask = task !== state.task;
      state.task = task; state.layout = layout;
      if (newTask) {
        $$(".toggle button", ex).forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.task === task)); });
        $$(".task-notes p", ex).forEach(function (p) { p.hidden = p.dataset.task !== task; });
        $("#ex-instruction").textContent = "“" + P.tasks[task].instruction + "”";
        drawTable(task);
      }
      $$("button", layoutBar).forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.l === layout)); });
      $$("button.cell", table).forEach(function (c) { c.classList.toggle("sel", +c.dataset.l === layout); });
      drawLayout(task, layout);
    }
    pick("towel", 1);
  }

  /* ---- 6. credits and BibTeX ---- */
  var list = $("#dataset-list");
  if (list) {
    P.datasets.forEach(function (d) {
      var li = el("li"), a = el("a", null, d.repo);
      a.href = "https://huggingface.co/datasets/" + d.repo; a.rel = "noopener";
      li.appendChild(a); li.appendChild(document.createTextNode(" (" + d.use + ")"));
      list.appendChild(li);
    });
  }
  var copy = $("#copy-bib");
  if (copy) {
    copy.addEventListener("click", function () {
      var text = $("#bibtex").textContent;
      var done = function () { copy.textContent = "Copied"; setTimeout(function () { copy.textContent = "Copy"; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, function () {}); }
      else {
        var range = document.createRange(); range.selectNodeContents($("#bibtex"));
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
        try { document.execCommand("copy"); done(); } catch (e) { /* the text stays selected */ }
      }
    });
  }
})();
