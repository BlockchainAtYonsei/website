const formerSections = { "#apply": "#recruitment", "#join": "#recruitment", "#activities": "#work", "#history": "#about", "#dev": "#engineering-team", "#members": "#alumni" };
if (location.pathname === "/recruitment" && !location.hash) history.replaceState(null, "", "/#recruitment");
if (Object.hasOwn(formerSections,location.hash)) history.replaceState(null, "", formerSections[location.hash]);
(() => {

  var models = /* @__PURE__ */ new WeakMap();
  var framesInUse = /* @__PURE__ */ new Map();
  async function loadFrames(key) {
    const response = await fetch(collection.forms[key]);
    if (!response.ok || !response.body) throw Error("Unavailable animation");
    const stream = response.body.pipeThrough(new DecompressionStream("deflate"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  function frames(key) {
    if (!framesInUse.has(key)) framesInUse.set(key, loadFrames(key));
    return framesInUse.get(key);
  }
  var palette = new Uint32Array(Uint8Array.of(
    0,
    0,
    0,
    0,
    7,
    29,
    134,
    255,
    7,
    82,
    239,
    255,
    56,
    140,
    255,
    255,
    152,
    218,
    255,
    255,
    255,
    255,
    255,
    255
  ).buffer);
  function sculpture(card, stopped2, offset = 0, inks = palette) {
    const canvas = card.querySelector(".solid"), key = card.querySelector("img.pixel").dataset.form;
    const ctx = canvas.getContext("2d"), w = canvas.width, area = w * w;
    const frame = ctx.createImageData(w, w), rgba = new Uint32Array(frame.data.buffer);
    let strip = null, loading = false, frameCount = 0, failed = false;
    let active = false, held = false, task = 0, shown = -1, phase = 0;
    let last = 0, release2 = 0, from = 0;
    function reset() {
      cancelAnimationFrame(task);
      task = phase = last = 0;
      shown = -1;
      canvas.hidden = true;
    }
    function paint() {
      const index = (offset + Math.round((phase + 1) * frameCount)) % frameCount;
      if (shown === index) return;
      const offsetPixels = index * area;
      for (let i = 0; i < area; i++) rgba[i] = inks[strip[offsetPixels + i]];
      ctx.putImageData(frame, 0, 0);
      shown = index;
      canvas.hidden = false;
    }
    function tick(now) {
      task = 0;
      if (held) return;
      if (stopped2()) return reset();
      if (active) {
        if (last) phase = (1 + phase + Math.min(55, now - last) * 0.045 / frameCount) % 1;
        last = now;
      } else {
        const progress = Math.max(0, (now - release2) / (230 + 1800 * Math.abs(from)));
        if (progress >= 1) return reset();
        phase = from * (1 - progress * progress * (3 - 2 * progress));
      }
      paint();
      task = requestAnimationFrame(tick);
    }
    function update2() {
      if (held) return;
      if (stopped2()) return reset();
      if (!strip) {
        if (!active || loading || failed || !window.DecompressionStream) return;
        loading = true;
        frames(key).then((data) => {
          strip = data;
          frameCount = data.length / area;
          update2();
        }).catch(() => {
          failed = true;
          reset();
        }).finally(() => {
          loading = false;
        });
        return;
      }
      if (!active) {
        if (canvas.hidden) return;
        release2 = performance.now();
        from = phase > 0.5 ? phase - 1 : phase;
      }
      last = 0;
      if (!task) task = requestAnimationFrame(tick);
    }
    return {
      setActive(on) {
        if (active === on) return;
        active = on;
        update2();
      },
      update: update2,
      freeze() {
        held = true;
        cancelAnimationFrame(task);
        task = 0;
        return canvas.hidden ? null : canvas.toDataURL();
      },
      resume() {
        held = false;
        update2();
      }
    };
  }
  function aboutCards({ partners: partners2, pic: pic2, arrow: arrow2, paused: paused2 }) {
    const panel = document.querySelector(".partners");
    panel.innerHTML = partners2.map(([field, org, logo, title, id]) => {
      const k = field.toLowerCase();
      return `<a href="#${id}" class="focus-card" aria-label="${field} with ${org}, ${title}">
      <div class="focus-art">
        <img class="pixel" data-form="${k}" src="${images[k]}" alt="" draggable="false">
        <canvas class="solid" width="240" height="240" aria-hidden="true" hidden></canvas>
      </div>
      <div class="caption">
        <h3><span class="caption-name"><span>${field}</span><span aria-hidden="true">${title}</span></span>${arrow2}</h3>
        <div class="partner"><small>with</small><span class="badge ${logo}">${pic2(logo, "mark")}</span>${org}</div>
      </div>
    </a>`;
    }).join("");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let clearPrevious;
    for (const card of panel.children) {
      let reset = function() {
        mouse = keyboard = false;
        update2();
      }, update2 = function() {
        const on = mouse || keyboard;
        if (on && clearPrevious !== reset) {
          clearPrevious?.();
          clearPrevious = reset;
        }
        card.classList.toggle("inspecting", on);
        model.setActive(on);
      };
      let mouse = false, keyboard = false, visible = true;
      const model = sculpture(card, () => !visible || document.hidden || paused2() || reduced.matches);
      models.set(card, model);
      card.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        mouse = true;
        keyboard = false;
        update2();
      });
      card.addEventListener("pointerleave", () => {
        mouse = false;
        update2();
      });
      card.addEventListener("focus", () => {
        keyboard = card.matches(":focus-visible");
        update2();
      });
      card.addEventListener("blur", () => {
        keyboard = false;
        update2();
      });
      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "touch") keyboard = false;
      });
      reduced.addEventListener("change", model.update);
      document.addEventListener("visibilitychange", model.update);
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        model.update();
      }).observe(card);
    }
  }
  function aboutTransition(dialog, paused2) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => paused2() || reduced.matches;
    const cards = new Map([...document.querySelectorAll(".focus-card")].map((a) => [a.hash.slice(1), a]));
    let playing = [], origin = null, held = null;
    function stopFlight() {
      playing.forEach((a) => a.cancel());
      playing = [];
      origin?.classList.remove("in-flight");
      origin = null;
    }
    function cancel() {
      stopFlight();
      held?.resume();
      held = null;
    }
    function start(key) {
      cancel();
      const card = cards.get(key);
      if (!card || dialog.open || stop()) return;
      const from = card.querySelector("img.pixel").getBoundingClientRect();
      if (!from.width || from.bottom < 0 || from.top > innerHeight) return;
      held = models.get(card);
      return { card, from, pose: held.freeze() };
    }
    function tween(el, frames2, options) {
      const player2 = el.animate(frames2, options);
      playing.push(player2);
      return player2;
    }
    function fly(box, finish) {
      const reverse = Boolean(finish), image = dialog.querySelector(".case-art img");
      if (stop() || !image) {
        finish?.();
        return;
      }
      if (box?.pose) image.src = box.pose;
      const to = image.getBoundingClientRect();
      if (!box || !to.width || to.bottom < 0 || to.top > innerHeight) {
        if (finish) {
          finish();
          return;
        }
        tween(dialog.querySelector(".case"), [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
        return;
      }
      const { from, card } = box, plate = card.querySelector(".focus-art").getBoundingClientRect();
      origin = card;
      card.classList.add("in-flight");
      const left = Math.max(0, plate.left), top = Math.max(0, plate.top);
      const inset = "inset(" + top + "px " + Math.max(0, dialog.offsetWidth - plate.right) + "px " + Math.max(0, dialog.offsetHeight - plate.bottom) + "px " + left + "px)";
      const start2 = "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + from.width / to.width + ")";
      const ease2 = "cubic-bezier(.29,.06,.13,1)";
      const duration = reverse ? 420 : 610, direction = reverse ? "reverse" : "normal";
      const timing = { duration, direction, fill: "both" };
      const motion = tween(image, [{ transform: start2 }, { transform: "none" }], { ...timing, easing: ease2 });
      tween(dialog, [{ clipPath: inset }, { clipPath: "inset(0px 0px 0px 0px)", offset: 0.88 }, { clipPath: "inset(0px 0px 0px 0px)" }], { ...timing, easing: "cubic-bezier(.21,.05,.12,1)" });
      for (const el of dialog.querySelectorAll(".detail-header,.case-copy,.case-halo,.article-list,.case-poster,.case-rule")) {
        const afterImage = el.matches(".case-copy,.detail-header");
        tween(el, [{ opacity: 0 }, { opacity: 0, offset: afterImage ? 0.52 : 0.27, easing: "ease-out" }, { opacity: 1 }], timing);
      }
      motion.onfinish = () => {
        if (!playing.includes(motion)) return;
        stopFlight();
        finish?.();
      };
    }
    function close(key, finish) {
      const card = cards.get(key);
      if (!card || stop() || playing.some((a) => a.playState === "running")) {
        cancel();
        finish();
        return;
      }
      const from = card.querySelector("img.pixel").getBoundingClientRect();
      if (!from.width || from.top > innerHeight || from.bottom < 0) {
        finish();
        return;
      }
      fly({ card, from }, finish);
    }
    return { start, fly, close, cancel };
  }

  var teams = [
    ["Research", "research-cover", [
      ["Research Articles", "term-pages", "articles"],
      ["Technical Study", "study", "study"],
      ["News Tracking", "term-lens", "news"]
    ]],
    ["Engineering", "engineering-cover", [
      ["Core Study", "study-execution", "core"],
      ["Protocol Development", "source", "development"],
      ["Node Operations", "study-chain", "nodes"]
    ]]
  ];

  var teamIntros = [
    "BAY 리서치팀은 블록체인 산업과 기술에 대한 각자의 견해를 담아 개인 또는 팀 명의로 리서치 아티클을 발행합니다. 주제별 기술 스터디에서 연구 내용을 발표하고, 매주 관심 분야의 주요 뉴스를 선별해 해설과 함께 공유합니다.",
    "BAY 엔지니어링팀은 관심 있는 프로토콜별로 소그룹을 꾸려 소스 코드를 분석하고 노드를 직접 운영합니다. 각 그룹은 프로토콜의 핵심 기능을 구현한 뒤 새로운 기능을 추가해 데모데이에서 시연합니다."
  ];
  function teamCards({ $: $2, all: all2, pic: pic2, arrow: arrow2, paused: paused2 }) {
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    const wrap = $2("#departments .teams");
    wrap.innerHTML = teams.map(([title, cover, choices], i) => {
      const key = title.toLowerCase(), page = "#" + key + "-team";
      return '<article class="team" id="' + key + '"><a href="' + page + '" class="team-art" aria-label="' + title + ' 팀 상세" tabindex="-1"><div class="team-stage"><img class="cover pixel" data-form="' + key + '" src="' + images[cover] + '" alt="" draggable="false"><canvas hidden class="solid" width="240" height="240" aria-hidden="true"></canvas></div></a><div class="caption"><h3><a href="' + page + '">' + title + arrow2 + "</a></h3><p>" + teamIntros[i] + '</p></div><nav class="activity-options" aria-label="' + title + ' 활동">' + choices.map(([label, , slug]) => '<a href="' + page + "/" + slug + '"><span>' + label + "</span>" + arrow2 + "</a>").join("") + "</nav></article>";
    }).join("");
    const inks = new Uint32Array(Uint8Array.of(
      0,
      0,
      0,
      0,
      4,
      28,
      114,
      255,
      32,
      99,
      219,
      255,
      91,
      159,
      255,
      255,
      173,
      219,
      255,
      255,
      252,
      255,
      255,
      255
    ).buffer);
    for (const team of all2(".team", wrap)) {
      const art = $2(".team-art", team);
      let visible = true, hovered = false, keyboard = false;
      const stop = () => !visible || document.hidden || paused2() || reduced.matches || Boolean(document.querySelector("dialog[open]"));
      const player2 = sculpture(art, stop, team.id === "research" ? 44 : 0, inks);
      const sync = () => player2.setActive(hovered || keyboard);
      const refresh = () => {
        sync();
        player2.update();
      };
      team.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return;
        hovered = true;
        keyboard = false;
        sync();
      });
      team.addEventListener("pointerleave", () => {
        hovered = false;
        sync();
      });
      team.addEventListener("focusin", (e) => {
        keyboard = e.target.matches(":focus-visible");
        sync();
      });
      team.addEventListener("focusout", () => {
        keyboard = false;
        sync();
      });
      document.addEventListener("pointermove", (e) => {
        if (keyboard && e.pointerType === "mouse") {
          keyboard = false;
          sync();
        }
      }, { passive: true });
      document.addEventListener("visibilitychange", refresh);
      reduced.addEventListener("change", refresh);
      new IntersectionObserver((entries) => {
        visible = entries.at(-1).isIntersecting;
        refresh();
      }).observe(team);
      new MutationObserver(refresh).observe($2("#motion"), { attributes: true, attributeFilter: ["title"] });
      const modalWatch = new MutationObserver(refresh);
      for (const modal of all2("dialog")) modalWatch.observe(modal, { attributes: true, attributeFilter: ["open"] });
    }
  }

  function homeShelf({ $: $2, data, byId: byId2, txt: txt2, artwork, path: path2, arrow: arrow2, canMove }) {
    const rows = [
      ["Featured", "", [
        ["projects", "lottery-hook", "Regular Session"],
        ["publications", "multichain-ux-shift", "Research"],
        ["events", "four", "External Session"],
        ["projects", "bay-pool", "Regular Session"],
        ["publications", "core-evm-interpreter", "Engineering"],
        ["publications", "study-02", "Research"]
      ]],
      ["Regular Session", "/activities?type=Regular+Session", [
        ["projects", "bay-pool"],
        ["projects", "lottery-hook"],
        ["projects", "breakeven"],
        ["projects", "tokenized-equity"],
        ["projects", "under-the-hood"],
        ["projects", "payments"]
      ]],
      ["Research", "/activities?type=Research", [
        ["publications", "multichain-ux-shift"],
        ["publications", "study-01"],
        ["publications", "permissioned-amm"],
        ["publications", "weekly-86"],
        ["publications", "study-02"],
        ["publications", "weekly-80"]
      ]],
      ["Engineering", "/activities?type=Engineering", [
        ["publications", "core-lecture-1"],
        ["publications", "core-rpc-mempool"],
        ["publications", "core-evm-interpreter"]
      ]],
      ["External Session", "/activities?type=External+Session", [
        ["events", "four"],
        ["events", "next"],
        ["events", "bkl"],
        ["events", "t54"],
        ["events", "catalyze"],
        ["events", "shinhan"]
      ]],
      ["Gallery", "/gallery", [
        ["gallery", "presentation"],
        ["gallery", "bkl"],
        ["gallery", "tokyo-team"],
        ["gallery", "board"],
        ["gallery", "fall"],
        ["gallery", "tokyo-stage"]
      ]]
    ];
    const items = $2("#exhibits"), nav = $2(".archive-index");
    const controls = rows.map(([label], i) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.setAttribute("aria-controls", "exhibits");
      button.onclick = () => display(i);
      nav.append(button);
      return button;
    });
    function display(i) {
      if (controls[i].getAttribute("aria-pressed") === "true") return;
      const [label, route, list] = rows[i];
      controls.forEach((btn, j) => btn.setAttribute("aria-pressed", String(j === i)));
      const view = $2("#show-collection");
      view.href = "#archive" + route;
      view.setAttribute("aria-label", label + " 기록 전체 보기");
      items.classList.toggle("lecture-index", list.length === 3);
      items.innerHTML = list.map(([type, key, tag]) => {
        const r = byId2(type, key);
        if (!r) throw Error("Archive entry missing " + key);
        const title = r.group === "News Tracking" ? r.field : r.title;
        const meta = tag || (type === "events" || type === "gallery" ? r.date.replaceAll("-", ".") : type === "projects" ? r.field : r.group === "News Tracking" ? "Weekly BAY" : r.group);
        return '<a href="' + path2(type, key) + '">' + artwork(r) + '<div class="exhibit-label"><small>' + txt2(meta) + "</small>" + arrow2 + "<strong>" + txt2(title) + "</strong></div></a>";
      }).join("");
      if (canMove()) items.animate([{ opacity: 0.4, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 230, easing: "ease-out" });
    }
    display(0);
    const extras = [
      ["publications", data.publications.find((r) => r.group === "XRPL Korea").id, "#archive/publications?type=XRPL+Korea", "XRPL Korea", "기술 아티클 24편"],
      ["events", "geth", "#archive/events/geth", "BAY × Geth", "From Code to Career"],
      ["projects", "watermark", "#archive/projects/watermark", "ETHGlobal Tokyo", "Watermark"]
    ];
    $2("#selected").innerHTML = extras.map(
      ([tab, key, href, label, name]) => '<a href="' + href + '">' + artwork(byId2(tab, key)) + '<span class="selected-caption"><small class="mono">' + label + "</small><strong>" + name + "</strong></span>" + arrow2 + "</a>"
    ).join("");
  }

  var headings = { activities: "By activity", projects: "Projects", publications: "Publications", events: "Events", awards: "Awards", gallery: "Gallery" };
  var singular = { activities: "Record", projects: "Project", publications: "Publication", events: "Event", awards: "Award", gallery: "Photo" };
  var icons = {
    back: "M20 12H4M11 5l-7 7 7 7",
    next: "M4 12h16M13 5l7 7-7 7",
    close: "M4 4l16 16M4 20 20 4",
    search: "M20.6 20.6l-5.2-5.2M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0",
    list: "M3 5h18M3 12h18M3 19h18",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    down: "M5 9l7 7 7-7",
    photos: "M2 4h20v16H2zM2 16l6-6 7 7 3-3 4 4M18 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0"
  };
  var icon = (x) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[x] + '"/></svg>';
  var set = (values) => [...new Set(values.filter(Boolean))];
  var stamp = (s) => s?.replaceAll("-", ".") || "";
  var count = (tab, rows) => tab === "awards" ? rows.reduce((n, r) => n + r.prizes.length, 0) : rows.length;
  var ink = (r) => r.style.startsWith("ink");
  var ids = [...Object.keys(headings)];
  var isArchive = (key) => /^archive($|[/?])/.test(key);
  var path = (tab, id = "") => "#archive/" + tab + (id ? "/" + id : "");
  var byId = (tab, key) => collection.records[tab]?.find((row) => row.id === key);
  function mountArchive({ $: $2, all: all2, pic: pic2, txt: txt2, arrow: arrow2, paused: paused2 }) {
    const records = collection.records;
    const lenses = {
      "Regular Session": records.projects.filter((r) => r.group === "Regular Session"),
      Research: records.publications.filter((r) => ["Technical Study", "Research Articles", "News Tracking"].includes(r.group)),
      Engineering: records.publications.filter((r) => r.group === "Core Study"),
      "External Session": records.events.filter((r) => r.group === "External Session")
    };
    const preferred = ["lottery-hook", "multichain-ux-shift", "core-evm-interpreter", "four"];
    const rank = (r) => preferred.includes(r.id) ? preferred.indexOf(r.id) : preferred.length;
    const activities = Object.entries(lenses).flatMap(([lane, rows]) => rows.map((r) => {
      const kind = lane === "Regular Session" ? "projects" : lane === "External Session" ? "events" : "publications";
      return { ...r, kind, lane };
    })).sort((a, b) => rank(a) - rank(b));
    const data = { ...records, activities }, book = $2("#library"), reader = $2("#reader");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const canMove = () => !paused2() && !reduced.matches;
    function artwork(r, full = false) {
      if (r.departmentPlate && document.querySelector("#sheet[open] .dep-sheet")) {
        r = { ...r, art: r.departmentPlate, style: "cover" };
      }
      if (r.group === "News Tracking" && !r.art) {
        const stamp2 = r.title.split("  /  ")[1].split(" – ")[0];
        return '<span class="plate news-cover ' + r.style + '" aria-hidden="true"><span class="issue-logo"><img src="' + images.symbol + '" alt="">Weekly BAY</span><img class="issue-art pixel" src="' + images.tracking + '" alt=""><span class="issue-date">' + stamp2 + "</span></span>";
      }
      if (!r.art) return '<span class="plate ink2"><img class="pixel" src="' + images["links-study"] + '" alt=""></span>';
      const img = "<img " + (full ? "" : 'loading="lazy" ') + 'decoding="async" class="' + (ink(r) ? "pixel" : "") + '" src="' + images[r.art] + '" alt="" draggable="false">';
      return '<span class="plate ' + r.style + " " + (r.art === "photo-0-0" ? "group-photo" : "") + '">' + img + (r.art === "session-squid" ? "<b>Squid</b>" : "") + "</span>";
    }
    function awardRow(a, home = false) {
      return '<a class="award-line" href="' + path("awards", a.id) + '"><time>' + stamp(a.date).slice(home ? 2 : 0) + '</time><span class="contest-title">' + (a.mark ? pic2(a.mark, "tiny-logo") : "") + "<span>" + txt2(a.title) + '</span></span><span class="honors">' + a.prizes.map((p) => "<span>" + txt2(p.prize) + "</span>").join("") + "</span>" + arrow2 + "</a>";
    }
    function landing2() {
      const allAwards = data.awards;
      $2("#tally").innerHTML = "<strong>" + count("awards", allAwards) + "</strong> awards <i>in</i> <strong>" + allAwards.length + '</strong> competitions <small class="mono">2024–2026</small>';
      $2("#recent-awards").innerHTML = allAwards.slice(0, 6).map((r) => awardRow(r, true)).join("");
      $2(".prize-photo").innerHTML = artwork(byId("gallery", "tokyo-team"));
      homeShelf({ $: $2, data, byId, txt: txt2, artwork, path, arrow: arrow2, canMove });
    }
    landing2();
    book.innerHTML = '<div class="library-inner"><header class="archive-head"><button class="library-back">' + icon("back") + '<span>Achievements</span></button><button class="library-exit" aria-label="Close archive">' + icon("close") + '</button></header><div class="archive-title"><h2 id="archive-title" tabindex="-1">Archive</h2><label class="archive-search">' + icon("search") + '<input placeholder="Search" id="lookup" type="search" autocomplete="off" spellcheck="false"><span class="search-key" aria-hidden="true">/</span></label></div><div class="archive-mast"><nav class="archive-nav" aria-label="Archive categories">' + ids.map((t) => '<a href="' + path(t) + '" data-bucket="' + t + '">' + headings[t] + "<sup>" + count(t, data[t]) + "</sup></a>").join("") + '</nav><div class="shelf-tools"></div></div><div class="shelf"></div><footer class="archive-end"><span role="status"></span><button>Back to top ↑</button></footer></div>';
    const shelf = $2(".shelf", book), input = $2("#lookup"), toolbar = $2(".shelf-tools", book);
    const options = { activities: Object.keys(lenses), projects: ["Regular Session", "Hackathon", "Open Source", "Competition"], publications: ["Research Articles", "News Tracking", "Technical Study", "Core Study", "XRPL Korea"] };
    let tab = "", type = "", period = "", query = "", order = "new", mode = "grid", selected = null, found = [], origin = null;
    function url() {
      const p = new URLSearchParams();
      if (type) p.set("type", type);
      if (period) p.set("term", period);
      if (query) p.set("q", query);
      if (order === "old") p.set("sort", "old");
      if (mode === "list" && tab !== "awards" && tab !== "gallery") p.set("view", mode);
      return path(tab) + (p.size ? "?" + p : "");
    }
    function filters() {
      const groups = options[tab] || set(data[tab].map((x) => x.group));
      const periods = set(data[tab].map((x) => x.period));
      const hasOrder = tab === "awards" || tab === "events";
      const hasModes = tab !== "awards" && tab !== "gallery";
      const choices = (name, label, vals, current) => '<label class="shelf-pick"><select data-choose="' + name + '" aria-label="' + label + '">' + ["", ...vals].map((v) => '<option value="' + txt2(v) + '" ' + (v === current ? "selected" : "") + ">" + txt2(v || label) + "</option>").join("") + "</select>" + icon("down") + "</label>";
      const pick = (name, v, code) => '<button data-as="' + v + '" aria-pressed="' + (mode === v) + '" aria-label="' + name + '">' + icon(code) + "</button>";
      toolbar.innerHTML = '<div class="facet-row">' + ["", ...groups].map((v) => '<button data-filter="' + txt2(v) + '" aria-pressed="' + (v === type) + '">' + txt2(v || "All") + "</button>").join("") + '</div><div class="tool-row">' + (periods.length > 1 && tab !== "awards" ? choices("term", "All semesters", periods, period) : "") + (hasOrder ? '<button class="by-time">' + (order === "new" ? "Latest ↓" : "Oldest ↑") + "</button>" : "") + (hasModes ? '<div class="layouts">' + pick("Grid view", "grid", "grid") + pick("List view", "list", "list") + "</div>" : "") + "</div>";
    }
    function tile(r) {
      const label = r.lane || (tab === "events" || tab === "gallery" ? stamp(r.date) : r.group);
      const sub = r.lane ? r.lane === "External Session" ? stamp(r.date) : r.lane === "Regular Session" ? r.field : r.group : tab === "events" || tab === "gallery" ? r.group : r.field;
      const news = tab === "publications" && r.group === "News Tracking";
      const href = news ? r.links[0][1] : path(r.kind || tab, r.id);
      return '<a class="work-card" href="' + txt2(href) + '" ' + (news ? 'target="_blank" rel="noopener noreferrer"' : "") + ">" + artwork(r) + '<span class="work-body"><span class="work-meta"><span>' + txt2(label) + "</span><span>" + txt2(sub) + "</span></span><strong>" + txt2(news ? r.title.split("  /  ")[1] : r.title) + "</strong>" + arrow2 + "</span></a>";
    }
    function listing(animate) {
      const term = query.trim().normalize("NFC").toLowerCase();
      let ls = data[tab].filter((r) => (!type || type === (r.lane || r.group)) && (!period || period === r.period));
      if (term) ls = ls.flatMap((r) => {
        const title = [r.lane, r.group, r.title, r.period, r.field, r.team, r.description, r.theme, stamp(r.date)].join(" ").normalize("NFC").toLowerCase();
        if (title.includes(term)) return [r];
        if (!r.prizes) return [];
        const prizes = r.prizes.filter((p) => (p.prize + " " + (p.team || "")).toLowerCase().includes(term));
        return prizes.length ? [{ ...r, prizes }] : [];
      });
      if (order === "old") ls.reverse();
      found = ls;
      const n = count(tab, ls);
      shelf.className = "shelf " + (tab === "awards" ? "archive-ledger" : tab === "gallery" ? "photo-grid" : "works " + mode);
      const sample2 = tab === "awards" ? '<div class="ledger-key"><span>Date</span><span>Competition</span><span>Award</span></div>' : "";
      shelf.innerHTML = ls.length ? sample2 + ls.map((r) => tab === "awards" ? awardRow(r) : tile(r)).join("") : '<div class="nothing">No results<button>Clear filters ↗</button></div>';
      for (const a of all2("[data-bucket]", book)) {
        const t = a.dataset.bucket;
        $2("sup", a).textContent = t === tab ? n : count(t, data[t]);
      }
      $2(".archive-end span", book).textContent = n + " " + (n === 1 ? singular[tab] : tab === "activities" ? "records" : headings[tab]);
      if (canMove() && animate) shelf.animate([{ opacity: 0, transform: "translateY(7px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "ease-out" });
    }
    function refresh(scroll = false, animate = true) {
      if (scroll) book.scrollTop = 0;
      history.replaceState(history.state, "", url());
      listing(animate);
    }
    function openShelf(k, args) {
      const params = new URLSearchParams(args);
      tab = k;
      type = data[k].some((x) => (x.lane || x.group) === params.get("type")) ? params.get("type") : "";
      period = data[k].some((x) => x.period === params.get("term")) ? params.get("term") : "";
      order = params.get("sort") === "old" ? "old" : "new";
      mode = params.get("view") === "list" ? "list" : "grid";
      query = params.get("q") || "";
      input.value = query;
      input.placeholder = k === "activities" ? "Search activities" : "Search " + headings[k].toLowerCase();
      input.setAttribute("aria-label", input.placeholder);
      book.dataset.tab = k;
      for (const a2 of all2("[data-bucket]", book)) {
        if (a2.dataset.bucket === k) a2.setAttribute("aria-current", "page");
        else a2.removeAttribute("aria-current");
      }
      filters();
      listing(book.open);
      if (!book.open) {
        const outer = $2("#sheet[open] #detail-heading");
        $2(".library-back span", book).textContent = outer?.textContent || (origin?.closest("#work") ? "Home" : origin?.closest("section")?.querySelector("h2")?.textContent) || (k === "awards" ? "Achievements" : "Home");
        book.showModal();
        $2("#archive-title", book).focus({ preventScroll: true });
        if (canMove()) book.animate([{ clipPath: "inset(10% 0 0)", opacity: 0 }, { opacity: 1, offset: 0.45 }, { clipPath: "inset(0)", opacity: 1 }], { duration: 430, easing: "cubic-bezier(.24,.74,.12,1)" });
      }
      book.scrollTop = 0;
      const nav = $2(".archive-nav", book), a = $2("[aria-current]", nav);
      if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - nav.offsetLeft - 14;
    }
    input.addEventListener("input", () => {
      query = input.value;
      refresh(false, false);
    });
    toolbar.onchange = (e) => {
      if (e.target.dataset.choose === "term") {
        period = e.target.value;
        if (type && !data[tab].some((r) => r.group === type && (!period || period === r.period))) {
          type = "";
          filters();
        }
        refresh(true);
      }
    };
    toolbar.onclick = (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.hasAttribute("data-filter")) {
        type = btn.dataset.filter;
        if (period && !data[tab].some((r) => (!type || r.group === type) && r.period === period)) {
          period = "";
          $2('[data-choose="term"]', toolbar).value = "";
        }
        all2("[data-filter]", toolbar).forEach((a) => a.setAttribute("aria-pressed", a === btn));
      } else if (btn.dataset.as) {
        mode = btn.dataset.as;
        all2("[data-as]", toolbar).forEach((a) => a.setAttribute("aria-pressed", a === btn));
      } else if (btn.matches(".by-time")) {
        order = order === "new" ? "old" : "new";
        btn.textContent = order === "new" ? "Latest ↓" : "Oldest ↑";
      }
      refresh(true);
    };
    shelf.onclick = (e) => {
      if (e.target.closest(".nothing button")) {
        type = query = input.value = period = "";
        filters();
        refresh();
        input.focus();
      }
    };
    $2(".archive-end button", book).onclick = () => book.scrollTo({ top: 0, behavior: canMove() ? "smooth" : "instant" });
    book.addEventListener("keydown", (e) => {
      if (e.key === "/" && e.target !== input && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        input.focus();
      }
      if (e.target === input && e.key === "Escape" && query) {
        e.preventDefault();
        input.value = query = "";
        refresh(false, false);
      }
    });
    function related(k, r) {
      const items = [];
      const link = (key, label) => {
        if (!items.find((x) => x[0] === key)) items.push([key, label]);
      };
      if (k === "events" && r.id === "tokyo") {
        link(path("projects", "watermark"), "Watermark");
        link(path("projects", "klamp"), "Klamp");
      }
      for (const [label, href] of r.links) link(href, label);
      if (k === "projects") {
        if (r.award) link(path("awards", r.award), r.field);
        const event = r.event && byId("events", r.event);
        if (event) link(path("events", event.id), event.id === "geth" ? "Geth session" : event.title);
        if (r.id === "watermark") link(path("gallery", "tokyo-stage"), "Gallery");
      }
      if (k === "awards") {
        for (const x of r.related) link(path("projects", x.id), x.title);
        if (r.gallery) link(path("gallery", r.gallery), "Gallery");
      }
      if (k === "events") {
        const first = data.gallery.find((g) => g.event === r.id);
        if (first) link(path("gallery", first.id), "Gallery");
        if (r.id === "geth") link(path("projects", "geth-pr"), "go-ethereum #35994");
        if (r.id.startsWith("internal-")) link("#archive/projects?type=Regular+Session&q=" + encodeURIComponent(r.field), "Project reports");
        if (r.group === "External Session" && !first) link("#archive/events?type=External+Session", "External sessions");
      }
      if (k === "gallery") link(path("events", r.event), "View event");
      return items.map(([href, label]) => '<a href="' + txt2(href) + '" ' + (href.startsWith("https:") ? 'target="_blank" rel="noopener noreferrer"' : "") + ">" + txt2(label) + arrow2 + "</a>").join("");
    }
    const siblings = () => {
      const rows = tab === "activities" ? found.filter((r) => r.kind === selected.kind) : found;
      return (selected.kind === tab || tab === "activities") && rows.some((r) => r.id === selected.record.id) ? rows : data[selected.kind];
    };
    function read(k, r, slide = 0) {
      selected = { kind: k, record: r };
      const gallery = k === "gallery", rows = siblings();
      const idx = rows.findIndex((row) => row.id === r.id);
      const pos = (n) => String(n).padStart(2, "0");
      const year = r.date ? stamp(r.date) : r.period || "";
      const caption = set([year, k === "awards" ? "Awards" : r.group, r.team]).join("　/　");
      const turn2 = '<div class="read-steps" ' + (rows.length < 2 ? "hidden" : "") + '><button data-dir="-1" aria-label="Previous">' + icon("back") + '</button><span class="mono">' + pos(idx + 1) + " / " + pos(rows.length) + '</span><button data-dir="1" aria-label="Next">' + icon("next") + "</button></div>";
      const linkRow = related(k, r);
      const blurb = k === "awards" ? '<ul class="medals">' + r.prizes.map((p) => "<li><span>" + txt2(p.prize) + "</span><span>" + txt2(p.team || "") + "</span></li>").join("") + "</ul>" : "<p>" + txt2(r.description || r.field || "") + "</p>";
      const visual = artwork(r, true);
      reader.dataset.type = k;
      const focused = reader.open ? document.activeElement?.dataset?.dir : null;
      reader.innerHTML = '<div class="read-shell"><header class="read-head"><button class="leave-record">' + icon("back") + headings[tab] + "</button>" + turn2 + '<button aria-label="Close" class="leave-x">' + icon("close") + '</button></header><div class="read-content">' + visual + '<div class="read-copy"><span class="read-label">' + txt2(caption) + '</span><h2 id="entry-title" tabindex="-1">' + txt2(r.title) + "</h2>" + (gallery ? "" : blurb) + '<div class="record-actions">' + linkRow + "</div></div></div></div>";
      const wasOpen = reader.open;
      if (!reader.open) reader.showModal();
      reader.scrollTop = 0;
      const focusBtn = focused && $2('[data-dir="' + focused + '"]', reader);
      (focusBtn || $2("#entry-title", reader)).focus({ preventScroll: true });
      if (canMove()) {
        const box = wasOpen ? $2(".read-content", reader) : reader;
        const shift = slide ? "translateX(" + slide * 15 + "px)" : "translateY(13px)";
        box.animate([{ opacity: 0.1, transform: shift }, { opacity: 1, transform: "none" }], { duration: wasOpen ? 220 : 330, easing: "cubic-bezier(.2,.77,.17,1)" });
      }
    }
    function turn(step) {
      const rows = siblings();
      if (rows.length < 2) return;
      const row = rows[(rows.findIndex((r) => r.id === selected.record.id) + step + rows.length) % rows.length];
      history.replaceState(history.state, "", path(selected.kind, row.id));
      read(selected.kind, byId(selected.kind, row.id), step);
    }
    function dismiss() {
      selected = null;
      if (reader.open) reader.close();
    }
    function exit() {
      if (history.state?.archive) history.back();
      else {
        const parent = tab === "awards" ? "#achievements" : "#work";
        history.replaceState(null, "", parent);
        route();
        $2(parent).scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
    function exitRecord() {
      if (history.state?.reader) history.back();
      else {
        dismiss();
        history.replaceState(history.state, "", url());
      }
    }
    reader.onclick = (e) => {
      const hit = e.target.closest("[data-dir]");
      if (hit) turn(+hit.dataset.dir);
      if (e.target.closest(".leave-x") && history.state?.archive && $2("#sheet[open] .dep-sheet")) {
        exit();
        return;
      }
      if (e.target === reader || e.target.closest(".leave-record,.leave-x")) exitRecord();
    };
    reader.onkeydown = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        turn(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    reader.oncancel = (e) => {
      e.preventDefault();
      exitRecord();
    };
    book.oncancel = (e) => {
      e.preventDefault();
      exit();
    };
    $2(".library-back", book).onclick = $2(".library-exit", book).onclick = exit;
    function route() {
      const current = location.hash.slice(1);
      if (!isArchive(current)) {
        dismiss();
        if (book.open) {
          book.close();
          origin?.focus({ preventScroll: true });
          origin = null;
        }
        return;
      }
      const [parts, args] = current.split("?"), [, group, id] = parts.split("/");
      const k = ids.includes(group) ? group : "activities";
      const r = id && byId(k, id);
      if (r) {
        if (!book.open) {
          const fromTeam = $2("#sheet[open] .dep-sheet");
          const filters2 = new URLSearchParams();
          if (fromTeam && ["publications", "projects"].includes(k)) {
            filters2.set("type", r.group);
            if (k === "projects") filters2.set("view", "list");
          }
          openShelf(k, filters2);
        }
        read(k, r);
      } else {
        const resume = book.open && reader.open && (url() === location.hash || location.hash === "#archive" && url() === "#archive/activities");
        dismiss();
        if (!resume) openShelf(k, args);
      }
    }
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#archive"]');
      if (!a || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || e.defaultPrevented) return;
      e.preventDefault();
      const opening = !book.open;
      if (opening) origin = a;
      const item = !!a.hash.split("?")[0].split("/")[2];
      if (!item && reader.open && history.state?.reader) {
        const next = a.hash;
        const after = () => {
          history.replaceState(history.state, "", next);
          route();
        };
        window.addEventListener("popstate", after, { once: true });
        history.back();
        return;
      }
      const push = opening || item && !reader.open;
      const state = opening ? { archive: true } : item && !reader.open ? { reader: true } : history.state;
      if (push) history.pushState(state, "", a.hash);
      else history.replaceState(state, "", a.hash);
      route();
    });
    if (isArchive(location.hash.slice(1))) {
      $2(location.hash.startsWith("#archive/awards") ? "#achievements" : "#work").scrollIntoView({ block: "start", behavior: "instant" });
      route();
    }
    return function handleArchiveHistory2() {
      if (!book.open && !isArchive(location.hash.slice(1))) return false;
      route();
      return true;
    };
  }

  var blockRows = [
    "....qTTTTTTTTTTq..",
    "..qTcccccccccTTTq.",
    ".qTcTTTTTTTTTqqqql",
    "TqqqqqqqqqqqqllllD",
    "qBBBBBBBBBBBBllDDD",
    "qBBBBBBBBBBBBllDDD",
    "qBBBBBBBBBBBBllDDD",
    "qBBBBBBBBBBBBllDDD",
    "qBBBBBBBBBBBBllDDD",
    "qBBBBBBBBBBBBllDDD",
    "qBBBBBBBBBBBBllDDD",
    "lBBBBBBBBBBBBllDDD",
    "lBBBBBBBBBBBBllDDD",
    ".DDDDDDDDDDDDDnnn.",
    "..nnnnnnnnnnnnn..."
  ];
  var birdW = 104;
  var birdH = 72;
  var ox = 29;
  var oy = 16;
  var birdSwatches = {
    ".": "#00000000",
    X: "#02122f",
    N: "#091c3e",
    I: "#102751",
    J: "#224379",
    L: "#365f98",
    Q: "#6085c0",
    C: "#9db9ff",
    E: "#e3ecff",
    F: "#fffdf0",
    W: "#ffffff",
    u: "#eff5ff",
    v: "#d1e6ff",
    w: "#a4caff",
    z: "#729cde",
    b: "#463548",
    K: "#14132b",
    Y: "#ffcd35",
    y: "#ffdf62",
    A: "#ffa523",
    a: "#df751c",
    R: "#ad4b2b",
    H: "#fff6b1",
    o: "#ffafb0",
    p: "#f6787f",
    D: "#092974",
    B: "#143aa8",
    U: "#0b7ff9",
    V: "#129af0",
    T: "#5f8bff",
    q: "#2f6bff",
    l: "#1c4fe0",
    n: "#143aa8",
    c: "#9db9ff"
  };
  function perchFlutter(t, holding = false) {
    if (t <= 0.12 || t >= 1.14) return null;
    const ramp2 = (a, b) => {
      const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };
    const pulse2 = (a, b, c) => ramp2(a, b) * (1 - ramp2(b, c));
    const spread = ramp2(0.19, 0.39) * (1 - ramp2(0.93, 1.14));
    const lift = pulse2(0.22, 0.42, 0.57) + 0.84 * pulse2(0.57, 0.75, 0.92);
    const dip = 2 * pulse2(0.12, 0.22, 0.35) + pulse2(0.45, 0.56, 0.67) + pulse2(0.83, 0.93, 1.1);
    return {
      perched: true,
      ...holding && { blockY: 31 + Math.round(dip + spread) },
      open: 0.66 * spread + 0.15 * lift,
      flap: -0.44 - 1.01 * lift,
      lag: -0.5 * spread * Math.sin((t - 0.235) * Math.PI / 0.17),
      crush: Math.round(dip),
      breath: lift > 0.56 ? -1 : 0,
      joy: t > 0.29 && t < 0.87
    };
  }
  function blockSprite(k = {}) {
    const {
      frame = 0,
      blink = 0,
      gaze = 0,
      peek = 0,
      joy = false,
      wave = 0,
      scratch = 0,
      rub = 0,
      crush = 0,
      breath = 0,
      tilt = 0,
      drift = 0,
      airborne = 0,
      face = "classic",
      bank = 0,
      roll = 0,
      blockX = 10,
      blockY = 31 + Math.min(crush, 1),
      hideBlock = airborne > 0,
      gazeY = 0,
      reach: reach2 = 0,
      give = 0,
      hug = 0
    } = k;
    const hooked = face === "bold";
    const eagle = face === "eagle";
    const a = new Uint8Array(birdW * birdH);
    function dot(x, y, c2) {
      a[(oy + y) * birdW + ox + x] = c2.charCodeAt(0);
    }
    function row(x, r, y, c2) {
      if (r >= x)
        a.fill(
          c2.charCodeAt(0),
          (oy + y) * birdW + ox + x,
          (oy + y) * birdW + ox + r + 1
        );
    }
    function stamp2(x, y, img, dir = 1) {
      for (let j = 0; j < img.length; j++)
        for (let i = 0; i < img[j].length; i++) {
          const c2 = img[j][i];
          if (c2 !== "." && c2 !== " ") dot(x + dir * i, y + j, c2);
        }
    }
    function band(y, x, r, c2) {
      let l = x, h = r;
      for (const p of c2[0]) dot(l++, y, p);
      for (const p of c2[2]) dot(h--, y, p);
      row(l, h, y, c2[1]);
    }
    function wing2(s) {
      const right = s === 1;
      const liftHand = !right && wave;
      const flex = liftHand ? wave : k.open === void 0 ? frame ? 1 : 0 : k.open;
      const flap = k.flap === void 0 ? (frame - 3) * 0.42 : k.flap;
      const lag = k.lag || 0;
      const span = k.perched ? 0.63 : (right ? 1 : 1 - 0.14 * bank) * (1 + 0.14 * Math.min(0, lag));
      const beat2 = liftHand ? -0.91 + 0.12 * drift : flap - s * (0.17 * bank + roll);
      const rootX = right ? 37 - 5 * bank : 5 - 5 * bank, rootY = 31 + crush - (right ? 3 : 10) * bank;
      const joint = 1 - flex;
      const ready = right ? 2.55 - 2 * reach2 + 0.27 * give : 1.99 + 0.73 * reach2 + 0.4 * hug;
      const lift = right ? scratch : 0;
      const angle = (joint * ready + beat2 * flex) * (1 - lift) + (-1.07 + 0.34 * rub) * lift;
      const width = (right ? 5.6 - 0.75 * lift : 4.68) + (liftHand ? 0.54 : 1.42) * flex - (right ? 0 : 0.65 * bank);
      const shadow = right ? 0.042 : 4e-3;
      const length = (right ? 11.9 + 11.1 * reach2 ** 3 : 7.5 + 6 * reach2 + 4 * hug) * joint + (18.1 - 2.3 * rub) * lift ** 3 + (liftHand ? 18.4 : (23.5 + 1.2 * lag) * span) * flex;
      const ex = rootX + s * Math.cos(angle) * length * 0.46;
      const ey = rootY + Math.sin(angle) * length * 0.46 - 1.1 * flex;
      const trail = angle + flex * (liftHand ? 0.19 : 0.16 - 0.54 * lag - 0.14 * bank) - (0.26 + (right ? 0.83 * reach2 : 0)) * joint - (0.82 + 0.31 * rub) * lift;
      const tipX = ex + s * Math.cos(trail) * length * 0.54;
      const tipY = ey + Math.sin(trail) * length * 0.54;
      const arc2 = (x, y, a2, b, r, t) => {
        const U = x - a2, V = y - b;
        const u = (U * s * Math.cos(r) + V * Math.sin(r)) / t;
        const v = -U * s * Math.sin(r) + V * Math.cos(r);
        return [u, v];
      };
      const xl = Math.floor(Math.min(rootX, ex, tipX) - 11), xr = Math.ceil(Math.max(rootX, ex, tipX) + 10);
      const yt = Math.floor(Math.min(rootY, ey, tipY) - 11), yb = Math.ceil(Math.max(rootY, ey, tipY) + 10);
      for (let y = yt; y <= yb; y++)
        for (let x = xl; x <= xr; x++) {
          const [u, v] = arc2(x, y, rootX, rootY, angle, length);
          let depth = 1 - ((u - 0.25) * length / (0.256 * length + 3.15)) ** 2 - ((v + 0.42 * flex) / width) ** 2;
          const [q, z] = arc2(x, y, ex, ey, trail, length);
          const z1 = flex * 1.32;
          const feather = 1 - ((q - 0.24) * length / (0.31 * length + 3.4)) ** 2 - ((z + z1) / (width - 1.02 * flex)) ** 2;
          const second = 1 - ((q - 0.16) * length / (0.26 * length + 2.85)) ** 2 - ((z - 2.8 * flex) / (width - 1.9 * flex)) ** 2;
          let d = Math.max(depth, feather, second);
          if (lift > 0.83 && q > 0.08) {
            const v2 = q * length;
            for (const edge of [-1, 1]) {
              const end = (v2 - 0.58 * length + edge * 1.4) / 3.6;
              d = Math.max(d, 1 - end ** 2 - ((z - 3.6 * edge) / 1.7) ** 2);
            }
          }
          if (hooked && flex > 0.5 && q > 0.04) {
            const fan = 2 * flex - 1;
            for (let i = 0; i < 3; i++) {
              const along = q * length - 8 + i * 1.75;
              const across = z + 3.2 - i * 3.5 - (i - 1) * 0.1 * along;
              const primary = 1 - (along / (4 + fan * 5.6)) ** 2 - (across / (2.25 * fan)) ** 2;
              d = Math.max(d, primary);
            }
          }
          if (eagle && !liftHand && flex > 0.55 && q > 0) {
            const fan = (flex - 0.55) / 0.45;
            for (let i = 0; i < 4; i++) {
              const along = q * length - (8.7 - i * 1.35) * span;
              const across = z + 4 - i * 3.12 - (i - 1.45) * 0.21 * along;
              const primary = 1 - (along / ((4 + fan * 8.15) * span)) ** 2 - (across / (2.1 * fan)) ** 2;
              d = Math.max(d, primary);
            }
          }
          if (d < 0) continue;
          const dy = (y - (rootY + (tipY - rootY) * Math.min(1, Math.max(0, u)))) / width;
          const side2 = (x - (rootX + (tipX - rootX) * Math.min(1, Math.max(0, u)))) / width;
          const shade = -0.49 * dy - 0.15 * side2 + 0.41 * d + 0.048 * ((x ^ y) & 1) - shadow;
          let tone = shade > 0.47 ? "J" : shade > 0.12 ? "I" : shade > -0.22 ? "N" : "X";
          if (flex > 0.35) {
            if (z < -0.3 * width && q > -0.13 && shade > 0.28) tone = "L";
            if (z < -0.59 * width && q > -0.15 && shade > 0.23) tone = "Q";
            if (z < -0.75 * width && q > 0.01 && shade > 0.23) tone = "C";
            if (z > 1.1 && q > 0.2 && z < 2.15) tone = "N";
          }
          if (lift > 0.5 && q > 0.04) {
            tone = z > 2.7 ? "L" : z > 0.6 ? "J" : z > -2.3 ? "I" : "N";
            if (q > 0.38 && Math.abs(z) > 1.75 && Math.abs(z) < 2.7) tone = "X";
          }
          if (hooked && !lift && flex <= 0.35 && right) {
            if (z < -1.7 && q > -0.24 && z > -3.1) tone = "L";
            if (z < 0.7 && z > -0.55 && q > 0.12) tone = "J";
          }
          if (d < 0.12 && shade < -0.03) tone = "X";
          dot(x, y, tone);
        }
    }
    const c = crush;
    const headY = c + breath + Math.round(4 * bank);
    const hx = peek;
    const inSky = k.open === void 0 ? frame > 0 : k.open > 0.5;
    if (inSky) wing2(-1);
    const tailX = 39 + Math.round(6 * bank);
    const tailY = 36 + c - Math.round(16 * bank);
    if (bank > 0) {
      const fan = [
        ".................vWWu",
        "...............vWFFFuv",
        ".............uWFFuuww",
        "...........uFFFuwwFFFFv",
        ".........vFFFuwFFFFFFFv",
        ".......vuFFvFFFFFuuuvw",
        ".....vuuuvFFFuuuwFFFFFv",
        "...JLvuuFFuvvFFFFFuuuuv",
        "..JIILvuuuvFFFFFFuuuvv",
        ".IIINLwuuFFFFuuvvvvww",
        "IINNNJwuuuuuvvvvwww",
        "NNNNXXwvvvvwwww",
        "...XXNNwwww"
      ];
      stamp2(
        tailX - Math.round(22 * (1 - bank)),
        tailY - Math.round(6 * (1 - bank)),
        fan
      );
    }
    stamp2(tailX - Math.round(2 * bank), tailY + Math.round(5 * bank), [
      ".....JL",
      "..JJJJJIN",
      ".JJIIIIIIN",
      "IIIIIIINN",
      "IIINNNNN",
      "NNNNXX"
    ]);
    const torso = [
      [6, 39],
      [5, 40],
      [5, 41],
      [4, 41],
      [4, 41],
      [4, 41],
      [4, 41],
      [4, 41],
      [4, 41],
      [4, 41],
      [4, 41],
      [4, 41],
      [5, 41],
      [5, 40],
      [6, 40],
      [6, 39],
      [7, 38],
      [9, 37],
      [11, 36],
      [13, 34],
      [15, 32],
      [17, 29]
    ];
    for (let y = 26 + c; y <= 47 - Math.round(3 * bank); y++) {
      const [l, r] = torso[y - 26];
      const left = l + Math.round(bank * ((y - 30) * 0.77 + Math.max(0, y - 42) ** 2));
      const right = r + Math.round(bank * (11 - 0.29 * (y - 26) - Math.max(0, y - 42) ** 2));
      band(y, left, right, [
        y > 41 ? "XI" : "NJI",
        y < 30 ? "N" : y < 39 - 2 * bank ? "I" : y < 44 - 2 * bank ? "N" : "X",
        y > 43 ? "XXN" : "XNII"
      ]);
      if (y < 44 - 3 * bank) {
        const shade = 35 + Math.round(7 * bank);
        row(shade, Math.max(shade, right - 3), y, "N");
      }
    }
    if (airborne > 0.5) {
      stamp2(9 + Math.round(5 * bank), 30 + Math.round(4 * bank), [
        "JJJIIIIJJJIIIIIIIIIJJJ",
        ".JJJJJJIIINNIIIIIIJJJI",
        "....IIINNNNNNNNIIIINN",
        ".....NNNNIINNNNNNN",
        "......IIIIJNIII"
      ]);
    }
    if (inSky) wing2(1);
    const head2 = [
      [13, 30],
      [10, 34],
      [9, 36],
      [7, 37],
      [6, 38],
      [5, 39],
      [5, 40],
      [4, 40],
      [4, 41],
      [4, 41],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [3, 42],
      [4, 41],
      [5, 41],
      [9, 37],
      [13, 33]
    ];
    function feathery(x, y) {
      let top = 27;
      if (x > 6 && x < 10) top = 25;
      if (x >= 10 && x < 14) top = 28;
      if (x >= 14 && x < 21) top = 30;
      if (x >= 21 && x < 27) top = 28;
      if (x >= 27 && x < 31) top = 25;
      if (x >= 31 && x < 37) top = 27;
      if (x >= 37 && x < 40) top = 25;
      if (y > top) return ".";
      if (y === top) return x <= 22 ? "v" : "w";
      if (y === top - 1 && x > 26) return "v";
      if (y === top - 1) return "u";
      return "";
    }
    if (hooked) {
      stamp2(25 + hx, headY - 1 + tilt, [
        "........uWWWWWW",
        "....WWWWWWFFv",
        "..WWWWFFFFFuv",
        "WFFFFFFFFFuuv..WWW",
        "FFFFFFFFFFFFWWWWFv",
        "FFFFFFFFFFFFFFFuv",
        "FFFFFFFFFFFFFuuv",
        "FFFFFFFFFFFFuuv"
      ]);
      stamp2(35 + hx, headY + 10, [
        "uuuvvv",
        "uuvvvvww",
        "uuuvvvvw",
        "uuvvvvvvw",
        "uuvvvvvvvw",
        "uuvvvvvvvvww",
        "uuvvvvvvvvvvw",
        "uuvvvvvvvwww",
        "uuvvvvvvw",
        "uvvvvvvvvw",
        "uvvvvvvvvvw",
        "uvvvvvvvvvvww",
        "vvvvvvvvvvvwww",
        "vvvvvvvvvwww",
        "vvvvvvvww",
        "vvvvvvvvw",
        "..vvvvvvvw",
        "....vvvvvww",
        "......wwwww"
      ]);
    } else
      stamp2(0 + hx, headY - 1 + tilt, [
        ".....uFFFFF",
        "....WFFFFFFFu",
        "......WFFFFFuu",
        "..uFFFFFuFFFuvv",
        ".WFFFFFFFFFFuvv",
        "WFFFFFFFFFFFFuv",
        "..vvuFFFFFuuuu",
        "...WFFFFFuuvv",
        "..WFFFFFuuvv.",
        ".WFFFFFuuvv..",
        "vvuuvvv......"
      ]);
    for (let i = 0; i < head2.length; i++) {
      const [l, r] = head2[i], y = i + 2, yy = y + headY;
      for (let x = l; x <= r; x++) {
        const u = feathery(x, y);
        if (u === ".") continue;
        const odd = (x + y) % 2;
        let color = "F";
        const dist = r - x;
        if (y <= 3 || x <= l + 1) color = "W";
        if (y > 3 && dist === 0) color = "w";
        if (y > 3 && dist === 1) color = "v";
        if (y > 4 && dist > 1) {
          const w = Math.min(8, Math.floor((y - 3) * 0.58));
          if (dist < 0.56 * w || dist < 0.65 * w && odd) color = "v";
          else if (dist < w || dist === w && odd) color = "u";
        }
        if (y < 7 && x < l + 6) color = "W";
        if (x < 9 && y >= 21) color = "u";
        if (x > 10 && x < 28 && y < 6 && odd) color = "W";
        dot(x + hx, yy, u || color);
      }
    }
    if (hooked) {
      stamp2(6 + hx, headY + 23, [
        "uFFFFFFuFFFFFFFFuFFFFFFuFFFFFFuu",
        "uFFFFFFuFFFFFFFFuFFFFFFuFFFFFuuu",
        "uuFFFFFuFFFFFFFFuFFFFFFuFFFFuuuv",
        ".vuFFFuuFFFFFFFuuFFFFFFuFFFuuuvv",
        "...uFFvuFFFFFFuuvuFFFFvuuFuvv.vv",
        "....uvuFFFFFFuuv.uFFFv..uvv....v",
        "....v..uvFFFuuv..vuFv....v",
        "........vuFuv.....vv",
        ".........vvv"
      ]);
    }
    const fx = hx + gaze;
    const fy = 14 + headY + Math.round(bank) + gazeY;
    const eye = joy ? [".KK.", "K..K"] : blink > 1 ? ["bKKb"] : blink ? ["bKKb", ".bb."] : hooked ? [".KK.", "KWKK", "KKKK", "KKKK", ".KK."] : [".KK.", "KKK.", "KKK.", ".KK."];
    for (let side2 of [-1, 1]) {
      if (side2 === -1 && bank > 0.5) continue;
      const x = side2 === -1 ? fx + (hooked ? 6 : 8) - Math.round(10 * bank) : fx + 25 - Math.round(12 * bank);
      const y = fy + (side2 === 1 ? tilt : 0);
      if (side2 === -1 && bank >= 0.375) {
        stamp2(
          fx + (bank === 0.5 ? 3 : 4),
          y,
          bank === 0.5 ? [".", "K", "K"] : ["K.", "KK", "KK", "K."]
        );
        continue;
      }
      if (scratch > 0.82 && !wave) {
        stamp2(
          x,
          y + 1,
          side2 < 0 ? ["KK..", "..KK", "KK.."] : ["..KK", "KK..", "..KK"]
        );
      } else stamp2(x, y + (joy || blink ? 2 : 0), eye);
      if (hooked) stamp2(x, y + 6, ["oooo"]);
      else if (side2 === 1 || bank < 0.31)
        stamp2(x + (side2 === -1 ? -2 : 1), y + 5, [".ooo.", "ooooo"]);
    }
    const bill = fx + 12 - Math.round(16 * bank) + Math.round(4 * bank * (1 - bank));
    if (bank >= 0.5) {
      stamp2(bill, fy + 1, [
        "......AYYYAA",
        "....AYyHHyyyA",
        "..AYyHHyyyyYYA",
        ".AYyyyyYYYYYYA",
        "AYyYYYYYYYYYAa",
        "AYYYYAAAAAAaa",
        "aYYYaaRRaaa",
        "aYYAa...aa",
        "aYAa",
        ".YAa",
        ".aYA",
        "..aa"
      ]);
    } else if (eagle) {
      stamp2(bill, fy + 1, [
        "....AYYYA",
        "..AYHHyYYA",
        ".AYHyyyYYYA",
        "AYyyyYYYYYA",
        "AYYYYYYYAAa",
        "aYYYAAaaaa",
        "aYYAaAYAa",
        "aYAa..aa",
        ".YA",
        ".aA",
        "..a"
      ]);
    } else if (hooked) {
      stamp2(bill - 2, fy + 2, [
        ".....aAYYYAA",
        "...aYyHHHyyyA",
        "..AYHHyyyAYYYA",
        ".AYyyyYYaAYYYA",
        ".AYyYYYYYYYAaa",
        "aYYYYAAAAaaRR",
        "aYYYAaRAYYAa",
        "aYYAa..RaaR",
        "aYAa",
        ".YA",
        ".aa"
      ]);
    } else
      stamp2(bill + 1, fy + 1, [
        "...AYYYA.",
        "..YHHyyyA",
        ".YHyyyyYYA",
        "AYyyyYYYYA",
        "AYYYYYYYAa",
        "aYYYAAAaa.",
        "aYYaAAAa..",
        "aYa.......",
        "aA........"
      ]);
    const feet = [
      "...aa...",
      "..AYYA..",
      ".YHyyYA.",
      "AYyyYYYa",
      "AYYYYYYa",
      "aYYYAAAa",
      ".aAAAaa.",
      "..aaa..."
    ];
    if (airborne < 1) {
      const tuck = Math.round(airborne * 7);
      const toes = feet.slice(0, 8 - tuck);
      stamp2(5 + tuck, 41 + Math.round(tuck * 0.25), toes);
      stamp2(24 - Math.round(tuck * 0.45), 42 + Math.round(tuck * 0.25), toes);
    }
    if (!hideBlock) stamp2(blockX, blockY, blockRows);
    if (!inSky) {
      wing2(-1);
      wing2(1);
      if (rub > 0.24) {
        const y = headY - 3 + Math.round(3 * rub);
        stamp2(38 + hx, y, ["..WW.....", ".WW....WW", "WW...WWw.", "....Ww..."]);
      }
    }
    return a;
  }

  var surface = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
  var { sin, cos, abs, floor, ceil, round, exp, hypot, min, max } = Math;
  function noise(x, y) {
    let h = Math.imul(x, 521288629) ^ Math.imul(y, 349194683);
    h = Math.imul(h ^ h >>> 15, 739982445);
    h = Math.imul(h ^ h >>> 12, 695872825);
    return ((h ^ h >>> 15) >>> 0) / 4294967295;
  }
  var clamp = (t) => min(1, max(0, t));
  var mix = (x, y, k) => x + (y - x) * k;
  var smooth = (x, y, a) => {
    const u = clamp((a - x) / (y - x));
    return u * u * (3 - 2 * u);
  };
  var bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var ramp = [
    "#ffffff",
    "#f8fafe",
    "#eff6ff",
    "#e3ecff",
    "#cddfff",
    "#aacfff",
    "#81b9ff",
    "#5f9fff",
    "#3c8fff",
    "#2f6bff",
    "#1c4fe0",
    "#143aa8",
    "#02122f"
  ];
  function gridClouds(phone, bitmap) {
    const W = phone ? 790 : 2e3, H = phone ? 810 : 1250;
    const stage = surface(W, H), c = stage.getContext("2d");
    c.fillStyle = "#fff";
    c.fillRect(0, 0, W, H);
    const step = phone ? 6 : 7;
    const columns = ceil(W / step), rows = ceil(H / step);
    const cell = (i, j, t, size = step) => {
      c.fillStyle = ramp[max(0, min(ramp.length - 1, t))];
      const edge = floor((step - size) / 2);
      c.fillRect(i * step + edge, j * step + edge, size, size);
    };
    const banks = [
      [
        [-0.07, 0.48, 0.122],
        [0.018, 0.494, 0.074],
        [0.061, 0.49, 0.056],
        [0.11, 0.497, 0.031],
        [0.15, 0.497, 0.02],
        [0.183, 0.498, 0.011]
      ],
      [
        [0.74, 0.572, 0.016],
        [0.773, 0.568, 0.017],
        [0.795, 0.56, 0.02],
        [0.821, 0.557, 0.044],
        [0.89, 0.556, 0.08],
        [0.959, 0.555, 0.103],
        [1.04, 0.535, 0.14]
      ],
      [
        [-0.014, 0.71, 0.145],
        [0.045, 0.692, 0.12],
        [0.118, 0.7, 0.085],
        [0.186, 0.718, 0.064],
        [0.226, 0.728, 0.055],
        [0.278, 0.739, 0.028],
        [0.31, 0.753, 0.02]
      ],
      [
        [0.575, 0.798, 0.017],
        [0.632, 0.792, 0.03],
        [0.67, 0.792, 0.049],
        [0.72, 0.786, 0.073],
        [0.768, 0.782, 0.047],
        [0.81, 0.778, 0.069],
        [0.84, 0.767, 0.101],
        [0.92, 0.755, 0.14],
        [1.05, 0.749, 0.24]
      ]
    ];
    const arcs = banks.map(
      (bank, k) => bank.map(([x, y, r]) => [
        x + (phone ? (k % 2 ? 1 : -1) * 0.065 : 0),
        y,
        r * (phone ? 0.91 : 1)
      ])
    );
    const levels = [0.505, 0.58, 0.76, 0.798];
    function curl(x, y) {
      return sin(x * 28 + y * 6.1) * 0.52 + sin(x * 55 - y * 65) * 0.21 + sin(x * 11 + y * 9) * 0.24 + sin(95 * x + y * 36) * 0.1;
    }
    function glyph(i, j, ch, ink3) {
      const pat = bitmap[ch];
      c.fillStyle = ramp[ink3];
      for (let y = 0; y < 7; y++)
        for (let x = 0; x < 5; x++)
          if (pat[y] & 16 >> x)
            c.fillRect(i * step + x + 1, j * step + y, 1, 1);
    }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < columns; i++) {
        const x = (i + 0.5) / columns, y = (j + 0.5) / rows;
        const u = x - 0.5, side2 = abs(u) * 2, n = noise(i, j), m = noise(i + 908, j - 71), k = noise(i + 2047, j + 13);
        const dot = (bayer[(j & 3) * 4 + (i & 3)] + 0.5) / 16;
        const wave = curl(x, y), zig = 0.011 * wave + 4e-3 * sin(y * 48 + x * 22);
        const edge = smooth(0.33, 0.5, abs(u));
        const blue = smooth(phone ? 0.29 : 0.255, 0.64, y + zig + edge * 0.063);
        const tint = 1.3 + 3.77 * blue + 0.7 * side2 + 0.58 * wave;
        let ink3 = tint + 0.38 * (n - 0.5) + 1.02 * (dot - 0.5);
        if (y < 0.36) ink3 *= 0.23 + 0.77 * smooth(0.1, 0.36, y);
        const base = 0.86 + 0.012 * cos(x * 2 * Math.PI) + 0.019 * sin(19 * x) - 0.135 * side2 * side2 + zig;
        for (let b = 0; b < arcs.length; b++) {
          const level = levels[b];
          if (y > level + 0.024 || y < level - 0.26 || (b % 2 === 0 ? x > 0.36 : x < 0.52))
            continue;
          let dist = -1;
          for (const [cx, cy, r] of arcs[b]) {
            const dx = (x - cx) * (phone ? 0.99 : 1.17), dy = (y - cy) * (phone ? 1.54 : 1);
            dist = max(dist, r - hypot(dx, dy));
          }
          const d = dist + 35e-4 * wave;
          const under = level - y + 2e-3 * sin(x * 96);
          const mask2 = smooth(-5e-3, 0.012, d) * smooth(-0.014, 0.012, under);
          if (mask2) {
            let shadow = smooth(0, 0.063, d) * 1.9 + 2.3 * smooth(0.045, 0, under) + 1.13 * wave;
            ink3 = mix(ink3, 0.15 + shadow + 0.91 * (dot - 0.5), mask2);
          }
        }
        let terrain = smooth(-0.043, 0.017, y - base);
        const rx = abs(u) * 1.9;
        const plane1 = sin(
          (y - base) * 27 + rx * 13 + sin(12 * x) * 1.5 + cos(22 * y) * 0.56
        );
        const plane2 = cos((y - base) * 22 - rx * 12 + 0.9 * sin(9 * x + 4 * y));
        const pulse2 = 0.5 + 0.5 * sin(4.1 * x + 17 * y + cos(4 * x + 3.5 * y));
        let line = 0.25 + 0.26 * plane1 + 0.21 * plane2 + 0.22 * pulse2;
        ink3 = mix(
          ink3,
          1.6 + 4.9 * line + 1.52 * side2 + 0.68 * wave + 1.18 * (dot - 0.5),
          terrain
        );
        const deep = smooth(0.725, 0.95, y);
        ink3 += deep * (0.7 + 1.8 * side2 + 1.17 * sin(x * 11 + 4 * y));
        const tail = 1 - smooth(
          0.901 + 0.032 * side2 - 0.023 * wave,
          0.998 - 0.015 * cos(x * 10),
          y
        );
        const field = clamp(
          (0.42 + 0.38 * edge) * smooth(0.074, 0.176, y) + 0.6 * smooth(0.2, 0.46, y)
        );
        const wash = smooth(0.23, 0.41, y) + 0.19 * edge;
        const focus = phone ? 1 : smooth(0.49, 0.8, x + 0.055 * wave - 0.07 * cos(y * 8));
        const floorLine = smooth(0.745, 0.955, y + zig + x * 0.034);
        const mask = max(focus, floorLine);
        ink3 *= phone ? 1 : 0.06 + 0.94 * mask;
        if (!phone)
          ink3 += 3.5 * focus * smooth(0.05, 0.33, y) * (1 - smooth(0.3, 0.46, y));
        let value = clamp(ink3 / 11) * 11;
        let color = round(value + (k - 0.5) * (wash + 0.26) + 0.29 * (dot - 0.5));
        let opacity = clamp((field + focus * 0.14) * (0.36 + 0.64 * mask));
        if (y > 0.85) {
          const cliff = smooth(0.874, 1, y + 0.015 * wave + 0.013 * sin(x * 25));
          color = round(mix(color, 12, cliff));
          if (y > 0.985 || m < cliff * cliff) {
            cell(i, j, y > 0.99 ? 12 : color);
            continue;
          }
        }
        if (m > opacity) {
          if (n < 0.046 * tail) {
            cell(i, j, 2, 2);
          }
          continue;
        }
        const gap = noise(i - 17, j + 90);
        const sub = Math.max(
          0,
          Math.min(10, round(color * 0.66 + 0.3 * (dot - 0.5)))
        );
        if (y > 0.249) {
          c.fillStyle = ramp[sub];
          c.globalAlpha = smooth(0.249, 0.44, y) * 0.91;
          c.fillRect(i * step, j * step, step, step);
          c.globalAlpha = 1;
        }
        if (j % 2 === 0 && i % 2 === 0 && gap < 0.12 || j % 2 === 1 && i % 2 === 1 && gap < 0.065) {
          glyph(i, j, ".:+-=x#"[floor(k * 7)], min(10, round(color + 1.3)));
        } else {
          let w = step - 1;
          if ((n < 0.118 || m > 0.97) && k < 0.72) w -= 1 + floor(k * 3);
          if (y < 0.29 && n > smooth(0.22, 0.33, y)) {
            w = m < 0.07 ? step - 2 : 1;
            color = min(3, round((0.75 + 2.6 * k) * (0.58 + edge * 0.48)));
          }
          if (color === 0 && y > 0.34) color = n < 0.78 ? 0 : 1;
          cell(i, j, color, w);
        }
      }
    return stage;
  }
  var stageWidth = 172;
  var stageHeight = 212;
  var cobalt = [
    "#02122f",
    "#041b4d",
    "#062467",
    "#0a318a",
    "#10369d",
    "#143fae",
    "#134cc9",
    "#195ae0",
    "#2469ee",
    "#247aff",
    "#3996ff",
    "#58adff",
    "#8ecbff",
    "#b9e0ff",
    "#d8efff",
    "#f0faff",
    "#ffffff"
  ];
  var threshold = (i, j) => (bayer[(j & 3) * 4 + (i & 3)] + 0.5) / 16 - 0.5;
  function getMark(img) {
    const mask = surface(96, 96), c = mask.getContext("2d");
    c.drawImage(img, 0, 0, 96, 96);
    const raw = c.getImageData(0, 0, 96, 96).data;
    return (x, y) => x >= 0 && y >= 0 && x < 1 && y < 1 && raw[4 * (floor(96 * y) * 96 + floor(96 * x)) + 3] > 100;
  }
  function pedestal(c, logo) {
    const span = 105, angle = 0.675;
    const l = round(span * cos(angle)), r = round(span * sin(angle)), h = round(span * 0.87), ratio = 0.34;
    const bound = ceil(span * ratio) + 1;
    const top = round(span * ratio * 0.7);
    for (let i = -l; i <= r; i++) {
      const right = i > 0, k = right ? r : l;
      const u = right ? i / k : 1 + i / max(1, k);
      const near = top + round(-abs(i) * ratio);
      const far = round(top - ratio * (r + l) + ratio * abs(i - r + l));
      for (let j = far; j < near + h; j++) {
        const v = (j - near) / h;
        const grain = threshold(i, j);
        const topFace = j < near;
        let color;
        if (topFace) {
          const shade = 13.9 - 2.4 * (j + bound) / (2 * bound) + 1.7 * i / l;
          color = shade + grain * 2;
          if (j === far || j === near - 1) color = 16;
        } else {
          const n = noise(i, j);
          color = (right ? 5.9 - 3.25 * u - 2.7 * v : 8.9 - 2.4 * u - 4.65 * v) + 2.25 * grain;
          color += 0.63 * (n - 0.5) + 0.68 * sin(v * 6 + u * 4);
          if (i === 0) color = right ? 5 : 10;
          if (j === near) color = 11;
          if (j >= near + h - 1 || i === r || i === -l) color = 3;
          if (!right && logo((u - 0.15) / 0.7, (v - 0.088) / 0.7)) color = 16;
        }
        c.fillStyle = cobalt[clampColor(round(color))];
        c.fillRect(i, j, 1, 1);
      }
    }
  }
  var clampColor = (x) => max(0, min(16, x));
  var side = 18;
  var pitch = 0.38;
  var turnFrames = 33;
  var tileSize = 36;
  function token(mark, angle) {
    const buf = surface(tileSize, tileSize);
    const c = buf.getContext("2d");
    c.translate(tileSize / 2, tileSize / 2);
    const left = side * cos(angle), right = side * sin(angle);
    const mid = (left - right) / 2, half = (left + right) / 2;
    const height = side * Math.sqrt(1 - pitch ** 2);
    const peak = half * pitch - height / 2;
    const roof = (x) => x < mid ? peak - (mid - x) * pitch * right / left : peak - (x - mid) * pitch * left / right;
    for (let i = floor(-half); i < half; i++) {
      const x = i + 0.5;
      if (abs(x) >= half) continue;
      const front = x < mid;
      const u = front ? (x + half) / left : (x - mid) / right;
      const seam = round(roof(x)), bottom = round(roof(x) + height);
      const back = round(-roof(-x) - height);
      for (let j = back; j < bottom; j++) {
        const v = (j + 0.5 - seam) / height;
        const grain = threshold(i, j);
        let tint = front ? 7.2 + 4.4 * sin(angle) - 2.2 * u - 3.8 * v : 7.2 - 4.4 * cos(angle) - 1.6 * u - 3.6 * v;
        tint += 1.75 * grain;
        if (j < seam) {
          tint = 13.5 + x * 0.07 + 1.8 * grain;
          if (j === back) tint = 9;
          if (j === seam - 1) tint = 16;
        } else if ((front ? left : right) > 13 && mark((u - 0.104) / 0.79, (v - 0.105) / 0.79)) {
          tint = 16;
        } else if (j === seam || abs(x - mid) < 0.55) {
          tint += 2.1;
        }
        if (j === bottom - 1 || abs(x) > half - 1) tint = j < seam ? 8 : 1;
        c.fillStyle = cobalt[clampColor(round(tint))];
        c.fillRect(i, j, 1, 1);
      }
    }
    return buf;
  }
  function stageArt(mark) {
    const base = surface(stageWidth, stageHeight);
    const c = base.getContext("2d");
    c.translate(95, 89);
    pedestal(c, mark);
    for (let j = -7; j <= 7; j++)
      for (let i = -33; i <= 33; i++) {
        const d = (i / 32) ** 2 + (j / 7) ** 2;
        if (d + threshold(i, j) * 0.7 < 0.9 && j + 16 <= 25 - abs(i - 15) * 0.34) {
          c.fillStyle = cobalt[round(3 + d * 5)];
          c.fillRect(i - 15, j + 16, 1, 1);
        }
      }
    const tokens = Array.from({ length: turnFrames }, (_, f) => {
      const angle = 0.59 * (1 - 2 * f / (turnFrames - 1));
      return token(mark, angle < 0 ? Math.PI / 2 + angle : angle);
    });
    return { base, tokens, mark };
  }

  var { round: round2, floor: floor2, max: max2, min: min2, sin: sin2, cos: cos2, PI, abs: abs2 } = Math;
  var clamp2 = (v) => max2(0, min2(1, v));
  function ease(a, b, t) {
    const u = clamp2((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  }
  var pulse = (a, b, c, t) => ease(a, b, t) * (1 - ease(b, c, t));
  var arc = (t) => 4 * t * (1 - t);
  var ink2 = Object.fromEntries(
    Object.entries(birdSwatches).map(([k, v]) => [k.charCodeAt(0), v])
  );
  var beat = 3.2;
  var navy = [
    "#02122f",
    "#061736",
    "#091c3e",
    "#102751",
    "#163465",
    "#214583",
    "#325c9e",
    "#5f8bff"
  ];
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(round2(x), round2(y), round2(w), round2(h));
  }
  function star(c, x, y, s, color) {
    if (s < 0.4) return;
    rect(c, x - s, y, 2 * s + 1, 1, color);
    rect(c, x, y - s, 1, 2 * s + 1, color);
    if (s > 2) rect(c, x - 1, y - 1, 3, 3, color);
  }
  function egg(c, x, y, w, h, color) {
    for (let j = -h; j <= h; j++) {
      const d = round2(w * Math.sqrt(1 - (j / (h + 0.35)) ** 2));
      rect(c, x - d, y + j, d * 2 + 1, 1, color);
    }
  }
  function markOnShirt(c, mark, size) {
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++)
        if (mark((i + 0.5) / size, (j + 0.5) / size))
          rect(c, i - floor2(size / 2), j + 31, 1, 1, "#fff");
  }
  function wing(c, side2, angle, length) {
    const sx = side2 * 15, sy = 33;
    const a = cos2(angle), b = sin2(angle);
    for (let y = -25; y < 24; y++)
      for (let i = -10; i < 33; i++) {
        const x = i * side2, hx = i * a + y * b, hy = y * a - i * b;
        const u = hx / length, dist = abs2(hy + 1.6 * sin2(u * PI));
        const cuff = length * 0.7;
        let shade = -1;
        const edge = 6.7 - 2.1 * u;
        if (hx >= -5 && hx <= cuff && dist < edge && (hx > 0 || hx * hx + dist * dist < 38)) {
          shade = dist > edge - 1 ? 1 : dist > edge - 2 ? 3 : hy < -2.1 ? 5 : hy > 2 ? 2 : 4;
          if (hx > cuff - 3) shade = (round2(hy) % 2 ? 2 : 4) + (hy < 0 ? 1 : 0);
        } else if (hx >= cuff - 1) {
          for (let f = -1; f <= 1; f++) {
            const k = hy - 3 * f + 1.2 + 1.6 * u;
            const tip = length - 1.8 * abs2(f);
            if (((hx - cuff) / (tip - cuff + 1)) ** 2 + (k / 2.45) ** 2 < 1)
              shade = f < 0 ? 4 : f > 0 ? 1 : 2;
          }
        }
        if (shade >= 0) rect(c, sx + x, sy + y, 1, 1, navy[shade]);
      }
  }
  function sweatshirt(c, mark) {
    for (let j = 0; j <= 23; j++) {
      let w = round2(19 + 1.5 * sin2(j / 24 * PI) - max2(0, j - 19) * 0.65);
      if (j === 23) w--;
      for (let i = -w; i <= w; i++) {
        const edge = w - abs2(i);
        let tone = 3.8 - i / 25 + threshold(i, j) * 0.9;
        const collar = j < 4 - abs2(i) * 0.16;
        if (edge < 3) tone -= 1.5;
        if (j > 15 && abs2(i + 14) < 1.4 || j > 12 && abs2(i - 14 + 0.4 * (j - 13)) < 0.85)
          tone -= 1;
        if (j > 19 || collar) tone = 2 + (i % 2 === 0 ? 1 : 0) + 0.45 - i / 26;
        if (j === 23 || j === 0 || edge === 0) tone = 1;
        if (j === 20) tone = 2;
        rect(c, i, j + 26, 1, 1, navy[min2(6, max2(0, round2(tone)))]);
      }
    }
    markOnShirt(c, mark, 15);
  }
  function head(c, p) {
    const { gx, gy, joy, blink, tilt } = p;
    const raw = blockSprite({
      face: "eagle",
      hideBlock: true,
      blink,
      joy,
      gaze: gx,
      gazeY: gy,
      tilt,
      peek: 0,
      open: 0
    });
    for (let j = -1; j <= 30; j++) {
      for (let i = -3; i <= 46; i++) {
        const col = raw[(j + oy) * birdW + i + ox];
        if (!col || !"WFuvwKboyAYHRa".includes(String.fromCharCode(col)))
          continue;
        const px = i - 21;
        rect(c, px, j, 1, 1, ink2[col]);
      }
    }
  }
  function foot(c, x, y) {
    egg(c, x, y, 4, 4, "#cb6316");
    egg(c, x, y - 1, 4, 3, "#ffac25");
    egg(c, x - 1, y - 2, 3, 2, "#ffcd35");
    rect(c, x - 2, y - 3, 2, 1, "#fff6b1");
    rect(c, x + 1, y + 1, 1, 2, "#f48b21");
  }
  var load = 0.24;
  var release = 0.56;
  var landing = 1.68;
  var settle = 2.18;
  var rest = -0.095;
  var raised = -0.65;
  var folded = 1.34;
  var reach = (a) => 27 - 15 * ease(0.35, folded, a);
  function pose(time, high) {
    const n = floor2(time / beat);
    const t = time - n * beat;
    const side2 = n % 2 ? -1 : 1;
    const u = clamp2((t - release) / (landing - release));
    const pull = pulse(0, load, release, t);
    const absorb = pulse(landing, landing + 0.23, settle, t);
    const follow = pulse(release, release + 0.09, release + 0.3, t);
    const lift = clamp2((t - load) / (release - load));
    const from = rest + 0.41 * pull + (raised - rest) * lift * lift - 0.17 * follow + (folded - raised) * ease(release + 0.14, 1.34, t);
    const to = folded + (raised - folded) * ease(0.91, landing - 0.035, t) + (rest - raised) * ease(landing, landing + 0.23, t) + 0.33 * absorb;
    const dip = 3 * pull + 3 * absorb - 1.4 * follow;
    const dy = round2(dip);
    const hand = (angle, sign) => [
      sign * (15 + (reach(angle) - 1) * cos2(angle)),
      17.5 + (reach(angle) - 1) * sin2(angle) + dip
    ];
    const flight = t >= release && t < landing;
    const [sx, sy] = hand(raised, side2);
    const [x, y] = flight ? [sx * (1 - 2 * u), sy - dip - (high ? 40 : 34) * arc(u)] : t < release ? hand(from, side2) : hand(to, -side2);
    return {
      R: side2 > 0 ? from : to,
      L: side2 > 0 ? to : from,
      t,
      dy,
      x,
      y,
      spin: side2 > 0 ? u : 1 - u,
      phase: flight ? "toss" : t >= landing && t < settle ? "catch" : "hold",
      blink: t > 2.43 && t < 2.55 ? 2 : 0,
      joy: t > landing + 0.125 && t < landing + 0.44,
      tilt: round2(side2 * (pull - absorb)),
      gx: round2(3 * Math.tanh(x / 21)),
      gy: -round2(arc(u) * 3),
      breathe: round2(0.66 * sin2(2 * PI * t / beat))
    };
  }
  function paintPass(c, art, time, high = false) {
    const p = pose(time, high);
    c.clearRect(0, 0, stageWidth, stageHeight);
    c.drawImage(art.base, 0, 0);
    for (const [i, j, r, color] of [
      [22, 39, 2, "#1c4fe0"],
      [141, 55, 2, "white"],
      [150, 31, 1, "#2497ef"],
      [18, 75, 1, "white"],
      [50, 17, 1, "#91c5ff"]
    ])
      star(c, i, j, r * (0.69 + 0.38 * sin2(2 * PI * time / beat + i)), color);
    c.save();
    c.translate(80, 57);
    c.save();
    c.translate(0, p.dy);
    wing(c, -1, p.L, round2(reach(p.L)));
    wing(c, 1, p.R, round2(reach(p.R)));
    sweatshirt(c, art.mark);
    c.translate(round2(p.gx * 0.18), p.breathe);
    head(c, p);
    c.restore();
    for (const sign of [-1, 1]) {
      const kick = sin2(time * PI * 4 / beat) * sign;
      foot(
        c,
        sign * 10 + round2(kick * 1.4) - 1,
        54 + round2(sign * 3 + kick + min2(0, p.dy))
      );
    }
    const count2 = art.tokens.length;
    const tile = art.tokens[round2(p.spin * (count2 - 1))];
    c.drawImage(tile, round2(p.x) - tileSize / 2, round2(p.y) - tileSize / 2);
    const k = (p.t - landing) / 0.42;
    if (k > 0 && k < 1) {
      for (const [i, j, s] of [
        [1, -0.35, 2.2],
        [0.51, -1, 1.9],
        [1, 0.42, 1.4]
      ]) {
        const radius = 16 + 7 * k;
        star(
          c,
          p.x - p.side * radius * i,
          p.y + radius * j,
          s * (1 - k),
          i === 1 ? "#147bff" : "#fff"
        );
      }
    }
    c.restore();
    return p.phase;
  }
  function stampYear(face) {
    const glyphs = {
      S: [15, 16, 16, 14, 1, 1, 30],
      I: [31, 4, 4, 4, 4, 4, 31],
      N: [17, 25, 25, 21, 19, 19, 17],
      C: [14, 17, 16, 16, 16, 17, 14],
      E: [31, 16, 16, 30, 16, 16, 31],
      2: [14, 17, 1, 2, 4, 8, 31],
      0: [14, 17, 17, 17, 17, 17, 14],
      1: [4, 12, 4, 4, 4, 4, 14],
      7: [31, 1, 2, 4, 4, 8, 8]
    };
    const c = face.getContext("2d");
    c.save();
    c.setTransform(1, 0, 0, 1, 95, 114);
    for (const [line, size, top, space] of [
      ["SINCE", 1, 30, 4],
      ["2017", 2, 42, 3]
    ]) {
      const left = Math.round(
        (66 - (5 * size + space) * line.length + space) / 2
      );
      [...line].forEach((key, i) => {
        for (let u = 0; u < 5 * size; u++)
          for (let v = 0; v < 7 * size; v++) {
            const mask = glyphs[key][Math.floor(v / size)] & 16 >> Math.floor(u / size);
            if (!mask) continue;
            const x = left + i * (5 * size + space) + u;
            const y = top + v - Math.round(x * 0.34);
            c.fillStyle = "rgba(0,16,66,.65)";
            c.fillRect(x, y + 1, 1, 1);
            c.fillStyle = size === 1 ? "#afd9ff" : (x + v) % 4 === 0 ? "#bfdeff" : "#edf7ff";
            c.fillRect(x, y, 1, 1);
          }
      });
    }
    c.restore();
  }
  function mountRelief(container, mobile, paused2, hero) {
    const group = container.querySelector(".bay-relief"), canvas = group.querySelector("canvas"), trigger = group.querySelector("button");
    const sky2 = container.querySelector(".dotsky");
    const logo = new Image();
    logo.src = window.BAYAssets["symbol.png"];
    canvas.width = stageWidth;
    canvas.height = stageHeight;
    const c = canvas.getContext("2d");
    c.imageSmoothingEnabled = false;
    let delay = 0.32, t = 0, seen = false, disposed = false, art = null, frame = 0, previous = 0, lastPaint = -1, bonus = -1;
    const draw = () => {
      group.dataset.pose = paintPass(c, art, t, bonus === floor2(t / beat));
    };
    const run = (now) => {
      if (previous) {
        const step = min2(0.068, max2(0, now - previous) * 1e-3);
        if (delay > 0) delay -= step;
        else t += step;
      }
      previous = now;
      if (now - lastPaint >= 24) {
        lastPaint = now;
        draw();
      }
      frame = requestAnimationFrame(run);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      const play = !paused2() && !document.hidden && !document.querySelector("dialog[open]");
      trigger.disabled = !play;
      if (seen && art && play && !disposed) frame = requestAnimationFrame(run);
    };
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        seen = entry.isIntersecting && entry.intersectionRatio >= 0.36;
        sync();
      },
      { threshold: [0, 0.36] }
    );
    obs.observe(group);
    trigger.onclick = () => {
      delay = 0;
      const phase = t % beat;
      const next = floor2(t / beat) + (phase >= release ? 1 : 0);
      bonus = next;
      if (phase >= settle) t = next * beat;
    };
    Promise.all([logo.decode(), hero.startup]).then(() => {
      if (disposed) return;
      if (sky2) {
        const back = gridClouds(mobile, hero.cloudSource.bitmap);
        sky2.width = back.width;
        sky2.height = back.height;
        sky2.getContext("2d").drawImage(back, 0, 0);
      }
      art = stageArt(getMark(logo));
      if (group.hasAttribute("data-since")) stampYear(art.base);
      draw();
      group.classList.add("loaded");
      sync();
    });
    return {
      sync,
      destroy() {
        disposed = true;
        cancelAnimationFrame(frame);
        obs.disconnect();
        trigger.onclick = null;
      }
    };
  }

  function createBlockBounce(settled, tile, blockW, blockH) {
    const { max: max4, min: min4, random, sqrt: sqrt2 } = Math;
    let next, drop, flutterAt, hitsUntilFlutter;
    const flutterGap = () => 2 + Math.floor(random() * 3);
    const idle = { press: 0, look: 0, scratch: 0, rub: 0 };
    function reset() {
      drop = null;
      flutterAt = Infinity;
      hitsUntilFlutter = flutterGap();
      next = settled + 0.55 + 0.65 * random();
    }
    reset();
    function update2(t) {
      if (t < next) {
        return t < flutterAt ? idle : { ...idle, flutter: t - flutterAt };
      }
      if (!drop) {
        drop = {
          hit: t + 0.52 + 0.12 * random(),
          side: random() < 0.48 ? -1 : 1,
          height: 17 + 7 * random(),
          spread: 1.2 + 0.72 * random(),
          puffs: []
        };
      }
      const age = t - drop.hit;
      if (age > 2.3) {
        drop = null;
        next = t + 0.25 + 1.7 * random();
        flutterAt = Infinity;
        if (--hitsUntilFlutter === 0) {
          hitsUntilFlutter = flutterGap();
          flutterAt = t + 0.36 * random();
          next = max4(next, flutterAt + 1.25);
        }
        return idle;
      }
      const press = 3.5 * max4(0, min4(age / 0.058, (0.23 - age) / 0.172));
      const follow = max4(0, min4(1, (age - 0.09) * 6, (0.86 - age) * 4));
      const lift = max4(0, min4(1, (age - 0.27) / 0.32, (1.68 - age) / 0.33));
      const scratch = lift * lift * (3 - 2 * lift);
      const stroke = max4(0, min4(2, (age - 0.59) / 0.38));
      const rub = Math.sin(Math.PI * stroke) ** 2;
      return {
        press,
        look: follow * drop.side * 2 * (1 - scratch),
        scratch,
        rub
      };
    }
    function puff(ctx, point, t, unit) {
      const u = (t - point.time) / 0.56;
      if (u < 0 || u >= 1) return;
      const spread = max4(1.3, unit) * (point.bank ? 1.35 : 1);
      ctx.globalAlpha = min4(1, 2.4 * (1 - u));
      for (let i = 0; i < 16; i++) {
        const fleck = i >= 6;
        const d = (i % 2 ? 1 : -1) * (1 + i * 5 % 7 + (9 + i * 7 % 17) * u);
        const lift = (4 + i * 7 % 13 + (fleck ? 5 : 0)) * 4 * u * (1 - u);
        const x = Math.round(point.x + spread * d);
        const y = Math.round(point.y + spread * (9 * u * u - lift));
        const pixel = max4(1, Math.round(spread * (1 - u)));
        if (fleck || u > 0.76) {
          ctx.fillStyle = i % 3 ? "#fffef5" : "#b2d9ff";
          const r2 = pixel * (1 + i % 2);
          ctx.fillRect(x, y, r2, r2);
          continue;
        }
        const r = pixel * (i % 3 === 0 ? 3 : 2);
        ctx.fillStyle = "#a3ceff";
        ctx.fillRect(x - r, y, 2 * r, 2 * pixel);
        ctx.fillStyle = "#fffef5";
        ctx.fillRect(x - r - pixel, y - pixel, 2 * (r + pixel), 2 * pixel);
        ctx.fillRect(x - r + pixel, y - 2 * pixel, 2 * (r - pixel), pixel);
      }
      ctx.globalAlpha = 1;
    }
    function paint(ctx, t, { parentWidth: w, height: h }, air, letters, light) {
      if (!drop) return;
      const unit = air.unit;
      const age = t - drop.hit;
      const perch = air.landX * w;
      const crown = air.landY * h - 47.3 * unit;
      const size = blockW * unit;
      const halfHeight = blockH * unit / 2;
      if (perch < unit * 74) drop.side = 1;
      const sign = drop.side;
      const impact = perch + (2 + sign * 5) * unit;
      let x = impact, foot2, angle;
      if (age < 0) {
        const u = (t - next) / (drop.hit - next);
        foot2 = (crown + 3) * u * u - 3;
        angle = -sign * (1 - u) * 0.38;
      } else {
        const time = max4(0, age - 0.058);
        const gravity = max4(740 * unit, 1.8 * h);
        const peak = sqrt2(
          2 * min4(drop.height * unit, max4(0, crown - size * 1.15)) / gravity
        );
        const speed = 17 * unit * drop.spread / max4(0.11, peak);
        const room = (sign < 0 ? impact : w - impact) - size;
        const travel = speed * time;
        x += sign * room * travel / Math.hypot(room, travel);
        foot2 = crown + 3.5 * unit * min4(1, age / 0.058) + gravity * time * (0.5 * time - peak);
        angle = sign * time * 5.8;
      }
      const cols = ctx.canvas.width / 2, rows = ctx.canvas.height / 2;
      const dx = w / cols, dy = h / rows;
      ctx.save();
      ctx.scale(2 / dx, 2 / dy);
      const falling = age > 0.22 && foot2 > air.landY * h - 6 * unit;
      if (falling && !drop.bank) {
        const start = max4(0, Math.floor((drop.last ?? foot2) / dy));
        const col = Math.floor(x / dx);
        for (let row = start; row <= min4(rows - 1, foot2 / dy); row++) {
          const q = row * cols + col;
          const bank = row > rows * 0.635 && !letters[q] && (light[q] > 164 || row > rows * 0.936);
          if (!bank && (drop.letter || letters[q] < 120)) continue;
          const point = { x, y: row * dy, time: t, bank };
          if (bank) drop.bank = point;
          else drop.letter = point;
          drop.puffs.push(point);
          if (bank) break;
        }
        drop.last = foot2;
      }
      if (!drop.bank || foot2 < drop.bank.y + 1.3 * size) {
        ctx.save();
        if (falling) {
          ctx.beginPath();
          const left = max4(0, Math.floor((x - size) / dx));
          const right = min4(cols, Math.ceil((x + size) / dx));
          for (let row = Math.floor((foot2 - 1.5 * size) / dy); row * dy < min4(foot2 + size, drop.bank?.y ?? h); row++) {
            for (let col = left; col < right; col++) {
              if (letters[row * cols + col] < 120)
                ctx.rect(col * dx, row * dy, dx, dy);
            }
          }
          ctx.clip();
        }
        ctx.translate(x, foot2 - halfHeight);
        ctx.rotate(angle);
        ctx.drawImage(tile, -size / 2, -halfHeight, size, 2 * halfHeight);
        ctx.restore();
      }
      for (const point of drop.puffs) puff(ctx, point, t, unit);
      ctx.restore();
    }
    return { update: update2, paint, reset };
  }

  var defaultHero = {
    face: "eagle",
    size: 75,
    year: "title",
    caption: true
  };
  function mountHero(root) {
    const hero = defaultHero;
    const $2 = (selector) => root.querySelector(selector);
    const controller = new AbortController();
    const { signal } = controller;
    function on(target, name, fn, options = {}) {
      target.addEventListener(name, fn, { ...options, signal });
    }
    const intro = $2(".intro-copy"), stage = $2(".stage"), visual = $2("#visual"), ctx = visual.getContext("2d", { alpha: false });
    const newCanvas = () => document.createElement("canvas");
    const textureLevel = 2;
    const photos = [
      "sky-landscape.webp",
      "sky-portrait.webp",
      "cloud-letters.png",
      "symbol.png"
    ].map((name) => {
      const img = new Image();
      img.src = window.BAYAssets?.[name] || "assets/" + name;
      return img;
    });
    const banner = $2(".founding-year");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const clamp4 = (t) => Math.max(0, Math.min(1, t));
    function smooth2(a, b, t) {
      let x = clamp4((t - a) / (b - a));
      return x * x * (3 - 2 * x);
    }
    let w = 0, h = 0, ratio, portrait, ready = false, still = motion.matches;
    const fieldCanvas = newCanvas(), fieldCtx = fieldCanvas.getContext("2d", { alpha: false });
    const cloudTex = newCanvas(), texCtx = cloudTex.getContext("2d", { willReadFrequently: true });
    let tex, tw, th, field, frame, L, H, tilesX, tilesY, stamps, seedMap, light, baseLight;
    const { sin: sin4, cos: cos4, abs: abs4, floor: floor4, min: min4, max: max4, round: round5, sqrt: sqrt2, PI: PI3, exp: exp3 } = Math;
    const mix2 = (a, b, t) => a + (b - a) * t;
    const air = {
      time: 0,
      x: 0,
      y: 0,
      px: 0.5,
      py: 0.25,
      xTarget: 0,
      yTarget: 0,
      tapX: 0,
      tapY: 0,
      tapT: -99,
      last: -99,
      hit: -99,
      birdX: 0.5,
      birdY: 0.2
    };
    const pack = (h2) => {
      let n = parseInt(h2.replace("#", ""), 16);
      return (4278190080 | (n & 255) << 16 | n & 65280 | n >> 16) >>> 0;
    };
    const bitmap = {
      " ": [0, 0, 0, 0, 0, 0, 0],
      ".": [0, 0, 0, 0, 0, 0, 4],
      ",": [0, 0, 0, 0, 0, 4, 8],
      "'": [4, 4, 0, 0, 0, 0, 0],
      ":": [0, 0, 4, 0, 0, 4, 0],
      ";": [0, 0, 4, 0, 0, 4, 8],
      "-": [0, 0, 0, 14, 0, 0, 0],
      _: [0, 0, 0, 0, 0, 0, 31],
      "~": [0, 0, 9, 22, 0, 0, 0],
      "/": [1, 1, 2, 4, 8, 16, 16],
      "|": [4, 4, 4, 4, 4, 4, 4],
      "+": [0, 4, 4, 31, 4, 4, 0],
      "=": [0, 0, 31, 0, 31, 0, 0],
      x: [0, 0, 17, 10, 4, 10, 17],
      "*": [0, 4, 21, 14, 21, 4, 0],
      Y: [17, 17, 10, 4, 4, 4, 4],
      z: [0, 0, 31, 2, 4, 8, 31],
      o: [0, 0, 14, 17, 17, 17, 14],
      A: [14, 17, 17, 31, 17, 17, 17],
      0: [14, 17, 19, 21, 25, 17, 14],
      "%": [25, 25, 2, 4, 8, 19, 19],
      "#": [10, 10, 31, 10, 31, 10, 10],
      8: [14, 17, 17, 14, 17, 17, 14],
      M: [17, 27, 31, 21, 17, 17, 17],
      W: [17, 17, 17, 21, 31, 27, 17],
      $: [4, 15, 20, 14, 5, 30, 4],
      "@": [14, 17, 23, 21, 23, 16, 15],
      "&": [12, 18, 12, 21, 18, 18, 13],
      O: [14, 27, 17, 17, 17, 27, 14],
      H: [27, 27, 27, 31, 27, 27, 27],
      m: [0, 0, 26, 31, 21, 21, 21],
      N: [17, 25, 29, 31, 23, 19, 17],
      w: [0, 0, 17, 17, 21, 31, 10],
      Q: [14, 27, 27, 27, 31, 14, 3],
      D: [30, 27, 27, 27, 27, 27, 30],
      R: [30, 27, 27, 30, 28, 30, 27],
      E: [31, 24, 24, 30, 24, 24, 31],
      F: [31, 24, 24, 30, 24, 24, 24],
      B: [30, 27, 27, 30, 27, 27, 30],
      g: [0, 0, 15, 17, 15, 1, 14],
      Z: [31, 3, 6, 12, 24, 24, 31],
      1: [4, 12, 4, 4, 4, 4, 14],
      K: [19, 22, 28, 24, 28, 22, 19],
      9: [14, 27, 27, 15, 3, 6, 12],
      X: [27, 27, 14, 4, 14, 27, 27]
    };
    bitmap[String.fromCharCode(92)] = [16, 16, 8, 4, 2, 1, 1];
    function typecase(stride) {
      const out2 = /* @__PURE__ */ Object.create(null);
      for (const [ch, bits] of Object.entries(bitmap)) {
        const slots = [];
        bits.forEach((row, y) => {
          for (let x = 0; x < 5; x++)
            if (row & 16 >> x) slots.push(y * stride + x);
        });
        out2[ch] = new Uint32Array(slots);
      }
      return out2;
    }
    function strike(buffer, off, mask, ink3) {
      for (let j = 0; j < mask.length; j++) buffer[off + mask[j]] = ink3;
    }
    const ord = new Uint8Array([
      0,
      8,
      2,
      10,
      12,
      4,
      14,
      6,
      3,
      11,
      1,
      9,
      15,
      7,
      13,
      5
    ]);
    const matrix = (x, y) => ord[(y & 3) * 4 + (x & 3)] * 4 + (x >> 2 & 1 ^ y >> 2 & 1) * 2 + (y >> 2 & 1);
    const tiles = [
      "    ",
      " . .",
      ".,.'",
      ":-,'",
      ":;-~",
      "-=:+",
      "~+x*",
      "x=*/",
      "*+oY",
      "oxz%",
      "A0$Y",
      "#$8%",
      "8@M&",
      "@#OW",
      "ONM#",
      "M9XZ",
      "NQOO",
      "RQDN",
      "HQBD",
      "BHHD"
    ];
    const paper = pack("#092f94");
    function palette2(key) {
      return getComputedStyle(root).getPropertyValue(key).trim().split(/\s+/).map(pack);
    }
    function dots(colors, levels) {
      const table = new Uint32Array(64 * 256);
      for (let i = 0; i < 256; i++) {
        let k = 0;
        while (k < levels.length - 2 && i > levels[k + 1]) k++;
        const v = (i - levels[k]) / (levels[k + 1] - levels[k]);
        for (let j = 0; j < 64; j++)
          table[i * 64 + j] = colors[k + (v * 64 > j + 0.5 ? 1 : 0)];
      }
      return table;
    }
    let skyInk, skyDots;
    function preparePlates() {
      skyInk = palette2("--bay-ascii-ink");
      skyDots = dots(palette2("--bay-dither-ink"), [0, 64, 121, 179, 218, 255]);
      stamps = typecase(L);
    }
    function disturbance(u, v, t, active, pulse2, age) {
      const x = (u - air.px) * L, y = (v - air.py) * H, side2 = min4(L, H), r = (x * x + y * y) / side2 / side2;
      let wake = active * max4(0, 1 - r / 0.021);
      if (pulse2) {
        const sx = (u - air.tapX) * L, sy = (v - air.tapY) * H;
        const delta = abs4(sqrt2(sx * sx + sy * sy) / side2 - age * 0.43);
        wake += max4(0, 1 - delta / 0.043) * (1 - age / 1.65);
      }
      return wake;
    }
    function printSky(t, active, pulse2, tapAge) {
      const half = L >> 1;
      if (textureLevel === 2) {
        for (let yy = 0, q = 0; yy < H; yy += 2)
          for (let xx = 0; xx < L; xx += 2, q++) {
            const dst = yy * L + xx;
            const wake = active || pulse2 ? disturbance(xx / L, yy / H, t, active, pulse2, tapAge) : 0;
            const tone = min4(
              255,
              max4(
                0,
                light[q] + wake * (titleField.word[q] > 105 ? 20 : 64) * (light[q] > 160 ? -1 : 1)
              )
            ) | 0;
            const ink3 = skyDots[tone * 64 + matrix(xx >> 1, yy >> 1)];
            frame[dst] = frame[dst + 1] = frame[dst + L] = frame[dst + L + 1] = ink3;
          }
      } else {
        frame.fill(paper);
        for (let gy = 0, s = 0; gy < H; gy += 8)
          for (let gx = 0; gx < L; gx += 6, s++) {
            const q = (gy >> 1) * half + (gx >> 1), dst = gy * L + gx;
            const u = gx / L, v = gy / H, rand = seedMap[s], fuzz = (rand >>> 24) / 255 - 0.5;
            const a = light[q], b = light[q + 2], c = light[q + 3 * half], d = light[q + 3 * half + 2];
            const center = (a + b + c + d + light[q + half + 1] * 4) * 0.125;
            const gxGrad = b + d - a - c, gyGrad = c + d - a - b;
            const wake = disturbance(u, v, t, active, pulse2, tapAge);
            const pocket = smooth2(0.74, 0.9, v) * max4(0, 1 - ((u - 0.5) / (portrait ? 0.68 : 0.29)) ** 2);
            let lum = (center - 10) * (1 - 0.88 * pocket) + fuzz * 14;
            const sides = smooth2(0.18, 0.47, abs4(u - 0.5));
            const hush = (1 - sides) * smooth2(0.22, 0.5, v) * (1 - smooth2(0.66, 0.84, v));
            lum *= 1 - 0.55 * hush;
            lum += wake * (lum > 150 ? -82 : 110);
            const coverage = titleField.word[q + half + 1] / 255;
            if (coverage > 0.12)
              lum = max4(lum, (center - 17) * 1.12 * min4(1, coverage * 2.5));
            if (lum < 14) continue;
            let level = max4(0, min4(19, floor4((lum - 8) / 11.9)));
            const word = tiles[level];
            let mark = word[rand >>> 12 & 3];
            if (abs4(gxGrad) + abs4(gyGrad) > 108 && level < 13)
              mark = abs4(gyGrad) > abs4(gxGrad) * 2 ? "=" : gxGrad * gyGrad > 0 ? "/" : String.fromCharCode(92);
            if (wake > 0.2) mark = word[floor4(8 * t) + (rand >>> 10) & 3];
            const ink3 = skyInk[min4(skyInk.length - 1, max4(0, level + (rand >>> 2 & 1)))];
            strike(frame, dst, stamps[mark], ink3);
          }
      }
      fieldCtx.putImageData(field, 0, 0);
      if (!root.hasAttribute("data-printed"))
        root.setAttribute("data-printed", "");
    }
    function seedField() {
      const src = photos[portrait ? 1 : 0];
      tw = cloudTex.width = src.naturalWidth;
      th = cloudTex.height = src.naturalHeight;
      texCtx.drawImage(src, 0, 0);
      tex = texCtx.getImageData(0, 0, tw, th).data;
      const css = stage.clientWidth, unit = max4(1, css / 1584, stage.clientHeight / 1100);
      tilesX = max4(1, round5(css / ((portrait ? 3.65 : 5.65) * unit)));
      tilesY = max4(
        1,
        round5(stage.clientHeight / ((portrait ? 4.9 : 7.55) * unit))
      );
      L = fieldCanvas.width = tilesX * 6;
      H = fieldCanvas.height = tilesY * 8;
      field = fieldCtx.createImageData(L, H);
      frame = new Uint32Array(field.data.buffer);
      seedMap = new Uint32Array(tilesX * tilesY);
      light = new Uint8Array(L * H / 4);
      baseLight = new Float32Array(L * H / 4);
      let s = 7721;
      for (let i = 0; i < seedMap.length; i++)
        seedMap[i] = s = Math.imul(s, 1664525) + 1013904223 >>> 0;
      preparePlates();
      seedLetters();
      for (let y = 0, i = 0; y < H; y += 2)
        for (let x = 0; x < L; x += 2, i++) {
          let u = x / L, v = y / H;
          baseLight[i] = 20 + 76 * v + 34 * v * v + 5 * sin4(u * 4 + v * 2.8) + 5 * sin4(4 * u) * sin4(v * 5.45) - 4.8 * cos4(v * 5 - u * 1.7) + 2.3 * sin4(9 * v + u * 7) - 14 * (1 - v) * abs4(u - 0.5);
        }
    }
    function writeSky(t) {
      const pointer = air, active = still ? 0 : 1 - smooth2(0.85, 3.2, t - pointer.last);
      const motionX = pointer.x, motionY = pointer.y;
      const tapAge = t - pointer.tapT, pulse2 = !still && tapAge < 1.65;
      const stride = tw * 4, du = tw / L / (portrait ? 1.095 : 1.07), dv = th / H / 1.054;
      const driftX = 0.026 * sin4(0.23 * t + 0.8) + motionX * 0.015;
      const driftY = 8e-3 * sin4(0.32 * t) + 0.012 * motionY;
      const ky = 2 * PI3 / H;
      const fitRow = (x) => min4(tw - du * L, max4(0, x));
      for (let y = 0, q = 0; y < H; y += 2) {
        const v = y * dv + 0.027 * th;
        const bankY = v - th * smooth2(0.42, 0.72, y / H) * (portrait || birdMetrics.parentWidth < 940 ? 0.053 : 0.024);
        const k = y * ky;
        const a = fitRow(
          tw * (0.5 + driftX) + 5.8 * cos4(k * 2 + 0.52 * t) - du * L * 0.5
        );
        const b = fitRow(
          tw * (0.5 + 0.01 * sin4(0.29 * t - 1) + motionX * 0.01) + 3.2 * cos4(k * 2 - 0.31 * t) - du * L * 0.5
        );
        const c = fitRow(
          tw * (0.5 + 0.021 * sin4(0.37 * t + 0.6) + motionX * 0.021) + 3 * sin4(k * 3 - 0.44 * t) - du * L * 0.5
        );
        const row0 = (v + th * driftY | 0) * stride;
        const row1 = (bankY + th * (6e-3 * sin4(0.28 * t + 1.5) + 9e-3 * motionY) | 0) * stride + 1;
        const row2 = min4(
          th - 1,
          bankY + th * (0.011 * cos4(0.45 * t - 1) + 0.015 * motionY) | 0
        ) * stride + 2;
        const yShade = sin4(k * 4 - 0.25 * t) * 1.9 + sin4(k * 11 + t * 0.37) * 0.9;
        for (let x = 0, dx = 0; x < L; x += 2, dx += du * 2, q++) {
          const cir = tex[row0 + (dx + a | 0) * 4], mid = tex[row1 + (dx + b | 0) * 4], near = tex[row2 + (dx + c | 0) * 4];
          let lum = baseLight[q] + yShade;
          if (cir) lum += cir * 392e-5 * (251 - lum);
          if (mid) lum += mid * (285e-5 + 42e-7 * mid) * (251 - lum);
          if (near) lum += min4(1, near * 5e-3) * (92 + near * 0.64 - lum);
          if (y > H * 0.81)
            lum += max4(0, 239 - lum) * smooth2(0.81, 0.936, y / H) * max4(0, 1 - ((x / L - 0.5) * 3.2) ** 2) * 0.72;
          light[q] = min4(255, max4(1, lum));
        }
      }
      printLetters(t);
      printSky(t, active, pulse2, tapAge);
      bounce.paint(fieldCtx, t, birdMetrics, air, titleField.word, light);
    }
    const glyphs = {
      E: [31, 16, 16, 30, 16, 16, 31],
      S: [15, 16, 16, 14, 1, 1, 30],
      T: [31, 4, 4, 4, 4, 4, 4],
      ".": [0, 0, 0, 0, 0, 0, 1],
      2: [14, 17, 1, 2, 4, 8, 31],
      0: [14, 17, 17, 17, 17, 17, 14],
      1: [4, 12, 4, 4, 4, 4, 14],
      7: [31, 1, 2, 4, 4, 4, 4]
    };
    const white = "#fffef5";
    const message = new Uint8Array(66);
    let offset = 8;
    for (const ch of "EST. 2017") {
      const width = ch === "." ? 1 : ch === " " ? 2 : 5;
      if (glyphs[ch]) {
        for (let x = 0; x < width; x++)
          glyphs[ch].forEach((row, y) => {
            if (row & 1 << width - 1 - x) message[offset + x] |= 1 << y;
          });
      }
      offset += width + 2;
    }
    function paintYear(canvas) {
      const letters = message.subarray(8, offset - 2);
      const pitch2 = 5;
      canvas.width = pitch2 * letters.length;
      canvas.height = pitch2 * 8;
      const ctx2 = canvas.getContext("2d");
      for (const dy of [3, 0]) {
        ctx2.fillStyle = dy ? "#92c7ff" : white;
        letters.forEach((bits, x) => {
          for (let y = 0; y < 7; y++) {
            if (bits & 1 << y) ctx2.fillRect(x * pitch2, y * pitch2 + dy, 7, 7);
          }
        });
      }
    }
    const captionMap = new Image();
    on(captionMap, "load", () => {
      if (ready) printCaption();
    });
    captionMap.src = window.BAYAssets["cloud-society.png"];
    function printCaption() {
      if (!captionMap.naturalWidth) return;
      const canvas = intro.querySelector("canvas");
      const width = Math.round(intro.clientWidth * 2);
      const height = round5(
        width * captionMap.naturalHeight / captionMap.naturalWidth
      );
      if (!width || !height) {
        intro.removeAttribute("data-painted");
        return;
      }
      canvas.width = width;
      canvas.height = height;
      const surface2 = canvas.getContext("2d", { willReadFrequently: true });
      surface2.imageSmoothingQuality = "high";
      surface2.drawImage(captionMap, 0, 0, width, canvas.height);
      const ink3 = surface2.getImageData(0, 0, width, canvas.height);
      const pixels = new Uint32Array(ink3.data.buffer);
      for (let y = 0, i = 0; y < canvas.height; y++) {
        for (let x = 0; x < width; x++, i++) {
          const value = ink3.data[4 * i];
          const shade = min4(255, round5(144 + value * 0.46));
          pixels[i] = skyDots[shade * 64 + matrix(x, y)];
          ink3.data[i * 4 + 3] = (value - 12) * 3.05;
        }
      }
      surface2.putImageData(ink3, 0, 0);
      intro.setAttribute("data-painted", "");
    }
    let titleField;
    const rests = [0.245, 0.651, 0.119, 0.467, 0.842];
    function seedLetters() {
      const src = photos[2], half = L / 2, rows = H / 2;
      const cw = stage.clientWidth, ch = stage.clientHeight;
      const style = getComputedStyle($2(".opening"));
      const token2 = (name) => Number(style.getPropertyValue("--bay-heading-" + name));
      const center = token2("center");
      const width = min4(
        token2(portrait ? "width-portrait" : "width") * cw,
        token2("max-height-ratio") * ch
      );
      const targetW = round5(half * width / cw), targetH = round5(
        rows * width * src.naturalHeight / src.naturalWidth / ch
      );
      const left = round5((half - targetW) * 0.5), top = round5(rows * center - targetH * 0.5);
      const a = newCanvas();
      a.width = targetW;
      a.height = targetH;
      const k = a.getContext("2d", { willReadFrequently: true });
      k.imageSmoothingQuality = "high";
      k.drawImage(src, 0, 0, targetW, targetH);
      const rgba = k.getImageData(0, 0, targetW, targetH).data;
      const word = new Uint8Array(half * rows);
      const points = [], vapor = [];
      for (let y = 0; y < targetH; y++)
        for (let x = 0; x < targetW; x++) {
          const i = (y * targetW + x) * 4, alpha = rgba[i + 3] / 255;
          if (alpha < 0.11) continue;
          const hit = clamp4((alpha - 0.11) / 0.82);
          const shade = clamp4((rgba[i] - 75) / 166);
          const intensity = round5(157 + 98 * shade);
          const off = (top + y) * half + left + x;
          const seed = seedMap[off % seedMap.length];
          word[off] = round5(hit * 255);
          points.push(off, round5(hit * 255), intensity);
          if (alpha > 0.38 && alpha < 0.9 && (seed & 3) === 0 && y < targetH * 0.86)
            vapor.push(left + x, top + y, seed);
        }
      const sites = rests.map((f) => {
        const center2 = round5(f * targetW);
        let minY = targetH;
        for (let i = -2; i <= 2; i++)
          for (let y = 0; y < targetH / 2; y++) {
            if (rgba[(y * targetW + center2 + i) * 4 + 3] > 146) {
              minY = min4(minY, y);
              break;
            }
          }
        return { x: (left + center2) / half, y: (top + minY + 1) / rows };
      });
      titleField = {
        word,
        points: new Uint32Array(points),
        sites,
        vapor,
        width,
        middle: center * ch
      };
      const end = center * ch + 0.349 * width * src.naturalHeight / src.naturalWidth;
      const compact = portrait || width < 720;
      const textWidth = compact ? min4(cw * 0.934, max4(width * 0.93, min4(cw * 0.825, 380))) : width * 0.64;
      const right = compact ? (cw + textWidth) * 0.5 : cw * 0.5 + width * 0.464;
      intro.style.width = round5(textWidth) + "px";
      intro.style.left = round5(right - textWidth) + "px";
      const captionTop = round5(end + min4(ch * 0.019, cw * 0.032));
      intro.style.top = captionTop + "px";
      titleField.caption = {
        left: right - textWidth,
        bottom: captionTop + textWidth * 174 / 2879
      };
      printCaption();
      positionYear();
    }
    function positionYear() {
      const canvas = banner.querySelector("canvas");
      if (!banner.hasAttribute("data-painted")) {
        paintYear(canvas);
        banner.setAttribute("data-painted", "");
      }
      const { width, middle } = titleField, { parentWidth: cw } = birdMetrics;
      const size = round5(max4(72, min4(110, width * 0.094)));
      banner.style.width = size + "px";
      banner.style.left = round5(cw * 0.5 + width * 0.465 - size) + "px";
      banner.style.top = round5(middle - (width < 770 ? width * 0.198 + 8 : width * 0.14)) + "px";
    }
    function printLetters(t) {
      const { points, vapor } = titleField, half = L >> 1;
      for (let j = 0; j < points.length; j += 3) {
        const q = points[j], opacity = points[j + 1] / 255;
        light[q] = round5(mix2(light[q], points[j + 2], opacity));
      }
      if (still) return;
      for (let j = 0; j < vapor.length; j += 3) {
        const seed = vapor[j + 2], life = (seed / 4294967296 + t * (0.17 + seed % 9 * 0.021)) % 1;
        const dx = life * ((seed >> 9 & 7) - 2) * 34e-4 * L;
        const dy = (sin4(life * 3.8 + seed % 31) * (1 - life) * 2e-3 - 0.013 * life) * H;
        let x = round5(vapor[j] + dx), y = round5(vapor[j + 1] + dy);
        if (x < 0 || x >= half || y < 0 || y >= H * 0.5) continue;
        const i = y * half + x;
        light[i] = max4(light[i], (1 - life) * 116 + 105);
      }
    }
    const birdBox = $2(".bird"), birdProof = $2("#raptor"), fallingBlock = $2("#bay-block");
    const blockW = blockRows[0].length, blockH = blockRows.length;
    const blockInk = Uint8Array.from(
      blockRows.join(""),
      (c) => c === "." ? 0 : c.charCodeAt(0)
    );
    fallingBlock.style.width = 100 * blockW / birdW + "%";
    fallingBlock.style.height = 100 * blockH / birdH + "%";
    const birdInks = new Uint32Array(128);
    const paletteStyle = getComputedStyle(root);
    const accessory = { B: 700, n: 700, l: 600, q: 500, T: 400, c: 300 };
    for (const [key, color] of Object.entries(birdSwatches))
      if (key !== ".")
        birdInks[key.charCodeAt(0)] = pack(
          accessory[key] ? paletteStyle.getPropertyValue("--bay-" + accessory[key]).trim() || color : color
        );
    let birdMetrics, plumage, poseKey = "";
    function sizeBird() {
      birdMetrics = {
        height: stage.clientHeight,
        parentWidth: stage.clientWidth
      };
      poseKey = "";
    }
    function spritePainter(canvas, cols, rows, ascii) {
      const proof = canvas.getContext("2d");
      const sx = ascii ? 12 : 4, sy = ascii ? 16 : 4;
      const width = canvas.width = cols * sx;
      canvas.height = rows * sy;
      const bitmap2 = proof.createImageData(width, canvas.height);
      const bytes = new Uint32Array(bitmap2.data.buffer);
      const letters = typecase(width);
      return (raster, logoX, logoY, covered = false) => {
        bytes.fill(0);
        for (let i = 0; i < raster.length; i++) {
          const c = raster[i];
          if (!c) continue;
          const ink3 = birdInks[c];
          const x = i % cols, y = floor4(i / cols), q = y * sy * width + x * sx;
          if (ascii) {
            const light2 = ink3 & 255;
            for (let yy = 0; yy < 2; yy++)
              for (let xx = 0; xx < 2; xx++) {
                const m = (x + y * 5 + xx * 3 + yy) % 6;
                const glyph = light2 > 175 ? "MB#HWB"[m] : "HYM#AX"[m];
                strike(bytes, q + xx * 6 + yy * 8 * width, letters[glyph], ink3);
              }
          } else {
            const alt = {
              73: 74,
              74: 76,
              78: 73,
              81: 67,
              118: 119,
              117: 118,
              121: 89,
              65: 89,
              66: 68,
              119: 118,
              113: 99,
              108: 113
            }[c];
            for (let yy = 0; yy < 4; yy++)
              for (let xx = 0; xx < 4; xx++) {
                const d = matrix(4 * x + xx, 4 * y + yy);
                bytes[q + yy * width + xx] = alt && d < 10 ? birdInks[alt] : ink3;
              }
          }
        }
        proof.putImageData(bitmap2, 0, 0);
        if (logoX == null) return;
        if (covered) {
          proof.save();
          proof.beginPath();
          for (let y = 0; y < blockH; y++) {
            for (let x = 0; x < blockW; x++) {
              const cell = (logoY + y) * cols + logoX + x;
              const color = blockInk[y * blockW + x];
              if (color && raster[cell] === color)
                proof.rect((logoX + x) * sx, (logoY + y) * sy, sx, sy);
            }
          }
          proof.clip();
        }
        proof.imageSmoothingQuality = "high";
        proof.drawImage(
          photos[3],
          (logoX + 1.25) * sx,
          (logoY + 3.35) * sy,
          10.6 * sx,
          10.6 * sy
        );
        if (covered) proof.restore();
      };
    }
    function paintBird(k) {
      const ascii = textureLevel === 1;
      const cacheKey = JSON.stringify(k) + "/" + textureLevel;
      if (cacheKey === poseKey) return;
      poseKey = cacheKey;
      if (!plumage || plumage.ascii !== ascii) {
        plumage = { ascii, paint: spritePainter(birdProof, birdW, birdH, ascii) };
        spritePainter(fallingBlock, blockW, blockH, ascii)(blockInk, 0, 0);
      }
      plumage.paint(
        blockSprite(k),
        k.hideBlock ? null : ox + k.blockX,
        oy + k.blockY,
        k.reach > 0 || k.hug > 0
      );
    }
    const catchTime = 1.98;
    const settled = catchTime + 0.48;
    const bounce = createBlockBounce(settled, fallingBlock, blockW, blockH);
    const homePerch = 2;
    let saluteAt = -20;
    function perchAction(x, y) {
      if (air.time - saluteAt < 1.32) return;
      const { height, parentWidth } = birdMetrics;
      if (abs4(x - air.birdX) * parentWidth < air.unit * 31 && abs4(y - air.birdY) * height < air.unit * 31)
        saluteAt = max4(air.time, settled);
    }
    function displayBird() {
      const { height, parentWidth } = birdMetrics;
      const t = air.time;
      const target = titleField.sites[homePerch];
      const active = still ? 0 : easePointer(t - air.last);
      const hit = bounce.update(t);
      const caught = t - catchTime;
      const watch = smooth2(-0.73, -0.51, caught) * (1 - smooth2(0, 0.29, caught));
      const cradle = 1 - smooth2(0.03, 0.335, caught);
      const give = smooth2(0, 0.095, caught) * (1 - smooth2(0.095, 0.235, caught));
      const reach2 = smooth2(-0.39, -0.09, caught) * (1 - smooth2(0.05, 0.37, caught));
      const waveTime = t - saluteAt;
      const wave = smooth2(0, 0.24, waveTime) * (1 - smooth2(0.81, 1.17, waveTime));
      const smile = waveTime > 0.25 && waveTime < 0.97 || caught > 0.08 && caught < 0.46;
      const dip = round5(2 * give + hit.press);
      const look = active * (air.px - target.x);
      const blinkAge = (t + 0.25) % 4.66;
      const blink = abs4(blinkAge - 4.26);
      const k = {
        face: hero.face,
        hideBlock: caught < 0,
        blockX: round5(10 + 35 * cradle ** 1.23),
        blockY: round5(
          16 + 14 * smooth2(0, 0.267, caught) + smooth2(0.29, 0.4, caught) + 2 * give
        ),
        reach: round5(32 * reach2) / 32,
        give: round5(16 * give) / 16,
        hug: round5(
          24 * smooth2(0.095, 0.21, caught) * (1 - smooth2(0.21, 0.45, caught))
        ) / 24,
        crush: dip,
        blink: dip >= 2 || blink < 0.052 ? 2 : blink < 0.098 ? 1 : 0,
        joy: hit.press < 1 && smile,
        scratch: round5(hit.scratch * 24) / 24,
        rub: round5(hit.rub * 12) / 12,
        wave: round5(wave * 40) / 40,
        drift: wave ? round5(sin4(waveTime * 16) * 6) / 6 : 0,
        peek: round5(mix2(1.05 * air.x, 2, watch) + 2 * hit.scratch),
        gaze: round5(
          mix2(min4(1, max4(-1, (look + 0.05) * 3.6)), 5, watch) + hit.look
        ),
        gazeY: round5(-4 * watch * (1 - smooth2(-0.15, 0.07, caught)) + hit.rub),
        breath: watch > 0.5 || sin4(2.12 * t - 1.4) > 0.69 ? -1 : 0,
        tilt: active > 0.45 && air.py > 0.56 && watch === 0 ? 1 : 0,
        ...hit.flutter != null && waveTime > 1.17 ? perchFlutter(hit.flutter, true) : perchFlutter(t)
      };
      paintBird(k);
      const crest = target.y * height;
      const unit = hero.size / 100 * min4(
        3.45,
        (crest - height * 0.052) / 54,
        parentWidth * (portrait ? 417e-5 : 205e-5),
        target.x * parentWidth / 27
      );
      const center = max4(target.x * parentWidth, 24 * unit + 2);
      const top = crest - 50.32 * unit;
      const leftPx = round5(center - unit * (ox + 20)), topPx = round5(top - unit * (oy - 1));
      const W = round5(unit * birdW), H2 = round5(unit * birdH);
      if (air.W !== W || air.H !== H2) {
        birdBox.style.width = W + "px";
        birdBox.style.height = H2 + "px";
        air.W = W;
        air.H = H2;
      }
      birdBox.style.transform = "translate3d(" + leftPx + "px," + topPx + "px,0)";
      const dropping = caught >= -0.6 && caught < 0;
      fallingBlock.style.visibility = dropping ? "visible" : "hidden";
      if (dropping) {
        const p = 1 + caught / 0.6;
        const x = (ox + k.blockX + 6 * (1 - p)) * W / birdW;
        const y = mix2(
          -topPx - (blockH + 2) * H2 / birdH,
          (oy + k.blockY) * H2 / birdH,
          p * (0.32 + 0.68 * p)
        );
        fallingBlock.style.transform = "translate3d(" + x + "px," + y + "px,0) rotate(" + (1 - p) * 19 + "deg)";
      }
      Object.assign(air, {
        unit,
        birdX: center / parentWidth,
        birdY: (top + unit * 25) / height,
        landX: target.x,
        landY: target.y
      });
    }
    let previousSize = "";
    function resizeArt() {
      if (!ready) return;
      let cssWidth = stage.clientWidth, cssHeight = stage.clientHeight;
      if (!cssWidth || !cssHeight) return;
      ratio = Math.min(
        1.7,
        devicePixelRatio,
        Math.sqrt(3456e3 / cssWidth / cssHeight)
      );
      const sizeKey = [cssWidth, cssHeight, ratio].join("/");
      if (sizeKey === previousSize) return;
      previousSize = sizeKey;
      w = visual.width = round5(cssWidth * ratio);
      h = visual.height = round5(cssHeight * ratio);
      portrait = w / h <= 1.1;
      sizeBird();
      seedField();
      layerTime = -1;
      paint(performance.now(), true);
    }
    let clockTime = -1, layerTime = -1;
    function advance(now) {
      const dt = clockTime < 0 ? 0 : max4(0, min4(0.05, (now - clockTime) * 1e-3));
      clockTime = now;
      if (!still && !document.hidden) {
        air.time += dt;
        const p = easePointer(air.time - air.last);
        air.x = mix2(air.x, air.xTarget * p, 1 - exp3(-dt * 3.4));
        air.y = mix2(air.y, air.yTarget * p, 1 - exp3(-dt * 3.4));
      }
    }
    function easePointer(age) {
      return 1 - smooth2(0.8, 3.9, age);
    }
    function paint(now, force = false) {
      if (!ready || !birdMetrics) return;
      if (!force && layerTime >= 0 && (still || now - layerTime < 32)) return;
      advance(now);
      displayBird();
      writeSky(air.time);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(fieldCanvas, 0, 0, w, h);
      layerTime = now;
    }
    function readPoint(e, down) {
      if (still || !ready || e.target.closest("button,a")) return;
      const r = stage.getBoundingClientRect();
      const x = clamp4((e.clientX - r.left) / r.width), y = clamp4((e.clientY - r.top) / r.height);
      air.px = x;
      air.py = y;
      air.last = air.time;
      air.xTarget = x * 2 - 1;
      air.yTarget = y * 2 - 1;
      if (down) {
        perchAction(x, y);
        air.hit = air.tapT = air.time;
        air.tapX = x;
        air.tapY = y;
      }
    }
    on(stage, "pointermove", (e) => readPoint(e, false), { passive: true });
    on(stage, "pointerdown", (e) => readPoint(e, true), { passive: true });
    on(stage, "pointerleave", () => {
      if (air.time - air.hit > 0.5) air.last = min4(air.last, air.time - 1.45);
    });
    const resize = new ResizeObserver(resizeArt);
    resize.observe(stage);
    const startup = Promise.all(photos.map((photo) => photo.decode())).then(
      () => {
        if (still) air.time = settled;
        ready = true;
        resizeArt();
      }
    );
    return {
      startup,
      get cloudSource() {
        return { tex, tw, th, bitmap };
      },
      paint,
      pause(p) {
        still = p;
        clockTime = -1;
        if (p && air.time < settled) air.time = settled;
        paint(performance.now(), true);
      },
      reset() {
        clockTime = -1;
        air.time = still ? settled : 0;
        saluteAt = -20;
        bounce.reset();
        layerTime = -1;
        paint(performance.now(), true);
      },
      sleep() {
        clockTime = -1;
      },
      destroy() {
        resize.disconnect();
        controller.abort();
      }
    };
  }

  function mountCloudPrint(hero, shell, { mobile, paused: paused2, topInset }) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "cloud-print";
    shell.after(canvas);
    const ctx = canvas.getContext("2d");
    const { min: min4, max: max4, floor: floor4, round: round5, sin: sin4, cos: cos4 } = Math;
    const clamp4 = (x) => min4(1, max4(0, x));
    const ease2 = (x) => {
      const u = clamp4(x);
      return u * u * (3 - 2 * u);
    };
    const paper = [
      "#80b7ff",
      "#a3c5ff",
      "#c6deff",
      "#deecff",
      "#f0f6ff",
      "#fbfdff",
      "#ffffff"
    ];
    const blue = [
      "#4285ee",
      "#629fff",
      "#87b7ff",
      "#abcaff",
      "#c9e2ff",
      "#e3eeff"
    ];
    const order = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const density = "..-:+=x*#%@";
    let frame = 0, cols, rows, seam, tail, atlas, phase = -1;
    const cell = 9;
    function resize() {
      const w = shell.clientWidth, h = shell.clientHeight;
      if (!w || !h) return;
      const pitch2 = mobile ? 7.5 : max4(8, min4(11, w / 104));
      cols = round5(w / pitch2);
      seam = round5(h / pitch2);
      tail = round5((mobile ? 0.075 : 0.128) * seam);
      rows = seam + tail;
      canvas.width = cell * cols;
      canvas.height = cell * rows;
      Object.assign(canvas.style, {
        top: shell.offsetTop + "px",
        right: "0px",
        width: w + "px",
        height: h * rows / seam + "px"
      });
      ctx.imageSmoothingEnabled = false;
      const { bitmap } = hero.cloudSource;
      atlas = document.createElement("canvas");
      atlas.width = cell * density.length;
      atlas.height = cell * (blue.length + 1);
      const stamp2 = atlas.getContext("2d");
      [...blue, "#fffef5"].forEach((color, row) => {
        stamp2.fillStyle = color;
        [...density].forEach((ch, col) => {
          bitmap[ch].forEach((bits, y) => {
            for (let x = 0; x < 5; x++)
              if (bits & 16 >> x)
                stamp2.fillRect(col * cell + x + 2, row * cell + y + 1, 1, 1);
          });
        });
      });
      phase = -1;
      draw();
    }
    function draw() {
      frame = 0;
      if (!cols) return;
      const rect2 = shell.getBoundingClientRect();
      const raw = paused2() ? 0 : clamp4((topInset() - rect2.top) / rect2.height);
      const step = min4(244, round5(raw * 320));
      if (step === phase) return;
      phase = step;
      const p = step / 320;
      const travel = ease2(p / 0.76);
      const contrast = 0.36 + 0.64 * ease2(p / 0.28);
      const { tex, tw, th } = hero.cloudSource;
      const thickness = seam * (0.075 + travel * 0.41);
      const reach2 = 0.03 + travel * 0.5;
      const ridge = seam * (1 - reach2);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, seam * cell, canvas.width, tail * cell);
      const start = max4(
        0,
        floor4(ridge - thickness * 0.45 - 3),
        floor4(p * seam) - 3
      );
      for (let x = 0; x < cols; x++) {
        const u = (x + 0.5) / cols;
        const col = floor4(tw * (0.042 + 0.89 * u + 0.041 * travel));
        const roll = 0.14 * sin4(12 * u + travel * 1.1) + 0.05 * cos4(u * 28 - 0.75 * travel) + 0.028 * sin4(47 * u);
        for (let y = start; y < rows; y++) {
          const ny = (y - ridge) / thickness;
          const sample2 = min4(0.995, max4(0, 0.78 + 0.23 * ny + 0.036 * roll));
          const idx = 4 * (floor4(th * sample2) * tw + col);
          const haze = tex[idx + 1] / 255, cloud = tex[idx + 2] / 255;
          const light = max4(haze * 0.81, cloud);
          const seed = (Math.imul(x + 67, 92837111) ^ Math.imul(y + 19, 689287499)) >>> 0;
          const noise2 = (Math.imul(seed ^ seed >>> 13, 1274126177) >>> 9 & 1023) / 1024;
          const threshold2 = (order[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
          const edge = ny + roll * 0.42 + 0.58 * light;
          const fade = clamp4((rows - y) / (tail + 0.18 * thickness));
          const soft = ease2((edge + 0.18) * 1.66);
          const cover = max4(soft, ease2((y - seam + 3.5) / 3.5));
          if (cover === 0 && y < seam) continue;
          const X = x * cell, Y = y * cell;
          const d = clamp4(
            contrast * fade * (0.58 + 0.37 * haze - 0.24 * cloud + 0.18 * roll) * (0.93 - 0.58 * ease2(ny - 0.32))
          );
          if (y < seam && cover < 0.97 && cover < 0.14 + 0.72 * threshold2) {
            if (cover > 0.08 + noise2 * 0.29) {
              const g2 = round5(cover * 8 + noise2);
              ctx.drawImage(
                atlas,
                cell * g2,
                6 * cell,
                cell,
                cell,
                X,
                Y,
                cell,
                cell
              );
            }
            continue;
          }
          const level = clamp4(
            d + (1 - cover) * 0.18 * contrast + (threshold2 - 0.5) * 0.22 * Math.min(d * 3, 1)
          );
          const bg = round5(6 - 6 * level);
          ctx.fillStyle = paper[bg];
          ctx.fillRect(X, Y, cell, cell);
          if (noise2 > d * 1.54 || d < 0.058) continue;
          const g = min4(10, floor4((d * 0.67 + noise2 * 0.43) * 13));
          const ink3 = round5(5 * clamp4(1 - d * 1.5));
          if (noise2 < 0.23 * d) {
            ctx.fillStyle = blue[ink3];
            ctx.fillRect(X + 2, Y + 2, 5, 5);
          } else {
            ctx.drawImage(
              atlas,
              cell * g,
              cell * ink3,
              cell,
              cell,
              X,
              Y,
              cell,
              cell
            );
          }
        }
      }
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(shell);
    window.addEventListener("scroll", request, { passive: true });
    resize();
    return {
      refresh: request,
      destroy() {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("scroll", request);
        canvas.remove();
      }
    };
  }

  function mountInkPrint(hero, canvas, mobile, bar, paused2) {
    const { bitmap } = hero.cloudSource;
    const section = canvas.parentElement, outgoing = section.previousElementSibling, toBlue = canvas.dataset.tone === "blue", ctx = canvas.getContext("2d"), cell = 9, n = mobile ? 54 : 132;
    const { min: min4, max: max4, floor: floor4, round: round5, sin: sin4, cos: cos4 } = Math;
    const ease2 = (t) => {
      const a = max4(0, min4(t, 1));
      return a * a * (3 - 2 * a);
    };
    const paper = { "cobalt": ["#fbfdff", "#e6f4ff", "#cce9ff", "#b3dbff", "#83bfff", "#57a4ff", "#358bff", "#1977fd", "#0d62fe", "#105afa", "#104ff1", "#0849ed"], "white": ["#0849ed", "#104ff1", "#105afa", "#0d62fe", "#1977fd", "#358bff", "#57a4ff", "#83bfff", "#b3dbff", "#cce9ff", "#e6f4ff", "#fbfdff"], "ice": ["#fbfdff", "#f3faff", "#e5f5ff", "#acd7ff", "#88baff", "#599cff", "#237cff", "#579eff", "#a3d3ff", "#c3e1ff", "#d0e6ff", "#dceeff"], "sky": ["#031534", "#082051", "#102a88", "#0a54c7", "#1d78f7", "#539aff", "#76bbff", "#9bd2ff", "#b2deff", "#cfebff", "#e1f3ff", "#fbfdff"] }[canvas.dataset.tone] || (toBlue ? [
      "#031534",
      "#051d48",
      "#062666",
      "#09388d",
      "#0b50c1",
      "#257cff",
      "#5ab3ff",
      "#94d8ff",
      "#57aeff",
      "#2480ff",
      "#105afa",
      "#0849e6"
    ] : [
      "#f9fcff",
      "#e1f0ff",
      "#b5dcff",
      "#83bfff",
      "#5199ff",
      "#186bfc",
      "#0549d8",
      "#06369d",
      "#08256b",
      "#061e49",
      "#03193a",
      "#031534"
    ]);
    const order = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], letters = " .-:+x*#%@";
    const atlas = document.createElement("canvas");
    atlas.width = cell * letters.length;
    atlas.height = cell * (paper.length + 1);
    const ink3 = atlas.getContext("2d");
    for (let row = 0; row <= paper.length; row++) {
      if (row < paper.length) {
        ink3.fillStyle = paper[row];
        ink3.fillRect(0, row * cell, atlas.width, cell);
      }
      ink3.fillStyle = row === paper.length ? "#2d72ff" : paper[row < 5 ? row + 3 : row - 3];
      for (let col = 1; col < letters.length; col++)
        bitmap[letters[col]].forEach((bits, y) => {
          for (let x = 0; x < 5; x++)
            if (bits & 16 >> x)
              ink3.fillRect(col * cell + x + 2, row * cell + y + 1, 1, 1);
        });
    }
    let frame = 0, topRows = 0, bottomRows = 0, previous = -1, noise2, bayer3, profile, measured = 0;
    function resize() {
      const width = section.clientWidth, h = min4(outgoing.clientHeight, innerHeight - bar.offsetHeight);
      if (!width || h <= 0) return;
      const { tex, tw, th } = hero.cloudSource;
      if (!tex) return;
      const pitch2 = width / n;
      topRows = Math.ceil(h / pitch2);
      bottomRows = 2;
      measured = topRows * pitch2;
      const size = topRows + bottomRows;
      canvas.width = cell * n;
      canvas.height = cell * size;
      canvas.style.top = -measured + "px";
      canvas.style.height = size * pitch2 + "px";
      ctx.imageSmoothingEnabled = false;
      noise2 = new Float32Array(n * size);
      bayer3 = new Float32Array(n * size);
      profile = new Float32Array(n * size);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < n; x++) {
          const k = y * n + x;
          const seed = (Math.imul(x + 67, 92837111) ^ Math.imul(y + 19, 689287499)) >>> 0;
          noise2[k] = (Math.imul(seed ^ seed >>> 13, 1274126177) >>> 9 & 1023) / 1024;
          bayer3[k] = (order[y % 4 * 4 + x % 4] + 0.5) / 16;
          const tx = floor4(tw * (0.055 + 0.88 * x / n)), ty = floor4(th * (0.61 + 0.37 * y / size)), idx = (tx + ty * tw) * 4;
          profile[k] = max4(tex[idx + 1] * 0.76, tex[idx + 2]) / 255;
        }
      previous = -1;
      draw();
    }
    function draw() {
      frame = 0;
      if (!measured) return;
      const seam = section.getBoundingClientRect().top, clip = bar.getBoundingClientRect().bottom;
      const h = min4(outgoing.getBoundingClientRect().height, innerHeight - clip);
      if (h < 1) return;
      const raw = 1 - (seam - clip) / h;
      if (toBlue) outgoing.classList.toggle("departing", raw > 0.04 && raw < 1);
      else section.classList.toggle("arriving", raw < 0.95);
      const step = paused2() ? 0 : round5(min4(1, max4(0, raw)) * 240);
      if (step === previous) return;
      previous = step;
      const p = step / 240;
      const active = ease2(p / 0.57);
      const reach2 = 0.026 + 0.68 * active;
      const spread = 0.06 + 0.36 * active;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (step === 240 || toBlue && step === 0) {
        if (toBlue) canvas.style.clipPath = "";
        return;
      }
      const edge = toBlue ? [] : null;
      const start = max4(
        0,
        floor4(p * topRows) - 3,
        floor4((1 - reach2 - spread) * topRows)
      );
      for (let x = 0; x < n; x++) {
        let first = true;
        const u = x / n, wave = 0.19 * sin4(9 * u + 0.8 + 2.3 * p) + 0.09 * cos4(23 * u - 3 * p) + 0.035 * sin4(46 * u + p);
        for (let y = start; y < topRows + bottomRows; y++) {
          const k = y * n + x, f = (y - topRows + 0.5) / topRows, grain = noise2[k], screen = bayer3[k], cloud = profile[k];
          const band = (f + reach2) / spread + wave + 0.57 * (cloud - 0.46) + 0.15 * (grain - 0.5);
          const cover = max4(ease2((band + 0.26) * 1.9), ease2((f + 0.047) / 0.047));
          if (cover === 0) continue;
          const dissolve = f < 0 ? 1 : 1 - ease2((y - topRows + 0.5) / bottomRows);
          if (f > 0 && dissolve < screen * 0.79 + grain * 0.21) continue;
          const density = ease2((band + 0.08) * 0.81);
          let index = round5(
            min4(
              11,
              max4(
                0,
                11 * (1 - (1 - density) * dissolve) + 1.1 * (screen - 0.5) + 0.8 * (grain - 0.5)
              )
            )
          );
          const alpha = (1 - Math.abs(0.46 - density) * 1.75) * dissolve;
          let letter = grain < alpha * 0.93 ? 1 + floor4(min4(8, 7 * alpha + 4 * screen - 3 * grain)) : 0;
          if (cover < 0.74 * screen + 0.26 * grain) {
            if (cover < 0.07 + 0.25 * grain) continue;
            index = paper.length;
            letter = 1 + floor4(cover * 6 + grain * 2);
          }
          if (index === 11 && !letter && f > 0) continue;
          if (edge && first) {
            const top = (100 * y / (topRows + bottomRows)).toFixed(2) + "%";
            edge.push(
              (100 * u).toFixed(2) + "% " + top,
              (100 * (x + 1) / n).toFixed(2) + "% " + top
            );
            first = false;
          }
          ctx.drawImage(
            atlas,
            max4(0, letter) * cell,
            index * cell,
            cell,
            cell,
            x * cell,
            y * cell,
            cell,
            cell
          );
        }
      }
      if (edge)
        canvas.style.clipPath = "polygon(0 100%, " + edge.join(",") + ", 100% 100%)";
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1).isIntersecting) {
          window.addEventListener("scroll", queue, { passive: true });
        } else {
          window.removeEventListener("scroll", queue);
        }
        queue();
      },
      { rootMargin: "90px 0px" }
    );
    observer.observe(section);
    const ro = new ResizeObserver(resize);
    ro.observe(section);
    ro.observe(outgoing);
    window.addEventListener("resize", resize);
    resize();
    return {
      refresh: queue,
      destroy() {
        observer.disconnect();
        ro.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", queue);
        window.removeEventListener("resize", resize);
        if (toBlue) {
          canvas.style.clipPath = "";
          outgoing.classList.remove("departing");
        } else section.classList.remove("arriving");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }

  var mq = matchMedia("(prefers-reduced-motion: reduce)");
  var stopped = mq.matches;
  var player = null;
  var pause = document.getElementById("motion");
  var update = () => {
    const label = stopped ? "모션 재생" : "모션 일시정지";
    pause.setAttribute("aria-label", label);
    pause.title = label;
    pause.innerHTML = stopped ? '<svg viewBox="0 0 18 18"><path d="M4 2L16 9 4 16Z"/></svg>' : '<svg viewBox="0 0 18 18"><path d="M4 2h3v14H4zM11 2h3v14h-3z"/></svg>';
  };
  pause.onclick = () => {
    stopped = !stopped;
    update();
    player?.play();
  };
  mq.onchange = () => {
    stopped = mq.matches;
    update();
    player?.play();
  };
  update();
  var mountSky = (main, mobile) => {
    player?.destroy();
    const shell = document.createElement("div");
    shell.className = "sky";
    shell.innerHTML = '<div class="stage"><canvas id="visual" aria-hidden="true"></canvas><div class="opening"><div aria-hidden="true" class="bird"><canvas id="raptor"></canvas><canvas id="bay-block"></canvas></div><div class="founding-year"><canvas aria-hidden="true"></canvas></div><div class="intro-copy"><canvas aria-hidden="true"></canvas><span lang="en">Korea’s First &amp; Largest Student-Run Blockchain Society</span></div></div></div>';
    main.prepend(shell);
    const view = mountHero(shell);
    const relief = main.parentElement.querySelector(".bay-relief") ? mountRelief(main.parentElement, mobile, () => stopped, view) : null;
    const bar = document.getElementById("bar");
    let scrolling = false, resumeTimer;
    const prints = [];
    let clouds, raf = 0, seen = false, ready = false, closed = false;
    function loop(now) {
      view.paint(now);
      raf = requestAnimationFrame(loop);
    }
    const sync = () => {
      relief?.sync();
      cancelAnimationFrame(raf);
      if (!ready || closed) return;
      if (scrolling || !seen || document.hidden || document.querySelector("dialog[open]")) {
        view.sleep();
        return;
      }
      if (!stopped) raf = requestAnimationFrame(loop);
    };
    function play() {
      view.pause(stopped);
      clouds?.refresh();
      for (const print of prints) print.refresh();
      sync();
    }
    let observer;
    function watchSky() {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          seen = entries[entries.length - 1].isIntersecting;
          sync();
        },
        { rootMargin: "-" + (bar.offsetHeight + 2) + "px 0px 0px 0px" }
      );
      observer.observe(shell);
    }
    const toolbar = new ResizeObserver(watchSky);
    toolbar.observe(bar);
    const modals = new MutationObserver(sync);
    for (const d of document.querySelectorAll("dialog"))
      modals.observe(d, { attributes: true, attributeFilter: ["open"] });
    function onScroll() {
      if (!seen && !scrolling) return;
      if (!scrolling) {
        scrolling = true;
        sync();
      }
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        scrolling = false;
        sync();
      }, 96);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    function place() {
      const w = shell.clientWidth, h = shell.clientHeight, width = Math.min((w / h <= 1.1 ? 0.95 : 0.751) * w, 1.056 * h);
      shell.style.setProperty(
        "--dateWidth",
        Math.max(42, Math.min(width * 0.094, 110)) + "px"
      );
      shell.style.setProperty("--dateX", w * 0.5 + width * 0.465 + "px");
    }
    const resize = new ResizeObserver(place);
    resize.observe(shell);
    view.startup.then(() => {
      if (closed) return;
      place();
      ready = true;
      clouds = mountCloudPrint(view, shell, {
        mobile,
        paused: () => stopped,
        topInset: () => document.querySelector("#bar").getBoundingClientRect().bottom
      });
      for (const canvas of main.parentElement.querySelectorAll(".inkfall")) {
        prints.push(
          mountInkPrint(view, canvas, mobile, bar, () => stopped)
        );
      }
      shell.style.opacity = "1";
      if (stopped !== mq.matches) view.pause(stopped);
      sync();
    });
    player = {
      play,
      destroy() {
        closed = true;
        relief?.destroy();
        cancelAnimationFrame(raf);
        clearTimeout(resumeTimer);
        window.removeEventListener("scroll", onScroll);
        toolbar.disconnect();
        observer?.disconnect();
        resize.disconnect();
        modals.disconnect();
        document.removeEventListener("visibilitychange", sync);
        clouds?.destroy();
        for (const print of prints) print.destroy();
        view.destroy();
        shell.remove();
        player = null;
      }
    };
    return player;
  };

  var { sin: sin3, cos: cos3, sqrt, pow, abs: abs3, max: max3, min: min3, PI: PI2, round: round3, floor: floor3, exp: exp2 } = Math;
  var tau = 2 * PI2;
  function sample(i, j, s = 0) {
    let n = Math.imul(i + 313, 2654435761) ^ Math.imul(j + 137, 2246822507) ^ Math.imul(s + 7, 1540483477);
    n = Math.imul(n ^ n >>> 16, 2146121005);
    n = Math.imul(n ^ n >>> 15, 2221713035);
    return ((n ^ n >>> 16) >>> 0) / 4294967296;
  }
  var clamp3 = (x) => min3(1, max3(0, x));
  var bayer2 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sheets(site, panes) {
    const w = site.clientWidth;
    if (!w) return;
    const step = w / (document.body.dataset.view === "hand" ? 54 : 132);
    const dpr = min3(2, devicePixelRatio);
    const px = (n) => round3(n * dpr);
    let offset = 0;
    for (const el of panes) {
      const s = { about: 0, achievements: 1, departments: 2, curriculum: 3, work: 3, alumni: 4 }[el.id] ?? 3;
      const a = el.querySelector(".paper"), h = el.offsetHeight;
      const g = a.getContext("2d");
      a.width = px(w);
      a.height = px(h);
      const blue = s === 1 || s === 2;
      const ink3 = blue ? "#9fd5ff" : "#5796e8";
      g.fillStyle = ink3;
      const stroke = round3(dpr);
      g.globalAlpha = [0.087, 0.038, 0.082, 0.062, 0.069][s];
      for (let x = 0; x < w - 0.1; x += step)
        g.fillRect(px(x), 0, stroke, a.height);
      for (let j = floor3(offset / step); j * step < offset + h; j++)
        g.fillRect(0, px(j * step - offset), a.width, stroke);
      for (let j = floor3(offset / step); j * step < offset + h; j++)
        for (let i = 0; i * step < w - 0.1; i++) {
          const x = i * step, y = j * step - offset, r = sample(i, j);
          const outer = pow(abs3(2 * x / w - 1), 6);
          const factor = s === 0 && x / w > 0.58 ? 0.078 : 0;
          if (r > 8e-3 + 0.085 * outer + factor) continue;
          g.fillStyle = blue ? r < 0.012 ? "#85c3ff" : "#9fd5ff" : sample(i, j, 1) < 0.72 ? "#6cafff" : "#035de4";
          g.globalAlpha = (0.028 + outer * 0.13 + factor * 1.7 + sample(i, j, 4) * 0.07) * (s === 4 ? clamp3(1.8 - 2 * y / h) : 1);
          g.fillRect(px(x), px(y), px(x + step) - px(x), px(y + step) - px(y));
        }
      if (s === 4) {
        g.globalCompositeOperation = "destination-out";
        g.globalAlpha = 1;
        const sky2 = g.createLinearGradient(0, a.height * 0.54, 0, a.height);
        sky2.addColorStop(0, "#0000");
        sky2.addColorStop(1, "#000");
        g.fillStyle = sky2;
        g.fillRect(0, 0, a.width, a.height);
      }
      offset += h;
    }
  }
  function shoreline(canvas, cellW, cellH) {
    const phone = cellW < 520, w = phone ? 756 : 1800, h = round3(w * cellH / cellW);
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d");
    const pigment = [
      "#e6f3ff",
      "#cde8ff",
      "#a6d7ff",
      "#7ebeff",
      "#529cf6",
      "#236ff2",
      "#1352de",
      "#0939b4",
      "#042671",
      "#031638"
    ];
    const foam = [];
    const base = document.createElement("canvas");
    base.width = w;
    base.height = h;
    const bg = base.getContext("2d");
    const height = phone ? min3(h * 0.32, w * 0.77) : min3(w * 0.39, h * 0.7);
    for (let i = 0; i < w / 3; i++) {
      const u = i * 3 / w;
      const z = phone ? 0.63 + 0.19 * sin3(6 * u + 2) : 0.15 + 0.88 * pow(u, 3.05);
      for (let j = 0; j < height / 3; j++) {
        const v = j * 3 / height;
        const rise = sin3(15 * u + 6 * v + sin3(u * 24)) * 0.54 + sin3(32 * u - 17 * v) * 0.29 + sin3(64 * u + 9 * v) * 0.17;
        const line = z + 0.062 * rise + 0.022 * sin3(153 * u + 34 * v) + 0.015 * sin3(68 * u + v * 56);
        const depth = line - v;
        if (depth < -0.14) continue;
        const edge = clamp3(depth * 3 + 0.11);
        const fine = sin3(53 * u - 67 * v + rise * 3) + sin3(84 * u + 120 * v + 3 * cos3(u * 71 - v * 20)) * 0.53;
        const cut = sin3(
          24 * u + v * 35 + rise * 1.2 + sin3(u * 55 + v * 22) * 0.36
        );
        const crest = exp2(-pow((cut + 0.12 * fine) * 3.8, 2));
        const back = sin3(8 * u + 16 * v + rise);
        const density = clamp3(
          edge * (0.55 + 0.25 * back + 0.22 * cut + 0.09 * fine - 0.51 * crest) + 0.055 + min3(0.33, depth * 0.42) + 0.46 * clamp3((0.12 - v) * 11)
        );
        const grain = sample(i, j, 3), threshold2 = bayer2[i % 4 + 4 * (j % 4)] / 16 * 0.74 + grain * 0.26;
        const x = i * 3, y = h - 3 - j * 3;
        let channel = floor3(density * 9 + (0.42 - threshold2) * 2.7);
        if (depth < 0) channel -= 2;
        if (v < 0.058) channel = max3(channel, 9 - floor3(v * 92 + grain * 0.88));
        if (channel >= 0) {
          bg.fillStyle = pigment[min3(9, channel)];
          const size = channel > 2 || grain < 0.55 ? 3 : 2;
          bg.fillRect(x, y, size, size);
        }
        if (depth > -0.04 && grain > 0.966 && density > 0.09 && j % 3 === 0 && i % 3 === 0) {
          bg.font = "bold 10px monospace";
          bg.fillStyle = density > 0.54 ? "#c6eaff" : "#4287f0";
          bg.fillText(".+:x"[(i + j) % 4], x, y);
        }
        if (grain > 0.955 && edge > 0.1 && abs3(cut) < 0.5)
          foam.push([x, y, u, v, grain]);
      }
    }
    g.drawImage(base, 0, 0);
    const y0 = Math.max(0, h - Math.ceil(height));
    return (t) => {
      g.clearRect(0, y0, w, h - y0);
      g.drawImage(base, 0, y0, w, h - y0, 0, y0, w, h - y0);
      g.fillStyle = "#fbffff";
      for (const [x, y, u, v, k] of foam) {
        const a = sin3(42 * u - 21 * v + t * 1.1 + k * 16);
        if (a < 0.45) continue;
        g.globalAlpha = (a - 0.45) * 1.75;
        g.fillRect(
          x + round3(4 * sin3(t * 0.57 + v * 33)) * 3,
          y + round3(1.62 * sin3(t + u * 20)) * 3,
          6,
          3
        );
        if (a > 0.975) g.fillRect(x + 3, y - 3, 3, 9);
      }
      g.globalAlpha = 1;
    };
  }
  function sphere(canvas) {
    const g = canvas.getContext("2d"), x = 540, y = 400, r = 242;
    const project = (a, b) => {
      const A = cos3(b) * sin3(a), B = sin3(b), C = cos3(a) * cos3(b);
      return [x + r * (A * 0.92 + B * 0.39), y + r * (-0.39 * A + 0.92 * B), C];
    };
    g.clearRect(0, 0, 1080, 800);
    for (let j = -44; j <= 44; j++) {
      const b = Math.PI * j / 90, count2 = round3(199 * cos3(b));
      for (let i = 0; i < count2; i++) {
        const a = i * tau / count2, [u, v, d] = project(a, b);
        const light = 0.52 + 0.37 * cos3(2 * a + sin3(b * 8)) + 0.1 * sin3(b * 18 + sin3(a));
        const k = d < 0 ? 1.58 : 2.55 + 1.65 * light;
        g.fillStyle = d < 0 ? "#84b7ff99" : "#074ee6";
        g.fillRect(round3(u - k), round3(v - k), round3(k * 2), round3(k * 2));
      }
    }
    g.strokeStyle = "#174ccd88";
    g.lineWidth = 1.3;
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      for (let j = 0; j <= 150; j++)
        g.lineTo(...project(i * PI2 / 10, j * tau / 150).slice(0, 2));
      g.stroke();
    }
    for (let i = -4; i <= 4; i++) {
      g.beginPath();
      for (let j = 0; j <= 160; j++)
        g.lineTo(...project(j * tau / 160, i * PI2 / 10).slice(0, 2));
      g.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const a = [-0.38, 0.76, -1.11][i];
      g.beginPath();
      g.ellipse(x, y, r * [1.52, 1.37, 1.35][i], r * 0.42, a, 0, tau);
      g.strokeStyle = "#0a51d4";
      g.lineWidth = 1.65;
      g.stroke();
    }
    for (const [a, b, tx, ty] of [
      [-0.6, -0.81, 196, 163],
      [0.91, -0.47, 886, 193],
      [-1.11, -0.12, 211, 397],
      [0.98, 0.75, 844, 424],
      [-0.25, 0.6, 256, 634],
      [0.3, 1.04, 828, 655]
    ]) {
      const [X, Y] = project(a, b);
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo((X + tx) / 2, ty);
      g.lineTo(X, Y);
      g.strokeStyle = "#0a42ba";
      g.lineWidth = 1.7;
      g.stroke();
      g.beginPath();
      g.arc(X, Y, 9, 0, tau);
      g.fillStyle = "#0638ac";
      g.fill();
      g.strokeStyle = "#fcfffd";
      g.lineWidth = 3;
      g.stroke();
    }
  }
  function mountGrid(site, stopped2) {
    const panes = [...site.querySelectorAll(".plane")], a = panes[0], water = a.querySelector(".swell");
    let last = "", queue = 0, frame = 0, draw, onscreen = false, prev = 0, t = 0;
    const loop = (now) => {
      if (now - prev >= 74) {
        t += Math.min(120, now - prev) / 1e3;
        draw?.(t);
        prev = now;
      }
      frame = requestAnimationFrame(loop);
    };
    function sync() {
      cancelAnimationFrame(frame);
      if (!stopped2() && !document.hidden && onscreen && !document.querySelector("dialog[open]"))
        frame = requestAnimationFrame(loop);
    }
    const refresh = () => {
      queue = 0;
      if (site.clientWidth < 100 || a.clientWidth < 100 || a.clientHeight < 10 || a.clientHeight > 7 * a.clientWidth)
        return;
      const key = panes.map((el) => [el.offsetHeight, el.offsetWidth]).join("-") + "-" + devicePixelRatio;
      if (key === last) return;
      last = key;
      sheets(site, panes);
      if (water) draw = shoreline(water, a.clientWidth, a.clientHeight);
      sync();
    };
    const request = () => {
      if (!queue) queue = requestAnimationFrame(refresh);
    };
    const observer = new ResizeObserver(request);
    for (const pane of panes) observer.observe(pane);
    if (water)
      new IntersectionObserver((entries) => {
        onscreen = entries[entries.length - 1].isIntersecting;
        sync();
      }).observe(water);
    const watch = new MutationObserver(sync);
    watch.observe(document.querySelector("#motion"), {
      attributes: true,
      attributeFilter: ["title"]
    });
    watch.observe(document.querySelector("#sheet"), {
      attributes: true,
      attributeFilter: ["open"]
    });
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("resize", request);
    request();
    const globe = site.querySelector(".meridians");
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        sphere(globe);
      },
      { rootMargin: "420px 0px" }
    );
    near.observe(globe);
  }

  function semesterRows(arrow2) {
    return `<div class="semester-rows">
    <a class="agenda regular-line" href="#regular">
      <span class="subject">Regular Session</span><small>정규 프로젝트 5주씩 2회</small>${arrow2}
      <span class="sequence"><span>주제 선정</span><i></i><span>공동 연구 &amp; 개발</span><i></i><span>아티클 &amp; 데모 발표</span></span>
    </a>
    <a class="agenda" href="#external">
      <span class="subject">External Session</span><small>프로젝트 발표가 없는 주</small>${arrow2}
      <span class="line-note">현업 연사 초청 강연 &amp; 네트워킹</span>
    </a>
    <div class="agenda team-line">
      <a class="subject" href="#departments">Team Activities</a><small>매주 병행</small>${arrow2}
      <span class="team-jumps"><a href="#research-team">Research ${arrow2}</a><a href="#engineering-team">Engineering ${arrow2}</a></span>
    </div>
  </div>`;
  }
  function routes() {
    const branches = [
      ["study", 185, 161, 292, 70],
      ["dev", 185, 161, 292, 257],
      ["study", 428, 70, 520, 190],
      ["dev", 428, 257, 520, 190],
      ["regular", 520, 190, 620, 70],
      ["external", 520, 190, 620, 190],
      ["teams", 520, 190, 620, 310]
    ];
    const lines = branches.map(([name, x, y, X, Y], idx) => {
      const dx = X - x, sign = Math.sign(Y - y);
      function trace(n) {
        const rise = n * (idx > 1 && idx < 4 ? 0.23 : 0.65);
        const bend = sign * n * 1.3;
        const end = idx < 2 ? n * 0.23 : idx < 4 ? n * 0.6 : n * 0.2;
        return `M${x} ${y + rise} C${x + dx * 0.54 - bend} ${y + n * (sign ? 1.9 : 0.61)} ${X - dx * 0.54 - bend} ${Y + n * (sign ? 1.9 : 0.61)} ${X} ${Y + end}`;
      }
      const strands = Array.from({ length: 9 }, (_, j) => `<path d="${trace(j - 4)}"/>`).join("");
      return `<g data-path="${name}">${strands}<path class="spark" d="${trace(0)}" pathLength="100"/></g>`;
    }).join("");
    return `<svg class="currents" viewBox="0 0 1000 380" preserveAspectRatio="none" fill="none" aria-hidden="true">${lines}
     <path class="pass" d="M513 183h14v14h-14z"/><path class="point" d="M518 187l3 3-3 3"/>
     ${[70, 190, 310].map((y) => `<path class="terminal" d="M616 ${y - 4}h8v8h-8z"/>`).join("")}
  </svg>`;
  }
  function syllabus({ $: $2, pic: pic2, arrow: arrow2 }) {
    const timeline = $2("#timeline");
    const phase = (slug, title, duration, extra = "") => `<h3 class="period"><a href="#${slug}">${title}<span>${duration}</span>${extra ? "<small>" + extra + "</small>" : ""}${arrow2}</a></h3>`;
    const course = (source, id, art, label, line) => `<a class="course-figure ${source}" data-line="${source}" href="#${id}">
     ${pic2(art, "route-print pixel")}<strong>${label}${arrow2}</strong><span>${line}</span>
    </a>`;
    const event = (key, heading, when, copy2) => `<a href="#${key}" class="session-line" data-line="${key}">
       <span class="session-label">${heading}${arrow2}</span>
       <small>${when}</small>
       <span class="session-note">${copy2}</span>
    </a>`;
    timeline.innerHTML = `<div class="pathway">
    <section class="phase before">
      ${phase("onboarding", "Onboarding", "방학 6주", "공통 60분 → 팀별 60분")}
      <div class="studies">
        ${course("entry", "common", "study-chain", "Blockchain", "블록체인 기초 &amp; 산업별 활용 사례")}
        ${course("study", "research-track", "team-journal", "Research", "Technical Writing &amp; 아티클 초안")}
        ${course("dev", "engineering-track", "study-execution", "Engineering", "Solidity 기초 &amp; 미니 dApp 시연")}
      </div>
    </section>
    <section class="phase during">
      ${phase("semester", "Semester", "학기 15주", "정규 프로젝트 2회")}
      <div class="sessions">
        ${event("regular", "Regular Session", "프로젝트당 5주", "리서치 아티클 공동 집필 &amp; 프로토타입 시연")}
        ${event("external", "External Session", "데모 발표가 없는 주", "현업 연사 강연 &amp; 네트워킹")}
        <div class="session-line" data-line="teams">
          <a class="session-label" href="#departments">Team Activities${arrow2}</a>
          <small>매주 병행</small>
          <span class="session-note team-destinations">
            <a href="#research-team">Research ${arrow2}</a>
            <a href="#engineering-team">Engineering ${arrow2}</a>
          </span>
        </div>
      </div>
    </section>
    ${routes()}
   </div>`;
  }

  var { round: round4 } = Math;
  function campusReveal(canvas, paused2) {
    const ctx = canvas.getContext("2d"), img = canvas.previousElementSibling;
    let tick = 0, last = -1;
    function paint() {
      tick = 0;
      const rect2 = canvas.getBoundingClientRect();
      if (!rect2.width) return;
      const w = round4(rect2.width / 6), h = round4(rect2.height / 6);
      const p = paused2() ? 1 : Math.min(
        1,
        Math.max(
          0,
          (innerHeight - rect2.top) / Math.min(innerHeight * 0.5, rect2.height * 0.68)
        )
      );
      const step = round4(p * 80);
      if (step === last && w === canvas.width && h === canvas.height) return;
      last = step;
      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = "#fff";
      if (p >= 1) return;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const shuffle = ((i * 3719 ^ j * 8227 ^ i * j * 37) >>> 0) % 199 / 199;
          const k = j / h * 0.65 + shuffle * 0.35 - p;
          if (k < 0) continue;
          ctx.fillStyle = k < 0.06 ? shuffle < 0.4 ? "#c1ddff" : "#85baff" : "#fff";
          ctx.fillRect(i, j, 1, 1);
        }
    }
    const update2 = () => {
      if (!tick) tick = requestAnimationFrame(paint);
    };
    const resize = new ResizeObserver(update2);
    resize.observe(img);
    window.addEventListener("scroll", update2, { passive: true });
    window.addEventListener("resize", update2);
    new MutationObserver(update2).observe(document.getElementById("motion"), {
      attributes: true
    });
    update2();
  }

  var features = [
    ["실물자산 토큰화부터 탈중앙화 거래소의 시장 구조까지, BAY 리서처들은 각자 관심 있는 분야를 연구하고 자신의 견해를 아티클에 담습니다.", "BAY Research"],
    ["BAY 엔지니어들은 관심 있는 체인과 프로토콜을 선택해 소스 코드를 분석하고, 그 위에 새로운 기능을 구현합니다.", "BAY GitHub"]
  ];
  function teamPage(which, { txt: txt2, pic: pic2, arrow: arrow2, out: out2, urls: urls2 }) {
    const records = collection.records, library = collection.teamResources;
    const [title, , parts] = teams[which];
    const link = (href, label, cls = "dep-more") => href.startsWith("https:") ? out2(label, href, cls) : `<a class="${cls}" href="${txt2(href)}">${txt2(label)}${arrow2}</a>`;
    const get = (key, id) => records[key].find((r) => r.id === id);
    const four = records.awards.find((a) => a.title.includes("Four Pillars Research Challenge"));
    const jump = (url) => url.startsWith("https:") ? 'target="_blank" rel="noopener noreferrer"' : "";
    function exhibit(href, figure, title2, byline, description = "") {
      return `<a class="dep-exhibit" href="${txt2(href)}" ${jump(href)}>
      <span class="dep-picture">${pic2(figure, "dep-print")}</span>
      <span class="dep-byline">${txt2(byline)}</span>
      <span class="dep-caption"><strong>${txt2(title2)}</strong>${arrow2}</span>
      ${description ? '<span class="dep-description">' + txt2(description) + "</span>" : ""}
    </a>`;
    }
    function row(href, label, headline, meta = "") {
      return `<a href="${txt2(href)}" ${jump(href)}>
      <span>${txt2(label)}</span><strong>${txt2(headline)}</strong>
      ${meta ? '<span class="dep-meta">' + txt2(meta) + "</span>" : ""}${arrow2}
    </a>`;
    }
    const gallery = (content) => '<div class="dep-exhibits">' + content + "</div>";
    const rows = (content) => '<div class="dep-rows">' + content + "</div>";
    const head2 = `<header class="dep-intro">
    <h2 id="detail-heading">${title}</h2>
    <p>${features[which][0]}</p>
    ${link(which ? urls2.git : library.research, features[which][1])}
  </header>`;
    function band(id, description, more, content) {
      const [caption, , slug] = parts[id] || ["Selected Achievements", "", "achievements"];
      return `<section class="dep-band dep-${slug}" aria-labelledby="topic-${slug}" data-topic="${slug}">
      <div class="dep-text">
        <h3 id="topic-${slug}" tabindex="-1">${caption}</h3>
        ${description ? "<p>" + description + "</p>" : ""}
        ${more}
      </div>
      <div class="dep-evidence">${content}</div>
    </section>`;
    }
    function research() {
      const papers = library.features.map((id) => {
        const a = get("publications", id);
        return exhibit("#archive/publications/" + id, a.art, a.title, a.author + "　/　" + a.date.replaceAll("-", "."));
      }).join("");
      const readings = library.reading.map((m) => {
        const study = get("publications", "study-" + m.no);
        return exhibit(m.href, study.art, study.title, "RWA Study　/　" + m.no);
      }).join("");
      const issues = records.publications.filter((a) => a.group === "News Tracking").slice(0, 3).map(
        (issue) => exhibit(issue.links[0][1], issue.art, issue.field, "Weekly BAY　/　" + issue.title.split("/").at(-1).trim())
      ).join("");
      return band(
        0,
        "개인 또는 팀 명의로 리서치 아티클을 발행합니다. 집필에 앞서 연구 주제와 근거를 발표하고, 동료 리서처들과 초안을 검토합니다.",
        link("#archive/publications?type=Research+Articles", "Archive에서 전체 보기"),
        gallery(papers)
      ) + band(
        1,
        "관심 있는 스터디에 자유롭게 참여해 각자의 연구 내용을 발표하고 토론합니다. 지난 학기에는 실물자산 토큰화(RWA)를 다뤘습니다.",
        link(library.study, "RWA Study 전체 자료"),
        gallery(readings)
      ) + band(
        2,
        "매주 관심 분야의 뉴스를 선별하고, 그 소식이 중요한 이유를 리서처의 시각으로 짚어냅니다. 주요 소식은 Weekly BAY에 실립니다.",
        link("#archive/publications?type=News+Tracking&view=list", "Weekly BAY 전체 보기"),
        gallery(issues)
      ) + band(
        3,
        "",
        "",
        rows(row("#archive/publications?type=XRPL+Korea", "XRPL Korea", "XRP Ledger 기술 리서치", "아티클 24편") + row("#archive/awards/" + four.id, "Four Pillars", "Research Challenge", four.prizes.map((p) => p.prize).join(" / ")))
      );
    }
    function engineering() {
      const lectures = library.core.map((r, i) => exhibit(r.href, r.art, r.title, "이더리움 코어　/　0" + (i + 1))).join("");
      const projects = ["lottery-hook", "bay-pool", "breakeven"].map((id) => {
        const pr = get("projects", id);
        return exhibit("#archive/projects/" + id, pr.art, pr.title, pr.field + "　/　" + pr.period, pr.description);
      }).join("");
      const event = get("events", "geth");
      const watermark = get("projects", "watermark");
      return band(
        0,
        "체인별로 소스 코드를 읽으며 프로토콜의 작동 원리를 연구합니다. 지난 학기에는 이더리움 실행 클라이언트 Geth를 분석했습니다.",
        link(library.dev + "/lectures", "Core Study 전체 자료"),
        gallery(lectures)
      ) + band(
        1,
        "소그룹별로 프로토콜을 하나씩 정해 핵심 기능을 직접 구현하거나 확장합니다. 개발 과정과 코드는 GitHub에 남깁니다.",
        link("#archive/projects?type=Regular+Session&view=list", "정규 프로젝트 전체 보기"),
        '<div class="dep-note"><h4>리서치팀과 함께한 정규 프로젝트</h4>' + link(urls2.git + "/18th-result", "18기 GitHub") + "</div>" + gallery(projects)
      ) + band(
        2,
        "각자 선택한 체인의 노드를 구축해 운영합니다. 노드의 상태를 확인하고, 운영 중 발생한 문제와 해결 과정을 기록합니다.",
        "",
        `<div class="dep-node">
          ${pic2("team-node", "dep-node-art pixel", "")}
          <div><span>2026 Fall</span><strong>이더리움 노드 운영팀</strong>
          <p><span>실행 클라이언트　Geth</span><span>운영 기간　5주</span></p></div>
        </div>`
      ) + band(3, "", "", rows(
        row("#archive/projects/geth-pr", "Open Source", "학회원 3명이 Geth에 PR 22건 머지", "기여 사례 #35994") + row("#archive/events/geth", "BAY × Geth", event.title, "Ethereum Korea One") + row("#archive/projects/watermark", "ETHGlobal Tokyo", watermark.title, "Finalist")
      ));
    }
    return `<div class="dep-sheet">${head2}${which ? engineering() : research()}</div>`;
  }

  var dates = [
    ["12.29 – 01.13", "서류 접수", "1월 13일 23:59 마감"],
    ["01.14", "서류 합격 발표", "예정"],
    ["01.16 – 01.17", "대면 면접", "신촌"],
    ["01.18", "최종 합격 발표", "예정"],
    ["01.21 – 02.25", "온보딩", "매주 목요일 19:30"]
  ];
  var faqs = [
    ["블록체인을 처음 공부하는데 지원해도 되나요?", "네. 스테이블코인이 궁금해 아티클을 읽었거나 블록체인 서비스를 직접 써 본 경험도 좋습니다. 무엇이 궁금했고 어떤 점을 알게 됐는지 들려주세요."],
    ["개발 경험이 필요한가요?", "Research는 개발 경험 없이 지원할 수 있습니다. Engineering은 기초 프로그래밍과 GitHub 사용 경험이 필요합니다. Ethereum과 Solidity는 온보딩에서 처음 배워도 괜찮습니다."],
    ["두 팀에 모두 지원할 수 있나요?", "1지망은 필수, 2지망은 선택입니다. 최종 소속은 한 팀입니다."],
    ["매주 얼마나 시간을 내야 하나요?", "목요일 대면 세션을 포함해 온보딩은 주 6~8시간, 학기 중에는 주 8~10시간을 예상합니다. 시험 기간에는 학사 일정에 맞춰 조율합니다."],
    ["정규 프로젝트 팀과 소속 팀은 어떻게 다른가요?", "소속 팀은 지원할 때 선택한 Research 또는 Engineering입니다. 정규 프로젝트는 리서처 2명과 엔지니어 2명이 함께 진행합니다. 외부 세션이 있는 주에도 프로젝트 과제와 소속 팀 활동은 이어집니다."],
    ["두 학기를 연속으로 활동해야 하나요?", "수료하려면 두 학기 동안 활동해야 합니다. 연속 활동이 원칙이지만, 한 학기를 쉬어야 한다면 운영진과 미리 상의할 수 있습니다."],
    ["해커톤이나 기업 협업도 필수인가요?", "외부 연사와 만나는 세션은 정규 커리큘럼에 포함됩니다. 해커톤, 리서치 대회, 기업 및 재단과의 협업은 관심사와 일정에 따라 선택할 수 있습니다."]
  ];
  function recruitment({ pic: pic2, arrow: arrow2 }) {
    const cap = (a, b = "") => '<div class="subcap"><h3>' + a + "</h3><span>" + b + "</span></div>";
    const jump = (id, title, detail) => '<a href="#' + id + '"><span>' + title + "</span><small>" + detail + "</small>" + arrow2 + "</a>";
    return `<div class="recruit-page">
  <div class="collab hiring">
    <div class="collab-art">${pic2("19")}</div>
    <div><span class="mono">2027 Spring　/　19th</span>
      <h2 id="detail-heading">Recruitment</h2>
      <p>연세대학교 블록체인 학회 Blockchain at Yonsei(BAY)에서<br class="wide-only"> 19기 신입 학회원을 모집합니다.</p>
      <a href="/apply" class="apply-19">19기 지원서 작성 <span aria-hidden="true">↗</span></a>
      <div class="recruit-links">${jump("research-team", "Research", "한 학기 아티클 4편 집필 목표")}${jump("engineering-team", "Engineering", "한 학기 개발 프로젝트 3건 목표")}</div>
    </div>
  </div>
  ${cap("Schedule", "2026.12 – 2027.02")}
  <div class="milestones">${dates.map(([d, k, r]) => "<div><time>" + d + "</time><h3>" + k + "</h3><p>" + r + "</p></div>").join("")}</div>
  <p class="ot-note">OT 일정은 합격자에게 별도로 안내합니다.</p>
  ${cap("Eligibility", "지원 조건")}
  <div class="essential"><div><h4>지원 대상</h4><p>학교나 전공에 제한이 없습니다. 재학생, 휴학생, 졸업생, 대학원생, 직장인 모두 지원할 수 있습니다.</p></div>
    <div><h4>참여 조건</h4><p>두 학기 연속 활동이 원칙입니다. 매주 목요일 오후 7시 30분, 연세대학교 신촌캠퍼스에서 만납니다.</p></div>
    <div><h4>사전 경험</h4><p>블록체인을 처음 공부하는 분도 환영합니다. Engineering 지원자는 기초 프로그래밍과 GitHub 사용 경험이 필요합니다.</p></div></div>
  ${cap("Curriculum", "19기 활동 계획")}
  <div class="recruit-links period">
   ${jump("goal", "Our Goal", "Generalist &amp; Specialist")}
   ${jump("onboarding", "Onboarding", "방학 6주　/　주 6~8시간 예상")}
   ${jump("semester", "Semester", "학기 15주　/　주 8~10시간 예상")}
   ${jump("regular", "Regular Session", "리서처 2명 & 엔지니어 2명　/　5주씩 2회")}
   ${jump("external", "External Session", "외부 연사 초청 6회 예정")}
  </div>
  ${cap("Portfolio", "한 학기 활동 목표")}
  <div class="two-up outcomes">
   <div><a href="#research-team">Research ${arrow2}</a><h4>4 Articles</h4>
    <p>개인 1편, 팀 1편, 정규 프로젝트 공동 집필 2편 포함</p>
    <p>관심 분야 뉴스트래킹 매주 최소 2건</p>
    <a class="small-case" href="#archive/publications?type=Research+Articles">지난 학기 아티클 ${arrow2}</a></div>
   <div><a href="#engineering-team">Engineering ${arrow2}</a><h4>3 Projects</h4>
    <p>프로토콜 프로젝트 1건, 정규 프로젝트 2건</p>
    <p>선택한 프로토콜에 한 학기 1인당 PR 1건 이상 제출 목표<br>소그룹별 기술 아티클 1편 목표</p>
    <a class="small-case" href="#archive/projects?type=Regular+Session">지난 학기 프로젝트 ${arrow2}</a></div>
  </div>
  <div class="common-outcome"><strong>두 팀 공통</strong><p>정규 프로젝트 아티클 2편 공동 집필, Mid Demo 2회와 Final Demo 2회 참여</p></div>
  ${cap("Achievements", "대회 & 대외 협업 사례")}
  <div class="recruit-links period">
    ${jump("archive/awards", "2024 – 2026", "국내외 대회 25개에서 45회 수상")}
    ${jump("archive/projects?type=Hackathon", "Hackathons", "전체 수상 중 해커톤 14개에서 32회 수상")}
    ${jump("articles", "XRPL Korea", "학회원 4명, 한국어 기술 아티클 24편 발행")}
    ${jump("geth", "Ethereum Foundation", "학회원 3명, Geth PR 22건 머지")}
  </div>
  ${cap("FAQ")}
  <div class="recruit-faq">${faqs.map(([q, a]) => "<details><summary>" + q + "</summary><p>" + a + "</p></details>").join("")}</div>
  <a href="/apply" class="apply-19">19기 지원서 작성 <span aria-hidden="true">↗</span></a>
  ${cap("Contact", "19기 모집 문의")}
  <div class="recruit-links period contact-row">
   <a href="tel:01023191443"><span>학회장 최현수</span><small>010-2319-1443</small>${arrow2}</a>
   <a href="mailto:blockchainatyonsei@gmail.com"><span>Email</span><small>blockchainatyonsei@gmail.com</small>${arrow2}</a>
  </div>
 </div>`;
  }

  function registerPages({ handleArchiveHistory: handleArchiveHistory2, $: $2, all: all2, fill: fill2, txt: txt2, pic: pic2, arrow: arrow2, copy: copy2, out: out2, teams: teams2, pages: pages2, partners: partners2, tracks: tracks2, urls: urls2, awards: awards2, paused: paused2 }) {
    const dialog = $2("#sheet"), detail = $2("#detail"), holder = $2("#sheet nav");
    const journey = aboutTransition(dialog, paused2);
    const sectionIds = ["hero", "about", "departments", "research", "engineering", "curriculum", "work", "achievements", "alumni", "underwood"];
    const terms = ["goal", "onboarding", "semester"];
    const isLibrary = (k) => k === "archive" || k.startsWith("archive/") || k.startsWith("archive?");
    const guests = [["08.25", "shinhan", "신한투자증권"], ["09.03", "catalyze", "Catalyze"], ["09.10", "t54", "t54"], ["09.28", "squid", "Squid"], ["10.29", "penn", "University of Pennsylvania"], ["11.05", "bkl", "법무법인 태평양"], ["11.19", "next", "넥스트증권"], ["11.26", "four", "Four Pillars"]];
    const groups = [pages2, tracks2.map(([title, , img, id]) => [id, id === "common" ? "Blockchain" : title, img]), partners2.map(([area, , , , id]) => [id, area]), [["research-team", "Research"], ["engineering-team", "Engineering"]]];
    const intro = (a, b, desc, more = "") => '<div class="dp-intro"><h2 class="step" id="detail-heading">' + a + (b ? " <span>" + b + "</span>" : "") + '</h2><div class="bodytext"><p>' + desc + "</p>" + more + "</div></div>";
    const regular = () => intro("Regular", "Session", "BAY는 엔지니어에게도 리서치 역량이, 리서처에게도 엔지니어링에 대한 이해가 필요하다고 믿습니다.", "<p>한 학기에 두 번, 리서처와 엔지니어가 한 팀을 이뤄 5주간 하나의 주제를 연구합니다. 각 팀은 문제의 원인과 해결 방안을 공동 리서치 아티클에 담고, 직접 구현한 결과물을 데모데이에서 시연합니다.</p>") + '<div class="subcap"><h3>Project cycle</h3><span>5주</span></div><div class="project-phases">' + [["주제 선정", "시장과 기술을 조사해 함께 해결할 문제 선정", 0], ["공동 연구 &amp; 개발", "해결 방안을 설계하고 프로토타입 구현", 2], ["아티클 &amp; 데모 발표", "중간 발표 피드백을 반영해 공동 아티클과 개발 결과 발표", 4]].map(([name, summary, key]) => "<div><span>" + pic2("stage-" + key + "-paper") + pic2("stage-" + key + "-build") + "</span><h3>" + name + "</h3><p>" + summary + "</p></div>").join("") + "</div>";
    const external = () => intro("External", "Session", "BAY는 블록체인 기술이 산업과 시장, 제도에 어떤 변화를 가져오는지 현업의 관점에서 살펴볼 수 있도록 각 분야의 전문가를 초청합니다.", "<p>정규 프로젝트 발표가 없는 목요일, 한 학기에 총 6회 진행할 예정입니다.</p>") + '<div class="subcap"><h3>2026 Fall</h3><span>지난 학기 연사 소속</span></div><ul class="guest-list">' + guests.map(([date, k, name]) => '<li data-logo="' + k + '"><div class="mono">' + date + '</div><div class="g-logo">' + pic2("session-" + k, "", name) + (k === "squid" ? "<b>Squid</b>" : "") + "</div>" + (k === "penn" ? "<small>석사과정 연사</small>" : k === "squid" ? out2("Founder Session", "https://luma.com/imnhzj16") : "") + "</li>").join("") + "</ul>";
    const part = (index) => '<a class="course-tile" href="#' + teams2[index][0].toLowerCase() + '-team"><div>' + pic2(index ? "team-node" : "team-journal") + "</div><h3>" + teams2[index][0] + arrow2 + "</h3><p>" + copy2[index] + "</p></a>";
    const activities = () => intro("Team", "Activities", "정규 프로젝트와 별도로 소속 팀에서 매주 활동합니다. 리서치팀에서는 관심 분야를 정해 아티클을 쓰고, 엔지니어링팀에서는 체인별로 프로토콜을 연구하고 개발합니다.") + '<div class="two-up">' + part(0) + part(1) + "</div>";
    const department = (i) => teamPage(i, { txt: txt2, pic: pic2, arrow: arrow2, out: out2, urls: urls2 });
    const onboard = (i) => {
      const title = ["Blockchain", "Research", "Engineering"][i];
      const description = [
        "블록체인을 처음 접한 학회원도 정규 프로젝트에서 맡은 역할을 해낼 수 있도록, 방학 6주 동안 기본 원리와 산업별 활용 사례를 함께 다룹니다.",
        "Technical Writing의 기초를 익히고, 관심 있는 주제를 정해 자신의 관점이 담긴 리서치 아티클 초안을 씁니다.",
        "Ethereum과 Solidity의 기초부터 시작해 미니 dApp을 직접 시연하고, 학기 중에 집중할 체인과 프로토콜을 고릅니다."
      ][i];
      const topics = [
        [["Blockchain", "블록체인의 기본 원리와 작동 방식을 자신의 언어로 설명하는 연습"], ["Industry", "스테이블코인 결제와 실물자산 토큰화 등 실제 사례를 기술, 비즈니스, 제도, 사용자의 관점에서 비교"], ["Interests", "DeFi, 인프라, 보안, 컴플라이언스 등 정규 프로젝트에서 더 살펴보고 싶은 분야 탐색"]],
        [["Article Review", "각자 고른 기술 아티클을 읽고, 어떤 설명과 근거가 설득력 있었는지 토론"], ["Technical Writing", "아티클의 구성과 근거를 미리 발표하고 동료 피드백을 반영해 개인 초안 작성"], ["Technical Study", "관심 분야의 기술을 조사하고 주요 개념을 직접 설명하며 토론"]],
        [["Ethereum & Solidity", "이더리움의 구조와 Solidity 기본 문법 학습, 개발 환경 구축"], ["Smart Contracts", "스마트 컨트랙트의 핵심 기능 구현과 테스트"], ["Mini dApp", "컨트랙트를 프런트엔드에 연결해 미니 dApp 시연"]]
      ][i];
      const next = i === 0 ? ["onboarding", "Team Onboarding"] : i === 1 ? ["research-team", "Research"] : ["engineering-team", "Engineering"];
      return intro(title, "Onboarding", description) + '<div class="track-detail"><div>' + pic2(tracks2[i][2]) + '</div><div><div class="mono">' + (i ? "Team Onboarding" : "All Members") + "　/　60 min</div>" + topics.map(([label, body], num) => "<details " + (!num ? "open" : "") + "><summary>" + label + "</summary><p>" + body + "</p></details>").join("") + '<a class="jump" href="#' + next[0] + '">' + next[1] + arrow2 + "</a></div></div>";
    };
    const collaborations = [
      "BAY 학회원 4명은 XRPL Korea Research Contributor Program을 통해 XRP Ledger의 기술 표준 제안(XLS)과 활용 사례를 분석하고, 한국어 기술 아티클 24편을 8개 시리즈로 발행했습니다.",
      "BAY 학회원 3명이 이더리움 실행 클라이언트 Geth에 기여한 PR 22건이 머지됐습니다. BAY는 Ethereum Korea One에서 Ethereum Foundation의 Geth 개발진과 기술 세션을 열고, 오픈소스 기여가 개발자의 커리어로 이어진 경험을 나눴습니다.",
      "BAY는 Base Korea와 함께 Web2 및 AI 개발자를 위한 온체인 앱 개발 워크숍을 열었습니다. 학회원들은 AI 에이전트 개발 사례를 소개하고 OnchainKit을 활용한 코딩 실습을 이끌었습니다."
    ];
    function partnership(i) {
      const [name, org, logo, title] = partners2[i];
      const series = collection.articles;
      let record;
      if (i === 0) {
        const covers = series.map((s) => `<details>
      <summary>${txt2(s.seriesName)}</summary>
      <div class="series-covers">${s.articles.map((a) => `<a href="${txt2(a.url)}" target="_blank" rel="noopener noreferrer">
        ${pic2(a.cover, "article-cover")}<span>${txt2(a.title)} ${arrow2}</span>
      </a>`).join("")}</div>
    </details>`).join("");
        const total = series.reduce((n, s) => n + s.articles.length, 0);
        record = `<div class="article-list"><div class="subcap"><h3>Series</h3>
      <span class="mono">${total} articles</span></div>${covers}</div>`;
      } else {
        const [poster, event, topic, date] = i === 1 ? ["geth-poster", "Ethereum Korea One", "Geth Technical Session", "2026.09.29"] : ["base-poster", "Base Korea Developer Session", "Global OCS AI Agent &amp; Mini App", "2025.08.07"];
        record = `<button type="button" class="case-poster" aria-haspopup="dialog">
      ${pic2(poster, "poster-thumb")}<span class="event-title">${event}<small>${topic}</small></span>
      <time class="mono" datetime="${date.replaceAll(".", "-")}">${date}</time>
      <span class="enlarge">View poster <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/></svg></span>
    </button>
    <dialog class="poster-dialog" aria-label="${event}">
      ${pic2(poster, "poster-full", event)}
      <button type="button" aria-label="포스터 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4 20 20M4 20 20 4"/></svg></button>
    </dialog>`;
      }
      const target = i === 0 ? urls2.xrpl : i === 1 ? urls2.gethSession : urls2.baseSession;
      const call = i === 0 ? "XRPL Korea" : "View on Luma";
      return `<div class="case">
    <div class="case-rule"></div>
    <div class="case-art">
      <div class="case-halo"></div>${pic2(name.toLowerCase())}
    </div>
    <div class="case-copy">
      <div class="with"><small>${name} with</small> <span class="badge ${logo}">${pic2(logo, "mark")}</span>${org}</div>
      <h2 id="detail-heading">${title}</h2>
      <p>${collaborations[i]}</p>
      <div class="case-links">${out2(call, target, "jump")}${i === 1 ? '<a class="jump" href="#archive/events/geth">GitHub PRs ' + arrow2 + "</a>" : ""}</div>
    </div>
  </div>` + record;
    }
    const recruit = () => recruitment({ pic: pic2, arrow: arrow2 });
    function prize(e) {
      return '<div class="award-detail"><p class="mono">' + txt2(e.date.replaceAll("-", ".")) + '</p><h2 id="detail-heading">' + txt2(e.title) + "</h2>" + e.prizes.map((r) => "<div><strong>" + txt2(r.prize) + "</strong><span>" + txt2(r.team || "") + "</span></div>").join("") + "</div>";
    }
    const goals = [
      "정규 프로젝트에서 리서처와 엔지니어가 서로의 업무를 이해하고, 외부 세션에서 다양한 분야의 전문가들과 교류하며 생태계 전반을 조망할 수 있도록 돕습니다.",
      "학회원이 직접 선택한 세부 분야에서는 현업 전문가와 견줄 지식과 실무 능력을 갖출 수 있도록, 정규 프로젝트와 팀별 활동에서 연구와 개발을 이어갑니다."
    ];
    const goal = () => intro("Our", "Goal", "BAY는 엔지니어에게도 리서치 역량이, 리서처에게도 엔지니어링에 대한 이해가 필요하다고 믿습니다.", "<p>이러한 믿음을 바탕으로 BAY는 모든 학회원이 두 학기 동안 쌓은 블록체인 전문성을 자신의 커리어 전반에 적극 활용할 수 있도록 돕습니다.</p>") + '<div class="two-up goals">' + ["Generalist", "Specialist"].map((title, i) => '<div class="course-tile"><div>' + pic2(i ? "goal-specialist" : "goal-generalist") + "</div><h3>" + title + "</h3><p>" + goals[i] + "</p></div>").join("") + '</div><div class="term-actions"><a href="#onboarding">Onboarding ' + arrow2 + '</a><a href="#semester">Semester ' + arrow2 + "</a></div>";
    const onboarding = () => '<div class="subcap"><h2 id="detail-heading">Onboarding</h2><span>6 weeks</span></div><div class="phase-text"><p>블록체인이 처음인 학회원도 정규 프로젝트에서 자신의 역할을 맡을 수 있도록 6주간 기초부터 익힙니다. 매주 목요일 공통 온보딩 60분에 이어 소속 팀별로 60분간 실습합니다.</p><small>01.21 – 02.25　/　19:30 – 21:30　/　주 6~8시간 예상</small></div><div class="tracks">' + tracks2.map(([title, s, k, id]) => '<a class="track" href="#' + id + '"><div class="track-art">' + pic2(k) + '</div><div class="caption"><small>' + s + "</small><h3>" + title + arrow2 + "</h3></div></a>").join("") + "</div>";
    const semester = () => '<div class="subcap"><h2 id="detail-heading">Semester</h2><span>15 weeks</span></div><div class="phase-text"><p>매주 목요일에는 외부 연사 강연이나 정규 프로젝트 발표가 열립니다. 정규 프로젝트와 소속 팀 활동은 그 주의 대면 일정과 관계없이 이어집니다.</p><small>매주 목요일 19:30 신촌 대면　/　주 8~10시간 예상</small></div>' + semesterRows(arrow2);
    const handlers = {
      goal,
      onboarding,
      semester,
      regular,
      external,
      "team-activities": activities,
      common: () => onboard(0),
      "research-track": () => onboard(1),
      "engineering-track": () => onboard(2),
      articles: () => partnership(0),
      geth: () => partnership(1),
      base: () => partnership(2),
      "research-team": () => department(0),
      "engineering-team": () => department(1),
      recruitment: recruit
    };
    let opener = null, source = "", prev = "", recruitPosition = 0;
    let expandedFAQ = [];
    function restoreRecruitment() {
      all2(".recruit-faq details", detail).forEach((el, i) => el.open = expandedFAQ.includes(i));
      dialog.scrollTop = recruitPosition;
    }
    function view(id) {
      const legacyWeek = /^week-[1-5]$/.test(id);
      const prizeRecord = /^award-(\d+)$/.test(id) ? awards2[Number(id.split("-")[1])] : null;
      const route = /^(research-team|engineering-team)\/([a-z-]+)$/.exec(id);
      const key = route?.[1] || (legacyWeek ? "regular" : id);
      if (!Object.hasOwn(handlers, key) && !prizeRecord) return false;
      if (!dialog.open) opener = document.activeElement;
      const nav = terms.includes(key) ? [["goal", "Our Goal"], ["onboarding", "Onboarding"], ["semester", "Semester"]] : groups.find((g) => g.some(([k]) => k === key)) || [];
      const isAbout = nav === groups[2], start = journey.start(key);
      holder.innerHTML = nav.map(([k, label]) => '<a href="#' + k + '" ' + (k === key ? 'aria-current="page"' : "") + ">" + label + "</a>").join("");
      detail.innerHTML = prizeRecord ? prize(prizeRecord) : handlers[key]();
      dialog.dataset.theme = isAbout ? "about" : prizeRecord ? "night" : "day";
      $2("#return").textContent = "← " + (prizeRecord ? "Achievements" : key === "recruitment" ? "Home" : terms.includes(key) || groups[0] === nav || groups[1] === nav ? "Curriculum" : groups[2] === nav ? "About Us" : "Departments");
      if (opener?.closest("#timeline")) $2("#return").textContent = "← Curriculum";
      if (isAbout && $2(".case-poster", detail)) {
        const poster = $2(".poster-dialog", detail);
        $2(".case-poster", detail).onclick = () => poster.showModal();
        poster.onclick = (e) => {
          if (e.target === poster || e.target.closest("button")) poster.close();
        };
      }
      const resources = {
        regular: ["projects?type=Regular+Session", "Regular Session projects"],
        external: ["events?type=External+Session", "Past sessions"]
      };
      if (resources[key]) {
        const [url, label] = resources[key];
        detail.insertAdjacentHTML("beforeend", '<a class="jump" href="#archive/' + url + '">' + label + arrow2 + "</a>");
      }
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      if (isAbout) journey.fly(start);
      else if (!paused2()) detail.animate([{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], { duration: 245, easing: "ease-out" });
      const topic = route && detail.querySelector('[data-topic="' + route[2] + '"]');
      if (topic) {
        topic.classList.add("is-target");
        if (topic !== detail.querySelector("[data-topic]")) topic.scrollIntoView({ block: "start", behavior: "instant" });
        $2("h3", topic).focus({ preventScroll: true });
      } else $2("#return").focus({ preventScroll: true });
      prev = key;
      return true;
    }
    function hide(back = false) {
      if (!dialog.open) return;
      function finish() {
        journey.cancel();
        dialog.close();
        opener?.focus({ preventScroll: true });
        opener = null;
      }
      if (back && dialog.dataset.theme === "about") journey.close(prev, finish);
      else finish();
    }
    function where() {
      const k = location.hash.slice(1);
      if (isLibrary(k) || view(k)) return;
      hide();
      const id = sectionIds.includes(k) ? k : "hero";
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
      source = location.hash;
    }
    function close(dismissAll = false) {
      if (dismissAll && history.state?.fromRecruitment && history.state?.priorLayer) {
        history.go(-2);
        return;
      }
      if (history.state?.bayLayer) {
        history.back();
        return;
      }
      const fallback = terms.includes(prev) || groups[0].concat(groups[1]).some(([k]) => k === prev) ? "curriculum" : prev.startsWith("award-") ? "achievements" : groups[2].some(([k]) => k === prev) ? "about" : prev.endsWith("-team") ? "departments" : "hero";
      history.replaceState(null, "", source || "#" + fallback);
      where();
    }
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || e.defaultPrevented) return;
      e.preventDefault();
      const id = a.hash.slice(1);
      const anchor = sectionIds.includes(id);
      if (anchor) {
        hide();
        source = a.hash;
        if (location.hash !== a.hash) history.pushState(null, "", a.hash);
        document.getElementById(id).scrollIntoView({ behavior: paused2() ? "instant" : "smooth", block: "start" });
      } else {
        const initial = !dialog.open;
        if (initial) source = location.hash;
        const leavingRecruit = !initial && prev === "recruitment" && id !== "recruitment";
        if (leavingRecruit) {
          recruitPosition = dialog.scrollTop;
          expandedFAQ = all2(".recruit-faq details", detail).flatMap((el, i) => el.open ? [i] : []);
        }
        if (view(id)) {
          if (initial) history.pushState({ bayLayer: true }, "", a.hash);
          else if (leavingRecruit) history.pushState({ bayLayer: true, fromRecruitment: true, priorLayer: !!history.state?.bayLayer }, "", a.hash);
          else history.replaceState(history.state, "", a.hash);
          if (history.state?.fromRecruitment) $2("#return").textContent = "← Recruitment";
        }
      }
    });
    $2("#return").onclick = () => close();
    $2(".close").onclick = () => close(true);
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      close(true);
    });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && e.target.matches("input[type=search]")) {
        e.preventDefault();
        close();
      }
    });
    addEventListener("popstate", () => {
      const id = location.hash.slice(1);
      if (handleArchiveHistory2()) return;
      if (view(id)) {
        if (id === "recruitment") restoreRecruitment();
        if (history.state?.fromRecruitment) $2("#return").textContent = "← Recruitment";
        return;
      }
      if (dialog.open && !history.state?.bayLayer) {
        hide(true);
        return;
      }
      where();
    });
    if (location.hash) requestAnimationFrame(where);
  }

  var $ = (q, el = document) => el.querySelector(q);
  var all = (q, el = document) => [...el.querySelectorAll(q)];
  var media = matchMedia("(max-width:740px)");
  document.body.dataset.view = media.matches ? "hand" : "desk";
  var paused = () => $("#motion").title === "모션 재생";
  var arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4M5 4h15v15"/></svg>';
  var pic = (key, cls = "pixel", alt = "") => '<img class="' + cls + '" src="' + images[key] + '" alt="' + alt + '" draggable="false">';
  var fill = (el) => {
    all("[data-art]", el).forEach((im) => im.src = images[im.dataset.art]);
    all("[data-arrow]", el).forEach((i) => i.outerHTML = arrow);
  };
  var txt = (s) => String(s).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[a]);
  var out = (label, href, cls = "") => '<a class="' + cls + '" target="_blank" rel="noopener noreferrer" href="' + txt(href) + '">' + txt(label) + arrow + "</a>";
  var { urls, awards } = collection;
  $("#alumni-channel").href = urls.linkedin;
  var copy = teamIntros;
  var links = [
    ["about", "About Us", "M3 9 12 3l9 6H3Zm2 3v7m4.5-7v7m5-7v7m4.5-7v7M2 21h20"],
    ["departments", "Departments", "M12 5c-2-2-6-2-10-1v14c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-8-1-10 1Zm0 0v15"],
    ["curriculum", "Curriculum", "M3 5h18v16H3ZM3 10h18M8 2v5m8-5v5M7 14h2m3 0h2m3 0h1M7 17h2"],
    ["work", "Archive", "M3 4h18v4H3ZM5 8v12h14V8M9 12h6"],
    ["achievements", "Achievements", "M6 4h12v5a6 6 0 0 1-12 0ZM6 6H2c0 4 1 6 5 6m11-6h4c0 4-1 6-5 6m-5 3v5M7 21h10"],
    ["alumni", "Alumni Network", "M2 9 12 4l10 5-10 5L2 9Zm4 3v5q6 5 12 0v-5m4-3v8"]
  ];
  $("#foot-links").innerHTML = links.map(([id, name]) => '<a href="#' + id + '">' + name + "</a>").join("");
  $("#links").innerHTML = links.concat([["recruitment", "Recruitment", "M4 20 20 4M4 4h16v16"]]).map(([id, n, path2]) => '<a class="nav-item" aria-label="' + n + '" href="#' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path2 + '"/></svg><span>' + n + "</span></a>").join("");
  var rail = $("#rail");
  var menu = $("#menu");
  function menuState(open) {
    document.body.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
    $("#links").inert = media.matches && !open;
  }
  menu.onclick = () => menuState(!document.body.classList.contains("menu-open"));
  $("#veil").onclick = () => menuState(false);
  menuState(false);
  rail.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) {
      menuState(false);
      if (e.detail > 0) a.blur();
    }
  });
  rail.addEventListener("focusout", () => requestAnimationFrame(() => {
    if (!rail.contains(document.activeElement)) menuState(false);
  }));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
      menuState(false);
      menu.focus();
    }
  });
  var partners = [["Research", "XRPL Korea", "logo-xrpl", "XRPL Research", "articles"], ["Engineering", "Ethereum Foundation", "ef", "From Code to Career", "geth"], ["Education", "Base Korea", "base", "Building on Base", "base"]];
  aboutCards({ partners, pic, arrow, paused });
  teamCards({ $, all, pic, arrow, paused });
  var pages = [["regular", "Regular Session", "program-regular"], ["external", "External Session", "program-external"], ["team-activities", "Team Activities", "program-teams"]];
  var tracks = [["Blockchain Onboarding", "All Members", "track-links", "common"], ["Research", "Team Onboarding", "track-folio", "research-track"], ["Engineering", "Team Onboarding", "track-modules", "engineering-track"]];
  $("#channels").innerHTML = [["Medium", "medium"], ["GitHub", "git"], ["LinkedIn", "linkedin"], ["Instagram", "instagram"]].map(([title, key]) => out(title, urls[key])).join("");
  fill(document);
  syllabus({ $, arrow, pic });
  var sky = mountSky($("#hero"), media.matches);
  media.onchange = () => {
    document.body.dataset.view = media.matches ? "hand" : "desk";
    menuState(false);
    sky = mountSky($("#hero"), media.matches);
  };
  mountGrid($("#site"), paused);
  campusReveal($(".campus canvas"), paused);
  new MutationObserver(() => document.body.classList.toggle("still", paused())).observe($("#motion"), { attributes: true, attributeFilter: ["title"] });
  document.body.classList.toggle("still", paused());
  var queued;
  var anchors = links.map(([id]) => $("#" + id));
  function trackRail() {
    queued = false;
    let idx = -1;
    anchors.forEach((s, i) => {
      if (s.getBoundingClientRect().top <= innerHeight * 0.48) idx = i;
    });
    all(".nav-item").forEach((a, i) => {
      if (i === idx) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(trackRail);
    }
  }, { passive: true });
  trackRail();
  if (!location.hash) history.replaceState(null, "", "#hero");
  var handleArchiveHistory = mountArchive({ $, all, txt, pic, arrow, paused });
  registerPages({ handleArchiveHistory, $, all, fill, txt, pic, arrow, copy, out, teams, pages, partners, tracks, urls, awards, paused });
  document.body.dataset.ready = "true";
})();
