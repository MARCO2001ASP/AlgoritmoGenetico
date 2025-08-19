document.addEventListener('DOMContentLoaded', function() {
    // Limpiar todo el almacenamiento de sesión cuando se carga la página
    sessionStorage.clear();
    
    // Variables globales
    let dataMatrix = []; // Matriz de datos completa
    let headers = []; // Nombres de columnas
    let targetIndex = -1; // Índice de la variable objetivo
    let predictorIndices = []; // Índices de las variables predictoras
    let totalRows = 0; // Número total de filas de datos
    
    // Inicializar lista de mejores generaciones
    sessionStorage.setItem('listaMejoresGeneraciones', JSON.stringify([]));
    
    // ========== ELEMENTOS DEL DOM ==========
    
    // Carga de datos
    const fileInput = document.getElementById('fileInput');
    const loadDataBtn = document.getElementById('loadDataBtn');
    const loadDataSpinner = document.getElementById('loadDataSpinner');
    const dataPreview = document.getElementById('dataPreview');
    const targetVariableSelect = document.getElementById('targetVariable');
    const predictorsList = document.getElementById('predictorsList');
    const predictorsCount = document.getElementById('predictorsCount');
    const dataTable = document.getElementById('dataTable');
    const totalRowsDisplay = document.getElementById('totalRows');
    const parametersCard = document.getElementById('parametersCard');
    const algorithmSection = document.getElementById('algorithmSection');
    
    // Parámetros
    const minR2Input = document.getElementById('minR2');
    const maxR2Input = document.getElementById('maxR2');
    const populationSizeInput = document.getElementById('populationSize');
    const crossoverProbInput = document.getElementById('crossoverProb');
    const mutationProbInput = document.getElementById('mutationProb');
    const numGenerationsInput = document.getElementById('numGenerations');
    
    // Algoritmo Genético
    const initializeBtn = document.getElementById('initializeBtn');
    const initializeSpinner = document.getElementById('initializeSpinner');
    const initializeResult = document.getElementById('initializeResult');
    const initializeTable = document.getElementById('initializeTable');
    
    const selectionBtn = document.getElementById('selectionBtn');
    const selectionSpinner = document.getElementById('selectionSpinner');
    const selectionResult = document.getElementById('selectionResult');
    const selectionTable = document.getElementById('selectionTable');
    const tournamentPairs = document.getElementById('tournamentPairs');
    
    const crossoverBtn = document.getElementById('crossoverBtn');
    const crossoverSpinner = document.getElementById('crossoverSpinner');
    const crossoverResult = document.getElementById('crossoverResult');
    const crossoverTable = document.getElementById('crossoverTable');
    const crossoverPairs = document.getElementById('crossoverPairs');
    
    const mutationBtn = document.getElementById('mutationBtn');
    const mutationSpinner = document.getElementById('mutationSpinner');
    const mutationResult = document.getElementById('mutationResult');
    const mutationTable = document.getElementById('mutationTable');
    const mutationPairs = document.getElementById('mutationPairs');
    
    const newGenBtn = document.getElementById('newGenBtn');
    const newGenSpinner = document.getElementById('newGenSpinner');
    const newGenResult = document.getElementById('newGenResult');
    const newGenTable = document.getElementById('newGenTable');
    const bestIndividualDetails = document.getElementById('bestIndividualDetails');
    const bestGenerationTable = document.getElementById('bestGenerationTable');
    const historyOverallBest = document.getElementById('historyOverallBest');
    const bestModelDetails = document.getElementById('bestModelDetails');
    
    const autoRunBtn = document.getElementById('autoRunBtn');
    const autoRunSpinner = document.getElementById('autoRunSpinner');
    const autoRunResult = document.getElementById('autoRunResult');
    const currentRunCount = document.getElementById('currentRunCount');
    const totalRunCount = document.getElementById('totalRunCount');
    const bestIndividualsTable = document.getElementById('bestIndividualsTable');
    const autoRunBestModel = document.getElementById('autoRunBestModel');
    const autoRunBestModelDetails = document.getElementById('autoRunBestModelDetails');
    
    // Inicializar estado de spinners
    loadDataSpinner.style.display = 'none';
    initializeSpinner.style.display = 'none';
    selectionSpinner.style.display = 'none';
    crossoverSpinner.style.display = 'none';
    mutationSpinner.style.display = 'none';
    newGenSpinner.style.display = 'none';
    autoRunSpinner.style.display = 'none';
    
    // ========== VALIDACIÓN DE ENTRADAS ==========
    
    // Validar que un número de entrada esté dentro de un rango
    function validarNumeroEnRango(entrada, min, max) {
        const valor = parseFloat(entrada.value);
        if (isNaN(valor) || valor < min || valor > max) {
            entrada.classList.add('is-invalid');
            return false;
        } else {
            entrada.classList.remove('is-invalid');
            return true;
        }
    }
    
    // Asegurar que el tamaño de población es un número par válido
    function validarTamanioPoblacion(entrada) {
        const valor = parseInt(entrada.value, 10);
        const minimo = parseInt(entrada.min, 10) || 2;
        const maximo = parseInt(entrada.max, 10) || 50;
        if (isNaN(valor) || valor < minimo || valor > maximo || valor % 2 !== 0) {
            entrada.classList.add('is-invalid');
            return false;
        } else {
            entrada.classList.remove('is-invalid');
            return true;
        }
    }
    
    // Validar todos los parámetros del algoritmo
    function validarTodosLosParametros() {
        let esValido = true;
        
        if (!validarNumeroEnRango(minR2Input, 0, 0.99)) esValido = false;
        if (!validarNumeroEnRango(maxR2Input, parseFloat(minR2Input.value) || 0, 0.99)) esValido = false;
        if (!validarTamanioPoblacion(populationSizeInput)) esValido = false;
        if (!validarNumeroEnRango(crossoverProbInput, 0.65, 0.80)) esValido = false;
        if (!validarNumeroEnRango(mutationProbInput, 0, 0.05)) esValido = false;
        if (!validarNumeroEnRango(numGenerationsInput, 1, 100)) esValido = false;
        
        return esValido;
    }
    
    // Eventos de validación
    minR2Input.addEventListener('input', function() {
        validarNumeroEnRango(this, 0, 0.99);
    });
    
    maxR2Input.addEventListener('input', function() {
        validarNumeroEnRango(this, parseFloat(minR2Input.value) || 0, 0.99);
    });
    
    populationSizeInput.addEventListener('input', function() {
        validarTamanioPoblacion(this);
    });
    
    crossoverProbInput.addEventListener('input', function() {
        validarNumeroEnRango(this, 0.65, 0.80);
    });
    
    mutationProbInput.addEventListener('input', function() {
        validarNumeroEnRango(this, 0, 0.05);
    });
    
    numGenerationsInput.addEventListener('input', function() {
        validarNumeroEnRango(this, 1, 100);
    });
    
    // ========== CARGA DE DATOS ==========
    
    // Cargar datos desde archivo
    loadDataBtn.addEventListener('click', function() {
        const file = fileInput.files[0];
        if (!file) {
            alert('Por favor seleccione un archivo.');
            return;
        }
        
        const fileExtension = file.name.split('.').pop().toLowerCase();
        if (fileExtension !== 'xlsx' && fileExtension !== 'csv') {
            alert('Por favor seleccione un archivo Excel (.xlsx) o CSV.');
            return;
        }
        
        loadDataBtn.disabled = true;
        loadDataSpinner.style.display = 'inline-block';
        
        if (fileExtension === 'xlsx') {
            processExcelFile(file);
        } else {
            processCSVFile(file);
        }
    });
    
    // Procesar archivo Excel
    function processExcelFile(file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                
                if (jsonData.length < 2) {
                    throw new Error('El archivo no contiene suficientes datos.');
                }
                
                processData(jsonData);
            } catch (error) {
                loadDataBtn.disabled = false;
                loadDataSpinner.style.display = 'none';
                alert('Error al procesar el archivo Excel: ' + error.message);
            }
        };
        
        reader.onerror = function() {
            loadDataBtn.disabled = false;
            loadDataSpinner.style.display = 'none';
            alert('Error al leer el archivo.');
        };
        
        reader.readAsArrayBuffer(file);
    }
    
    // Procesar archivo CSV
    function processCSVFile(file) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                Papa.parse(e.target.result, {
                    complete: function(results) {
                        if (results.data.length < 2) {
                            throw new Error('El archivo no contiene suficientes datos.');
                        }
                        
                        processData(results.data);
                    },
                    error: function(error) {
                        loadDataBtn.disabled = false;
                        loadDataSpinner.style.display = 'none';
                        alert('Error al procesar el archivo CSV: ' + error.message);
                    }
                });
            } catch (error) {
                loadDataBtn.disabled = false;
                loadDataSpinner.style.display = 'none';
                alert('Error al procesar el archivo CSV: ' + error.message);
            }
        };
        
        reader.onerror = function() {
            loadDataBtn.disabled = false;
            loadDataSpinner.style.display = 'none';
            alert('Error al leer el archivo.');
        };
        
        reader.readAsText(file);
    }
    
    // Procesar datos cargados
    function processData(data) {
        try {
            // Verificar que todos los datos sean numéricos (excepto los encabezados)
            const headersRow = data[0];
            headers = headersRow.map(String);
            dataMatrix = data.slice(1).filter(row => row.length === headers.length);
            
            // Verificar si hay datos suficientes
            if (dataMatrix.length < 5) {
                throw new Error('Se requieren al menos 5 filas de datos.');
            }
            
            // Verificar datos numéricos
            for (let i = 0; i < dataMatrix.length; i++) {
                for (let j = 0; j < dataMatrix[i].length; j++) {
                    if (isNaN(parseFloat(dataMatrix[i][j]))) {
                        throw new Error(`Dato no numérico encontrado en fila ${i+2}, columna ${j+1}.`);
                    }
                    // Convertir a número
                    dataMatrix[i][j] = parseFloat(dataMatrix[i][j]);
                }
            }
            
            totalRows = dataMatrix.length;
            
            // Actualizar dropdown de variable objetivo
            targetVariableSelect.innerHTML = '';
            headers.forEach((header, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = header;
                targetVariableSelect.appendChild(option);
            });
            
            // Por defecto, seleccionar la última columna como variable objetivo
            targetVariableSelect.value = headers.length - 1;
            updatePredictors();
            
            // Mostrar vista previa de datos
            showDataPreview();
            
            targetVariableSelect.addEventListener('change', updatePredictors);
            
            // Activar sección de parámetros
            parametersCard.style.display = 'block';
            algorithmSection.style.display = 'block';
            
            loadDataBtn.disabled = false;
            loadDataSpinner.style.display = 'none';
            dataPreview.style.display = 'block';
            
            // Guardar datos en sessionStorage
            sessionStorage.setItem('headers', JSON.stringify(headers));
            sessionStorage.setItem('targetIndex', targetIndex);
            sessionStorage.setItem('predictorIndices', JSON.stringify(predictorIndices));

            document.getElementById('calculationExplanation').style.display = 'block';
            
        } catch (error) {
            loadDataBtn.disabled = false;
            loadDataSpinner.style.display = 'none';
            alert('Error al procesar los datos: ' + error.message);
        }
    }
    
    // Actualizar lista de predictores cuando cambia la variable objetivo
    function updatePredictors() {
        targetIndex = parseInt(targetVariableSelect.value);
        predictorIndices = [];
        
        predictorsList.innerHTML = '';
        for (let i = 0; i < headers.length; i++) {
            if (i !== targetIndex) {
                predictorIndices.push(i);
                const predictorItem = document.createElement('div');
                predictorItem.innerHTML = `<span class="badge bg-primary me-1">${i+1}</span> ${headers[i]}`;
                predictorsList.appendChild(predictorItem);
            }
        }
        
        predictorsCount.textContent = predictorIndices.length;
        
        // Actualizar sessionStorage
        sessionStorage.setItem('targetIndex', targetIndex);
        sessionStorage.setItem('predictorIndices', JSON.stringify(predictorIndices));
    }
    
    // Mostrar vista previa de datos
    function showDataPreview() {
        // Actualizar conteo de filas
        totalRowsDisplay.textContent = totalRows;
        
        // Construir tabla de vista previa
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        
        headers.forEach((header, index) => {
            const th = document.createElement('th');
            th.textContent = header;
            if (index === targetIndex) {
                th.classList.add('bg-warning');
                th.title = 'Variable Objetivo';
            }
            headerRow.appendChild(th);
        });
        
        thead.appendChild(headerRow);
        dataTable.innerHTML = '';
        dataTable.appendChild(thead);
        
        const tbody = document.createElement('tbody');
        const previewRows = Math.min(5, dataMatrix.length);
        
        for (let i = 0; i < previewRows; i++) {
            const tr = document.createElement('tr');
            
            for (let j = 0; j < dataMatrix[i].length; j++) {
                const td = document.createElement('td');
                td.textContent = dataMatrix[i][j];
                if (j === targetIndex) {
                    td.classList.add('table-warning');
                }
                tr.appendChild(td);
            }
            
            tbody.appendChild(tr);
        }
        
        dataTable.appendChild(tbody);
    }
    
    // ========== ALGORITMO GENÉTICO ==========
    
    // Inicializar población
    initializeBtn.addEventListener('click', function() {
        if (!validarTodosLosParametros()) {
            alert('Por favor corrija los errores en los parámetros antes de continuar.');
            return;
        }
        
        if (predictorIndices.length === 0) {
            alert('No hay variables predictoras disponibles.');
            return;
        }
        
        initializeBtn.disabled = true;
        initializeSpinner.style.display = 'block';
        
        setTimeout(() => {
            try {
                const poblacion = generarPoblacionInicial();
                sessionStorage.setItem('poblacion', JSON.stringify(poblacion));
                mostrarPoblacionRegresion(poblacion, initializeTable);
                initializeResult.style.display = 'block';
                selectionBtn.disabled = false;
                initializeSpinner.style.display = 'none';
                initializeBtn.disabled = false;
            } catch (error) {
                console.error('Error durante la inicialización de la población:', error);
                alert('Ocurrió un error durante la inicialización de la población: ' + error.message);
                initializeSpinner.style.display = 'none';
                initializeBtn.disabled = false;
            }
        }, 1000);
    });
    
    // Generar población inicial para regresión
    function generarPoblacionInicial() {
        const tamanioPoblacion = parseInt(populationSizeInput.value);
        const numPredictores = predictorIndices.length;
        const poblacion = [];
        
        for (let i = 0; i < tamanioPoblacion; i++) {
            // Asegurar que al menos un predictor esté seleccionado
            let genotipo;
            do {
                genotipo = Array.from({ length: numPredictores }, () => Math.random() < 0.5 ? 1 : 0);
            } while (!genotipo.includes(1));
            
            const resultado = calcularRegresion(genotipo);
            
            poblacion.push({
                genotipo,
                variablesSeleccionadas: getSelectedVariables(genotipo),
                r2: resultado.r2,
                r2Ajustada: resultado.r2Ajustada,
                fitness: resultado.fitness,
                numVariables: resultado.numVariables
            });
        }
        
        return poblacion;
    }
    
    
