/**
 * crud.js — CRUD visual para User (ASP.NET Razor Pages)
 * Funciona completamente en memoria / localStorage, sin backend.
 * Conecta con los IDs y acciones definidos en Create, Edit, Show, Destroy e Index.
 */

// ─── STORE ────────────────────────────────────────────────────────────────────
// Persistencia simple con localStorage para que los datos sobrevivan navegación.
const STORAGE_KEY = "crud_users";

function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function showAlert(message, type = "success", containerId = "alertContainer") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const alert = document.createElement("div");
  alert.className = `alert alert-${type} alert-dismissible fade show mt-3`;
  alert.role = "alert";
  alert.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  container.innerHTML = "";
  container.appendChild(alert);

  setTimeout(() => alert.classList.remove("show"), 3500);
}

function injectAlertContainer(afterElement) {
  if (document.getElementById("alertContainer")) return;
  const div = document.createElement("div");
  div.id = "alertContainer";
  afterElement.insertAdjacentElement("afterend", div);
}

// ─── INDEX ────────────────────────────────────────────────────────────────────
function initIndex() {
  const listContainer = document.getElementById("UsersList");
  if (!listContainer) return;

  renderUserList(listContainer);
}

function renderUserList(container) {
  const users = getUsers();

  if (users.length === 0) {
    container.innerHTML = `
      <div class="alert alert-info">
        No hay usuarios registrados. <a href="/User/Create">¡Crea el primero!</a>
      </div>`;
    return;
  }

  const table = `
    <table class="table table-striped table-bordered">
      <thead class="table-dark">
        <tr>
          <th>#</th>
          <th>Nombre</th>
          <th>Email</th>
        </tr>
      </thead>
      <tbody>
        ${users
          .map(
            (u, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${escapeHtml(u.name)}</td>
            <td>${escapeHtml(u.email)}</td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>`;

  container.innerHTML = table;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ─── CREATE ───────────────────────────────────────────────────────────────────
function initCreate() {
  const form = document.querySelector("form");
  if (!form) return;
  
  const inputs = form.querySelectorAll("input");
  const nameInput = inputs[0];     // id="NameInput"
  const emailInput = inputs[1];    // id="exampleInputEmail1"
  const submitBtn = form.querySelector("button[type='submit']");

  if (!nameInput || !emailInput || !submitBtn) return;

  injectAlertContainer(form);

  submitBtn.addEventListener("click", function (e) {
    e.preventDefault();

    const name  = nameInput.value.trim().toLowerCase();
    const email = emailInput.value.trim().toLowerCase();

    // Validaciones
    if (!name) {
      showAlert("⚠️ El nombre no puede estar vacío.", "warning");
      nameInput.focus();
      return;
    }
    if (!isValidEmail(email)) {
      showAlert("⚠️ Ingresa un email válido.", "warning");
      emailInput.focus();
      return;
    }

    const users = getUsers();
    const duplicate = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (duplicate) {
      showAlert(`⚠️ Ya existe un usuario con el email <strong>${email}</strong>.`, "warning");
      return;
    }

    users.push({ name, email });
    saveUsers(users);

    showAlert(`Usuario <strong>${escapeHtml(name)}</strong> creado correctamente.`, "success");
    form.reset();
  });
}

// ─── SHOW (READ) ──────────────────────────────────────────────────────────────
function initShow() {
  const emailInput = document.getElementById("EmailInput");
  const display    = document.getElementById("EmailDisplay");
  const searchBtn  = document.querySelector("button[type='submit']");

  if (!emailInput || !display || !searchBtn) return;

  injectAlertContainer(searchBtn);

  searchBtn.addEventListener("click", function (e) {
    e.preventDefault();

    const email = emailInput.value.trim();

    if (!isValidEmail(email)) {
      showAlert("⚠️ Ingresa un email válido para buscar.", "warning");
      return;
    }

    const users = getUsers();
    const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      display.innerHTML = `
        <div class="alert alert-danger mt-3">
        No se encontró ningún usuario con el email <strong>${escapeHtml(email)}</strong>.
        </div>`;
      return;
    }

    display.innerHTML = `
      <div class="card mt-3" style="max-width: 400px;">
        <div class="card-header bg-info text-white fw-bold">Usuario encontrado</div>
        <ul class="list-group list-group-flush">
          <li class="list-group-item"><strong>Nombre:</strong> ${escapeHtml(user.name)}</li>
          <li class="list-group-item"><strong>Email:</strong>  ${escapeHtml(user.email)}</li>
        </ul>
      </div>`;
  });
}

