const STORAGE_KEY = "applied-genai-done-days";
const data = window.ROADMAP;

const state = {
  tab: "plan",
  phase: "all",
  done: new Set(loadDone()),
  openDays: new Set(["d1"]),
  openPrompts: new Set(["master"]),
  copied: "",
};

function loadDone() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveDone() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.done]));
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function count(phase) {
  return data.days.filter((day) => day.phase === phase && state.done.has(day.id)).length;
}

function table(headers, rows) {
  const head = headers.map((cell) => `<th>${esc(cell)}</th>`).join("");
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("");
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function progress() {
  const total = data.days.length;
  const done = state.done.size;
  const parts = ["P1", "P2", "P3", "P4"]
    .map((phase) => {
      const value = count(phase);
      const width = (value / total) * 100;
      return `<span class="seg ${data.phases[phase].hue}" style="width:${width}%"></span>`;
    })
    .join("");
  const legend = ["P1", "P2", "P3", "P4"]
    .map((phase) => {
      const meta = data.phases[phase];
      return `<span><i class="dot ${meta.hue}"></i>${phase} ${esc(meta.label)} ${count(phase)}</span>`;
    })
    .join("");
  return `
    <div class="progress-label"><span>Checked days by phase</span><span>${done} of ${total}</span></div>
    <div class="track" role="img" aria-label="${done} of ${total} days checked">${parts}</div>
    <div class="legend">${legend}</div>
  `;
}

function header() {
  const done = state.done.size;
  return `
    <p class="kicker">Flutter background · Python pipeline · 90 minutes a day</p>
    <h1>Applied GenAI in 30 days</h1>
    <p class="lede">The team roadmap as a study page: LLMs, RAG, tool-using agents, then a measured demo. Check a day only when its done-when line is true. Progress stays in this browser.</p>
    <section class="stats" aria-label="Plan summary">
      <div class="stat"><b>30</b><span>Study days</span></div>
      <div class="stat"><b>4</b><span>Demos to show</span></div>
      <div class="stat"><b>${done}/30</b><span>Days checked</span></div>
      <div class="stat"><b>90 min</b><span>Target per day</span></div>
    </section>
    ${progress()}
    <aside class="callout">
      <strong>Start tonight with Day 1</strong>
      <p>Create a Python virtual environment, get a Gemini or OpenAI key, and print one model reply from a script you type. The team sync at the end of next week needs Day 7: passage search, retrieval only. The cited Q&amp;A bot is the second demo, after that sync.</p>
    </aside>
  `;
}

function tabs() {
  const items = [
    ["plan", "30-day plan"],
    ["projects", "Four demos"],
    ["sources", "Reading and video"],
    ["notebook", "NotebookLM prompts"],
  ];
  return `<div class="tabs" role="tablist">${items
    .map(
      ([id, label]) =>
        `<button class="pill" role="tab" aria-pressed="${state.tab === id}" data-action="tab" data-tab="${id}">${label}</button>`,
    )
    .join("")}</div>`;
}

function plan() {
  const filters = ["all", "P1", "P2", "P3", "P4"]
    .map((phase) => {
      const label = phase === "all" ? "All phases" : `${phase} ${data.phases[phase].label}`;
      return `<button class="pill" aria-pressed="${state.phase === phase}" data-action="phase" data-phase="${phase}">${esc(label)}</button>`;
    })
    .join("");
  const days = data.days
    .filter((day) => state.phase === "all" || day.phase === state.phase)
    .map(renderDay)
    .join("");
  return `
    <h2>How a Flutter background maps</h2>
    <p class="section-copy">You already know HTTP, async, and state. The new work is the retrieval pipeline and the tool loop. Build those in Python so you match the team’s LangChain and LlamaIndex material. A Flutter chat screen is an optional client on top of ask.py after Day 15.</p>
    ${table(
      ["GenAI idea", "Flutter analogue", "What you implement"],
      data.flutter.map((row) => row.map(esc)),
    )}
    <h2>Daily shape</h2>
    ${table(
      ["Minutes", "Do this"],
      data.daily.map((row) => row.map(esc)),
    )}
    <p class="section-copy">If you are stuck for 25 minutes, use the debug prompt with the error and the smallest file. Apply the hint yourself. This month stays on the pipeline, one Q&amp;A bot, one three-tool loop, and a score.</p>
    <h2>Days</h2>
    <div class="filters">${filters}</div>
    <div class="days">${days}</div>
  `;
}

function renderDay(day) {
  const open = state.openDays.has(day.id);
  const checked = state.done.has(day.id);
  const links = day.links
    .map(
      ([label, href]) =>
        `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`,
    )
    .join("");
  return `
    <article class="day" id="${day.id}">
      <button class="day-toggle" data-action="toggle-day" data-id="${day.id}" aria-expanded="${open}">
        <span class="dot ${data.phases[day.phase].hue}"></span>
        <span>Day ${day.n} · ${esc(day.title)}</span>
        <span class="meta">${day.phase} · ${checked ? "Done" : "Open"}</span>
      </button>
      <div class="day-body" ${open ? "" : "hidden"}>
        <p><strong>Study.</strong> ${esc(day.study)}</p>
        <p><strong>Build.</strong> ${esc(day.build)}</p>
        <p><strong>Done when.</strong> ${esc(day.doneWhen)}</p>
        ${links ? `<div class="links">${links}</div>` : ""}
        <div class="row">
          <button class="btn ${checked ? "" : "primary"}" data-action="done" data-id="${day.id}">${checked ? "Mark open" : "Mark done"}</button>
          <span class="meta">${esc(data.phases[day.phase].days)}</span>
        </div>
      </div>
    </article>
  `;
}

function projects() {
  const cards = data.projects
    .map(
      (project) => `
      <article class="card">
        <header><h3>${esc(project.name)}</h3><span class="phase">${project.phase}</span></header>
        <p>${esc(project.show)}</p>
        <p class="command">${esc(project.command)}</p>
        <ul>${project.accept.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>
      </article>`,
    )
    .join("");
  return `
    <h2>What you show</h2>
    <p class="section-copy">Each demo is small enough to finish inside its phase and specific enough that a teammate can see the idea working. Keep them in one repo with four entry scripts.</p>
    <div class="cards">${cards}</div>
    <h3>Corpus to use</h3>
    <p class="section-copy">Index something you can talk about. Good options: eight to fifteen Flutter or Dart release notes saved as text, a public API guide printed to PDF, or your own app’s README plus docs. About twenty to eighty pages is enough. You need questions whose answers are in those files, and questions whose answers are not.</p>
    <h3>Optional Flutter client</h3>
    <p class="section-copy">After Day 15, wrap ask.py in a single FastAPI POST /ask route and call it from a Flutter screen with a text field and a response panel. Show the citation under the answer. Skip this if the Python demo is not solid yet. The screen is familiar work. The pipeline is the new skill.</p>
    <aside class="note warn"><strong>Repo hygiene</strong><p>Keep the API key in an environment variable. Do not commit it. Commit the README, the eval file, one sample trace with secrets removed, and LIMITATIONS.md.</p></aside>
  `;
}

function sources() {
  return `
    <h2>Sources, in the order you need them</h2>
    <p class="section-copy">The team list is included. Extra links fill the gaps before LangChain: a mental model, prompts, and a first API call. If a video’s code fails, keep the idea and follow the current official tutorial.</p>
    ${table(
      ["When", "Use it for", "Source"],
      data.sources.map(([phase, use, label, href]) => [
        esc(phase),
        esc(use),
        `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`,
      ]),
    )}
    <h3>Notebooks to create before Day 1</h3>
    ${table(
      ["NotebookLM notebook", "Upload"],
      data.notebooks.map((row) => row.map(esc)),
    )}
    <p class="section-copy">NotebookLM answers from uploaded sources. Add the URL, the YouTube video, or a PDF. After each build day, paste your lab note in as a source so later quizzes are about your project. Open a new chat per day. Generate the audio overview once per phase, after the readings are in, and use it as a recap walk.</p>
  `;
}

function notebook() {
  const prompts = data.prompts
    .map((prompt) => {
      const open = state.openPrompts.has(prompt.id);
      const copied = state.copied === prompt.id;
      const copyLabel = copied ? "Copied" : state.copied === `fail:${prompt.id}` ? "Select the text" : "Copy prompt";
      return `
        <article class="prompt">
          <button class="prompt-head" data-action="toggle-prompt" data-id="${prompt.id}" aria-expanded="${open}">
            <span>${esc(prompt.title)}</span>
            <span class="when">${esc(prompt.when)}</span>
          </button>
          <div class="prompt-body" ${open ? "" : "hidden"}>
            <pre>${esc(prompt.body)}</pre>
            <button class="btn" data-action="copy" data-id="${prompt.id}">${copyLabel}</button>
          </div>
        </article>`;
    })
    .join("");
  return `
    <h2>NotebookLM and Claude</h2>
    <p class="section-copy">NotebookLM is the grounded study partner. Claude, or another chat model, is the hint partner when you are stuck. You still type the project.</p>
    <aside class="note"><strong>Claude tutor instruction</strong><p>I am learning by building. Ask what I have already tried. Give one hint or one experiment, then stop. Do not paste a full replacement file unless I say I have failed the same error twice. Prefer the standard library and the official SDK over a new framework.</p></aside>
    ${prompts}
    <h3>Topic prompts</h3>
    <p class="section-copy">Fill the Flutter prompt’s topic line with one of these. Stay on that topic for the day’s quiz.</p>
    ${table(
      ["Day", "Topic line to paste"],
      data.topics.map((row) => row.map(esc)),
    )}
  `;
}

function view() {
  if (state.tab === "projects") return projects();
  if (state.tab === "sources") return sources();
  if (state.tab === "notebook") return notebook();
  return plan();
}

function render() {
  document.getElementById("app").innerHTML = `
    ${header()}
    ${tabs()}
    <div role="tabpanel">${view()}</div>
    <p class="footer">Progress is saved in localStorage for this browser. Clearing site data resets the checks.</p>
  `;
}

function onClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "tab") {
    state.tab = button.dataset.tab;
    render();
    return;
  }
  if (action === "phase") {
    state.phase = button.dataset.phase;
    render();
    return;
  }
  if (action === "toggle-day") {
    if (state.openDays.has(id)) state.openDays.delete(id);
    else state.openDays.add(id);
    render();
    return;
  }
  if (action === "toggle-prompt") {
    if (state.openPrompts.has(id)) state.openPrompts.delete(id);
    else state.openPrompts.add(id);
    render();
    return;
  }
  if (action === "done") {
    if (state.done.has(id)) state.done.delete(id);
    else state.done.add(id);
    saveDone();
    render();
    return;
  }
  if (action === "copy") {
    const prompt = data.prompts.find((item) => item.id === id);
    if (!prompt) return;
    const flash = (value) => {
      state.copied = value;
      render();
      window.setTimeout(() => {
        if (state.copied === value) {
          state.copied = "";
          render();
        }
      }, 1400);
    };
    const write = navigator.clipboard?.writeText(prompt.body);
    if (write) write.then(() => flash(id)).catch(() => flash(`fail:${id}`));
    else flash(`fail:${id}`);
  }
}

document.getElementById("app").addEventListener("click", onClick);
render();
