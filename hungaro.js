/**
 * Motor Matemático del Método Húngaro (Programación Lineal)
 * Implementación completa paso a paso con Teorema de König para cobertura mínima de ceros.
 */

function clonarMatriz(m) {
  return m.map(fila => [...fila]);
}

function encontrarEmparejamientoMaximo(matrizCeros) {
  const n = matrizCeros.length;
  const matchCol = Array(n).fill(-1);

  function dfs(u, visitado) {
    for (let v = 0; v < n; v++) {
      if (matrizCeros[u][v] && !visitado[v]) {
        visitado[v] = true;
        if (matchCol[v] < 0 || dfs(matchCol[v], visitado)) {
          matchCol[v] = u;
          return true;
        }
      }
    }
    return false;
  }

  let asignaciones = 0;
  for (let u = 0; u < n; u++) {
    const visitado = Array(n).fill(false);
    if (dfs(u, visitado)) {
      asignaciones++;
    }
  }

  const pares = [];
  for (let v = 0; v < n; v++) {
    if (matchCol[v] !== -1) {
      pares.push([matchCol[v], v]);
    }
  }
  pares.sort((a, b) => a[0] - b[0]);
  return { asignaciones, pares };
}

function cubrirCerosMinimo(matriz) {
  const n = matriz.length;
  const matrizCeros = matriz.map(fila => fila.map(val => Math.abs(val) < 1e-9));
  const { pares } = encontrarEmparejamientoMaximo(matrizCeros);

  const filasAsignadas = new Set(pares.map(p => p[0]));
  const filasMarcadas = new Set();
  for (let i = 0; i < n; i++) {
    if (!filasAsignadas.has(i)) {
      filasMarcadas.add(i);
    }
  }

  const colsMarcadas = new Set();
  let cambio = true;

  while (cambio) {
    cambio = false;
    // 1. Marcar columnas que tienen ceros en filas marcadas
    for (const f of Array.from(filasMarcadas)) {
      for (let c = 0; c < n; c++) {
        if (matrizCeros[f][c] && !colsMarcadas.has(c)) {
          colsMarcadas.add(c);
          cambio = true;
        }
      }
    }
    // 2. Marcar filas asignadas a columnas recién marcadas
    for (const [f, c] of pares) {
      if (colsMarcadas.has(c) && !filasMarcadas.has(f)) {
        filasMarcadas.add(f);
        cambio = true;
      }
    }
  }

  const lineasFilas = [];
  for (let i = 0; i < n; i++) {
    if (!filasMarcadas.has(i)) lineasFilas.push(i);
  }
  const lineasCols = Array.from(colsMarcadas).sort((a, b) => a - b);

  return { lineasFilas, lineasCols, pares };
}

function resolverMetodoHungaro(matrizOriginal, objetivo = 'minimizar') {
  const n = matrizOriginal.length;
  const pasos = [];
  let matriz = clonarMatriz(matrizOriginal);

  // PASO 0: Conversión si es maximización
  if (objetivo === 'maximizar') {
    let maxVal = -Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (matriz[i][j] > maxVal) maxVal = matriz[i][j];
      }
    }
    matriz = matriz.map(fila => fila.map(v => maxVal - v));
    pasos.push({
      tipo: 'reduccion',
      titulo: 'Conversión de Maximización a Minimización',
      descripcion: `Se resta cada celda del valor máximo de la matriz (${maxVal}).`,
      matriz: clonarMatriz(matriz)
    });
  }

  // PASO 1: Reducción por filas
  const minFilas = [];
  for (let i = 0; i < n; i++) {
    const minF = Math.min(...matriz[i]);
    minFilas.push(minF);
    for (let j = 0; j < n; j++) {
      matriz[i][j] -= minF;
    }
  }
  pasos.push({
    tipo: 'reduccion',
    titulo: 'Reducción por Filas',
    descripcion: `Se resta el menor valor de cada fila: [${minFilas.join(', ')}]`,
    matriz: clonarMatriz(matriz)
  });

  // PASO 2: Reducción por columnas
  const minCols = [];
  for (let j = 0; j < n; j++) {
    let minC = Infinity;
    for (let i = 0; i < n; i++) {
      if (matriz[i][j] < minC) minC = matriz[i][j];
    }
    minCols.push(minC);
    for (let i = 0; i < n; i++) {
      matriz[i][j] -= minC;
    }
  }
  pasos.push({
    tipo: 'reduccion',
    titulo: 'Reducción por Columnas',
    descripcion: `Se resta el menor valor de cada columna: [${minCols.join(', ')}]`,
    matriz: clonarMatriz(matriz)
  });

  // PASO 3: Iteraciones de trazado de líneas y ajuste
  let iteracion = 1;
  while (iteracion <= 20) {
    const { lineasFilas, lineasCols } = cubrirCerosMinimo(matriz);
    const totalLineas = lineasFilas.length + lineasCols.length;

    if (totalLineas === n) {
      pasos.push({
        tipo: 'optimo_alcanzado',
        titulo: `Prueba de Optimalidad (Iteración ${iteracion}) — ¡Solución Óptima Alcanzada!`,
        descripcion: `Se necesitan ${totalLineas} líneas para cubrir todos los ceros, igualando el tamaño de la matriz (N=${n}). Ya es posible realizar la asignación completa.`,
        matriz: clonarMatriz(matriz),
        lineasFilas,
        lineasCols
      });
      break;
    }

    // Buscar el menor número no cubierto (k)
    let k = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (!lineasFilas.includes(i) && !lineasCols.includes(j)) {
          if (matriz[i][j] < k) k = matriz[i][j];
        }
      }
    }

    pasos.push({
      tipo: 'iteracion_lineas',
      titulo: `Iteración ${iteracion}: Trazado de Líneas Mínimas (${totalLineas} líneas < ${n})`,
      descripcion: `No alcanza para asignar. El menor valor descubierto es k = ${k}. Se restará ${k} a los elementos no cubiertos y se sumará ${k} en las intersecciones.`,
      matriz: clonarMatriz(matriz),
      lineasFilas,
      lineasCols,
      k
    });

    // Ajustar matriz con k
    const nuevaMatriz = clonarMatriz(matriz);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const enFila = lineasFilas.includes(i);
        const enCol = lineasCols.includes(j);
        if (!enFila && !enCol) {
          nuevaMatriz[i][j] -= k;
        } else if (enFila && enCol) {
          nuevaMatriz[i][j] += k;
        }
      }
    }
    matriz = nuevaMatriz;
    iteracion++;
  }

  // Emparejamiento final
  const matrizCerosFinal = matriz.map(fila => fila.map(val => Math.abs(val) < 1e-9));
  const { pares: paresFinales } = encontrarEmparejamientoMaximo(matrizCerosFinal);

  let costoTotal = 0;
  const asignaciones = paresFinales.map(([f, c]) => {
    const valor = matrizOriginal[f][c];
    costoTotal += valor;
    return { fila: f, columna: c, valor };
  });

  return { pasos, asignaciones, costoTotal };
}
