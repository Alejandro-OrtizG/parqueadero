// Interfaz web del parqueadero: consume la API JSON de controllers/web.py
const $ = (sel) => document.querySelector(sel);
const PLACA_VALIDA = /^[A-Z0-9]{6}$/;
const pesos = (n) => "$" + Math.round(n).toLocaleString("es-CO");
const hora = (iso) => new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
const fechaHora = (iso) => new Date(iso).toLocaleString("es-CO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

function duracion(segundos) {
  const min = Math.max(0, Math.floor(segundos / 60));
  const h = Math.floor(min / 60);
  return h ? `${h} h ${min % 60} min` : `${min} min`;
}

const estado = { tipo: "carro", ocupacion: [], vehiculos: [], placaRetiro: null, ultimaPlaca: null };

// ---------- API ----------
async function api(url, opciones = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...opciones,
  });
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.mensaje || "Error inesperado");
  return datos;
}

// ---------- Toasts ----------
function toast(mensaje, tipo = "exito") {
  const el = document.createElement("div");
  el.className = `toast ${tipo}`;
  el.textContent = mensaje;
  $("#toasts").appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

// ---------- Ocupación ----------
async function cargarEstado() {
  estado.ocupacion = await api("/api/estado");
  $("#tarjetas").innerHTML = estado.ocupacion.map((t) => {
    const pct = (t.ocupados / t.capacidad) * 100;
    const clase = pct >= 100 ? "lleno" : pct >= 75 ? "medio" : "";
    return `
      <article class="tarjeta">
        <div class="fila">
          <span class="nombre">${t.nombre}</span>
          <span class="tarifa">${pesos(t.tarifa)} / hora</span>
        </div>
        <div class="cifra">${t.disponibles} <small>disponibles</small></div>
        <div class="detalle">${t.ocupados} de ${t.capacidad} ocupados</div>
        <div class="progreso"><span class="${clase}" style="width:${pct}%"></span></div>
      </article>`;
  }).join("");
  actualizarBotonIngreso();
}

// ---------- Vehículos estacionados ----------
async function cargarVehiculos() {
  estado.vehiculos = await api("/api/vehiculos");
  pintarVehiculos();
}

function pintarVehiculos() {
  const filtro = $("#buscar").value.trim().toUpperCase();
  const lista = estado.vehiculos.filter((v) => v.placa.includes(filtro));
  const ahora = Date.now();

  $("#contador").textContent = estado.vehiculos.length;
  $("#lista").innerHTML = lista.map((v) => `
    <tr class="${v.placa === estado.ultimaPlaca ? "nuevo" : ""}">
      <td><span class="placa-chip">${v.placa}</span></td>
      <td>${v.tipo_nombre}</td>
      <td>${v.espacio}</td>
      <td>${hora(v.hora_entrada)}</td>
      <td>${duracion((ahora - new Date(v.hora_entrada)) / 1000)}</td>
      <td>${pesos(v.costo_estimado)}</td>
      <td><button class="boton pequeno" data-retirar="${v.placa}">Retirar</button></td>
    </tr>`).join("");
  estado.ultimaPlaca = null;

  const vacio = $("#vacio");
  vacio.style.display = lista.length ? "none" : "block";
  vacio.textContent = estado.vehiculos.length && filtro
    ? `No se encontró la placa "${filtro}"`
    : "No hay vehículos estacionados";
}

// ---------- Historial ----------
async function cargarHistorial() {
  const { registros, total } = await api("/api/historial");
  $("#total").textContent = pesos(total);
  $("#historial").innerHTML = registros.slice(0, 20).map((r) => `
    <tr>
      <td><span class="placa-chip">${r.placa}</span></td>
      <td>${r.tipo_nombre}</td>
      <td>${r.espacio}</td>
      <td>${fechaHora(r.hora_entrada)}</td>
      <td>${fechaHora(r.hora_salida)}</td>
      <td>${pesos(r.costo)}</td>
    </tr>`).join("");
  $("#vacio-historial").style.display = registros.length ? "none" : "block";
}

async function refrescarTodo() {
  try {
    await Promise.all([cargarEstado(), cargarVehiculos(), cargarHistorial()]);
  } catch (e) {
    toast("No se pudo conectar con el servidor", "error");
  }
}

// ---------- Formulario de ingreso ----------
function placaActual() {
  return $("#placa").value.trim().toUpperCase();
}

function actualizarBotonIngreso() {
  const placa = placaActual();
  const info = estado.ocupacion.find((t) => t.tipo === estado.tipo);
  const hayCupo = !info || info.disponibles > 0;
  const valida = PLACA_VALIDA.test(placa);

  const ayuda = $("#ayuda-placa");
  if (!hayCupo) {
    ayuda.textContent = `No hay espacios disponibles para ${info.nombre.toLowerCase()}`;
    ayuda.classList.add("error");
  } else if (placa && !valida) {
    ayuda.textContent = `${placa.length}/6 — solo letras y números`;
    ayuda.classList.toggle("error", /[^A-Z0-9]/.test(placa));
  } else {
    ayuda.textContent = "6 letras o números";
    ayuda.classList.remove("error");
  }
  $("#placa").classList.toggle("invalido", /[^A-Z0-9]/.test(placa));
  $("#btn-ingresar").disabled = !(valida && hayCupo);
}

$("#tipos").addEventListener("click", (e) => {
  const btn = e.target.closest(".segmento");
  if (!btn) return;
  document.querySelectorAll(".segmento").forEach((b) => {
    b.classList.toggle("activo", b === btn);
    b.setAttribute("aria-checked", b === btn);
  });
  estado.tipo = btn.dataset.tipo;
  actualizarBotonIngreso();
  $("#placa").focus();
});

$("#placa").addEventListener("input", (e) => {
  e.target.value = e.target.value.toUpperCase().replace(/\s/g, "");
  actualizarBotonIngreso();
});

$("#form-ingreso").addEventListener("submit", async (e) => {
  e.preventDefault();
  const placa = placaActual();
  if (!PLACA_VALIDA.test(placa)) return;
  $("#btn-ingresar").disabled = true;
  try {
    const res = await api("/api/vehiculos", {
      method: "POST",
      body: JSON.stringify({ tipo: estado.tipo, placa }),
    });
    toast(res.mensaje);
    $("#placa").value = "";
    estado.ultimaPlaca = placa;
    await refrescarTodo();
  } catch (err) {
    toast(err.message, "error");
  }
  actualizarBotonIngreso();
  $("#placa").focus();
});

// ---------- Búsqueda ----------
$("#buscar").addEventListener("input", (e) => {
  e.target.value = e.target.value.toUpperCase();
  pintarVehiculos();
});

// ---------- Retiro ----------
$("#lista").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-retirar]");
  if (!btn) return;
  const v = estado.vehiculos.find((x) => x.placa === btn.dataset.retirar);
  estado.placaRetiro = v.placa;
  $("#txt-confirmar").textContent =
    `${v.tipo_nombre} ${v.placa} en el espacio ${v.espacio}. Valor estimado: ${pesos(v.costo_estimado)}.`;
  $("#dlg-confirmar").showModal();
});