function calcularRegresion(genotipo) {
    const selectedPredictors = predictorIndices.filter((_, i) => genotipo[i] === 1);
    const numVariables = selectedPredictors.length;
    
    if (numVariables === 0) {
        return {
            r2: 0,
            r2Ajustada: 0,
            fitness: 0,
            numVariables: 0,
            coeficientes: [],
            procedimiento: "No hay variables seleccionadas para el modelo."
        };
    }
    
    // Preparar datos para regresión
    const X = [];
    const y = [];
    
    for (let i = 0; i < dataMatrix.length; i++) {
        const row = [1]; // Intercepto
        for (let j = 0; j < selectedPredictors.length; j++) {
            row.push(dataMatrix[i][selectedPredictors[j]]);
        }
        X.push(row);
        y.push(dataMatrix[i][targetIndex]);
    }
    
    try {
        // Calcular media de y
        const yMean = y.reduce((sum, val) => sum + val, 0) / y.length;
        
        // Realizar regresión lineal para obtener coeficientes
        const beta = calculateBeta(X, y);
        
        // Calcular predicciones
        const predictions = X.map(row => {
            let sum = 0;
            for (let i = 0; i < beta.length; i++) {
                sum += beta[i] * row[i];
            }
            return sum;
        });
        
        // Calcular componentes para R²
        let SSR = 0; // Suma de cuadrados de la regresión
        let SST = 0; // Suma total de cuadrados
        let SSE = 0; // Suma de cuadrados del error
        
        for (let i = 0; i < y.length; i++) {
            SSR += Math.pow(predictions[i] - yMean, 2);
            SST += Math.pow(y[i] - yMean, 2);
            SSE += Math.pow(y[i] - predictions[i], 2);
        }
        
        // Evitar división por cero
        if (SST === 0) {
            return {
                r2: 0,
                r2Ajustada: 0,
                fitness: 0,
                numVariables,
                coeficientes: beta,
                procedimiento: "La variable objetivo tiene varianza cero."
            };
        }
        
        // Calcular R² = SSR/SST
        const r2 = Math.max(0, Math.min(1, SSR / SST));
        
        // Calcular R² ajustada
        const n = y.length;
        const p = numVariables;
        let r2Ajustada = 0;
        
        if (n > p + 1) {
            r2Ajustada = 1 - ((1 - r2) * (n - 1)) / (n - p - 1);
            r2Ajustada = Math.max(0, Math.min(1, r2Ajustada));
        }
        
        // Calcular fitness
        const minR2 = parseFloat(minR2Input.value);
        const maxR2 = parseFloat(maxR2Input.value);
        
        let fitness = 0;
        if (r2Ajustada >= minR2 && r2Ajustada <= maxR2) {
            fitness = r2Ajustada;
        }
        
        // Crear tabla con datos y cálculos intermedios
        let tablaCalculo = `
        <div class="procedimiento-container">
            <h6>Datos del modelo:</h6>
            <table class="table table-sm table-bordered">
                <tr><td>Número de observaciones (n)</td><td>${n}</td></tr>
                <tr><td>Número de predictores (p)</td><td>${p}</td></tr>
                <tr><td>Variables seleccionadas</td><td>${getSelectedVariables(genotipo).join(', ')}</td></tr>
            </table>
            
            <h6 class="mt-3">Componentes del cálculo:</h6>
            <table class="table table-sm table-bordered">
                <tr><td>Media de Y (Ȳ)</td><td>${yMean.toFixed(4)}</td></tr>
                <tr><td>SSR (Suma de cuadrados de la regresión)</td><td>${SSR.toFixed(4)}</td></tr>
                <tr><td>SST (Suma total de cuadrados)</td><td>${SST.toFixed(4)}</td></tr>
                <tr><td>SSE (Suma de cuadrados del error)</td><td>${SSE.toFixed(4)}</td></tr>
            </table>
            
            <h6 class="mt-3">Cálculo de R²:</h6>
            <table class="table table-sm table-bordered">
                <tr><td>Fórmula</td><td>R² = SSR/SST</td></tr>
                <tr><td>Sustitución</td><td>R² = ${SSR.toFixed(4)} / ${SST.toFixed(4)}</td></tr>
                <tr><td>Resultado</td><td>${r2.toFixed(4)}</td></tr>
            </table>
            
            <h6 class="mt-3">Cálculo de R² ajustada:</h6>
            <table class="table table-sm table-bordered">
                <tr><td>Fórmula</td><td>R²<sub>adj</sub> = 1 - [(1 - R²)(n - 1)/(n - p - 1)]</td></tr>
                <tr><td>Sustitución</td><td>1 - [(1 - ${r2.toFixed(4)})(${n} - 1)/(${n} - ${p} - 1)]</td></tr>
                <tr><td>Resultado</td><td>${r2Ajustada.toFixed(4)}</td></tr>
            </table>
            
            <div class="alert alert-info mt-3">
                <strong>Nota:</strong> R² representa la proporción de la varianza en la variable dependiente 
                que es predecible a partir de las variables independientes seleccionadas. 
                R² ajustada penaliza la adición de predictores que no mejoran el modelo.
            </div>
        </div>`;
        
        return {
            r2,
            r2Ajustada,
            fitness,
            numVariables,
            coeficientes: beta,
            procedimiento: tablaCalculo
        };
        
    } catch (error) {
        console.error("Error en cálculo de regresión:", error);
        return {
            r2: 0,
            r2Ajustada: 0,
            fitness: 0,
            numVariables,
            coeficientes: Array(numVariables + 1).fill(0),
            procedimiento: "Error en el cálculo. Por favor verifica tus datos."
        };
    }
}
// Función para calcular los coeficientes de regresión (Beta)
function calculateBeta(X, y) {
    try {
        // Primero intentamos con Simple Statistics si está disponible
        const result = ss.linearRegression(X, y);
        const coeficientes = [result.b];
        result.m.forEach(m => coeficientes.push(m));
        return coeficientes;
    } catch (e) {
        // Si falla, usamos una implementación más simple
        // Matriz transpuesta de X
        const XT = transposeMatrix(X);
        
        // Multiplicación de matrices: X^T * X
        const XTX = multiplyMatrices(XT, X);
        
        // Invertir (X^T * X)
        const XTX_inv = invertMatrix(XTX);
        
        // Multiplicación: X^T * y
        const XTy = [];
        for (let i = 0; i < XT.length; i++) {
            let sum = 0;
            for (let j = 0; j < XT[i].length; j++) {
                sum += XT[i][j] * y[j];
            }
            XTy.push(sum);
        }
        
        // Multiplicación final: (X^T * X)^-1 * X^T * y
        const beta = [];
        for (let i = 0; i < XTX_inv.length; i++) {
            let sum = 0;
            for (let j = 0; j < XTX_inv[i].length; j++) {
                sum += XTX_inv[i][j] * XTy[j];
            }
            beta.push(sum);
        }
        
        return beta;
    }
}

