// State: in-memory cache of students loaded from backend
let students = [];
let editingId = null; // legacy: form-based single edit
let tableEditing = false; // legacy inline table edit (unused now)
let editingRows = new Set(); // legacy set for inline table edit
let formEditing = false; // editing happens in the Edit panel


// API: fetch list of students from backend (GET)
async function apiList() {
  const res = await fetch('/api/students/list');
  const data = await res.json();
  if (data.ok) return data.students || [];
  throw new Error(data.error || 'Failed to list');
}


// API: create one or many students (POST JSON {items:[...]})
async function apiAdd(items) {
  const res = await fetch('/api/students/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items })
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Failed to add');
}


// API: update one or many students (POST JSON {updates:[...]})
async function apiUpdate(updates) {
  const res = await fetch('/api/students/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updates })
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Failed to update');
}


// API: delete one or many students by ids (POST JSON {ids:[...]})
async function apiDelete(ids) {
  const res = await fetch('/api/students/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids })
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Failed to delete');
}


// Render: fill the Student Table with current 'students' array
function displayStudents() {
  // 1) Find the table body where rows will be rendered
  const tbody = document.querySelector('#studentTable tbody');
  // 2) Clear current contents to avoid duplicate rows
  tbody.innerHTML = '';
  // 3) For each student, append a table row with a selection checkbox and data cells
  students.forEach((s) => {
    // Normal render: plain text cells
    tbody.innerHTML += `
      <tr data-id="${s.id}">
        <td><input type="checkbox" data-id="${s.id}"></td>
        <td>${s.name}</td>
        <td>${s.email}</td>
        <td>${s.course}</td>
        <td>${s.year}</td>
      </tr>`;
  });
  // 4) Refresh the header checkbox (checked/indeterminate) based on body selection
  updateTableSelectAllState();
}


//
// Add Panel: append a new empty input group for adding a student
function addRow() {
  // Add rows only within the Add panel
  const addContainer = document.getElementById('addFormContainer');
  if (!addContainer) return;
  // Insert new input group right before the Add panel's buttons
  const formButtons = addContainer.querySelector('.form-buttons');
  const div = document.createElement('div');
  div.classList.add('input-group');
  div.innerHTML = `
    <input class="row-checkbox" type="checkbox" title="Select row" />
    <input type="text" placeholder="Name">
    <input type="email" placeholder="Email">
    <input type="text" placeholder="Course">
    <input type="number" placeholder="Year Level">
    <div class="row-actions">
      <button class="btn add-one" onclick="addSingleRow(this)">Add</button>
      <button class="btn delete" onclick="deleteSingleRow(this)">Delete</button>
    </div>`;
  addContainer.insertBefore(div, formButtons);
  // Keep the Add panel header checkbox in sync
  updateSelectAllAddState();
}


// Add/Edit Panels: remove a single input group row (button within the row)
function deleteSingleRow(buttonEl) {
  const group = buttonEl.closest('.input-group');
  if (!group) return;
  // Remove the selected input group from the DOM
  group.remove();
  // Determine which panel triggered the delete and update its header state
  const inAdd = !!buttonEl.closest('#addFormContainer');
  if (inAdd) updateSelectAllAddState(); else updateSelectAllEditState();
}


// Add Panel: delete all checked input groups; clear main row if selected
function deleteMarkedRows() {
  // Operates only on the Add panel's input groups
  const addContainer = document.getElementById('addFormContainer');
  if (!addContainer) return;
  const groups = addContainer.querySelectorAll('.input-group');
  groups.forEach(g => {
    const cb = g.querySelector('.row-checkbox');
    if (!cb || !cb.checked) return;
    // If the main row is checked, just clear its inputs, don't remove it
    if (g.id === 'studentInputs') {
      const fields = g.querySelectorAll('input[type="text"], input[type="email"], input[type="number"]');
      fields.forEach(f => f.value = '');
      cb.checked = false;
    } else {
      // Otherwise remove the extra row entirely
      g.remove();
    }
  });
  // Recompute Add panel header select-all state
  updateSelectAllAddState();
}


// Add Panel: collect valid rows and send a batch create, then reset
async function saveAll() {
  // Gather all input groups from the Add panel
  const addContainer = document.getElementById('addFormContainer');
  const inputGroups = addContainer ? addContainer.querySelectorAll('.input-group') : [];
  const items = [];
  // Build payload only from rows that contain at least Name and Email
  inputGroups.forEach(g => {
    const fields = g.querySelectorAll('input[type="text"], input[type="email"], input[type="number"]');
    if (fields.length >= 4 && fields[0].value && fields[1].value) {
      items.push({
        name: fields[0].value,
        email: fields[1].value,
        course: fields[2].value,
        year: fields[3].value
      });
    }
  });
  if (items.length === 0) {
    alert('No valid rows to save.');
    return;
  }
  // Create the students in one request, then reload and re-render the table
  await apiAdd(items);
  students = await apiList();
  displayStudents();
  // Clear the entire Add panel back to a single empty row
  resetFormToSingleEmptyRow();
  // Inform the user
  alert('Students saved!');
}


// Add Panel: create a single student from the current row only
async function addSingleRow(buttonEl) {
  const group = buttonEl.closest('.input-group');
  if (!group) return;
  const fields = group.querySelectorAll('input[type="text"], input[type="email"], input[type="number"]');
  const name = fields[0]?.value?.trim();
  const email = fields[1]?.value?.trim();
  const course = fields[2]?.value?.trim() || '';
  const year = fields[3]?.value?.trim() || '';
  if (!name || !email) {
    alert('Please provide at least Name and Email.');
    return;
  }
  // Create just this one student and refresh table
  await apiAdd([{ name, email, course, year }]);
  students = await apiList();
  displayStudents();
  fields.forEach(f => f.value = '');
  const cb = group.querySelector('.row-checkbox');
  if (cb) cb.checked = false; // uncheck this row after adding
  updateSelectAllAddState();
}


// Add Panel: header checkbox toggles all row checkboxes in Add panel
function toggleAllInputRowsAdd(source) {
  const checkboxes = document.querySelectorAll('#addFormContainer .input-group .row-checkbox');
  checkboxes.forEach(cb => cb.checked = source.checked);
  updateSelectAllAddState();
}


// Edit Panel: header checkbox toggles all row checkboxes in Edit panel
function toggleAllInputRowsEdit(source) {
  const checkboxes = document.querySelectorAll('#editFormContainer .input-group .row-checkbox');
  checkboxes.forEach(cb => cb.checked = source.checked);
  updateSelectAllEditState();
}


// Add Panel: maintain header checkbox checked/indeterminate state
function updateSelectAllAddState() {
  const headerCb = document.getElementById('selectAllAddRows');
  if (!headerCb) return;
  const boxes = [...document.querySelectorAll('#addFormContainer .input-group .row-checkbox')];
  if (boxes.length === 0) { headerCb.checked = false; headerCb.indeterminate = false; return; }
  const checkedCount = boxes.filter(b => b.checked).length;
  headerCb.checked = checkedCount === boxes.length;
  headerCb.indeterminate = checkedCount > 0 && checkedCount < boxes.length;
}


// Edit Panel: maintain header checkbox checked/indeterminate state
function updateSelectAllEditState() {
  const headerCb = document.getElementById('selectAllEditRows');
  if (!headerCb) return;
  const boxes = [...document.querySelectorAll('#editFormContainer .input-group .row-checkbox')];
  if (boxes.length === 0) { headerCb.checked = false; headerCb.indeterminate = false; return; }
  const checkedCount = boxes.filter(b => b.checked).length;
  headerCb.checked = checkedCount === boxes.length;
  headerCb.indeterminate = checkedCount > 0 && checkedCount < boxes.length;
}


document.addEventListener('change', (e) => {
  if (e.target && e.target.classList && e.target.classList.contains('row-checkbox')) {
    if (e.target.closest('#addFormContainer')) updateSelectAllAddState();
    if (e.target.closest('#editFormContainer')) updateSelectAllEditState();
  }
});


// Table: header Select-all toggles all row checkboxes in table
function toggleSelectAll(source) {
  document.querySelectorAll('#studentTable tbody input[type=checkbox]')
    .forEach(cb => cb.checked = source.checked);
  updateTableSelectAllState();
}


// Helpers for editing via the top form
function getMainFormFields() {
  const container = document.getElementById('studentInputs');
  const fields = container ? container.querySelectorAll('input[type="text"], input[type="email"], input[type="number"]') : [];
  return fields;
}


// Edit Panel: enable/disable Update and Cancel buttons
function setUpdateEnabled(enabled) {
  const btn = document.getElementById('editUpdateBtn');
  const cancel = document.getElementById('editCancelBtn');
  if (btn) btn.disabled = !enabled;
  if (cancel) cancel.disabled = !enabled;
}


// Edit Flow: move selected table rows into Edit panel as prefilled groups
async function editSelected() {
  const selected = [...document.querySelectorAll('#studentTable tbody input:checked')];
  if (selected.length === 0) return alert('Select at least one student!');
  // Build Edit form rows for each selected student
  const container = document.getElementById('editFormContainer');
  if (!container) return;
  const formButtons = container.querySelector('.form-buttons');
  // Clear existing edit input groups (do not touch Add panel)
  container.querySelectorAll('.input-group').forEach(g => g.remove());
  const createGroupHtml = (s) => `
    <input class="row-checkbox" type="checkbox" title="Select row" />
    <input type="text" placeholder="Name" value="${escapeHtml(s.name || '')}">
    <input type="email" placeholder="Email" value="${escapeHtml(s.email || '')}">
    <input type="text" placeholder="Course" value="${escapeHtml(s.course || '')}">
    <input type="number" placeholder="Year Level" value="${escapeHtml(s.year || '')}">
    <div class="row-actions">
      <button class="btn add-one" onclick="addSingleRow(this)" disabled>Add</button>
      <button class="btn delete" onclick="deleteSingleRow(this)">Delete</button>
    </div>`;
  selected.forEach(cb => {
    const id = parseInt(cb.dataset.id, 10);
    const s = students.find(x => x.id == id);
    if (!s) return;
    const div = document.createElement('div');
    div.className = 'input-group';
    div.dataset.id = String(id);
    div.innerHTML = createGroupHtml(s);
    container.insertBefore(div, formButtons);
  });
  formEditing = true;
  setUpdateEnabled(true);
  updateSelectAllEditState();
  // Scroll to form so the user sees the edit area
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}


function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


function setTableEditButtons(on) {
  const saveBtn = document.getElementById('tableSaveBtn');
  const cancelBtn = document.getElementById('tableCancelBtn');
  [saveBtn, cancelBtn].forEach(b => {
    if (!b) return;
    b.disabled = !on;
    b.style.display = on ? '' : 'none';
  });
}


// Table inline save is deprecated in favor of Edit panel


function cancelTableEdits() { /* deprecated */ }


// Edit Panel: discard edits and clear the Edit panel
function cancelEditForm() {
  const container = document.getElementById('editFormContainer');
  if (!container) return;
  container.querySelectorAll('.input-group').forEach(g => g.remove());
  formEditing = false;
  setUpdateEnabled(false);
  updateSelectAllEditState();
}


// Edit Panel: batch update all groups currently in the Edit panel
async function updateFromForm() {
  if (formEditing) {
    const editContainer = document.getElementById('editFormContainer');
    const groups = editContainer ? [...editContainer.querySelectorAll('.input-group')] : [];
    if (groups.length === 0) return alert('No rows to update. Click Edit Selected first.');
    const updates = [];
    for (const g of groups) {
      const id = parseInt(g.dataset.id, 10);
      const inputs = g.querySelectorAll('input[type="text"], input[type="email"], input[type="number"]');
      const name = inputs[0]?.value?.trim() || '';
      const email = inputs[1]?.value?.trim() || '';
      const course = inputs[2]?.value?.trim() || '';
      const year = inputs[3]?.value?.trim() || '';
      if (!id || !name || !email) {
        alert('Each row must have Name and Email.');
        return;
      }
      updates.push({ id, name, email, course, year });
    }
    await apiUpdate(updates);
    students = await apiList();
    displayStudents();
    cancelEditForm();
    formEditing = false;
    setUpdateEnabled(false);
    return;
  }
  // Legacy single-edit path (if triggered)
  if (!editingId) return alert('No record selected. Click Edit Selected first.');
  const fields = getMainFormFields();
  if (fields.length < 4) return;
  const name = fields[0].value.trim();
  const email = fields[1].value.trim();
  const course = fields[2].value.trim();
  const year = fields[3].value.trim();
  if (!name || !email) return alert('Name and Email are required.');
  await apiUpdate([{ id: editingId, name, email, course, year }]);
  students = await apiList();
  displayStudents();
  editingId = null;
  setUpdateEnabled(false);
}


function resetFormToSingleEmptyRow() {
  const main = document.getElementById('studentInputs');
  if (!main) return;
  main.innerHTML = `
    <input class="row-checkbox" type="checkbox" title="Select row" />
    <input type="text" placeholder="Name">
    <input type="email" placeholder="Email">
    <input type="text" placeholder="Course">
    <input type="number" placeholder="Year Level">
    <div class="row-actions">
      <button class="btn add-one" onclick="addSingleRow(this)">Add</button>
      <button class="btn delete" onclick="deleteSingleRow(this)">Delete</button>
    </div>`;
  // Remove any extra input groups
  document.querySelectorAll('#addFormContainer .input-group')
    .forEach((g, idx) => { if (g !== main) g.remove(); });
  updateSelectAllAddState();
}


async function deleteSelected() {
  const selected = [...document.querySelectorAll('#studentTable tbody input:checked')];
  if (selected.length === 0) return alert('Select at least one student!');
  if (!confirm('Are you sure you want to delete selected students?')) return;
  const ids = selected.map(cb => parseInt(cb.dataset.id, 10));
  await apiDelete(ids);
  students = await apiList();
  displayStudents();
}


// Table: maintain table header checkbox state (checked/indeterminate)
function updateTableSelectAllState() {
  const header = document.getElementById('tableSelectAll');
  if (!header) return;
  const boxes = [...document.querySelectorAll('#studentTable tbody input[type=checkbox]')];
  if (boxes.length === 0) {
    header.checked = false;
    header.indeterminate = false;
    return;
  }
  const checkedCount = boxes.filter(b => b.checked).length;
  header.checked = checkedCount === boxes.length;
  header.indeterminate = checkedCount > 0 && checkedCount < boxes.length;
}


document.addEventListener('change', (e) => {
  if (e.target && e.target.matches('#studentTable tbody input[type=checkbox]')) {
    updateTableSelectAllState();
  }
});


// Startup: load students once page is ready and render the table
(async function init() {
  try {
    students = await apiList();
    displayStudents();
  } catch (e) {
    console.error(e);
    alert('Failed to load students. Ensure server is running.');
  }
})();

