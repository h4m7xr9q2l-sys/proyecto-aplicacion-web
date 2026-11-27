// Estado inicial de la aplicación
let tamano = 4;
let etiquetasFilas = ['Analista 1', 'Analista 2', 'Analista 3', 'Analista 4'];
let etiquetasCols = ['Servidor A', 'Servidor B', 'Servidor C', 'Servidor D'];

// Matriz inicial con caso iterativo listo para demostrar
let matrizDatos = [
  [10, 19, 8, 15],
  [10, 18, 7, 17],
  [13, 16, 9, 14],
  [12, 19, 8, 18]
];

const inputTamano = document.getElementById('tamano');
const selectObjetivo = document.getElementById('objetivo');
const btnEjemplo = document.getElementById('btn-ejemplo');
const btnLimpiar = document.getElementById('btn-limpiar');
const btnResolver = document.getElementById('btn-resolver');
const tablaEntradaContainer = document.getElementById('tabla-entrada-container');
const resultadosContainer = document.getElementById('resultados-container');

function renderizarTablaEntrada(asignacionesOptimas = []) {
  let html = '<table><thead><tr><th style="width: 150px;">Recurso \ Tarea</th>';
  for (let j = 0; j < tamano; j++) {
    html += `<th><input type="text" class="th-input" value="${etiquetasCols[j]}" onchange="actualizarEtiquetaCol(${j}, this.value)" /></th>`;
  }
  html += '</tr></thead><tbody>';

  for (let i = 0; i < tamano; i++) {
    html += `<tr><th><input type="text" class="th-input" value="${etiquetasFilas[i]}" onchange="actualizarEtiquetaFila(${i}, this.value)" /></th>`;
    for (let j = 0; j < tamano; j++) {
      const esOptima = asignacionesOptimas.some(a => a.fila === i && a.columna === j);
      html += `<td class="${esOptima ? 'celda-optima' : ''}">
        <input type="number" class="cell-input" value="${matrizDatos[i][j]}" onchange="actualizarCelda(${i}, ${j}, this.value)" />
      </td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  tablaEntradaContainer.innerHTML = html;
}

window.actualizarEtiquetaFila = (i, val) => { etiquetasFilas[i] = val; };
window.actualizarEtiquetaCol = (j, val) => { etiquetasCols[j] = val; };
window.actualizarCelda = (i, j, val) => { matrizDatos[i][j] = parseFloat(val) || 0; };

inputTamano.addEventListener('change', () => {
  const n = Math.max(2, Math.min(8, parseInt(inputTamano.value) || 2));
  inputTamano.value = n;
  tamano = n;
  etiquetasFilas = Array.from({ length: n }, (_, i) => `Recurso ${i + 1}`);
  etiquetasCols = Array.from({ length: n }, (_, i) => `Tarea ${String.fromCharCode(65 + i)}`);
  matrizDatos = Array.from({ length: n }, () => Array(n).fill(0));
  resultadosContainer.classList.add('hidden');
  renderizarTablaEntrada();
});

btnEjemplo.addEventListener('click', () => {
  tamano = 4;
  inputTamano.value = 4;
  selectObjetivo.value = 'minimizar';
  etiquetasFilas = ['Analista 1', 'Analista 2', 'Analista 3', 'Analista 4'];
  etiquetasCols = ['Servidor A', 'Servidor B', 'Servidor C', 'Servidor D'];
  matrizDatos = [
    [10, 19, 8, 15],
    [10, 18, 7, 17],
    [13, 16, 9, 14],
    [12, 19, 8, 18]
  ];
  resultadosContainer.classList.add('hidden');
  renderizarTablaEntrada();
});

btnLimpiar.addEventListener('click', () => {
  matrizDatos = Array.from({ length: tamano }, () => Array(tamano).fill(0));
  resultadosContainer.classList.add('hidden');
  renderizarTablaEntrada();
});

btnResolver.addEventListener('click', () => {
  const objetivo = selectObjetivo.value;
  const resultado = resolverMetodoHungaro(matrizDatos, objetivo);

  // Resaltar celdas óptimas en la matriz original
  renderizarTablaEntrada(resultado.asignaciones);

  // Renderizar resumen óptimo
  const asignacionesGrid = document.getElementById('asignaciones-grid');
  asignacionesGrid.innerHTML = resultado.asignaciones.map(a => `
    <div class="asignacion-item">
      <strong>${etiquetasFilas[a.fila]}</strong> ➔ <strong>${etiquetasCols[a.columna]}</strong>
      <div class="asignacion-valor">Valor: ${a.valor}</div>
    </div>
  `).join('');

  document.getElementById('total-optimo').textContent =
    `Total ${objetivo === 'minimizar' ? 'Mínimo' : 'Máximo'}: ${resultado.costoTotal}`;

  // Renderizar paso a paso
  const pasosContainer = document.getElementById('pasos-container');
  pasosContainer.innerHTML = resultado.pasos.map((paso, idx) => {
    const tieneLineas = Array.isArray(paso.lineasFilas);
    const badgeHtml = tieneLineas
      ? `<span class="badge-lineas">Líneas trazadas: ${paso.lineasFilas.length + paso.lineasCols.length}</span>`
      : '';

    const leyendaHtml = tieneLineas ? `
      <div class="leyenda">
        <span><span class="cuadro-leyenda linea-cubierta" style="border: 1px solid #ef4444;"></span>Línea de cobertura</span>
        <span><span class="cuadro-leyenda linea-interseccion" style="border: 1px solid #b91c1c;"></span>Intersección (+k)</span>
        <span><span class="cuadro-leyenda" style="background:#fff; border: 1px solid #cbd5e1;"></span>Descubierto (-k)</span>
      </div>` : '';

    let tablaHtml = '<div class="table-container"><table><thead><tr><th></th>';
    for (let j = 0; j < tamano; j++) {
      const flechaCol = tieneLineas && paso.lineasCols.includes(j) ? ' ⬇️' : '';
      tablaHtml += `<th>${etiquetasCols[j]}${flechaCol}</th>`;
    }
    tablaHtml += '</tr></thead><tbody>';

    for (let i = 0; i < tamano; i++) {
      const flechaFila = tieneLineas && paso.lineasFilas.includes(i) ? ' ➡️' : '';
      tablaHtml += `<tr><th>${etiquetasFilas[i]}${flechaFila}</th>`;
      for (let j = 0; j < tamano; j++) {
        const val = paso.matriz[i][j];
        const cubiertaFila = tieneLineas && paso.lineasFilas.includes(i);
        const cubiertaCol = tieneLineas && paso.lineasCols.includes(j);
        let claseCelda = '';
        if (cubiertaFila && cubiertaCol) claseCelda = 'linea-interseccion';
        else if (cubiertaFila || cubiertaCol) claseCelda = 'linea-cubierta';

        const claseValor = Math.abs(val) < 1e-9 ? 'valor-cero' : '';
        tablaHtml += `<td class="${claseCelda} ${claseValor}">${val}</td>`;
      }
      tablaHtml += '</tr>';
    }
    tablaHtml += '</tbody></table></div>';

    return `
      <section class="card">
        <div class="paso-header">
          <h3>Paso ${idx + 1}: ${paso.titulo}</h3>
          ${badgeHtml}
        </div>
        <p class="paso-desc">${paso.descripcion}</p>
        ${leyendaHtml}
        ${tablaHtml}
      </section>
    `;
  }).join('');

  resultadosContainer.classList.remove('hidden');
  resultadosContainer.scrollIntoView({ behavior: 'smooth' });
});

// Inicializar vista
renderizarTablaEntrada();
