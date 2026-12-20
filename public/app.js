const rosterBody = document.getElementById("rosterBody");
const countEl = document.getElementById("studentCount");
const searchInput = document.getElementById("search");
const searchWrap = document.querySelector(".search");
const panel = document.getElementById("panel");
const panelTitle = document.getElementById("panelTitle");
const panelCopy = document.getElementById("panelCopy");
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const emailInput = document.getElementById("studentEmail");
const ageInput = document.getElementById("studentAge");
const courseInput = document.getElementById("studentCourse");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const statusEl = document.getElementById("formStatus");
const apiDot = document.getElementById("apiDot");
const apiText = document.getElementById("apiText");

const state = {
  students: [],
  query: "",
  editing: null,
  confirm: null,
  loading: true,
  loadError: null,
};

let statusTimer;

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
  });
}

async function request(path = "", options = {}) {
  const response = await fetch(`/api/students${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || `The server returned ${response.status}.`);
  }

  return data ?? {};
}

function setConnection(stateName, text) {
  apiDot.dataset.state = stateName;
  apiText.textContent = text;
}

function setStatus(message, tone) {
  clearTimeout(statusTimer);
  statusEl.textContent = message;
  statusEl.dataset.tone = tone ?? "";
  if (tone === "ok") {
    statusTimer = setTimeout(clearStatus, 5000);
  }
}

function clearStatus() {
  clearTimeout(statusTimer);
  statusEl.textContent = "";
  delete statusEl.dataset.tone;
}

function setBusy(busy) {
  submitButton.disabled = busy;
  submitButton.textContent = busy
    ? state.editing
      ? "Saving…"
      : "Adding…"
    : state.editing
      ? "Save changes"
      : "Add student";
}

function rowMarkup(student, index) {
  const name = esc(student.name);
  const id = esc(student._id);

  const actions =
    state.confirm === student._id
      ? `<div class="row-actions row-actions--confirm">
          <span class="confirm-question">Remove this record?</span>
          <button class="link-button link-button--danger" type="button" data-action="confirm-delete" data-id="${id}">Remove<span class="visually-hidden"> ${name}</span></button>
          <button class="link-button" type="button" data-action="cancel-delete" data-id="${id}">Keep</button>
        </div>`
      : `<div class="row-actions">
          <button class="link-button" type="button" data-action="edit" data-id="${id}">Edit<span class="visually-hidden"> ${name}</span></button>
          <button class="link-button link-button--danger" type="button" data-action="remove" data-id="${id}">Remove<span class="visually-hidden"> ${name}</span></button>
        </div>`;

  return `<li class="row" data-id="${id}">
    <span class="row-index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
    <div>
      <p class="row-name">${name}</p>
      <p class="row-meta">
        <a href="mailto:${esc(student.email)}" title="${esc(student.email)}">${esc(student.email)}</a>
        <span class="meta-dot" aria-hidden="true"></span>
        <span>${esc(student.age)} ${Number(student.age) === 1 ? "year" : "years"}</span>
      </p>
    </div>
    <p class="row-course">${esc(student.course)}</p>
    ${actions}
  </li>`;
}

function renderRoster() {
  const all = state.students;
  const showSearch = !state.loading && !state.loadError && all.length > 0;

  if (!showSearch && state.query) {
    state.query = "";
    searchInput.value = "";
  }
  searchWrap.hidden = !showSearch;

  const query = state.query.trim().toLowerCase();
  const visible = query
    ? all.filter((student) =>
        [student.name, student.email, student.course]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
    : all;

  if (state.loading) {
    countEl.textContent = "Loading…";
  } else if (query) {
    countEl.textContent = `${visible.length} of ${all.length} shown`;
  } else {
    countEl.textContent = all.length === 1 ? "1 student" : `${all.length} students`;
  }

  if (state.loading) {
    rosterBody.innerHTML = `<p class="roster-loading">Loading the roster…</p>`;
    return;
  }

  if (state.loadError) {
    rosterBody.innerHTML = `<div class="roster-state">
      <h3 class="roster-state-title">The roster didn’t load.</h3>
      <p class="roster-state-copy">${esc(state.loadError)}</p>
      <div class="roster-state-actions">
        <button class="link-button" type="button" data-action="retry">Try again</button>
      </div>
    </div>`;
    return;
  }

  if (all.length === 0) {
    rosterBody.innerHTML = `<div class="roster-state">
      <h3 class="roster-state-title">No students yet.</h3>
      <p class="roster-state-copy">Use the form to add the first student to the roll.</p>
    </div>`;
    return;
  }

  if (visible.length === 0) {
    rosterBody.innerHTML = `<div class="roster-state">
      <h3 class="roster-state-title">No matches for “${esc(state.query.trim())}”.</h3>
      <p class="roster-state-copy">Try a different name, email, or course.</p>
      <div class="roster-state-actions">
        <button class="link-button" type="button" data-action="clear-search">Clear search</button>
      </div>
    </div>`;
    return;
  }

  rosterBody.innerHTML = `<ol class="roster-list">${visible.map(rowMarkup).join("")}</ol>`;
}

function renderPanel() {
  const student = state.students.find((item) => item._id === state.editing);
  if (state.editing && !student) {
    state.editing = null;
  }

  panel.classList.toggle("is-editing", Boolean(student));
  panelTitle.textContent = student ? "Edit student" : "Add a student";
  panelCopy.textContent = student
    ? `Changing the record for ${student.name}.`
    : "New students go straight onto the roll.";
  cancelButton.hidden = !student;

  if (!submitButton.disabled) {
    submitButton.textContent = student ? "Save changes" : "Add student";
  }
}

function focusRowAction(id, action) {
  const button = rosterBody.querySelector(
    `.row[data-id="${CSS.escape(id)}"] [data-action="${action}"]`,
  );
  button?.focus();
}

async function loadRoster({ quiet = false } = {}) {
  if (!quiet) {
    state.loading = true;
    renderRoster();
  }

  try {
    const data = await request("");
    const students = Array.isArray(data.student) ? data.student : [];
    students.sort((a, b) =>
      String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" }),
    );
    state.students = students;
    state.loadError = null;
    setConnection("ok", "Connected to the API");
  } catch (error) {
    state.loadError = error.message;
    setConnection("error", "Can’t reach the API");
    if (quiet) {
      setStatus(error.message, "error");
    }
  } finally {
    state.loading = false;
    renderRoster();
  }
}

function startEdit(id) {
  const student = state.students.find((item) => item._id === id);
  if (!student) {
    return;
  }

  state.editing = id;
  state.confirm = null;
  nameInput.value = student.name;
  emailInput.value = student.email;
  ageInput.value = student.age;
  courseInput.value = student.course;
  clearStatus();
  renderPanel();
  renderRoster();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  panel.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  nameInput.focus({ preventScroll: true });
}

function exitEdit() {
  state.editing = null;
  form.reset();
  renderPanel();
}

async function deleteStudent(id) {
  const student = state.students.find((item) => item._id === id);

  try {
    await request(`/${id}`, { method: "DELETE" });
    state.students = state.students.filter((item) => item._id !== id);
    state.confirm = null;
    if (state.editing === id) {
      exitEdit();
    }
    renderRoster();
    setStatus(`${student?.name ?? "Student"} removed from the roll.`, "ok");

    const firstRow = rosterBody.querySelector(".row");
    if (firstRow) {
      firstRow.querySelector('[data-action="edit"]')?.focus();
    } else {
      searchInput.focus();
    }
  } catch (error) {
    state.confirm = null;
    renderRoster();
    setStatus(error.message, "error");
  }
}

rosterBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const { action, id } = button.dataset;

  if (action === "retry") {
    loadRoster();
  } else if (action === "clear-search") {
    searchInput.value = "";
    state.query = "";
    renderRoster();
    searchInput.focus();
  } else if (action === "edit") {
    startEdit(id);
  } else if (action === "remove") {
    state.confirm = id;
    renderRoster();
    focusRowAction(id, "confirm-delete");
  } else if (action === "cancel-delete") {
    state.confirm = null;
    renderRoster();
    focusRowAction(id, "remove");
  } else if (action === "confirm-delete") {
    deleteStudent(id);
  }
});

rosterBody.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.confirm) {
    const id = state.confirm;
    state.confirm = null;
    renderRoster();
    focusRowAction(id, "remove");
  }
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  state.confirm = null;
  renderRoster();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    age: Number(ageInput.value),
    course: courseInput.value.trim(),
  };
  const editingId = state.editing;

  setBusy(true);
  clearStatus();

  try {
    if (editingId) {
      await request(`/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      setStatus("Changes saved.", "ok");
    } else {
      await request("", { method: "POST", body: JSON.stringify(payload) });
      setStatus(`${payload.name} added to the roll.`, "ok");
    }

    state.editing = null;
    form.reset();
    renderPanel();
    await loadRoster({ quiet: true });
  } catch (error) {
    setStatus(error.message, "error");
  } finally {
    setBusy(false);
  }
});

cancelButton.addEventListener("click", () => {
  exitEdit();
  renderRoster();
  clearStatus();
  nameInput.focus();
});

renderRoster();
loadRoster();
