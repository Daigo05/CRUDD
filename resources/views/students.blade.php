<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Simple Student Management CRUD</title>
  <link rel="stylesheet" href="{{ asset('css/student.css') }}">
</head>
<body>
  <h2>CRUD</h2>
  <div style="display:flex;justify-content:flex-end;gap:8px;margin-bottom:12px;">
    @if(session('is_admin')===true)
      <form method="POST" action="{{ url('/admin/logout') }}">
        @csrf
        <button class="btn delete" type="submit">Logout</button>
      </form>
    @else
      <a href="{{ url('/admin/login') }}" class="btn">Admin Login</a>
    @endif
  </div>

  <div class="form-container" id="addFormContainer">
    <h3 class="add-students-header">
      Add Students
      <label class="select-all-form">
        <input type="checkbox" id="selectAllAddRows" onchange="toggleAllInputRowsAdd(this)"> Select all rows
      </label>
    </h3>
    <div id="studentInputs" class="input-group">
      <input class="row-checkbox" type="checkbox" title="Select row" />
      <input type="text" placeholder="Name">
      <input type="email" placeholder="Email">
      <input type="text" placeholder="Course">
      <input type="number" placeholder="Year Level">
      <div class="row-actions">
        <button class="btn add-one" onclick="addSingleRow(this)">Add</button>
        <button class="btn delete" onclick="deleteSingleRow(this)">Delete</button>
      </div>
    </div>
    <div class="form-buttons">
      <button class="btn" onclick="addRow()">Add More Rows</button>
      <button class="btn delete" onclick="deleteMarkedRows()">Delete Checked Rows</button>
      <button class="btn" onclick="saveAll()">Save All</button>
    </div>
  </div>

  <div class="form-container" id="editFormContainer">
    <h3 class="add-students-header">
      Edit Students
      <label class="select-all-form">
        <input type="checkbox" id="selectAllEditRows" onchange="toggleAllInputRowsEdit(this)"> Select all rows
      </label>
    </h3>
    <div class="form-buttons">
      <button class="btn" id="editUpdateBtn" onclick="updateFromForm()" disabled>Update</button>
      <button class="btn delete" id="editCancelBtn" onclick="cancelEditForm()" disabled>Cancel</button>
    </div>
  </div>

  <h3>Student Table</h3>
  <div class="table-wrapper">
    <table id="studentTable">
      <thead>
        <tr>
          <th class="table-select-all"><label><input type="checkbox" id="tableSelectAll" onclick="toggleSelectAll(this)"> Select all rows</label></th>
          <th>Name</th>
          <th>Email</th>
          <th>Course</th>
          <th>Year</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  </div>

  <div class="action-buttons">
    <button class="btn edit" onclick="editSelected()">Edit Selected</button>
    <button class="btn delete" onclick="deleteSelected()">Delete Selected</button>
  </div>

  <script src="{{ asset('js/student.js') }}"></script>
</body>
</html>