// Función para transponer matrices
function transposeMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const result = Array(cols).fill().map(() => Array(rows).fill(0));
    
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            result[j][i] = matrix[i][j];
        }
    }
    
    return result;
}

// Función para multiplicar matrices
function multiplyMatrices(a, b) {
    const aRows = a.length;
    const aCols = a[0].length;
    const bCols = b[0].length;
    const result = Array(aRows).fill().map(() => Array(bCols).fill(0));
    
    for (let i = 0; i < aRows; i++) {
        for (let j = 0; j < bCols; j++) {
            for (let k = 0; k < aCols; k++) {
                result[i][j] += a[i][k] * b[k][j];
            }
        }
    }
    
    return result;
}

// Función simplificada para invertir matrices (adecuada para matrices pequeñas)
function invertMatrix(matrix) {
    // Para matrices 1x1
    if (matrix.length === 1) {
        return [[1 / matrix[0][0]]];
    }
    
    // Para matrices más grandes, usamos un método simple de regresión
    const n = matrix.length;
    const identity = Array(n).fill().map((_, i) => 
        Array(n).fill().map((_, j) => i === j ? 1 : 0)
    );
    
    const augmented = matrix.map((row, i) => [...row, ...identity[i]]);
    
    // Eliminación de Gauss-Jordan
    for (let i = 0; i < n; i++) {
        // Hacer el elemento diagonal 1
        const diag = augmented[i][i];
        if (Math.abs(diag) < 1e-10) {
            throw new Error("Matriz singular, no se puede invertir");
        }
        
        for (let j = 0; j < 2 * n; j++) {
            augmented[i][j] /= diag;
        }
        
        // Hacer ceros en la columna i excepto en la fila i
        for (let k = 0; k < n; k++) {
            if (k !== i) {
                const factor = augmented[k][i];
                for (let j = 0; j < 2 * n; j++) {
                    augmented[k][j] -= factor * augmented[i][j];
                }
            }
        }
    }
    
    // Extraer la matriz inversa de la matriz aumentada
    return augmented.map(row => row.slice(n));
}

    // Obtener nombres de variables seleccionadas
    function getSelectedVariables(genotipo) {
        return predictorIndices
            .filter((_, i) => genotipo[i] === 1)
            .map(idx => headers[idx]);
    }
    
    // Mostrar población para problema de regresión
    function mostrarPoblacionRegresion(poblacion, elementoTabla) {
        elementoTabla.innerHTML = '';
        
        poblacion.forEach((individuo, indice) => {
            const fila = document.createElement('tr');
            
            const celdaIndice = document.createElement('td');
            celdaIndice.textContent = indice + 1;
            
            const celdaGenotipo = document.createElement('td');
            celdaGenotipo.textContent = individuo.genotipo.join('');
            
            const celdaVariables = document.createElement('td');
            if (individuo.variablesSeleccionadas.length > 0) {
                celdaVariables.textContent = individuo.variablesSeleccionadas.join(', ');
            } else {
                celdaVariables.innerHTML = '<span class="text-danger">Ninguna seleccionada</span>';
            }
            
            const celdaR2 = document.createElement('td');
            celdaR2.textContent = individuo.r2.toFixed(4);
            
            const celdaR2Ajustada = document.createElement('td');
            celdaR2Ajustada.textContent = individuo.r2Ajustada.toFixed(4);
            
            const celdaFitness = document.createElement('td');
            if (individuo.fitness > 0) {
                celdaFitness.textContent = individuo.fitness.toFixed(4);
            } else {
                celdaFitness.innerHTML = '<i class="fas fa-times-circle text-danger"></i> 0';
            }
            
            fila.appendChild(celdaIndice);
            fila.appendChild(celdaGenotipo);
            fila.appendChild(celdaVariables);
            fila.appendChild(celdaR2);
            fila.appendChild(celdaR2Ajustada);
            fila.appendChild(celdaFitness);
            
            if (individuo.fitness === 0) {
                fila.classList.add('individuo-invalido');
            }
            
            elementoTabla.appendChild(fila);
        });
    }
    
    // Mostrar población mutada para problema de regresión
    function mostrarPoblacionMutadaRegresion(poblacion, elementoTabla) {
        elementoTabla.innerHTML = '';
        
        poblacion.forEach((individuo, indice) => {
            const fila = document.createElement('tr');
            
            const celdaIndice = document.createElement('td');
            celdaIndice.textContent = indice + 1;
            
            const celdaGenotipo = document.createElement('td');
            celdaGenotipo.textContent = individuo.genotipo.join('');
            
            const celdaVariables = document.createElement('td');
            if (individuo.variablesSeleccionadas.length > 0) {
                celdaVariables.textContent = individuo.variablesSeleccionadas.join(', ');
            } else {
                celdaVariables.innerHTML = '<span class="text-danger">Ninguna seleccionada</span>';
            }
            
            const celdaR2 = document.createElement('td');
            celdaR2.textContent = individuo.r2.toFixed(4);
            
            const celdaR2Ajustada = document.createElement('td');
            celdaR2Ajustada.textContent = individuo.r2Ajustada.toFixed(4);
            
            const celdaFitness = document.createElement('td');
            if (individuo.fitness > 0) {
                celdaFitness.textContent = individuo.fitness.toFixed(4);
            } else {
                celdaFitness.innerHTML = '<i class="fas fa-times-circle text-danger"></i> 0';
            }
            
            const celdaMutado = document.createElement('td');
            celdaMutado.innerHTML = individuo.fueMutado ? 
                '<i class="fas fa-check-circle text-success"></i>' : 
                '<i class="fas fa-times-circle text-danger"></i>';
            
            fila.appendChild(celdaIndice);
            fila.appendChild(celdaGenotipo);
            fila.appendChild(celdaVariables);
            fila.appendChild(celdaR2);
            fila.appendChild(celdaR2Ajustada);
            fila.appendChild(celdaFitness);
            fila.appendChild(celdaMutado);
            
            if (individuo.fitness === 0) {
                fila.classList.add('individuo-invalido');
            }
            
            elementoTabla.appendChild(fila);
        });
    }
    
    // Selección por torneo
    selectionBtn.addEventListener('click', function() {
        selectionBtn.disabled = true;
        selectionSpinner.style.display = 'block';
        
        const datosPoblacion = sessionStorage.getItem('poblacion');
        if (!datosPoblacion) {
            alert('No hay población disponible. Por favor inicialice la población primero.');
            selectionSpinner.style.display = 'none';
            selectionBtn.disabled = false;
            return;
        }
        
        const poblacion = JSON.parse(datosPoblacion);
        
        setTimeout(() => {
            try {
                const individuosSeleccionados = seleccionPorTorneo(poblacion);
                sessionStorage.setItem('poblacionSeleccionada', JSON.stringify(individuosSeleccionados));
                mostrarPoblacionRegresion(individuosSeleccionados, selectionTable);
                selectionResult.style.display = 'block';
                crossoverBtn.disabled = false;
                selectionSpinner.style.display = 'none';
                selectionBtn.disabled = false;
            } catch (error) {
                console.error('Error durante la selección por torneo:', error);
                alert('Ocurrió un error durante la selección por torneo: ' + error.message);
                selectionSpinner.style.display = 'none';
                selectionBtn.disabled = false;
            }
        }, 1000);
    });
    
    // Función de selección por torneo
    function seleccionPorTorneo(poblacion) {
        const individuosSeleccionados = [];
        const resultadosTorneo = [];
        const individuosDisponibles = [...poblacion];
        
        for (let i = 0; i < poblacion.length; i++) {
            const indice1 = Math.floor(Math.random() * individuosDisponibles.length);
            const individuo1 = individuosDisponibles[indice1];
            individuosDisponibles.splice(indice1, 1);
            
            const indice2 = Math.floor(Math.random() * individuosDisponibles.length);
            const individuo2 = individuosDisponibles[indice2];
            individuosDisponibles.splice(indice1, 0, individuo1);
            
            let ganador;
            if (individuo1.fitness > 0 && individuo2.fitness > 0) {
                ganador = individuo1.fitness > individuo2.fitness ? individuo1 : individuo2;
            } else if (individuo1.fitness > 0) {
                ganador = individuo1;
            } else if (individuo2.fitness > 0) {
                ganador = individuo2;
            } else {
                // Si ambos tienen fitness 0, seleccionar el que tenga mayor R² ajustada
                ganador = individuo1.r2Ajustada > individuo2.r2Ajustada ? individuo1 : individuo2;
            }
            
            individuosSeleccionados.push(ganador);
            
            const indiceOriginal1 = poblacion.findIndex(p => 
                JSON.stringify(p.genotipo) === JSON.stringify(individuo1.genotipo));
            const indiceOriginal2 = poblacion.findIndex(p => 
                JSON.stringify(p.genotipo) === JSON.stringify(individuo2.genotipo));
            
            resultadosTorneo.push({
                pareja: [
                    { indice: indiceOriginal1, individuo: individuo1 },
                    { indice: indiceOriginal2, individuo: individuo2 }
                ],
                indiceGanador: ganador === individuo1 ? indiceOriginal1 : indiceOriginal2
            });
        }
        
        mostrarDetallesTorneo(resultadosTorneo);
        return individuosSeleccionados;
    }
    
    // Mostrar detalles del torneo
    function mostrarDetallesTorneo(resultadosTorneo) {
        tournamentPairs.innerHTML = '';
        
        resultadosTorneo.forEach((resultado, indice) => {
            const divTorneo = document.createElement('div');
            divTorneo.classList.add('tournament-pair');
            
            const titulo = document.createElement('h6');
            titulo.innerHTML = `<strong>Torneo ${indice + 1}</strong>`;
            divTorneo.appendChild(titulo);
            
            const tabla = document.createElement('table');
            tabla.classList.add('table', 'table-sm', 'table-bordered');
            
            const encabezado = document.createElement('thead');
            encabezado.innerHTML = `
                <tr>
                    <th>Individuo</th>
                    <th>Variables Seleccionadas</th>
                    <th>R²</th>
                    <th>R² Ajustada</th>
                    <th>Fitness</th>
                    <th>Resultado</th>
                </tr>
            `;
            tabla.appendChild(encabezado);
            
            const cuerpo = document.createElement('tbody');
            resultado.pareja.forEach(entrada => {
                const fila = document.createElement('tr');
                if (entrada.indice === resultado.indiceGanador) {
                    fila.classList.add('resaltar-ganador');
                }
                
                                const variablesSeleccionadas = entrada.individuo.variablesSeleccionadas.length > 0 ?
                    entrada.individuo.variablesSeleccionadas.join(', ') :
                    '<span class="text-danger">Ninguna</span>';
                
                fila.innerHTML = `
                    <td>${entrada.indice + 1}</td>
                    <td>${variablesSeleccionadas}</td>
                    <td>${entrada.individuo.r2.toFixed(4)}</td>
                    <td>${entrada.individuo.r2Ajustada.toFixed(4)}</td>
                    <td>${entrada.individuo.fitness.toFixed(4)}</td>
                    <td>${entrada.indice === resultado.indiceGanador ?
                        '<i class="fas fa-trophy text-warning"></i> Ganador' :
                        ''}</td>
                `;
                cuerpo.appendChild(fila);
            });
            
            tabla.appendChild(cuerpo);
            divTorneo.appendChild(tabla);
            tournamentPairs.appendChild(divTorneo);
        });
    }
    
    // Cruce entre individuos seleccionados
    crossoverBtn.addEventListener('click', function() {
        if (!validarNumeroEnRango(crossoverProbInput, 0.65, 0.80)) {
            alert('Por favor ingrese una probabilidad de cruce válida (entre 0.65 y 0.80).');
            return;
        }
        
        crossoverBtn.disabled = true;
        crossoverSpinner.style.display = 'block';
        
        const datosPoblacionSeleccionada = sessionStorage.getItem('poblacionSeleccionada');
        if (!datosPoblacionSeleccionada) {
            alert('No hay población seleccionada disponible. Por favor realice la selección primero.');
            crossoverSpinner.style.display = 'none';
            crossoverBtn.disabled = false;
            return;
        }
        
        const poblacionSeleccionada = JSON.parse(datosPoblacionSeleccionada);
        const probCruce = parseFloat(crossoverProbInput.value);
        
        setTimeout(() => {
            try {
                const { nuevaPoblacion, resultadosCruce } = realizarCruce(poblacionSeleccionada, probCruce);
                sessionStorage.setItem('nuevaPoblacion', JSON.stringify(nuevaPoblacion));
                mostrarPoblacionRegresion(nuevaPoblacion, crossoverTable);
                mostrarDetallesCruce(resultadosCruce);
                crossoverResult.style.display = 'block';
                mutationBtn.disabled = false;
                crossoverSpinner.style.display = 'none';
                crossoverBtn.disabled = false;
            } catch (error) {
                console.error('Error durante el cruce:', error);
                alert('Ocurrió un error durante el proceso de cruce: ' + error.message);
                crossoverSpinner.style.display = 'none';
                crossoverBtn.disabled = false;
            }
        }, 1000);
    });
    
    // Realizar cruce de dos puntos
    function realizarCruce(poblacionSeleccionada, probCruce) {
        const nuevaPoblacion = [];
        const resultadosCruce = [];
        
        for (let i = 0; i < poblacionSeleccionada.length; i += 2) {
            const padre1 = poblacionSeleccionada[i];
            const padre2 = i + 1 < poblacionSeleccionada.length ? poblacionSeleccionada[i + 1] : { ...poblacionSeleccionada[i] };
            const r = Math.random();
            let descendiente1, descendiente2;
            let cruceRealizado = false;
            let puntoInicio, puntoFin;
            let puntoRegenerado = false;
            let padresIdenticos = JSON.stringify(padre1.genotipo) === JSON.stringify(padre2.genotipo);
            
            if (r <= probCruce && !padresIdenticos) {
                const longitudGenotipo = padre1.genotipo.length;
                puntoInicio = Math.floor(Math.random() * (longitudGenotipo - 2)) + 1;
                do {
                    puntoFin = Math.floor(Math.random() * (longitudGenotipo - 1)) + 1;
                    if (puntoInicio === puntoFin) puntoRegenerado = true;
                } while (puntoInicio === puntoFin);
                
                if (puntoInicio > puntoFin) {
                    [puntoInicio, puntoFin] = [puntoFin, puntoInicio];
                }
                
                const genotipoDescendiente1 = [
                    ...padre1.genotipo.slice(0, puntoInicio),
                    ...padre2.genotipo.slice(puntoInicio, puntoFin),
                    ...padre1.genotipo.slice(puntoFin)
                ];
                
                const genotipoDescendiente2 = [
                    ...padre2.genotipo.slice(0, puntoInicio),
                    ...padre1.genotipo.slice(puntoInicio, puntoFin),
                    ...padre2.genotipo.slice(puntoFin)
                ];
                
                // Verificar que ambos descendientes tengan al menos una variable seleccionada
                if (!genotipoDescendiente1.includes(1)) {
                    const indiceAleatorio = Math.floor(Math.random() * genotipoDescendiente1.length);
                    genotipoDescendiente1[indiceAleatorio] = 1;
                }
                
                if (!genotipoDescendiente2.includes(1)) {
                    const indiceAleatorio = Math.floor(Math.random() * genotipoDescendiente2.length);
                    genotipoDescendiente2[indiceAleatorio] = 1;
                }
                
                const resultado1 = calcularRegresion(genotipoDescendiente1);
                const resultado2 = calcularRegresion(genotipoDescendiente2);
                
                descendiente1 = {
                    genotipo: genotipoDescendiente1,
                    variablesSeleccionadas: getSelectedVariables(genotipoDescendiente1),
                    r2: resultado1.r2,
                    r2Ajustada: resultado1.r2Ajustada,
                    fitness: resultado1.fitness,
                    numVariables: resultado1.numVariables
                };
                
                descendiente2 = {
                    genotipo: genotipoDescendiente2,
                    variablesSeleccionadas: getSelectedVariables(genotipoDescendiente2),
                    r2: resultado2.r2,
                    r2Ajustada: resultado2.r2Ajustada,
                    fitness: resultado2.fitness,
                    numVariables: resultado2.numVariables
                };
                
                cruceRealizado = true;
            } else {
                descendiente1 = { ...padre1 };
                descendiente2 = { ...padre2 };
            }
            
            resultadosCruce.push({
                indicePareja: i/2 + 1,
                valorAleatorio: r,
                probCruce: probCruce,
                cruceRealizado: cruceRealizado,
                punto1: puntoInicio,
                punto2: puntoFin,
                puntoRegenerado: puntoRegenerado,
                padresIdenticos: padresIdenticos,
                padres: [padre1, padre2],
                descendientes: [descendiente1, descendiente2]
            });
            
            nuevaPoblacion.push(descendiente1, descendiente2);
        }
        
        return { nuevaPoblacion, resultadosCruce };
    }
    
    // Mostrar detalles del cruce
    function mostrarDetallesCruce(resultadosCruce) {
        crossoverPairs.innerHTML = '';
        
        resultadosCruce.forEach(resultado => {
            const divPareja = document.createElement('div');
            divPareja.classList.add('crossover-pair', 'mb-4');
            
            const titulo = document.createElement('h6');
            titulo.innerHTML = `<strong>Pareja ${resultado.indicePareja}</strong>`;
            divPareja.appendChild(titulo);
            
            const detalles = document.createElement('div');
            const prob = document.createElement('p');
            prob.innerHTML = `<strong>Valor aleatorio (r):</strong> ${resultado.valorAleatorio.toFixed(4)} | 
                             <strong>Probabilidad de cruce (pc):</strong> ${resultado.probCruce}`;
            detalles.appendChild(prob);
            
            const estado = document.createElement('p');
            if (resultado.cruceRealizado) {
                if (resultado.padresIdenticos) {
                    estado.innerHTML = `<strong>Estado:</strong> <span class="text-info">
                        <i class="fas fa-info-circle"></i> Los padres son idénticos, los hijos son iguales a los padres</span>`;
                } else {
                    estado.innerHTML = `<strong>Estado:</strong> <span class="text-success">
                        <i class="fas fa-check-circle"></i> Cruce realizado</span> (r ≤ pc)`;
                }
                
                const puntos = document.createElement('p');
                puntos.innerHTML = `<strong>Puntos de corte:</strong> [${resultado.punto1}, ${resultado.punto2}]
                    ${resultado.puntoRegenerado ? ' <span class="text-info">(Punto regenerado por coincidencia)</span>' : ''}
                    <span class="badge bg-success">Punto 1</span> <span class="badge bg-danger">Punto 2</span>`;
                detalles.appendChild(puntos);
            } else {
                estado.innerHTML = `<strong>Estado:</strong> <span class="text-danger">
                    <i class="fas fa-times-circle"></i> Cruce no realizado</span> (r > pc)`;
            }
            detalles.appendChild(estado);
            
            const tabla = document.createElement('table');
            tabla.classList.add('table', 'table-sm', 'table-bordered', 'mt-2');
            
            const encabezado = document.createElement('thead');
            encabezado.innerHTML = `
                <tr>
                    <th></th>
                    <th>Genotipo</th>
                    <th>Variables Seleccionadas</th>
                    <th>R²</th>
                    <th>R² Ajustada</th>
                    <th>Fitness</th>
                </tr>
            `;
            tabla.appendChild(encabezado);
            
            const cuerpo = document.createElement('tbody');
            
            // Mostrar padres
            resultado.padres.forEach((padre, idx) => {
                const fila = document.createElement('tr');
                
                let genotipoMostrado = '';
                if (resultado.cruceRealizado) {
                    for (let genIdx = 0; genIdx < padre.genotipo.length; genIdx++) {
                        if (genIdx === resultado.punto1) {
                            genotipoMostrado += ` <span class="badge bg-success">|</span> `;
                        }
                        if (genIdx === resultado.punto2) {
                            genotipoMostrado += ` <span class="badge bg-danger">|</span> `;
                        }
                        genotipoMostrado += padre.genotipo[genIdx] + ' ';
                    }
                } else {
                    genotipoMostrado = padre.genotipo.join(' ');
                }
                
                const variablesSeleccionadas = padre.variablesSeleccionadas.length > 0 ?
                    padre.variablesSeleccionadas.join(', ') :
                    '<span class="text-danger">Ninguna</span>';
                
                fila.innerHTML = `
                    <td><strong>Padre ${idx + 1}</strong></td>
                    <td>${genotipoMostrado}</td>
                    <td>${variablesSeleccionadas}</td>
                    <td>${padre.r2.toFixed(4)}</td>
                    <td>${padre.r2Ajustada.toFixed(4)}</td>
                    <td>${padre.fitness.toFixed(4)}</td>
                `;
                cuerpo.appendChild(fila);
            });
            
            // Mostrar descendientes
            resultado.descendientes.forEach((hijo, idx) => {
                const fila = document.createElement('tr');
                
                let genotipoMostrado = '';
                if (resultado.cruceRealizado) {
                    for (let genIdx = 0; genIdx < hijo.genotipo.length; genIdx++) {
                        if (genIdx === resultado.punto1) {
                            genotipoMostrado += ` <span class="badge bg-success">|</span> `;
                        }
                        if (genIdx === resultado.punto2) {
                            genotipoMostrado += ` <span class="badge bg-danger">|</span> `;
                        }
                        genotipoMostrado += hijo.genotipo[genIdx] + ' ';
                    }
                } else {
                    genotipoMostrado = hijo.genotipo.join(' ');
                }
                
                const variablesSeleccionadas = hijo.variablesSeleccionadas.length > 0 ?
                    hijo.variablesSeleccionadas.join(', ') :
                    '<span class="text-danger">Ninguna</span>';
                
                fila.innerHTML = `
                    <td><strong>Hijo ${idx + 1}</strong></td>
                    <td>${genotipoMostrado}</td>
                    <td>${variablesSeleccionadas}</td>
                    <td>${hijo.r2.toFixed(4)}</td>
                    <td>${hijo.r2Ajustada.toFixed(4)}</td>
                    <td>${hijo.fitness.toFixed(4)}</td>
                `;
                cuerpo.appendChild(fila);
            });
            
            tabla.appendChild(cuerpo);
            detalles.appendChild(tabla);
            divPareja.appendChild(detalles);
            crossoverPairs.appendChild(divPareja);
        });
    }
    
    // Mutación de individuos
    mutationBtn.addEventListener('click', function() {
        if (!validarNumeroEnRango(mutationProbInput, 0, 0.05)) {
            alert('Por favor ingrese una probabilidad de mutación válida (entre 0 y 0.05).');
            return;
        }
        
        mutationBtn.disabled = true;
        mutationSpinner.style.display = 'block';
        
        const datosNuevaPoblacion = sessionStorage.getItem('nuevaPoblacion');
        if (!datosNuevaPoblacion) {
            alert('No hay población disponible. Por favor realice el cruce primero.');
            mutationSpinner.style.display = 'none';
            mutationBtn.disabled = false;
            return;
        }
        
        const poblacion = JSON.parse(datosNuevaPoblacion);
        const probMutacion = parseFloat(mutationProbInput.value);
        
        setTimeout(() => {
            try {
                const { poblacionMutada, registrosMutacion } = realizarMutacion(poblacion, probMutacion);
                sessionStorage.setItem('poblacionMutada', JSON.stringify(poblacionMutada));
                sessionStorage.setItem('registrosMutacion', JSON.stringify(registrosMutacion));
                mostrarPoblacionMutadaRegresion(poblacionMutada, mutationTable);
                mostrarDetallesMutacion(poblacionMutada, probMutacion, registrosMutacion);
                mutationResult.style.display = 'block';
                newGenBtn.disabled = false;
                mutationSpinner.style.display = 'none';
                mutationBtn.disabled = false;
            } catch (error) {
                console.error('Error durante la mutación:', error);
                alert('Ocurrió un error durante el proceso de mutación: ' + error.message);
                mutationSpinner.style.display = 'none';
                mutationBtn.disabled = false;
            }
        }, 1000);
    });
    
    // Realizar mutación bit-flip
    function realizarMutacion(poblacion, probMutacion) {
        const poblacionMutada = [];
        const registrosMutacion = [];
        
        poblacion.forEach(individuo => {
            const genotipoMutado = [...individuo.genotipo];
            let fueMutado = false;
            const registrosBits = [];
            
            for (let i = 0; i < genotipoMutado.length; i++) {
                const r = Math.random();
                const bitMutado = r <= probMutacion;
                
                registrosBits.push({
                    indice: i,
                    valorOriginal: individuo.genotipo[i],
                    r: r,
                    umbral: probMutacion,
                    mutado: bitMutado
                });
                
                if (bitMutado) {
                    genotipoMutado[i] = genotipoMutado[i] === 0 ? 1 : 0;
                    fueMutado = true;
                }
            }
            
            // Asegurar que hay al menos una variable seleccionada
            if (!genotipoMutado.includes(1)) {
                const indiceAleatorio = Math.floor(Math.random() * genotipoMutado.length);
                genotipoMutado[indiceAleatorio] = 1;
                registrosBits[indiceAleatorio].mutado = true;
                registrosBits[indiceAleatorio].valorOriginal = 0;
                fueMutado = true;
            }
            
            const resultado = calcularRegresion(genotipoMutado);
            
            const individuoMutado = {
                genotipo: genotipoMutado,
                variablesSeleccionadas: getSelectedVariables(genotipoMutado),
                r2: resultado.r2,
                r2Ajustada: resultado.r2Ajustada,
                fitness: resultado.fitness,
                numVariables: resultado.numVariables,
                fueMutado: fueMutado,
                genotipoOriginal: [...individuo.genotipo]
            };
            
            poblacionMutada.push(individuoMutado);
            registrosMutacion.push(registrosBits);
        });
        
        return { poblacionMutada, registrosMutacion };
    }
    
    // Mostrar detalles de la mutación
    function mostrarDetallesMutacion(poblacionMutada, probMutacion, registrosMutacion) {
        mutationPairs.innerHTML = '';
        
        poblacionMutada.forEach((individuo, indice) => {
            const divPareja = document.createElement('div');
            divPareja.classList.add('mutation-pair', 'mb-4');
            
            const titulo = document.createElement('h6');
            titulo.innerHTML = `<strong>Individuo ${indice + 1}</strong>`;
            if (individuo.fueMutado) {
                titulo.innerHTML += ' <span class="badge bg-warning">Mutado</span>';
            }
            divPareja.appendChild(titulo);
            
            const detalles = document.createElement('div');
            const prob = document.createElement('p');
            prob.innerHTML = `<strong>Probabilidad de mutación (pm):</strong> ${probMutacion.toFixed(4)}`;
            detalles.appendChild(prob);
            
            const genotipos = document.createElement('div');
            genotipos.classList.add('row', 'mb-3');
            
            const genotipoOriginal = document.createElement('div');
            genotipoOriginal.classList.add('col-md-6');
            genotipoOriginal.innerHTML = `<strong>Genotipo Original:</strong><br>`;
            const codigoOriginal = document.createElement('code');
            genotipoOriginal.appendChild(codigoOriginal);
            
            const genotipoMutado = document.createElement('div');
            genotipoMutado.classList.add('col-md-6');
            genotipoMutado.innerHTML = `<strong>Genotipo Mutado:</strong><br>`;
            const codigoMutado = document.createElement('code');
            genotipoMutado.appendChild(codigoMutado);
            
            individuo.genotipoOriginal.forEach((bit, idx) => {
                const fueMutado = individuo.genotipo[idx] !== bit;
                
                const spanOriginal = document.createElement('span');
                spanOriginal.textContent = bit;
                if (fueMutado) spanOriginal.classList.add('bit-mutated');
                codigoOriginal.appendChild(spanOriginal);
                codigoOriginal.appendChild(document.createTextNode(' '));
                
                const spanMutado = document.createElement('span');
                spanMutado.textContent = individuo.genotipo[idx];
                if (fueMutado) spanMutado.classList.add('bit-mutated');
                codigoMutado.appendChild(spanMutado);
                codigoMutado.appendChild(document.createTextNode(' '));
            });
            
            genotipos.appendChild(genotipoOriginal);
            genotipos.appendChild(genotipoMutado);
            detalles.appendChild(genotipos);
            
            if (registrosMutacion && registrosMutacion[indice]) {
                const mutacionesSi = registrosMutacion[indice].filter(reg => reg.mutado);
                
                if (mutacionesSi.length > 0) {
                    const tablaBits = document.createElement('div');
                    tablaBits.innerHTML = `<strong>Bits Mutados:</strong>`;
                    
                    const tabla = document.createElement('table');
                    tabla.classList.add('table', 'table-sm', 'table-bordered', 'mt-2');
                    
                    const encabezado = document.createElement('thead');
                    encabezado.innerHTML = `
                        <tr>
                            <th>Bit</th>
                            <th>Variable</th>
                            <th>Valor Original</th>
                            <th>Valor r</th>
                            <th>Umbral</th>
                            <th>Nuevo Valor</th>
                        </tr>
                    `;
                    tabla.appendChild(encabezado);
                    
                    const cuerpo = document.createElement('tbody');
                    
                    mutacionesSi.forEach(registro => {
                        const variableNombre = predictorIndices[registro.indice] !== undefined ? 
                            headers[predictorIndices[registro.indice]] : 'Desconocida';
                        
                        const fila = document.createElement('tr');
                        fila.classList.add('table-warning');
                        fila.innerHTML = `
                            <td>${registro.indice + 1}</td>
                            <td>${variableNombre}</td>
                            <td>${registro.valorOriginal}</td>
                            <td>${registro.r.toFixed(4)}</td>
                            <td>${registro.umbral.toFixed(4)}</td>
                            <td>${registro.valorOriginal === 0 ? 1 : 0}</td>
                        `;
                        cuerpo.appendChild(fila);
                    });
                    
                    tabla.appendChild(cuerpo);
                    tablaBits.appendChild(tabla);
                    detalles.appendChild(tablaBits);
                } else {
                    const sinMutacion = document.createElement('p');
                    sinMutacion.classList.add('alert', 'alert-info', 'mt-3');
                    sinMutacion.innerHTML = `<i class="fas fa-info-circle"></i> Ningún bit fue mutado en este individuo.`;
                    detalles.appendChild(sinMutacion);
                }
            }
            
            divPareja.appendChild(detalles);
            mutationPairs.appendChild(divPareja);
        });
    }
    
    // Nueva generación
    newGenBtn.addEventListener('click', function() {
        newGenBtn.disabled = true;
        newGenSpinner.style.display = 'block';
        
        const datosPoblacionMutada = sessionStorage.getItem('poblacionMutada');
        if (!datosPoblacionMutada) {
            alert('No hay población mutada disponible. Por favor realice la mutación primero.');
            newGenSpinner.style.display = 'none';
            newGenBtn.disabled = false;
            return;
        }
        
        const poblacionMutada = JSON.parse(datosPoblacionMutada);
        
        setTimeout(() => {
            try {
                // Guardar la población mutada como nueva población actual
                sessionStorage.setItem('poblacion', JSON.stringify(poblacionMutada));
                
                // Encontrar mejor individuo
                const mejorIndividuo = encontrarMejorIndividuo(poblacionMutada);
                const indiceMejor = mejorIndividuo ? poblacionMutada.findIndex(ind => 
                    JSON.stringify(ind.genotipo) === JSON.stringify(mejorIndividuo.genotipo)) : -1;
                
                // Actualizar historial de mejores individuos
                const listaMejoresGeneraciones = JSON.parse(sessionStorage.getItem('listaMejoresGeneraciones') || '[]');
                const generacionActual = listaMejoresGeneraciones.length + 1;
                
                if (mejorIndividuo) {
                    sessionStorage.setItem('mejorIndividuo', JSON.stringify({
                        individuo: mejorIndividuo,
                        indice: indiceMejor
                    }));
                    
                    listaMejoresGeneraciones.push({
                        generacion: generacionActual,
                        indice: indiceMejor,
                        individuo: mejorIndividuo
                    });
                    
                    sessionStorage.setItem('listaMejoresGeneraciones', JSON.stringify(listaMejoresGeneraciones));
                }
                
                // Mostrar la nueva generación y el mejor individuo
                mostrarPoblacionRegresion(poblacionMutada, newGenTable);
                mostrarPoblacionRegresion(poblacionMutada, initializeTable);
                mostrarMejorIndividuoRegresion(mejorIndividuo, indiceMejor);
                renderizarHistorialMejoresGeneraciones();
                
                // Actualizar interfaz
                newGenResult.style.display = 'block';
                initializeResult.style.display = 'block';
                initializeBtn.disabled = true;
                selectionBtn.disabled = false;
                crossoverBtn.disabled = true;
                mutationBtn.disabled = true;
                newGenBtn.disabled = true;
                newGenSpinner.style.display = 'none';
                
            } catch (error) {
                console.error('Error al formar nueva generación:', error);
                alert('Ocurrió un error durante la formación de la nueva generación: ' + error.message);
                newGenSpinner.style.display = 'none';
                newGenBtn.disabled = false;
            }
        }, 1000);
    });
    
    // Encontrar el mejor individuo
    function encontrarMejorIndividuo(poblacion) {
        return poblacion.reduce((mejor, actual) => {
            if (!mejor || actual.fitness > mejor.fitness) {
                return actual;
            }
            return mejor;
        }, null);
    }
    
