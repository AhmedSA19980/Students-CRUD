/* =========================================================
         ✅ Code Overview (JavaScript Part)
         ---------------------------------------------------------
         ✅ Idea:
            - We GET /users from JSONPlaceholder
            - Then map users → students (add major + GPA)
            - CRUD operations are "demo API calls"
            - Real UI changes happen using local array: students[]

         ✅ Main Flow:
            1️⃣ loadStudents()  → GET users → map to students[] → render()
            2️⃣ createStudent() → POST → add to students[] → render()
            3️⃣ startEdit()     → open modal + fill inputs
            4️⃣ updateStudent() → PUT  → update students[] (optimistic) → render()
            5️⃣ deleteStudent() → DELETE → remove from students[] (optimistic) → render()
         ========================================================= */

// =========================================================
// ✅ 1) API Configuration
// =========================================================

// ✅ Base URL for JSONPlaceholder demo API
const API_BASE = "https://jsonplaceholder.typicode.com";

// ✅ We'll GET /users and treat them as "students"
const LIST_URL = `${API_BASE}/users`;

// =========================================================
// ✅ 2) DOM References (UI Object)
// ---------------------------------------------------------
// ✅ Keep all DOM references in one place for easy reuse.
// =========================================================
const UI = {
  // List area
  list: document.getElementById("list"),
  loading: document.getElementById("loading"),
  error: document.getElementById("error"),
  count: document.getElementById("count"),
  search: document.getElementById("search"),

  // Buttons
  btnReload: document.getElementById("btnReload"),

  // Add form inputs
  addName: document.getElementById("addName"),
  addEmail: document.getElementById("addEmail"),
  addMajor: document.getElementById("addMajor"),
  addGpa: document.getElementById("addGpa"),
  btnAdd: document.getElementById("btnAdd"),
  btnClear: document.getElementById("btnClear"),

  // Modal elements
  backdrop: document.getElementById("backdrop"),
  editName: document.getElementById("editName"),
  editEmail: document.getElementById("editEmail"),
  editMajor: document.getElementById("editMajor"),
  editGpa: document.getElementById("editGpa"),
  editMeta: document.getElementById("editMeta"),
  btnCancel: document.getElementById("btnCancel"),
  btnUpdate: document.getElementById("btnUpdate"),

  // Toast
  toast: document.getElementById("toast"),
};

// =========================================================
// ✅ 3) App State
// =========================================================

// ✅ Local in-memory list (the UI renders from this)
// Because JSONPlaceholder doesn't persist changes.
let students = [];

// ✅ Holds which student is currently being edited in the modal
let editingId = null;

// ✅ Used for mapping users → students (fake majors)
const MAJORS = [
  "Computer Science",
  "Software Engineering",
  "Information Systems",
  "Cybersecurity",
  "Data Science",
];

// =========================================================
// ✅ 4) Small UI Helpers (Toast / Loading / Error / Modal)
// =========================================================

// ✅ Show a temporary message in the bottom-right corner
function showToast(message) {
  UI.toast.textContent = message;
  UI.toast.style.display = "block";
  setTimeout(() => (UI.toast.style.display = "none"), 2200);
}

// ✅ Show/hide loading area (spinner)
function setLoading(isLoading) {
  UI.loading.style.display = isLoading ? "flex" : "none";
}

// ✅ Show/hide error message
function setError(message) {
  UI.error.textContent = message;
  UI.error.style.display = message ? "block" : "none";
}

// ✅ Open the edit modal
function openModal() {
  UI.backdrop.style.display = "flex";
  UI.backdrop.setAttribute("aria-hidden", "false");
}

// ✅ Close the edit modal and reset editing state
function closeModal() {
  UI.backdrop.style.display = "none";
  UI.backdrop.setAttribute("aria-hidden", "true");
  editingId = null;
}

// ✅ Escape text before injecting into innerHTML (basic safety)
// Prevents user input from becoming real HTML
function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ✅ GPA helper: keep number between 0.0 and 4.0 and rounded to 1 decimal
function clampGpa(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return 0;
  return Math.min(4, Math.max(0, Math.round(n * 10) / 10));
}