// ─── EDIT (UPDATE) ────────────────────────────────────────────────────────────
function initEdit() {
  // Inputs fuera del form (búsqueda) y dentro del form (nuevos datos)
  const searchEmailInput = document.getElementById("EmailInput").toLowerCase();
  const newNameInput     = document.getElementById("InputNewName");
  const newEmailInput    = document.getElementById("InputNewEmail");
  const form             = document.querySelector("form");
  const submitBtn        = form ? form.querySelector("button[type='submit']") : null;

  if (!searchEmailInput || !newNameInput || !newEmailInput || !submitBtn) return;

  injectAlertContainer(form);

  // Auto-rellenar campos al ingresar el email de búsqueda
  searchEmailInput.addEventListener("blur", function () {
    const email = searchEmailInput.value.trim();
    if (!isValidEmail(email)) return;

    const users = getUsers();
    const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      newNameInput.value  = user.name;
      newEmailInput.value = user.email;
      showAlert(`📋 Datos del usuario <strong>${escapeHtml(user.name)}</strong> cargados.`, "info");
    } else {
      newNameInput.value  = "";
      newEmailInput.value = "";
      showAlert(`⚠️ No se encontró usuario con ese email.`, "warning");
    }
  });

  submitBtn.addEventListener("click", function (e) {
    e.preventDefault();

    const originalEmail = searchEmailInput.value.trim().toLowerCase();
    const newName       = newNameInput.value.trim();
    const newEmail      = newEmailInput.value.trim();

    if (!isValidEmail(originalEmail)) {
      showAlert("⚠️ Ingresa el email del usuario a editar.", "warning");
      return;
    }
    if (!newName) {
      showAlert("⚠️ El nuevo nombre no puede estar vacío.", "warning");
      return;
    }
    if (!isValidEmail(newEmail)) {
      showAlert("⚠️ El nuevo email no es válido.", "warning");
      return;
    }

    const users = getUsers();
    const index = users.findIndex(u => u.email.toLowerCase() === originalEmail.toLowerCase());

    if (index === -1) {
      showAlert(`No se encontró ningún usuario con el email <strong>${escapeHtml(originalEmail)}</strong>.`, "danger");
      return;
    }

    // Verificar duplicado en nuevo email (si cambió)
    if (newEmail.toLowerCase() !== originalEmail.toLowerCase()) {
      const dup = users.find((u, i) => i !== index && u.email.toLowerCase() === newEmail.toLowerCase());
      if (dup) {
        showAlert(`⚠️ El email <strong>${escapeHtml(newEmail)}</strong> ya está en uso.`, "warning");
        return;
      }
    }

    users[index] = { name: newName, email: newEmail };
    saveUsers(users);

    showAlert(`Usuario actualizado correctamente.`, "success");
    searchEmailInput.value = "";
    newNameInput.value     = "";
    newEmailInput.value    = "";
  });
}

// ─── DESTROY (DELETE) ─────────────────────────────────────────────────────────
function initDestroy() {
  const emailInput = document.getElementById("EmailInput");
  const deleteBtn  = document.querySelector("button[type='submit']");

  if (!emailInput || !deleteBtn) return;

  injectAlertContainer(deleteBtn);

  deleteBtn.addEventListener("click", function (e) {
    e.preventDefault();

    const email = emailInput.value.trim();

    if (!isValidEmail(email)) {
      showAlert("⚠️ Ingresa un email válido.", "warning");
      return;
    }

    const users = getUsers();
    const index = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());

    if (index === -1) {
      showAlert(`No se encontró ningún usuario con el email <strong>${escapeHtml(email)}</strong>.`, "danger");
      return;
    }

    const userName = users[index].name;

    // Confirmación visual antes de borrar
    const confirmed = confirm(`¿Estás seguro de que quieres eliminar a "${userName}" (${email})?`);
    if (!confirmed) return;

    users.splice(index, 1);
    saveUsers(users);

    showAlert(`Usuario <strong>${escapeHtml(userName)}</strong> eliminado correctamente.`, "success");
    emailInput.value = "";
  });
}

// ─── UTILS ────────────────────────────────────────────────────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ─── AUTO-INIT ────────────────────────────────────────────────────────────────
// Detecta en qué vista estamos según el path de la URL y ejecuta el init correcto.
document.addEventListener("DOMContentLoaded", function () {
  const path = window.location.pathname.toLowerCase();

  if (path.includes("/user/create") || path.endsWith("/create")) {
    initCreate();
  } else if (path.includes("/user/show") || path.endsWith("/show")) {
    initShow();
  } else if (path.includes("/user/edit") || path.endsWith("/edit")) {
    initEdit();
  } else if (path.includes("/user/destroy") || path.endsWith("/destroy")) {
    initDestroy();
  } else {
    // Index o raíz
    initIndex();
  }
});