function mostrarMejorIndividuoRegresion(individuo, indice) {
    const detallesMejorIndividuo = document.getElementById('bestIndividualDetails');
    
    if (!individuo || individuo.fitness === 0) {
        detallesMejorIndividuo.innerHTML = `
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle me-2"></i>
                No se encontró ningún individuo con fitness válido.
            </div>
        `;
        return;
    }
    
    const variablesSeleccionadas = individuo.variablesSeleccionadas.length > 0 ? 
        individuo.variablesSeleccionadas.join(', ') : 
        '<span class="text-danger">Ninguna variable seleccionada</span>';
    
    let ecuacionHtml = "";
    if (individuo.coeficientes && individuo.coeficientes.length > 0 && individuo.variablesSeleccionadas.length > 0) {
        let ecuacionRegresion = "Y = " + individuo.coeficientes[0].toFixed(4);
        for (let i = 0; i < individuo.variablesSeleccionadas.length; i++) {
            const coef = individuo.coeficientes[i + 1];
            const signo = coef >= 0 ? '+' : '';
            ecuacionRegresion += ` ${signo} ${coef.toFixed(4)} × ${individuo.variablesSeleccionadas[i]}`;
        }
        
        ecuacionHtml = `
            <div class="mt-3">
                <h6><i class="fas fa-calculator me-2"></i>Modelo de Regresión:</h6>
                <div class="bg-light p-3 rounded mb-3">
                    <code>${ecuacionRegresion}</code>
                </div>
            </div>
        `;
    }
    
    let procedimientoHtml = "";
    if (individuo.procedimiento && individuo.procedimiento !== 'No hay detalles disponibles.') {
        procedimientoHtml = `
            <div class="mt-4">
                <h6><i class="fas fa-table me-2"></i>Procedimiento de Cálculo:</h6>
                ${individuo.procedimiento}
            </div>
        `;
    }
    
    detallesMejorIndividuo.innerHTML = `
        <div class="table-responsive">
            <table class="table table-bordered">
                <thead>
                    <tr>
                        <th>Índice</th>
                        <th>Variables Seleccionadas</th>
                        <th>R²</th>
                        <th>R² Ajustada</th>
                        <th>Fitness</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>${indice + 1}</td>
                        <td>${variablesSeleccionadas}</td>
                        <td>${individuo.r2.toFixed(4)}</td>
                        <td>${individuo.r2Ajustada.toFixed(4)}</td>
                        <td>${individuo.fitness.toFixed(4)}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        
        ${ecuacionHtml}
        ${procedimientoHtml}
    `;
}
    // Renderizar historial de mejores generaciones
    function renderizarHistorialMejoresGeneraciones() {
        const tablaMejoresGeneraciones = document.getElementById('bestGenerationTable');
        const listaMejoresGeneraciones = JSON.parse(sessionStorage.getItem('listaMejoresGeneraciones') || '[]');
        
        tablaMejoresGeneraciones.innerHTML = '';
        
        listaMejoresGeneraciones.forEach(entrada => {
            const fila = document.createElement('tr');
            
            const variablesSeleccionadas = entrada.individuo.variablesSeleccionadas.length > 0 ? 
                entrada.individuo.variablesSeleccionadas.join(', ') : 
                '<span class="text-danger">Ninguna variable seleccionada</span>';
            
            fila.innerHTML = `
                <td>${entrada.generacion}</td>
                <td>${variablesSeleccionadas}</td>
                <td>${entrada.individuo.r2.toFixed(4)}</td>
                <td>${entrada.individuo.r2Ajustada.toFixed(4)}</td>
                <td>${entrada.individuo.fitness.toFixed(4)}</td>
            `;
            
            tablaMejoresGeneraciones.appendChild(fila);
        });
        
        // Mostrar el mejor de todo el historial
        mostrarMejorHistorialGlobal();
    }
    
    // Mostrar el mejor del historial global
    function mostrarMejorHistorialGlobal() {
        const listaMejoresGeneraciones = JSON.parse(sessionStorage.getItem('listaMejoresGeneraciones') || '[]');
        const mejorHistorialGlobal = document.getElementById('historyOverallBest');
        const bestModelDetails = document.getElementById('bestModelDetails');
        
        if (listaMejoresGeneraciones.length === 0) {
            mejorHistorialGlobal.style.display = 'none';
            return;
        }
        
                const mejorGlobal = listaMejoresGeneraciones.reduce((mejor, actual) => {
            if (!mejor || actual.individuo.fitness > mejor.individuo.fitness) {
                return actual;
            }
            return mejor;
        }, null);
        
        if (!mejorGlobal || mejorGlobal.individuo.fitness === 0) {
            mejorHistorialGlobal.style.display = 'none';
            return;
        }
        
        const variablesSeleccionadas = mejorGlobal.individuo.variablesSeleccionadas.length > 0 ? 
            mejorGlobal.individuo.variablesSeleccionadas.join(', ') : 
            '<span class="text-danger">Ninguna variable seleccionada</span>';
        
        bestModelDetails.innerHTML = `
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Generación</th>
                            <th>Variables Seleccionadas</th>
                            <th>R²</th>
                            <th>R² Ajustada</th>
                            <th>Fitness</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>${mejorGlobal.generacion}</td>
                            <td>${variablesSeleccionadas}</td>
                            <td>${mejorGlobal.individuo.r2.toFixed(4)}</td>
                            <td>${mejorGlobal.individuo.r2Ajustada.toFixed(4)}</td>
                            <td>${mejorGlobal.individuo.fitness.toFixed(4)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
        
        mejorHistorialGlobal.style.display = 'block';
    }
    
    // Ejecución automática
    autoRunBtn.addEventListener('click', function() {
        if (!validarTodosLosParametros()) {
            alert('Por favor corrija los errores en los parámetros antes de continuar.');
            return;
        }
        
        const numGeneraciones = parseInt(numGenerationsInput.value);
        
        if (predictorIndices.length === 0) {
            alert('No hay variables predictoras disponibles. Por favor cargue datos primero.');
            return;
        }
        
        sessionStorage.setItem('historialMejoresIndividuos', JSON.stringify([]));
        bestIndividualsTable.innerHTML = '';
        
        autoRunBtn.disabled = true;
        autoRunSpinner.style.display = 'block';
        autoRunResult.style.display = 'block';
        
        currentRunCount.textContent = '0';
        totalRunCount.textContent = numGeneraciones;
        
        // Limpiar historial previo
        sessionStorage.setItem('listaMejoresGeneraciones', JSON.stringify([]));
        
        // Iniciar ejecución automática
        ejecutarAutomaticamente(numGeneraciones);
    });
    
    async function ejecutarAutomaticamente(numGeneraciones) {
        try {
            // Inicializar población
            let poblacion = generarPoblacionInicial();
            sessionStorage.setItem('poblacion', JSON.stringify(poblacion));
            
            for (let i = 0; i < numGeneraciones; i++) {
                currentRunCount.textContent = i + 1;
                
                // Selección
                const individuosSeleccionados = seleccionPorTorneo(poblacion);
                sessionStorage.setItem('poblacionSeleccionada', JSON.stringify(individuosSeleccionados));
                
                // Cruce
                const probCruce = parseFloat(crossoverProbInput.value);
                const { nuevaPoblacion } = realizarCruce(individuosSeleccionados, probCruce);
                sessionStorage.setItem('nuevaPoblacion', JSON.stringify(nuevaPoblacion));
                
                // Mutación
                const probMutacion = parseFloat(mutationProbInput.value);
                const { poblacionMutada } = realizarMutacion(nuevaPoblacion, probMutacion);
                sessionStorage.setItem('poblacionMutada', JSON.stringify(poblacionMutada));
                
                // Nueva generación
                poblacion = poblacionMutada;
                sessionStorage.setItem('poblacion', JSON.stringify(poblacion));
                
                // Actualizar mejores individuos
                const mejorIndividuo = encontrarMejorIndividuo(poblacion);
                const indiceMejor = mejorIndividuo ? poblacion.findIndex(ind => 
                    JSON.stringify(ind.genotipo) === JSON.stringify(mejorIndividuo.genotipo)) : -1;
                
                // Actualizar historial
                if (mejorIndividuo) {
                    actualizarHistorialMejoresIndividuos(i + 1, indiceMejor, mejorIndividuo);
                    
                    // Actualizar listaMejoresGeneraciones para consistencia
                    const listaMejoresGeneraciones = JSON.parse(sessionStorage.getItem('listaMejoresGeneraciones') || '[]');
                    listaMejoresGeneraciones.push({
                        generacion: i + 1,
                        indice: indiceMejor,
                        individuo: mejorIndividuo
                    });
                    sessionStorage.setItem('listaMejoresGeneraciones', JSON.stringify(listaMejoresGeneraciones));
                }
                
                // Pequeña pausa para actualizar la UI
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            
            // Mostrar mejor individuo global
            mostrarMejorIndividuoGlobal();
            
            autoRunBtn.disabled = false;
            autoRunSpinner.style.display = 'none';
            
        } catch (error) {
            console.error('Error en ejecución automática:', error);
            alert('Ocurrió un error durante la ejecución automática: ' + error.message);
            autoRunBtn.disabled = false;
            autoRunSpinner.style.display = 'none';
        }
    }
    
    function actualizarHistorialMejoresIndividuos(generacion, indice, individuo) {
        const datosHistorial = sessionStorage.getItem('historialMejoresIndividuos');
        const historial = datosHistorial ? JSON.parse(datosHistorial) : [];
        
        historial.push({
            generacion: generacion,
            indice: indice,
            individuo: individuo
        });
        
        sessionStorage.setItem('historialMejoresIndividuos', JSON.stringify(historial));
        
        const variablesSeleccionadas = individuo.variablesSeleccionadas.length > 0 ? 
            individuo.variablesSeleccionadas.join(', ') : 
            '<span class="text-danger">Ninguna</span>';
        
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${generacion}</td>
            <td>${variablesSeleccionadas}</td>
            <td>${individuo.r2.toFixed(4)}</td>
            <td>${individuo.r2Ajustada.toFixed(4)}</td>
            <td>${individuo.fitness.toFixed(4)}</td>
        `;
        
        bestIndividualsTable.appendChild(fila);
    }
    
    function mostrarMejorIndividuoGlobal() {
        const datosHistorial = sessionStorage.getItem('historialMejoresIndividuos');
        if (!datosHistorial) return;
        
        const historial = JSON.parse(datosHistorial);
        if (historial.length === 0) return;
        
        const mejorGlobal = historial.reduce((mejor, actual) => {
            if (!mejor || actual.individuo.fitness > mejor.individuo.fitness) {
                return actual;
            }
            return mejor;
        }, null);
        
        if (!mejorGlobal || mejorGlobal.individuo.fitness === 0) return;
        
        const variablesSeleccionadas = mejorGlobal.individuo.variablesSeleccionadas.length > 0 ? 
            mejorGlobal.individuo.variablesSeleccionadas.join(', ') : 
            '<span class="text-danger">Ninguna variable seleccionada</span>';
        
        autoRunBestModel.style.display = 'block';
        autoRunBestModelDetails.innerHTML = `
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Generación</th>
                            <th>Variables Seleccionadas</th>
                            <th>R²</th>
                            <th>R² Ajustada</th>
                            <th>Fitness</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>${mejorGlobal.generacion}</td>
                            <td>${variablesSeleccionadas}</td>
                            <td>${mejorGlobal.individuo.r2.toFixed(4)}</td>
                            <td>${mejorGlobal.individuo.r2Ajustada.toFixed(4)}</td>
                            <td>${mejorGlobal.individuo.fitness.toFixed(4)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="mt-3">
                <h6><i class="fas fa-info-circle me-2"></i>Interpretación del Modelo:</h6>
                <p>La selección óptima de variables incluye: <strong>${variablesSeleccionadas}</strong></p>
                <p>Con estas variables, el modelo logra un R² de ${mejorGlobal.individuo.r2.toFixed(4)} y un R² ajustado de ${mejorGlobal.individuo.r2Ajustada.toFixed(4)}, 
                   lo que indica que explica aproximadamente el ${(mejorGlobal.individuo.r2 * 100).toFixed(2)}% de la variabilidad en la variable objetivo.</p>
            </div>
        `;
    }

    // Añadir estilos CSS dinámicamente para elementos específicos
    const style = document.createElement('style');
    style.textContent = `
        .bit-mutated {
            background-color: #ffc107;
            padding: 2px 5px;
            border-radius: 3px;
            font-weight: bold;
        }
        
        .resaltar-ganador {
            background-color: rgba(40, 167, 69, 0.15) !important;
        }
        
        .tournament-pair, .crossover-pair, .mutation-pair {
            margin-bottom: 1.5rem;
            padding: 1rem;
            border: 1px solid #dee2e6;
            border-radius: 0.25rem;
            background-color: #f8f9fa;
        }
        
        .individuo-invalido {
            background-color: rgba(220, 53, 69, 0.1);
        }
        
        .spinner-container {
            display: none;
            margin-left: 1rem;
        }
        
        code {
            font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
            font-size: 1rem;
            color: #212529;
            background-color: #f8f9fa;
            padding: 0.2rem 0.4rem;
            border-radius: 0.2rem;
            display: inline-block;
            margin-top: 0.5rem;
        }
    `;
    document.head.appendChild(style);
});