// =========================================================
// ✅ 5) Reusable Fetch Wrapper (apiFetch)
// ---------------------------------------------------------
// ✅ Always sends JSON headers.
// ✅ Manually checks res.ok to catch HTTP errors.
// ✅ Safely parses JSON even if body is empty.
// =========================================================
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  // ✅ fetch() only fails for network problems.
  //    HTTP 404/500 still "succeed", so we check res.ok ourselves.
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  // ✅ Some endpoints may return empty body, so parse safely.
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// =========================================================
// ✅ 6) CRUD: LIST (GET)
// ---------------------------------------------------------
// ✅ Loads users from API then maps them to student objects.
// =========================================================
async function loadStudents() {
  UI.btnReload.disabled = true; // ✅ prevent multiple clicks
  setError("");
  setLoading(true);

  try {
    // ✅ Get raw users from API
    const users = await apiFetch(LIST_URL, { method: "GET" });

    // ✅ Convert API users into our "student" shape
    //    (we add major + gpa fields)
    students = users.map((u) => ({
      id: u.id,
      fullName: u.name,
      email: u.email,
      major: MAJORS[u.id % MAJORS.length], // ✅ deterministic "random" major
      gpa: clampGpa(2.6 + (u.id % 15) * 0.1), // ✅ deterministic, looks random-ish
    }));

    render();
    showToast("✅ Loaded students");
  } catch (e) {
    setError(`❌ Failed to load students: ${e.message}`);
  } finally {
    setLoading(false);
    UI.btnReload.disabled = false;
  }
}

// =========================================================
// ✅ 7) CRUD: CREATE (POST)
// ---------------------------------------------------------
// ✅ Sends a demo POST request then adds student to local list.
// =========================================================
async function createStudent() {
  // ✅ Read inputs
  const fullName = UI.addName.value.trim();
  const email = UI.addEmail.value.trim();
  const major = UI.addMajor.value;
  const gpa = clampGpa(UI.addGpa.value);

  // ✅ Simple validation for beginners
  if (!fullName) return showToast("❌ Name is required");
  if (!email || !email.includes("@"))
    return showToast("❌ Valid email is required");

  UI.btnAdd.disabled = true;
  setError("");

  try {
    // ✅ Demo POST request
    const created = await apiFetch(`${API_BASE}/users`, {
      method: "POST",
      body: JSON.stringify({ name: fullName, email, major, gpa }),
    });

    // ✅ Because JSONPlaceholder doesn't persist,
    //    we add the student locally to make CRUD feel real.
    const newStudent = {
      id: created?.id ?? Date.now(), // ✅ API may return id; fallback to timestamp
      fullName,
      email,
      major,
      gpa,
    };

    // ✅ Put new student at top of list
    students.unshift(newStudent);

    // ✅ Reset form inputs
    UI.addName.value = "";
    UI.addEmail.value = "";
    UI.addMajor.value = "Computer Science";
    UI.addGpa.value = "3.2";

    render();
    showToast("✅ Student created (POST)");
  } catch (e) {
    setError(`❌ Create failed: ${e.message}`);
  } finally {
    UI.btnAdd.disabled = false;
  }
}

// =========================================================
// ✅ 8) CRUD: EDIT (Open modal)
// ---------------------------------------------------------
// ✅ Fills modal fields with selected student's data.
// =========================================================
function startEdit(id) {
  const s = students.find((x) => x.id === id);
  if (!s) return;

  // ✅ Store which student is being edited
  editingId = id;

  // ✅ Fill modal fields
  UI.editName.value = s.fullName;
  UI.editEmail.value = s.email;
  UI.editMajor.value = s.major;
  UI.editGpa.value = s.gpa;

  // ✅ Show small meta text inside modal
  UI.editMeta.textContent = `Editing student id: ${id}`;

  openModal();
}

// =========================================================
// ✅ 9) CRUD: UPDATE (PUT)
// ---------------------------------------------------------
// ✅ Optimistic update:
//    1) Update UI immediately
//    2) Call API
//    3) If API fails → revert back
// =========================================================
async function updateStudent() {
  if (editingId == null) return;

  // ✅ Read modal inputs
  const fullName = UI.editName.value.trim();
  const email = UI.editEmail.value.trim();
  const major = UI.editMajor.value;
  const gpa = clampGpa(UI.editGpa.value);

  // ✅ Validate
  if (!fullName) return showToast("❌ Name is required");
  if (!email || !email.includes("@"))
    return showToast("❌ Valid email is required");

  UI.btnUpdate.disabled = true;
  setError("");

  // ✅ Find student in array
  const idx = students.findIndex((s) => s.id === editingId);

  // ✅ Backup old data in case we need revert
  const old = { ...students[idx] };

  // ✅ Optimistic UI change (update now)
  students[idx] = { ...students[idx], fullName, email, major, gpa };
  render();

  try {
    // ✅ Demo PUT request
    await apiFetch(`${API_BASE}/users/${editingId}`, {
      method: "PUT",
      body: JSON.stringify({
        id: editingId,
        name: fullName,
        email,
        major,
        gpa,
      }),
    });

    showToast("✅ Student updated (PUT)");
    closeModal();
  } catch (e) {
    // ✅ If API failed → revert UI back
    students[idx] = old;
    render();

    setError(`❌ Update failed: ${e.message}`);
    showToast("❌ Update failed (reverted)");
  } finally {
    UI.btnUpdate.disabled = false;
  }
}