$("#btn-cancelar").addEventListener("click", () => $("#dlg-confirmar").close());

$("#btn-confirmar").addEventListener("click", async () => {
  $("#dlg-confirmar").close();
  try {
    const { ticket } = await api(`/api/vehiculos/${estado.placaRetiro}`, { method: "DELETE" });
    mostrarTicket(ticket);
    await refrescarTodo();
  } catch (err) {
    toast(err.message, "error");
  }
});

function mostrarTicket(t) {
  const filas = [
    ["Placa", t.placa],
    ["Tipo", t.tipo_nombre],
    ["Espacio", t.espacio],
    ["Entrada", fechaHora(t.hora_entrada)],
    ["Salida", fechaHora(t.hora_salida)],
    ["Duración", `${(t.duracion_segundos / 3600).toFixed(2)} h (${duracion(t.duracion_segundos)})`],
  ];
  $("#ticket-datos").innerHTML = filas.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
  $("#ticket-costo").innerHTML = `<span>Total a pagar</span><strong>${pesos(t.costo)}</strong>`;
  $("#dlg-ticket").showModal();
}

$("#btn-cerrar-ticket").addEventListener("click", () => $("#dlg-ticket").close());

// ---------- Reloj y refresco periódico ----------
function tic() {
  $("#reloj").textContent = new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}
tic();
setInterval(tic, 1000);
setInterval(cargarVehiculos, 30000); // actualiza tiempo y costo estimado

refrescarTodo();
$("#placa").focus();
