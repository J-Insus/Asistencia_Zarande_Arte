import { supabase } from '../../core/supabase.js';

const VALOR_PERMISO = 1000;
const VALOR_FALTA = 5000;
const FECHA_INICIO_DEFECTO = '2026-10-25';

function formatearCOP(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(valor);
}

function normalizarTexto(texto) {
  return (texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export async function initMultasModule(container) {
  const hoy = new Date().toISOString().split('T')[0];

  container.innerHTML = `
    <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-5 max-w-lg mx-auto pb-10">

      <!-- Cabecera -->
      <div class="border-b border-gray-100 pb-4">
        <h2 class="text-base font-black text-gray-900 tracking-tight">Control de Multas</h2>
        <p class="text-xs text-gray-400 mt-0.5">Permiso: $1.000 COP · Falta: $5.000 COP</p>
      </div>

      <!-- Filtro por Rango de Fechas -->
      <div class="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-gray-500">Rango de consulta</span>
          <button
            id="btn-reset-rango"
            type="button"
            class="text-[11px] font-bold text-brand-green hover:underline">
            Restablecer
          </button>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label for="multas-fecha-desde" class="block text-[11px] font-semibold text-gray-500 mb-1">Desde</label>
            <input
              type="date"
              id="multas-fecha-desde"
              value="${FECHA_INICIO_DEFECTO}"
              class="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-bold text-gray-700 focus:outline-none focus:border-brand-green"
            />
          </div>
          <div>
            <label for="multas-fecha-hasta" class="block text-[11px] font-semibold text-gray-500 mb-1">Hasta</label>
            <input
              type="date"
              id="multas-fecha-hasta"
              value="${hoy}"
              class="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-bold text-gray-700 focus:outline-none focus:border-brand-green"
            />
          </div>
        </div>
      </div>

      <!-- Resumen Contable (KPIs) -->
      <div class="grid grid-cols-3 gap-2">
        <div class="bg-gray-900 text-white p-3 rounded-xl col-span-3 sm:col-span-1 flex sm:flex-col justify-between items-center sm:items-start">
          <span class="text-[11px] font-semibold text-gray-300">Total a recaudar</span>
          <span id="kpi-total-recaudar" class="text-base font-black tracking-tight">$ 0</span>
        </div>
        <div class="bg-amber-50 border border-amber-100 p-3 rounded-xl col-span-3 sm:col-span-1 flex sm:flex-col justify-between items-center sm:items-start">
          <span class="text-[11px] font-semibold text-amber-700">Permisos ($1.000)</span>
          <span id="kpi-total-permisos" class="text-sm font-black text-amber-900">0 · $ 0</span>
        </div>
        <div class="bg-red-50 border border-red-100 p-3 rounded-xl col-span-3 sm:col-span-1 flex sm:flex-col justify-between items-center sm:items-start">
          <span class="text-[11px] font-semibold text-red-700">Faltas ($5.000)</span>
          <span id="kpi-total-faltas" class="text-sm font-black text-red-900">0 · $ 0</span>
        </div>
      </div>

      <!-- Buscador y Orden -->
      <div class="space-y-2">
        <div class="relative">
          <i class="fa-solid fa-magnifying-glass text-gray-400 text-xs absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
          <input
            id="multas-busqueda"
            type="text"
            placeholder="Buscar integrante por nombre..."
            autocomplete="off"
            class="w-full pl-9 pr-9 py-2.5 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green text-gray-700 placeholder-gray-400"
          />
          <button
            id="multas-limpiar-busqueda"
            type="button"
            aria-label="Limpiar búsqueda"
            class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors">
            <i class="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>

        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-semibold text-gray-400">Ordenar por:</span>
          <div class="inline-flex bg-gray-100 p-0.5 rounded-xl">
            <button
              id="btn-orden-alfabetico"
              type="button"
              class="px-3 py-1.5 text-[11px] font-bold rounded-lg bg-white text-gray-900 shadow-sm transition-all">
              A–Z
            </button>
            <button
              id="btn-orden-deuda"
              type="button"
              class="px-3 py-1.5 text-[11px] font-bold rounded-lg text-gray-500 hover:text-gray-800 transition-all">
              Mayor deuda
            </button>
          </div>
        </div>
      </div>

      <!-- Lista de Multas por Integrante -->
      <div id="lista-multas" class="space-y-2.5">
        <p class="text-xs text-gray-400 italic text-center py-6">Calculando multas...</p>
      </div>

    </div>
  `;

  const inputDesde = container.querySelector('#multas-fecha-desde');
  const inputHasta = container.querySelector('#multas-fecha-hasta');
  const btnResetRango = container.querySelector('#btn-reset-rango');
  const kpiTotalRecaudar = container.querySelector('#kpi-total-recaudar');
  const kpiTotalPermisos = container.querySelector('#kpi-total-permisos');
  const kpiTotalFaltas = container.querySelector('#kpi-total-faltas');
  const inputBusqueda = container.querySelector('#multas-busqueda');
  const btnLimpiarBusqueda = container.querySelector('#multas-limpiar-busqueda');
  const btnOrdenAlfabetico = container.querySelector('#btn-orden-alfabetico');
  const btnOrdenDeuda = container.querySelector('#btn-orden-deuda');
  const listaMultas = container.querySelector('#lista-multas');

  let resumenIntegrantes = [];
  let filtroBusqueda = '';
  let ordenActual = 'alfabetico';
  let timerBusqueda = null;

  async function cargarMultas() {
    const desde = inputDesde.value;
    const hasta = inputHasta.value;

    if (desde && hasta && desde > hasta) {
      listaMultas.innerHTML = `<p class="text-xs text-brand-red font-medium text-center py-6">La fecha "Desde" no puede ser mayor que "Hasta".</p>`;
      return;
    }

    listaMultas.innerHTML = `<p class="text-xs text-gray-400 italic text-center py-6">Calculando multas...</p>`;

    const [{ data: integrantes, error: errInt }, { data: asistencias, error: errAsis }] = await Promise.all([
      supabase.from('integrantes').select('id, nombre').order('nombre', { ascending: true }),
      supabase
        .from('asistencias')
        .select('integrante_id, estado, fecha')
        .gte('fecha', desde)
        .lte('fecha', hasta)
        .in('estado', ['permiso', 'falta']),
    ]);

    if (errInt || errAsis) {
      listaMultas.innerHTML = `<p class="text-xs text-brand-red text-center py-6">Error al cargar los datos de multas.</p>`;
      return;
    }

    const conteoPorIntegrante = {};
    let totalPermisosGlobal = 0;
    let totalFaltasGlobal = 0;

    (asistencias || []).forEach((reg) => {
      if (!conteoPorIntegrante[reg.integrante_id]) {
        conteoPorIntegrante[reg.integrante_id] = { permisos: 0, faltas: 0 };
      }
      if (reg.estado === 'permiso') {
        conteoPorIntegrante[reg.integrante_id].permisos += 1;
        totalPermisosGlobal += 1;
      } else if (reg.estado === 'falta') {
        conteoPorIntegrante[reg.integrante_id].faltas += 1;
        totalFaltasGlobal += 1;
      }
    });

    resumenIntegrantes = (integrantes || [])
      .map((persona) => {
        const conteo = conteoPorIntegrante[persona.id] || { permisos: 0, faltas: 0 };
        const totalPagar = conteo.permisos * VALOR_PERMISO + conteo.faltas * VALOR_FALTA;
        return {
          id: persona.id,
          nombre: persona.nombre,
          permisos: conteo.permisos,
          faltas: conteo.faltas,
          totalPagar,
        };
      })
      .sort((a, b) => b.totalPagar - a.totalPagar || a.nombre.localeCompare(b.nombre));

    const dineroPermisos = totalPermisosGlobal * VALOR_PERMISO;
    const dineroFaltas = totalFaltasGlobal * VALOR_FALTA;
    const dineroTotal = dineroPermisos + dineroFaltas;

    kpiTotalRecaudar.textContent = formatearCOP(dineroTotal);
    kpiTotalPermisos.textContent = `${totalPermisosGlobal} · ${formatearCOP(dineroPermisos)}`;
    kpiTotalFaltas.textContent = `${totalFaltasGlobal} · ${formatearCOP(dineroFaltas)}`;

    renderizarLista();
  }

  function renderizarLista() {
    const termino = normalizarTexto(filtroBusqueda);
    const filtrados = termino
      ? resumenIntegrantes.filter((p) => normalizarTexto(p.nombre).includes(termino))
      : [...resumenIntegrantes];

    filtrados.sort((a, b) => {
      if (ordenActual === 'deuda') {
        return b.totalPagar - a.totalPagar || a.nombre.localeCompare(b.nombre);
      }
      return a.nombre.localeCompare(b.nombre);
    });

    if (filtrados.length === 0) {
      listaMultas.innerHTML = `<p class="text-xs text-gray-400 italic text-center py-6">No se encontraron integrantes.</p>`;
      return;
    }

    listaMultas.innerHTML = filtrados
      .map((persona) => {
        const tieneDeuda = persona.totalPagar > 0;
        return `
          <div class="p-3.5 rounded-2xl border ${tieneDeuda ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100'} flex items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="text-sm font-bold text-gray-800 truncate">${persona.nombre}</p>
              <div class="flex flex-wrap items-center gap-2 mt-1 text-[11px] font-semibold">
                <span class="px-2 py-0.5 rounded-md ${persona.permisos > 0 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-400'}">
                  ${persona.permisos} ${persona.permisos === 1 ? 'permiso' : 'permisos'}
                </span>
                <span class="px-2 py-0.5 rounded-md ${persona.faltas > 0 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-400'}">
                  ${persona.faltas} ${persona.faltas === 1 ? 'falta' : 'faltas'}
                </span>
              </div>
            </div>
            <div class="text-right shrink-0">
              <span class="text-sm font-black ${tieneDeuda ? 'text-gray-900' : 'text-brand-green'}">
                ${tieneDeuda ? formatearCOP(persona.totalPagar) : 'Al día'}
              </span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function actualizarBotonesOrden() {
    const activo = 'px-3 py-1.5 text-[11px] font-bold rounded-lg bg-white text-gray-900 shadow-sm transition-all';
    const inactivo = 'px-3 py-1.5 text-[11px] font-bold rounded-lg text-gray-500 hover:text-gray-800 transition-all';
    btnOrdenAlfabetico.className = ordenActual === 'alfabetico' ? activo : inactivo;
    btnOrdenDeuda.className = ordenActual === 'deuda' ? activo : inactivo;
  }

  btnOrdenAlfabetico.addEventListener('click', () => {
    ordenActual = 'alfabetico';
    actualizarBotonesOrden();
    renderizarLista();
  });

  btnOrdenDeuda.addEventListener('click', () => {
    ordenActual = 'deuda';
    actualizarBotonesOrden();
    renderizarLista();
  });

  inputDesde.addEventListener('change', cargarMultas);
  inputHasta.addEventListener('change', cargarMultas);

  btnResetRango.addEventListener('click', () => {
    inputDesde.value = FECHA_INICIO_DEFECTO;
    inputHasta.value = hoy;
    cargarMultas();
  });

  inputBusqueda.addEventListener('input', (e) => {
    const valor = e.target.value;
    btnLimpiarBusqueda.classList.toggle('hidden', valor.length === 0);

    clearTimeout(timerBusqueda);
    timerBusqueda = setTimeout(() => {
      filtroBusqueda = valor;
      renderizarLista();
    }, 250);
  });

  btnLimpiarBusqueda.addEventListener('click', () => {
    clearTimeout(timerBusqueda);
    inputBusqueda.value = '';
    filtroBusqueda = '';
    btnLimpiarBusqueda.classList.add('hidden');
    renderizarLista();
    inputBusqueda.focus();
  });

  await cargarMultas();
}