// =========================================================
// ✅ 10) CRUD: DELETE (DELETE)
// ---------------------------------------------------------
// ✅ Optimistic remove:
//    1) Remove from UI immediately
//    2) Call API
//    3) If API fails → restore backup
// =========================================================
async function deleteStudent(id) {
  const s = students.find((x) => x.id === id);
  if (!s) return;

  // ✅ Ask user before deleting
  if (!confirm(`Delete student "${s.fullName}"?`)) return;

  setError("");

  // ✅ Backup list before removing
  const backup = [...students];

  // ✅ Remove locally
  students = students.filter((x) => x.id !== id);
  render();

  try {
    // ✅ Demo DELETE request
    await apiFetch(`${API_BASE}/users/${id}`, { method: "DELETE" });
    showToast("✅ Student deleted (DELETE)");
  } catch (e) {
    // ✅ Revert if API fails
    students = backup;
    render();

    setError(`❌ Delete failed: ${e.message}`);
    showToast("❌ Delete failed (reverted)");
  }
}

// =========================================================
// ✅ 11) Render Students List
// ---------------------------------------------------------
// ✅ Reads students[] and paints HTML cards into UI.list.
// ✅ Also supports search filtering.
// =========================================================
function render() {
  // ✅ Read search query
  const q = UI.search.value.trim().toLowerCase();

  // ✅ Filter list if query exists
  const filtered = q
    ? students.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.major.toLowerCase().includes(q),
      )
    : students;

  // ✅ Update "X shown" label
  UI.count.textContent = `${filtered.length.toLocaleString()} shown`;

  // ✅ Build list HTML
  UI.list.innerHTML = filtered
    .map(
      (s) => `
        <div class="item">
          <div>
            <div class="name">${esc(s.fullName)}</div>
            <p class="meta">${esc(s.email)}</p>

            <div style="margin-top:6px;">
              <span class="pill">id: ${s.id}</span>
              <span class="pill">Major: ${esc(s.major)}</span>
              <span class="pill">GPA: ${Number(s.gpa).toFixed(1)}</span>
            </div>
          </div>

          <div class="actions">
            <!-- ✅ Inline onclick calls global functions exposed below -->
            <button class="secondary" onclick="window.__editStudent(${
              s.id
            })">Edit</button>
            <button class="danger" onclick="window.__delStudent(${
              s.id
            })">Delete</button>
          </div>
        </div>
      `,
    )
    .join("");

  // ✅ If nothing found, show a friendly message
  if (filtered.length === 0) {
    UI.list.innerHTML = `<div class="muted">No students found.</div>`;
  }
}

// =========================================================
// ✅ 12) Expose handlers for inline onclick
// ---------------------------------------------------------
// ✅ Because we used onclick="window.__editStudent(id)"
//    we must attach those functions to window.
// =========================================================
window.__editStudent = startEdit;
window.__delStudent = deleteStudent;

// =========================================================
// ✅ 13) Wire Events (Buttons + Inputs + Modal)
// =========================================================

// ✅ Reload list
UI.btnReload.addEventListener("click", loadStudents);

// ✅ Create student
UI.btnAdd.addEventListener("click", createStudent);

// ✅ Clear add form fields (no API calls)
UI.btnClear.addEventListener("click", () => {
  UI.addName.value = "";
  UI.addEmail.value = "";
  UI.addMajor.value = "Computer Science";
  UI.addGpa.value = "3.2";
});

// ✅ Search re-renders list instantly
UI.search.addEventListener("input", render);

// ✅ Cancel closes modal
UI.btnCancel.addEventListener("click", closeModal);

// ✅ Clicking outside modal (on backdrop) closes it
UI.backdrop.addEventListener("click", (e) => {
  if (e.target === UI.backdrop) closeModal();
});

// ✅ Update student
UI.btnUpdate.addEventListener("click", updateStudent);

// ✅ Press Escape to close modal
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && UI.backdrop.style.display === "flex") closeModal();
});

// =========================================================
// ✅ 14) Initial Load
// =========================================================
loadStudents();
