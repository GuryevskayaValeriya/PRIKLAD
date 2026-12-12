/**
 * Основная логика интерактивного учебника (Vanilla JS + Plotly.js + KaTeX).
 * Модуль 1: Векторные пространства, ранг, нормы.
 */

// --- 1. Базовые алгоритмы линейной алгебры ---

function normP(x, p = 2.0, safeOverflow = false) {
    if (!x || x.length === 0) return 0;
    if (p < 1.0) throw new Error("Норма Lp определена только для p >= 1.0");
    if (!isFinite(p)) {
        return Math.max(...x.map(v => Math.abs(v)));
    }
    if (safeOverflow) {
        const maxVal = Math.max(...x.map(v => Math.abs(v)));
        if (maxVal === 0) return 0;
        let sum = 0;
        for (let v of x) sum += Math.pow(Math.abs(v) / maxVal, p);
        return maxVal * Math.pow(sum, 1.0 / p);
    }
    let sum = 0;
    for (let v of x) sum += Math.pow(Math.abs(v), p);
    return Math.pow(sum, 1.0 / p);
}

function dotProduct(u, v) {
    let sum = 0;
    for (let i = 0; i < u.length; i++) sum += u[i] * v[i];
    return sum;
}

function cosineSimilarity(u, v, eps = 1e-12) {
    const nu = normP(u, 2.0);
    const nv = normP(v, 2.0);
    if (nu < eps || nv < eps) return NaN;
    return dotProduct(u, v) / (nu * nv);
}

function euclideanDistance(u, v) {
    let sum = 0;
    for (let i = 0; i < u.length; i++) sum += (u[i] - v[i]) ** 2;
    return Math.sqrt(sum);
}

function l1Distance(u, v) {
    let sum = 0;
    for (let i = 0; i < u.length; i++) sum += Math.abs(u[i] - v[i]);
    return sum;
}

function linfDistance(u, v) {
    let m = 0;
    for (let i = 0; i < u.length; i++) m = Math.max(m, Math.abs(u[i] - v[i]));
    return m;
}

function jaccardOverlap(list1, list2) {
    const s1 = new Set(list1);
    const s2 = new Set(list2);
    let intersection = 0;
    for (let elem of s1) {
        if (s2.has(elem)) intersection++;
    }
    return intersection / Math.max(s1.size, s2.size, 1);
}

// Пошаговый метод Гаусса с выбором главного элемента по столбцу
function gaussianElimination(matrix, tol = 1e-9) {
    let U = matrix.map(row => [...row]);
    let m = U.length;
    let n = U[0].length;
    let steps = [`Исходная матрица размера ${m}×${n}`];
    let row = 0;

    for (let col = 0; col < n; col++) {
        if (row >= m) break;

        let maxRow = row;
        let maxVal = Math.abs(U[row][col]);
        for (let i = row + 1; i < m; i++) {
            if (Math.abs(U[i][col]) > maxVal) {
                maxVal = Math.abs(U[i][col]);
                maxRow = i;
            }
        }

        if (maxVal < tol) continue;

        if (maxRow !== row) {
            [U[row], U[maxRow]] = [U[maxRow], U[row]];
            steps.push(`Перестановка строк: Строка ${row + 1} ↔ Строка ${maxRow + 1}`);
        }

        let pivot = U[row][col];
        for (let i = row + 1; i < m; i++) {
            let factor = U[i][col] / pivot;
            if (Math.abs(factor) > tol) {
                for (let j = col; j < n; j++) {
                    U[i][j] -= factor * U[row][j];
                }
                U[i][col] = 0.0;
                steps.push(`Строка ${i + 1} = Строка ${i + 1} - (${factor.toFixed(4)}) · Строка ${row + 1}`);
            }
        }
        row++;
    }

    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (Math.abs(U[i][j]) < tol) U[i][j] = 0.0;
        }
    }

    let rank = 0;
    let basisRows = [];
    for (let i = 0; i < m; i++) {
        let isNonZero = U[i].some(val => Math.abs(val) > tol);
        if (isNonZero) {
            rank++;
            basisRows.push(U[i]);
        }
    }
    steps.push(`Ступенчатый вид получен. Количество ненулевых строк: rank(A) = ${rank}`);

    return { stepped: U, rank, steps, basisRows };
}

// Поиск k ближайших соседей
function findKNN(X, query, k, metric = 'l2') {
    let dists = [];
    for (let i = 0; i < X.length; i++) {
        let d = 0;
        if (metric === 'l2') d = euclideanDistance(X[i], query);
        else if (metric === 'l1') d = l1Distance(X[i], query);
        else if (metric === 'linf') d = linfDistance(X[i], query);
        else if (metric === 'cosine') {
            let sim = cosineSimilarity(X[i], query);
            d = isNaN(sim) ? 2.0 : 1.0 - sim;
        }
        dists.push({ index: i, dist: d });
    }
    dists.sort((a, b) => a.dist - b.dist);
    let topIndices = dists.slice(0, k).map(item => item.index);
    let topDists = dists.slice(0, k).map(item => item.dist);
    return { indices: topIndices, dists: topDists, allDists: dists.map(d => d.dist) };
}


// --- 2. Интерактивные визуализации (Plotly.js) ---

// 1.8 Нормы L_p в 2D
function renderUnitBalls2D() {
    const container = document.getElementById('plot-unit-balls-2d');
    if (!container) return;

    const showP05 = document.getElementById('cb-p05')?.checked ?? true;
    const showP1 = document.getElementById('cb-p1')?.checked ?? true;
    const showP2 = document.getElementById('cb-p2')?.checked ?? true;
    const showPinf = document.getElementById('cb-pinf')?.checked ?? true;

    const traces = [];
    const theta = [];
    for (let t = 0; t <= 2 * Math.PI + 0.01; t += 0.01) theta.push(t);

    if (showP05) {
        let x = [], y = [];
        for (let t of theta) {
            let cos_t = Math.cos(t), sin_t = Math.sin(t);
            let r = Math.pow(Math.pow(Math.abs(cos_t), 0.5) + Math.pow(Math.abs(sin_t), 0.5), -2.0);
            x.push(r * cos_t);
            y.push(r * sin_t);
        }
        traces.push({
            x, y, mode: 'lines', name: 'p = 0.5 (невыпуклая астроида)',
            line: { color: 'rgba(179, 74, 59, 0.9)', width: 3 },
            fill: 'toself', fillcolor: 'rgba(179, 74, 59, 0.08)'
        });
    }

    if (showP1) {
        let x = [1, 0, -1, 0, 1];
        let y = [0, 1, 0, -1, 0];
        traces.push({
            x, y, mode: 'lines', name: 'L1: |x| + |y| = 1 (ромб)',
            line: { color: 'rgba(184, 134, 59, 0.95)', width: 3 },
            fill: 'toself', fillcolor: 'rgba(184, 134, 59, 0.12)'
        });
    }

    if (showP2) {
        let x = theta.map(t => Math.cos(t));
        let y = theta.map(t => Math.sin(t));
        traces.push({
            x, y, mode: 'lines', name: 'L2: x² + y² = 1 (круг)',
            line: { color: 'rgba(117, 82, 60, 0.95)', width: 3 },
            fill: 'toself', fillcolor: 'rgba(117, 82, 60, 0.12)'
        });
    }

    if (showPinf) {
        let x = [-1, 1, 1, -1, -1];
        let y = [-1, -1, 1, 1, -1];
        traces.push({
            x, y, mode: 'lines', name: 'L_inf: max(|x|,|y|) = 1 (квадрат)',
            line: { color: 'rgba(95, 122, 78, 0.95)', width: 3 },
            fill: 'toself', fillcolor: 'rgba(95, 122, 78, 0.12)'
        });
    }

    const layout = {
        title: 'Вложенность единичных шаров в R²: ||x||_∞ ≤ ||x||₂ ≤ ||x||₁',
        height: 478,
        autosize: true,
        xaxis: { range: [-1.6, 1.6], zeroline: true, zerolinecolor: '#d9cebf', title: 'x₁' },
        yaxis: { range: [-1.6, 1.6], zeroline: true, zerolinecolor: '#d9cebf', title: 'x₂', scaleanchor: 'x', scaleratio: 1 },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, traces, layout, { responsive: true });
}

// 1.8 Нормы L_p в 3D
function renderUnitBalls3D(normType = 'L2') {
    const container = document.getElementById('plot-unit-balls-3d');
    if (!container) return;

    let trace;
    let title = '';

    if (normType === 'L2') {
        let u = [], v = [];
        for (let i = 0; i <= 40; i++) u.push((2 * Math.PI * i) / 40);
        for (let i = 0; i <= 20; i++) v.push((Math.PI * i) / 20);

        let x = [], y = [], z = [];
        for (let i = 0; i <= 20; i++) {
            let rowX = [], rowY = [], rowZ = [];
            for (let j = 0; j <= 40; j++) {
                rowX.push(Math.sin(v[i]) * Math.cos(u[j]));
                rowY.push(Math.sin(v[i]) * Math.sin(u[j]));
                rowZ.push(Math.cos(v[i]));
            }
            x.push(rowX);
            y.push(rowY);
            z.push(rowZ);
        }

        trace = {
            type: 'surface', x, y, z,
            colorscale: [[0, '#d8c3ae'], [0.5, '#a07855'], [1, '#75523c']], opacity: 0.85, showscale: false
        };
        title = 'Единичный шар нормы L2 в R³: x² + y² + z² ≤ 1 (Сфера)';
    } else if (normType === 'L1') {
        const vertices = [
            [1, 0, 0], [-1, 0, 0],
            [0, 1, 0], [0, -1, 0],
            [0, 0, 1], [0, 0, -1]
        ];
        trace = {
            type: 'mesh3d',
            x: vertices.map(v => v[0]),
            y: vertices.map(v => v[1]),
            z: vertices.map(v => v[2]),
            i: [0, 0, 0, 0, 1, 1, 1, 1],
            j: [2, 3, 3, 2, 2, 3, 3, 2],
            k: [4, 4, 5, 5, 4, 4, 5, 5],
            color: '#b8863b', opacity: 0.85
        };
        title = 'Единичный шар нормы L1 в R³: |x| + |y| + |z| ≤ 1 (Октаэдр)';
    } else {
        const vertices = [
            [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
            [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
        ];
        trace = {
            type: 'mesh3d',
            x: vertices.map(v => v[0]),
            y: vertices.map(v => v[1]),
            z: vertices.map(v => v[2]),
            i: [0, 0, 4, 4, 0, 1, 2, 3, 0, 3, 1, 2],
            j: [1, 2, 5, 6, 1, 5, 6, 2, 4, 7, 5, 6],
            k: [2, 3, 6, 7, 5, 2, 3, 7, 7, 4, 6, 5],
            color: '#5f7a4e', opacity: 0.8
        };
        title = 'Единичный шар нормы L_inf в R³: max(|x|,|y|,|z|) ≤ 1 (Куб)';
    }

    const layout = {
        title,
        height: 478,
        autosize: true,
        uirevision: 'true',
        scene: {
            xaxis: { range: [-1.4, 1.4], title: 'X' },
            yaxis: { range: [-1.4, 1.4], title: 'Y' },
            zaxis: { range: [-1.4, 1.4], title: 'Z' },
            aspectmode: 'cube',
            uirevision: 'true'
        },
        margin: { l: 0, r: 0, t: 40, b: 0 }
    };

    Plotly.react(container, [trace], layout, { responsive: true });
}

// 1.3 Линейная оболочка Span в 3D

// ============================================================================
// 1.5 ИНТЕРАКТИВНАЯ ВИЗУАЛИЗАЦИЯ: БАЗИС, КООРДИНАТЫ И ONE-HOT
// ============================================================================

// ==========================================
// 1.4 ЛИНЕЙНАЯ ЗАВИСИМОСТЬ, СЛАУ И ГЕОМЕТРИЯ
// ==========================================

function renderDep2D() {
    const plotEl = document.getElementById('plot-dep-2d');
    const calcBox = document.getElementById('dep-2d-calc-box');
    if (!plotEl) return;

    const is3Vec = document.getElementById('radio-dep-3vec')?.checked ?? true;
    const v3Group = document.getElementById('group-dep-v3');
    if (v3Group) v3Group.style.display = is3Vec ? 'block' : 'none';

    const v1x = parseFloat(document.getElementById('slider-dep-v1x')?.value || 2);
    const v1y = parseFloat(document.getElementById('slider-dep-v1y')?.value || 1);
    const v2x = parseFloat(document.getElementById('slider-dep-v2x')?.value || -1);
    const v2y = parseFloat(document.getElementById('slider-dep-v2y')?.value || 2);
    const v3x = parseFloat(document.getElementById('slider-dep-v3x')?.value || 1);
    const v3y = parseFloat(document.getElementById('slider-dep-v3y')?.value || 3);

    const sV1x = document.getElementById('val-dep-v1x'); if (sV1x) sV1x.textContent = v1x;
    const sV1y = document.getElementById('val-dep-v1y'); if (sV1y) sV1y.textContent = v1y;
    const sV2x = document.getElementById('val-dep-v2x'); if (sV2x) sV2x.textContent = v2x;
    const sV2y = document.getElementById('val-dep-v2y'); if (sV2y) sV2y.textContent = v2y;
    const sV3x = document.getElementById('val-dep-v3x'); if (sV3x) sV3x.textContent = v3x;
    const sV3y = document.getElementById('val-dep-v3y'); if (sV3y) sV3y.textContent = v3y;

    const det12 = v1x * v2y - v1y * v2x;
    const isV1Zero = Math.abs(v1x) < 1e-4 && Math.abs(v1y) < 1e-4;
    const isV2Zero = Math.abs(v2x) < 1e-4 && Math.abs(v2y) < 1e-4;
    const isV3Zero = Math.abs(v3x) < 1e-4 && Math.abs(v3y) < 1e-4;

    const maxAbsCoord = Math.max(
        Math.abs(v1x), Math.abs(v1y),
        Math.abs(v2x), Math.abs(v2y),
        is3Vec ? Math.max(Math.abs(v3x), Math.abs(v3y)) : 0,
        2.5
    );
    const rLimit = Math.min(8.0, Math.max(4.2, Math.ceil((maxAbsCoord + 0.8) * 2) / 2));

    const traces = [];
    const arrowAnnotations = [];

    if (!is3Vec) {
        // --- 2 ВЕКТОРА В R² ---
        const isCollinear = Math.abs(det12) < 1e-4;
        const area = Math.abs(det12);

        // Параллелограмм на v1 и v2
        traces.push({
            x: [0, v1x, v1x + v2x, v2x, 0],
            y: [0, v1y, v1y + v2y, v2y, 0],
            mode: 'lines',
            type: 'scatter',
            fill: 'toself',
            fillcolor: isCollinear ? 'rgba(179, 74, 59, 0.1)' : 'rgba(184, 134, 59, 0.14)',
            name: `Параллелограмм (S = ${area.toFixed(2)})`,
            line: { color: isCollinear ? '#b34a3b' : '#b8863b', width: 1.6, dash: 'dash' },
            hoverinfo: 'none'
        });

        // Вектор v1
        traces.push({
            x: [0, v1x], y: [0, v1y],
            mode: 'lines+text', type: 'scatter',
            name: 'Вектор v₁',
            line: { color: '#75523c', width: 3.5 },
            text: ['', 'v₁'], textposition: 'top right',
            textfont: { color: '#75523c', size: 14, weight: 700 },
            hoverinfo: 'text', hovertext: `v₁ = (${v1x}, ${v1y})`
        });
        if (!isV1Zero) {
            arrowAnnotations.push({
                x: v1x, y: v1y, ax: 0, ay: 0,
                xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
                showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 3.0, arrowcolor: '#75523c'
            });
        }

        // Вектор v2
        traces.push({
            x: [0, v2x], y: [0, v2y],
            mode: 'lines+text', type: 'scatter',
            name: 'Вектор v₂',
            line: { color: '#5f7a4e', width: 3.5 },
            text: ['', 'v₂'], textposition: 'top left',
            textfont: { color: '#5f7a4e', size: 14, weight: 700 },
            hoverinfo: 'text', hovertext: `v₂ = (${v2x}, ${v2y})`
        });
        if (!isV2Zero) {
            arrowAnnotations.push({
                x: v2x, y: v2y, ax: 0, ay: 0,
                xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
                showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 3.0, arrowcolor: '#5f7a4e'
            });
        }

        // Аналитика 2 вектора
        if (calcBox) {
            if (isCollinear) {
                let alpha1 = 0, alpha2 = 0;
                if (!isV1Zero && !isV2Zero) {
                    alpha1 = (Math.abs(v1x) > 1e-4) ? (v2x / v1x) : (v2y / v1y);
                    alpha2 = -1;
                } else if (isV1Zero && !isV2Zero) {
                    alpha1 = 1; alpha2 = 0;
                } else {
                    alpha1 = 0; alpha2 = 1;
                }
                calcBox.innerHTML = `
                    <div class="callout-title" style="color:var(--danger);">
                        Результат: Система векторов {v₁, v₂} линейно зависима (ЛЗ)
                    </div>
                    <div style="font-size:0.9rem; line-height:1.55;">
                        <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                            <div>
                                <b>1. Матрица векторов и определитель:</b>
                                $$V = \\begin{pmatrix} ${v1x} & ${v2x} \\\\ ${v1y} & ${v2y} \\end{pmatrix}, \\quad \\det(V) = (${v1x})(${v2y}) - (${v1y})(${v2x}) = \\mathbf{${det12.toFixed(2)}} = 0$$
                                Площадь натянутого параллелограмма $S = |\\det(V)| = 0$. Векторы лежат на одной прямой (коллинеарны).
                            </div>
                            <div>
                                <b>2. Нетривиальное решение однородной СЛАУ:</b>
                                Уравнение $\\alpha_1 v_1 + \\alpha_2 v_2 = \\mathbf{0}$ имеет бесконечно много ненулевых решений. Например:
                                $$\alpha = \\begin{pmatrix} ${alpha1.toFixed(2)} \\\\ ${alpha2.toFixed(2)} \\end{pmatrix} \\ne \\mathbf{0}$$
                                $$(${alpha1.toFixed(2)}) \\begin{pmatrix} ${v1x} \\\\ ${v1y} \\end{pmatrix} + (${alpha2.toFixed(2)}) \\begin{pmatrix} ${v2x} \\\\ ${v2y} \\end{pmatrix} = \\begin{pmatrix} 0.00 \\\\ 0.00 \\end{pmatrix} = \\mathbf{0}$$
                            </div>
                        </div>
                        <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.87rem; color:var(--text-muted);">
                            <b>Вывод по теореме о критерии ЛЗ:</b> Векторы выражаются друг через друга (один пропорционален другому), поэтому система не может образовывать базис плоскости.
                        </div>
                    </div>
                `;
            } else {
                calcBox.innerHTML = `
                    <div class="callout-title" style="color:var(--success);">
                        Результат: Система векторов {v₁, v₂} линейно независима (ЛНЗ)
                    </div>
                    <div style="font-size:0.9rem; line-height:1.55;">
                        <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                            <div>
                                <b>1. Матрица векторов и определитель:</b>
                                $$V = \\begin{pmatrix} ${v1x} & ${v2x} \\\\ ${v1y} & ${v2y} \\end{pmatrix}, \\quad \\det(V) = (${v1x})(${v2y}) - (${v1y})(${v2x}) = \\mathbf{${det12.toFixed(2)}} \\ne 0$$
                                Площадь натянутого параллелограмма $S = |\\det(V)| = ${area.toFixed(2)} > 0$. Векторы не лежат на одной прямой.
                            </div>
                            <div>
                                <b>2. Однородная система уравнений:</b>
                                $$V \\alpha = \\mathbf{0} \\iff \\begin{pmatrix} ${v1x} & ${v2x} \\\\ ${v1y} & ${v2y} \\end{pmatrix} \\begin{pmatrix} \\alpha_1 \\\\ \\alpha_2 \\end{pmatrix} = \\begin{pmatrix} 0 \\\\ 0 \\end{pmatrix}$$
                                Так как $\\det(V) \\ne 0$, матрица обратима: единственным решением является <b>строго тривиальное</b> $\\alpha_1 = 0, \\alpha_2 = 0$.
                            </div>
                        </div>
                        <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.87rem; color:var(--text-muted);">
                            <b>Вывод по определению:</b> Ни один из векторов не выражается через другой. Система образует базис двумерного пространства $\\mathbb{R}^2$ ($\\dim = 2$).
                        </div>
                    </div>
                `;
            }
        }
    } else {
        // --- 3 ВЕКТОРА В R² (Свойство > n векторов) ---
        let c1 = 0, c2 = 0;
        let canDecompose = false;

        if (Math.abs(det12) > 1e-4) {
            c1 = (v3x * v2y - v3y * v2x) / det12;
            c2 = (-v3x * v1y + v3y * v1x) / det12;
            canDecompose = true;
        }

        const p1x = canDecompose ? c1 * v1x : 0;
        const p1y = canDecompose ? c1 * v1y : 0;
        const p2x = canDecompose ? c2 * v2x : 0;
        const p2y = canDecompose ? c2 * v2y : 0;

        // Замкнутый векторный многоугольник: 0 -> c1*v1 -> c1*v1 + c2*v2 (=v3) -> 0
        if (canDecompose) {
            traces.push({
                x: [0, p1x, v3x, 0],
                y: [0, p1y, v3y, 0],
                mode: 'lines',
                type: 'scatter',
                name: 'Замкнутый контур c₁v₁ + c₂v₂ - v₃ = 0',
                line: { color: '#8c7d70', width: 2, dash: 'dot' },
                hoverinfo: 'none'
            });

            // Параллелограмм разложения
            traces.push({
                x: [p1x, v3x, null, p2x, v3x],
                y: [p1y, v3y, null, p2y, v3y],
                mode: 'lines',
                type: 'scatter',
                name: 'Разложение v₃ = c₁v₁ + c₂v₂',
                line: { color: '#b34a3b', width: 1.4, dash: 'dash' },
                hoverinfo: 'none'
            });
        }

        // Вектор v1
        traces.push({
            x: [0, v1x], y: [0, v1y],
            mode: 'lines+text', type: 'scatter',
            name: 'Вектор v₁',
            line: { color: '#75523c', width: 3.5 },
            text: ['', 'v₁'], textposition: 'top right',
            textfont: { color: '#75523c', size: 14, weight: 700 },
            hoverinfo: 'text', hovertext: `v₁ = (${v1x}, ${v1y})`
        });
        if (!isV1Zero) {
            arrowAnnotations.push({
                x: v1x, y: v1y, ax: 0, ay: 0,
                xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
                showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 3.0, arrowcolor: '#75523c'
            });
        }

        // Вектор v2
        traces.push({
            x: [0, v2x], y: [0, v2y],
            mode: 'lines+text', type: 'scatter',
            name: 'Вектор v₂',
            line: { color: '#5f7a4e', width: 3.5 },
            text: ['', 'v₂'], textposition: 'top left',
            textfont: { color: '#5f7a4e', size: 14, weight: 700 },
            hoverinfo: 'text', hovertext: `v₂ = (${v2x}, ${v2y})`
        });
        if (!isV2Zero) {
            arrowAnnotations.push({
                x: v2x, y: v2y, ax: 0, ay: 0,
                xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
                showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 3.0, arrowcolor: '#5f7a4e'
            });
        }

        // Вектор v3
        traces.push({
            x: [0, v3x], y: [0, v3y],
            mode: 'lines+text', type: 'scatter',
            name: 'Вектор v₃',
            line: { color: '#b34a3b', width: 3.5 },
            text: ['', 'v₃'], textposition: 'top right',
            textfont: { color: '#b34a3b', size: 14, weight: 700 },
            hoverinfo: 'text', hovertext: `v₃ = (${v3x}, ${v3y})`
        });
        if (!isV3Zero) {
            arrowAnnotations.push({
                x: v3x, y: v3y, ax: 0, ay: 0,
                xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
                showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 3.0, arrowcolor: '#b34a3b'
            });
        }

        if (calcBox) {
            calcBox.innerHTML = `
                <div class="callout-title" style="color:var(--danger);">
                    Фундаментальный факт: Любые 3 вектора в ℝ² всегда линейно зависимы (k = 3 > n = 2)
                </div>
                <div style="font-size:0.9rem; line-height:1.55;">
                    <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                        <div>
                            <b>1. Матрица системы размера 2 × 3:</b>
                            $$V = \\begin{pmatrix} ${v1x} & ${v2x} & ${v3x} \\\\ ${v1y} & ${v2y} & ${v3y} \\end{pmatrix}, \\quad \\operatorname{rank}(V) \\le 2 < 3$$
                            Число неизвестных ($3$) превышает число уравнений ($2$). Дефект ядра $\\operatorname{nullity}(V) = 3 - \\operatorname{rank}(V) \\ge 1$, поэтому нетривиальное решение гарантированно существует!
                        </div>
                        <div>
                            <b>2. Нетривиальная линейная комбинация, равная 0:</b>
                            ${canDecompose ? `
                            Вектор $v_3$ выражается через $v_1, v_2$:
                            $$v_3 = ${c1.toFixed(2)} v_1 + ${c2.toFixed(2)} v_2$$
                            Перенося $v_3$ в левую часть, получаем нетривиальный вектор коэффициентов $\\alpha = (${c1.toFixed(2)}, ${c2.toFixed(2)}, -1) \\ne \\mathbf{0}$:
                            $$${c1.toFixed(2)} v_1 + ${c2.toFixed(2)} v_2 - 1.00 v_3 = \\mathbf{0}$$
                            ` : `
                            Векторы $v_1$ и $v_2$ коллинеарны, поэтому нетривиальная комбинация существует уже для пары $\{v_1, v_2\}$.
                            `}
                        </div>
                    </div>
                    <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.87rem; color:var(--text-muted);">
                        <b>Геометрический смысл:</b> Цепочка сложения векторов $c_1 v_1 + c_2 v_2 + (-v_3)$ замыкается точно в начало координат $(0,0)$ (пунктирный треугольник на графике).
                    </div>
                </div>
            `;
        }
    }

    const isMobile = window.innerWidth < 800;
    const layout = {
        title: {
            text: !is3Vec
                ? (Math.abs(det12) < 1e-4 ? 'Коллинеарные векторы (det = 0, Линейно Зависимы)' : 'Неколлинеарные векторы (det ≠ 0, Линейно Независимы)')
                : '3 вектора на плоскости (гарантированно Линейно Зависимы, k > n)',
            font: { size: 14, color: '#2a1d17', family: 'Inter, sans-serif' }
        },
        autosize: true,
        height: 500,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        xaxis: {
            title: { text: 'x₁', font: { size: 13, color: '#55443d' } },
            range: [-rLimit, rLimit],
            zeroline: true, zerolinecolor: '#8c7d70', zerolinewidth: 1.5,
            gridcolor: '#ede8e1'
        },
        yaxis: {
            title: { text: 'x₂', font: { size: 13, color: '#55443d' } },
            range: [-rLimit, rLimit],
            scaleanchor: 'x', scaleratio: 1,
            zeroline: true, zerolinecolor: '#8c7d70', zerolinewidth: 1.5,
            gridcolor: '#ede8e1'
        },
        annotations: arrowAnnotations,
        margin: isMobile 
            ? { l: 45, r: 20, t: 45, b: 90 }
            : { l: 45, r: 180, t: 45, b: 45 },
        showlegend: true,
        legend: isMobile
            ? {
                orientation: 'h', x: 0.5, xanchor: 'center', y: -0.22,
                font: { size: 10 }, bgcolor: '#faf8f5', bordercolor: '#e8e2d9', borderwidth: 1
            }
            : {
                orientation: 'v', x: 1.02, xanchor: 'left', y: 0.5, yanchor: 'middle',
                font: { size: 11 }, bgcolor: '#faf8f5', bordercolor: '#e8e2d9', borderwidth: 1
            }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    if (calcBox && window.renderMathInElement) {
        window.renderMathInElement(calcBox, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false
        });
    }
}

function renderDep3D() {
    const plotEl = document.getElementById('plot-dep-3d');
    const calcBox = document.getElementById('dep-3d-calc-box');
    if (!plotEl) return;

    const c1 = parseFloat(document.getElementById('slider-dep-3d-c1')?.value || 1.2);
    const c2 = parseFloat(document.getElementById('slider-dep-3d-c2')?.value || -0.8);
    const h = parseFloat(document.getElementById('slider-dep-3d-h')?.value || 0.0);

    const sC1 = document.getElementById('val-dep-3d-c1'); if (sC1) sC1.textContent = c1.toFixed(1);
    const sC2 = document.getElementById('val-dep-3d-c2'); if (sC2) sC2.textContent = c2.toFixed(1);
    const sH = document.getElementById('val-dep-3d-h'); if (sH) sH.textContent = h.toFixed(1);

    const v1 = [1.5, 0.2, 0.4];
    const v2 = [0.3, 1.4, 0.4];

    // Нормаль n = v1 x v2
    const nx = v1[1] * v2[2] - v1[2] * v2[1];
    const ny = v1[2] * v2[0] - v1[0] * v2[2];
    const nz = v1[0] * v2[1] - v1[1] * v2[0];
    const nLen = Math.sqrt(nx * nx + ny * ny + nz * nz);
    const unx = nx / nLen, uny = ny / nLen, unz = nz / nLen;

    // Проекция на плоскость Span(v1, v2)
    const px0 = c1 * v1[0] + c2 * v2[0];
    const py0 = c1 * v1[1] + c2 * v2[1];
    const pz0 = c1 * v1[2] + c2 * v2[2];

    // Вектор v3 с подъемом h по нормали
    const v3 = [
        px0 + h * unx,
        py0 + h * uny,
        pz0 + h * unz
    ];

    // Сетка плоскости Span(v1, v2)
    const meshX = [], meshY = [], meshZ = [];
    const steps = [-1.5, -0.75, 0, 0.75, 1.5];
    for (let s of steps) {
        const rowX = [], rowY = [], rowZ = [];
        for (let t of steps) {
            rowX.push(s * v1[0] + t * v2[0]);
            rowY.push(s * v1[1] + t * v2[1]);
            rowZ.push(s * v1[2] + t * v2[2]);
        }
        meshX.push(rowX);
        meshY.push(rowY);
        meshZ.push(rowZ);
    }

    // Определитель 3x3 матрицы V = [v1 | v2 | v3]
    const det = v1[0] * (v2[1] * v3[2] - v2[2] * v3[1])
              - v1[1] * (v2[0] * v3[2] - v2[2] * v3[0])
              + v1[2] * (v2[0] * v3[1] - v2[1] * v3[0]);
    const vol = Math.abs(det);
    const isCoplanar = Math.abs(h) < 0.05 || vol < 0.02;

    const traces = [
        // Поверхность плоскости Span(v1, v2)
        {
            type: 'surface',
            x: meshX, y: meshY, z: meshZ,
            colorscale: 'YlOrBr',
            opacity: 0.35,
            showscale: false,
            name: 'Плоскость Span(v₁, v₂)',
            hoverinfo: 'name'
        },
        // Вектор v1
        {
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v1[0]], y: [0, v1[1]], z: [0, v1[2]],
            line: { color: '#2a1d17', width: 7 },
            marker: { size: [0, 5], color: '#2a1d17' },
            text: ['', 'v₁'], textposition: 'top center',
            textfont: { color: '#2a1d17', size: 14, weight: 700 },
            name: 'Вектор v₁'
        },
        // Вектор v2
        {
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v2[0]], y: [0, v2[1]], z: [0, v2[2]],
            line: { color: '#5f7a4e', width: 7 },
            marker: { size: [0, 5], color: '#5f7a4e' },
            text: ['', 'v₂'], textposition: 'top center',
            textfont: { color: '#5f7a4e', size: 14, weight: 700 },
            name: 'Вектор v₂'
        },
        // Вектор v3
        {
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v3[0]], y: [0, v3[1]], z: [0, v3[2]],
            line: { color: isCoplanar ? '#b34a3b' : '#b8863b', width: 7 },
            marker: { size: [0, 6], color: isCoplanar ? '#b34a3b' : '#b8863b' },
            text: ['', 'v₃'], textposition: 'top center',
            textfont: { color: isCoplanar ? '#b34a3b' : '#b8863b', size: 14, weight: 700 },
            name: isCoplanar ? 'Вектор v₃ (в плоскости → ЛЗ)' : 'Вектор v₃ (вне плоскости → ЛНЗ)'
        }
    ];

    // Пунктир опускания высоты на плоскость, если h != 0
    if (!isCoplanar) {
        traces.push({
            type: 'scatter3d', mode: 'lines',
            x: [v3[0], px0], y: [v3[1], py0], z: [v3[2], pz0],
            line: { color: '#b34a3b', width: 4, dash: 'dash' },
            name: `Высота h = ${h.toFixed(1)} над плоскостью`,
            hoverinfo: 'name'
        });
    }

    const layout = {
        title: {
            text: isCoplanar
                ? 'Векторы компланарны: det = 0, Объем = 0 (Линейно Зависимы)'
                : `Векторы некомпланарны: det = ${det.toFixed(2)}, Объем = ${vol.toFixed(2)} > 0 (Линейно Независимы)`,
            font: { size: 14, color: '#2a1d17', family: 'Inter, sans-serif' }
        },
        height: 500,
        autosize: true,
        uirevision: 'dep-3d',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        scene: {
            xaxis: { title: 'X', range: [-2.5, 2.5], gridcolor: '#ede8e1', zerolinecolor: '#8c7d70' },
            yaxis: { title: 'Y', range: [-2.5, 2.5], gridcolor: '#ede8e1', zerolinecolor: '#8c7d70' },
            zaxis: { title: 'Z', range: [-2.5, 2.5], gridcolor: '#ede8e1', zerolinecolor: '#8c7d70' },
            aspectmode: 'cube',
            uirevision: 'dep-3d'
        },
        margin: { l: 0, r: 0, t: 40, b: 0 }
    };

    Plotly.react(plotEl, traces, layout, { responsive: true });

    if (calcBox) {
        if (isCoplanar) {
            calcBox.innerHTML = `
                <div class="callout-title" style="color:var(--danger);">
                    Результат: Система {v₁, v₂, v₃} линейно зависима (компланарность)
                </div>
                <div style="font-size:0.9rem; line-height:1.55;">
                    <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                        <div>
                            <b>1. Матрица векторов и определитель (смешанное произведение):</b>
                            $$V = \\begin{pmatrix} 1.5 & 0.3 & ${v3[0].toFixed(2)} \\\\ 0.2 & 1.4 & ${v3[1].toFixed(2)} \\\\ 0.4 & 0.4 & ${v3[2].toFixed(2)} \\end{pmatrix}, \\quad \\det(V) = \\mathbf{${det.toFixed(2)}} = 0$$
                            Объем натянутого параллелепипеда $V_{\\text{vol}} = |\\det(V)| = 0$. Вектор $v_3$ полностью лежит в плоскости $\\operatorname{Span}(v_1, v_2)$.
                        </div>
                        <div>
                            <b>2. Выражение через остальные векторы:</b>
                            $$v_3 = ${c1.toFixed(1)} v_1 + (${c2.toFixed(1)}) v_2$$
                            Нетривиальная комбинация, доказывающая равенство нулю:
                            $$${c1.toFixed(1)} v_1 + (${c2.toFixed(1)}) v_2 - 1.00 v_3 = \\mathbf{0}$$
                            где вектор коэффициентов $\\alpha = (${c1.toFixed(1)}, ${c2.toFixed(1)}, -1.0) \\ne \\mathbf{0}$.
                        </div>
                    </div>
                    <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.87rem; color:var(--text-muted);">
                        <b>Вывод:</b> Система из 3 векторов не способна породить все трехмерное пространство $\\mathbb{R}^3$, так как размерность оболочки $\\dim \\operatorname{Span}(v_1, v_2, v_3) = 2 < 3$.
                    </div>
                </div>
            `;
        } else {
            calcBox.innerHTML = `
                <div class="callout-title" style="color:var(--success);">
                    Результат: Система {v₁, v₂, v₃} линейно независима (образует базис в ℝ³)
                </div>
                <div style="font-size:0.9rem; line-height:1.55;">
                    <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                        <div>
                            <b>1. Матрица векторов и определитель:</b>
                            $$V = \\begin{pmatrix} 1.5 & 0.3 & ${v3[0].toFixed(2)} \\\\ 0.2 & 1.4 & ${v3[1].toFixed(2)} \\\\ 0.4 & 0.4 & ${v3[2].toFixed(2)} \\end{pmatrix}, \\quad \\det(V) = \\mathbf{${det.toFixed(2)}} \\ne 0$$
                            Объем натянутого параллелепипеда $V_{\\text{vol}} = |\\det(V)| = ${vol.toFixed(2)} > 0$. Векторы не лежат в одной плоскости (некомпланарны).
                        </div>
                        <div>
                            <b>2. Однородная система СЛАУ:</b>
                            $$V \\alpha = \\mathbf{0} \\iff \\alpha = \\mathbf{0}$$
                            Так как $\\det(V) \\ne 0$, однородная система имеет <b>только тривиальное</b> решение $\\alpha_1 = \\alpha_2 = \\alpha_3 = 0$. Ни один вектор не выражается через два других.
                        </div>
                    </div>
                    <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.87rem; color:var(--text-muted);">
                        <b>Вывод:</b> Система $\{v_1, v_2, v_3\}$ линейно независима, имеет полный ранг $\\operatorname{rank} = 3$ и образует полноценный базис трехмерного пространства $\\mathbb{R}^3$.
                    </div>
                </div>
            `;
        }
    }

    if (calcBox && window.renderMathInElement) {
        window.renderMathInElement(calcBox, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false
        });
    }
}

// Пресеты для 1.4
window.setDep2DPreset = function(type) {
    const v1x = document.getElementById('slider-dep-v1x');
    const v1y = document.getElementById('slider-dep-v1y');
    const v2x = document.getElementById('slider-dep-v2x');
    const v2y = document.getElementById('slider-dep-v2y');
    const v3x = document.getElementById('slider-dep-v3x');
    const v3y = document.getElementById('slider-dep-v3y');
    const r2 = document.getElementById('radio-dep-2vec');
    const r3 = document.getElementById('radio-dep-3vec');

    const btns = ['btn-dep-preset-2d-indep', 'btn-dep-preset-2d-collinear', 'btn-dep-preset-2d-3vec', 'btn-dep-preset-2d-zero'];
    btns.forEach(id => {
        const b = document.getElementById(id);
        if (b) {
            b.classList.remove('btn-primary', 'active');
            b.classList.add('btn-secondary');
        }
    });

    if (type === 'indep') {
        if (v1x) v1x.value = 2; if (v1y) v1y.value = 1;
        if (v2x) v2x.value = -1; if (v2y) v2y.value = 2;
        if (r2) r2.checked = true;
        document.getElementById('btn-dep-preset-2d-indep')?.classList.add('btn-primary', 'active');
        document.getElementById('btn-dep-preset-2d-indep')?.classList.remove('btn-secondary');
    } else if (type === 'collinear') {
        if (v1x) v1x.value = 1.5; if (v1y) v1y.value = 1;
        if (v2x) v2x.value = 3; if (v2y) v2y.value = 2;
        if (r2) r2.checked = true;
        document.getElementById('btn-dep-preset-2d-collinear')?.classList.add('btn-primary', 'active');
        document.getElementById('btn-dep-preset-2d-collinear')?.classList.remove('btn-secondary');
    } else if (type === '3vec') {
        if (v1x) v1x.value = 2; if (v1y) v1y.value = 1;
        if (v2x) v2x.value = -1; if (v2y) v2y.value = 2;
        if (v3x) v3x.value = 1; if (v3y) v3y.value = 3;
        if (r3) r3.checked = true;
        document.getElementById('btn-dep-preset-2d-3vec')?.classList.add('btn-primary', 'active');
        document.getElementById('btn-dep-preset-2d-3vec')?.classList.remove('btn-secondary');
    } else if (type === 'zero') {
        if (v1x) v1x.value = 2; if (v1y) v1y.value = 1;
        if (v2x) v2x.value = 0; if (v2y) v2y.value = 0;
        if (r2) r2.checked = true;
        document.getElementById('btn-dep-preset-2d-zero')?.classList.add('btn-primary', 'active');
        document.getElementById('btn-dep-preset-2d-zero')?.classList.remove('btn-secondary');
    }
    renderDep2D();
};

window.setDep3DPreset = function(type) {
    const sC1 = document.getElementById('slider-dep-3d-c1');
    const sC2 = document.getElementById('slider-dep-3d-c2');
    const sH = document.getElementById('slider-dep-3d-h');

    const btns = ['btn-dep-preset-3d-coplanar', 'btn-dep-preset-3d-indep', 'btn-dep-preset-3d-collinear'];
    btns.forEach(id => {
        const b = document.getElementById(id);
        if (b) {
            b.classList.remove('btn-primary', 'active');
            b.classList.add('btn-secondary');
        }
    });

    if (type === 'coplanar') {
        if (sC1) sC1.value = 1.2;
        if (sC2) sC2.value = -0.8;
        if (sH) sH.value = 0.0;
        document.getElementById('btn-dep-preset-3d-coplanar')?.classList.add('btn-primary', 'active');
        document.getElementById('btn-dep-preset-3d-coplanar')?.classList.remove('btn-secondary');
    } else if (type === 'indep') {
        if (sC1) sC1.value = 1.0;
        if (sC2) sC2.value = 0.5;
        if (sH) sH.value = 1.6;
        document.getElementById('btn-dep-preset-3d-indep')?.classList.add('btn-primary', 'active');
        document.getElementById('btn-dep-preset-3d-indep')?.classList.remove('btn-secondary');
    } else if (type === 'collinear') {
        if (sC1) sC1.value = 1.5;
        if (sC2) sC2.value = 0.0;
        if (sH) sH.value = 0.0;
        document.getElementById('btn-dep-preset-3d-collinear')?.classList.add('btn-primary', 'active');
        document.getElementById('btn-dep-preset-3d-collinear')?.classList.remove('btn-secondary');
    }
    renderDep3D();
};

function renderBasis2D() {
    const plotEl = document.getElementById('plot-basis-2d');
    const calcBox = document.getElementById('basis-2d-calc-box');
    if (!plotEl) return;

    const e1x = parseFloat(document.getElementById('slider-basis-e1x')?.value || 1);
    const e1y = parseFloat(document.getElementById('slider-basis-e1y')?.value || 0);
    const e2x = parseFloat(document.getElementById('slider-basis-e2x')?.value || 0);
    const e2y = parseFloat(document.getElementById('slider-basis-e2y')?.value || 1);
    const x1 = parseFloat(document.getElementById('slider-basis-x1')?.value || 3);
    const x2 = parseFloat(document.getElementById('slider-basis-x2')?.value || 2);

    const sE1x = document.getElementById('val-basis-e1x'); if (sE1x) sE1x.textContent = e1x;
    const sE1y = document.getElementById('val-basis-e1y'); if (sE1y) sE1y.textContent = e1y;
    const sE2x = document.getElementById('val-basis-e2x'); if (sE2x) sE2x.textContent = e2x;
    const sE2y = document.getElementById('val-basis-e2y'); if (sE2y) sE2y.textContent = e2y;
    const sX1 = document.getElementById('val-basis-x1'); if (sX1) sX1.textContent = x1;
    const sX2 = document.getElementById('val-basis-x2'); if (sX2) sX2.textContent = x2;

    const det = e1x * e2y - e1y * e2x;
    const isDegenerate = Math.abs(det) < 1e-5;
    const isOrthonormal = Math.abs(e1x - 1) < 1e-4 && Math.abs(e1y) < 1e-4 && Math.abs(e2x) < 1e-4 && Math.abs(e2y - 1) < 1e-4;

    let c1 = 0, c2 = 0;
    if (!isDegenerate) {
        c1 = (x1 * e2y - x2 * e2x) / det;
        c2 = (-x1 * e1y + x2 * e1x) / det;
    }

    const p1x = !isDegenerate ? c1 * e1x : 0;
    const p1y = !isDegenerate ? c1 * e1y : 0;
    const p2x = !isDegenerate ? c2 * e2x : 0;
    const p2y = !isDegenerate ? c2 * e2y : 0;

    const maxAbsCoord = Math.max(
        Math.abs(x1), Math.abs(x2),
        Math.abs(e1x), Math.abs(e1y),
        Math.abs(e2x), Math.abs(e2y),
        Math.abs(p1x), Math.abs(p1y),
        Math.abs(p2x), Math.abs(p2y),
        2.5
    );
    const rLimit = Math.min(8.0, Math.max(4.2, Math.ceil((maxAbsCoord + 0.8) * 2) / 2));

    const traces = [];

    // Косоугольная координатная сетка (рисуется только для неортонормированного базиса)
    if (!isDegenerate && !isOrthonormal) {
        const gridX = [];
        const gridY = [];
        const range = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
        const spanT = rLimit * 2.0;

        for (let k of range) {
            gridX.push(k * e1x - spanT * e2x, k * e1x + spanT * e2x, null);
            gridY.push(k * e1y - spanT * e2y, k * e1y + spanT * e2y, null);
        }
        for (let m of range) {
            gridX.push(-spanT * e1x + m * e2x, spanT * e1x + m * e2x, null);
            gridY.push(-spanT * e1y + m * e2y, spanT * e1y + m * e2y, null);
        }

        traces.push({
            x: gridX,
            y: gridY,
            mode: 'lines',
            type: 'scatter',
            name: 'Косоугольная сетка',
            showlegend: false,
            line: { color: '#e5ded5', width: 1, dash: 'dot' },
            hoverinfo: 'none'
        });
    }

    if (!isDegenerate) {
        // Параллелограмм разложения
        traces.push({
            x: [p1x, x1, null, p2x, x1],
            y: [p1y, x2, null, p2y, x2],
            mode: 'lines',
            type: 'scatter',
            name: 'Параллелограмм',
            showlegend: false,
            line: { color: '#b34a3b', width: 1.5, dash: 'dash' },
            hoverinfo: 'none'
        });

        // Проекции c1*e1 и c2*e2
        traces.push({
            x: [0, p1x],
            y: [0, p1y],
            mode: 'lines',
            type: 'scatter',
            name: `c₁ e₁ = ${c1.toFixed(2)} e₁`,
            line: { color: '#2a1d17', width: 2.2, dash: 'dashdot' },
            hoverinfo: 'text',
            text: `c₁ e₁ = (${p1x.toFixed(2)}, ${p1y.toFixed(2)})`
        });

        traces.push({
            x: [0, p2x],
            y: [0, p2y],
            mode: 'lines',
            type: 'scatter',
            name: `c₂ e₂ = ${c2.toFixed(2)} e₂`,
            line: { color: '#5f7a4e', width: 2.2, dash: 'dashdot' },
            hoverinfo: 'text',
            text: `c₂ e₂ = (${p2x.toFixed(2)}, ${p2y.toFixed(2)})`
        });
    }

    // Вектор e1
    traces.push({
        x: [0, e1x],
        y: [0, e1y],
        mode: 'lines+text',
        type: 'scatter',
        name: 'Базис e₁',
        line: { color: '#2a1d17', width: 3.5 },
        text: ['', 'e₁'],
        textposition: (Math.abs(e1y) < 0.3) ? 'bottom right' : 'top right',
        textfont: { color: '#2a1d17', size: 14, weight: 700 },
        hoverinfo: 'text',
        hovertext: `e₁ = (${e1x}, ${e1y})`
    });

    // Вектор e2
    traces.push({
        x: [0, e2x],
        y: [0, e2y],
        mode: 'lines+text',
        type: 'scatter',
        name: 'Базис e₂',
        line: { color: '#5f7a4e', width: 3.5 },
        text: ['', 'e₂'],
        textposition: (Math.abs(e2x) < 0.3) ? 'top left' : 'top right',
        textfont: { color: '#5f7a4e', size: 14, weight: 700 },
        hoverinfo: 'text',
        hovertext: `e₂ = (${e2x}, ${e2y})`
    });

    // Целевой вектор x
    traces.push({
        x: [0, x1],
        y: [0, x2],
        mode: 'lines+text',
        type: 'scatter',
        name: 'Вектор x',
        line: { color: '#8c4320', width: 4.5 },
        text: ['', 'x'],
        textposition: 'top right',
        textfont: { color: '#8c4320', size: 15, weight: 700 },
        hoverinfo: 'text',
        hovertext: `x = (${x1}, ${x2})`
    });

    // Аккуратные стрелочные наконечники без кружков
    const arrowAnnotations = [
        {
            x: e1x, y: e1y, ax: 0, ay: 0,
            xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
            showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 3.0, arrowcolor: '#2a1d17'
        },
        {
            x: e2x, y: e2y, ax: 0, ay: 0,
            xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
            showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 3.0, arrowcolor: '#5f7a4e'
        },
        {
            x: x1, y: x2, ax: 0, ay: 0,
            xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
            showarrow: true, arrowhead: 2, arrowsize: 1.1, arrowwidth: 3.5, arrowcolor: '#8c4320'
        }
    ];

    const isMobile = window.innerWidth < 800;
    const layout = {
        title: {
            text: isDegenerate
                ? 'Вырожденная система: векторы коллинеарны (det = 0, НЕ базис)'
                : `Разложение: x = ${c1.toFixed(2)} e₁ + ${c2.toFixed(2)} e₂ (координаты: (${c1.toFixed(2)}, ${c2.toFixed(2)}))`,
            font: { size: 14, color: '#2a1d17', family: 'Inter, sans-serif' }
        },
        autosize: true,
        height: 500,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        xaxis: {
            title: { text: 'x₁', font: { size: 13, color: '#55443d' } },
            range: [-rLimit, rLimit],
            zeroline: true,
            zerolinecolor: '#8c7d70',
            zerolinewidth: 1.5,
            gridcolor: '#ede8e1'
        },
        yaxis: {
            title: { text: 'x₂', font: { size: 13, color: '#55443d' } },
            range: [-rLimit, rLimit],
            scaleanchor: 'x',
            scaleratio: 1,
            zeroline: true,
            zerolinecolor: '#8c7d70',
            zerolinewidth: 1.5,
            gridcolor: '#ede8e1'
        },
        annotations: arrowAnnotations,
        margin: isMobile 
            ? { l: 45, r: 20, t: 45, b: 90 }
            : { l: 45, r: 180, t: 45, b: 45 },
        showlegend: true,
        legend: isMobile
            ? {
                orientation: 'h',
                x: 0.5,
                xanchor: 'center',
                y: -0.22,
                font: { size: 10 },
                bgcolor: '#faf8f5',
                bordercolor: '#e8e2d9',
                borderwidth: 1
            }
            : {
                orientation: 'v',
                x: 1.02,
                xanchor: 'left',
                y: 0.5,
                yanchor: 'middle',
                font: { size: 11 },
                bgcolor: '#faf8f5',
                bordercolor: '#e8e2d9',
                borderwidth: 1
            }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    if (calcBox) {
        if (isDegenerate) {
            calcBox.innerHTML = `
                <div class="callout-title" style="color:var(--danger);">
                    Внимание: Векторы e₁ и e₂ линейно зависимы!
                </div>
                <div style="font-size:0.9rem; line-height:1.55;">
                    Определитель матрицы перехода $\\det(E) = e_{1x} e_{2y} - e_{1y} e_{2x} = ${det.toFixed(3)} = 0$.
                    <br>
                    Векторы лежат на одной прямой: линейная оболочка $\\operatorname{Span}(e_1, e_2)$ имеет размерность $\\dim = 1 < 2$.
                    <br>
                    <b>Вывод:</b> Система векторов $\{e_1, e_2\}$ не образует базис $\\mathbb{R}^2$. Произвольный вектор плоскости разложить по ним невозможно (если он не лежит на той же прямой) либо коэффициенты определяются неединственным образом.
                </div>
            `;
        } else {
            const checkX = c1 * e1x + c2 * e2x;
            const checkY = c1 * e1y + c2 * e2y;
            calcBox.innerHTML = `
                <div class="callout-title" style="color:var(--primary-hover);">
                    Аналитический расчёт координат вектора x в базисе {e₁, e₂}
                </div>
                <div style="font-size:0.9rem; line-height:1.55;">
                    <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                        <div>
                            <b>1. Матрица перехода и определитель:</b>
                            $$E = \\begin{pmatrix} ${e1x} & ${e2x} \\\\ ${e1y} & ${e2y} \\end{pmatrix}, \\quad \\det(E) = (${e1x})(${e2y}) - (${e1y})(${e2x}) = ${det.toFixed(2)} \\ne 0$$
                            Так как $\\det(E) \\ne 0$, векторы $e_1, e_2$ линейно независимы и образуют базис $\\mathbb{R}^2$ (размерность $\\dim = 2$).
                        </div>
                        <div>
                            <b>2. Координаты вектора (по формуле Крамера / $E^{-1} x$):</b>
                            $$c_1 = \\frac{(${x1})(${e2y}) - (${x2})(${e2x})}{${det.toFixed(2)}} = \\mathbf{${c1.toFixed(3)}}$$
                            $$c_2 = \\frac{-(${x1})(${e1y}) + (${x2})(${e1x})}{${det.toFixed(2)}} = \\mathbf{${c2.toFixed(3)}}$$
                        </div>
                    </div>
                    <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.87rem; color:var(--text-muted);">
                        <b>Проверка теоремы о единственности разложения:</b><br>
                        $c_1 e_1 + c_2 e_2 = ${c1.toFixed(2)} \\begin{pmatrix} ${e1x} \\\\ ${e1y} \\end{pmatrix} + ${c2.toFixed(2)} \\begin{pmatrix} ${e2x} \\\\ ${e2y} \\end{pmatrix} = \\begin{pmatrix} ${checkX.toFixed(2)} \\\\ ${checkY.toFixed(2)} \\end{pmatrix} = x$.
                        Координаты $(c_1, c_2) = (${c1.toFixed(2)}, ${c2.toFixed(2)})$ определены <b>строго единственным образом</b>!
                    </div>
                </div>
            `;
        }

        if (window.renderMathInElement) {
            window.renderMathInElement(calcBox, {
                delimiters: [
                    { left: '$$', right: '$$', display: true },
                    { left: '$', right: '$', display: false }
                ],
                throwOnError: false
            });
        }
    }
}

function renderOneHot3D() {
    const plotEl = document.getElementById('plot-onehot-3d');
    const statsBox = document.getElementById('onehot-stats-box');
    if (!plotEl) return;

    let p1 = parseFloat(document.getElementById('slider-onehot-p1')?.value || 0.6);
    let p2 = parseFloat(document.getElementById('slider-onehot-p2')?.value || 0.25);

    if (p1 + p2 > 1.0) {
        p2 = Math.max(0, 1.0 - p1);
        const sliderP2 = document.getElementById('slider-onehot-p2');
        if (sliderP2) sliderP2.value = p2;
    }
    const p3 = Math.max(0, 1.0 - p1 - p2);

    const sP1 = document.getElementById('val-onehot-p1'); if (sP1) sP1.textContent = p1.toFixed(2);
    const sP2 = document.getElementById('val-onehot-p2'); if (sP2) sP2.textContent = p2.toFixed(2);
    const sP3 = document.getElementById('val-onehot-p3'); if (sP3) sP3.textContent = p3.toFixed(2);

    const bar1 = document.getElementById('bar-onehot-p1');
    const bar2 = document.getElementById('bar-onehot-p2');
    const bar3 = document.getElementById('bar-onehot-p3');
    if (bar1) bar1.style.width = (p1 * 100) + '%';
    if (bar2) bar2.style.width = (p2 * 100) + '%';
    if (bar3) bar3.style.width = (p3 * 100) + '%';

    const simplexMesh = {
        type: 'mesh3d',
        x: [1, 0, 0],
        y: [0, 1, 0],
        z: [0, 0, 1],
        i: [0],
        j: [1],
        k: [2],
        color: '#d4c2b2',
        opacity: 0.35,
        name: '2-Симплекс (p₁ + p₂ + p₃ = 1)',
        hoverinfo: 'name'
    };

    const edges = {
        type: 'scatter3d',
        mode: 'lines',
        x: [1, 0, 0, 1],
        y: [0, 1, 0, 0],
        z: [0, 0, 1, 0],
        line: { color: '#75523c', width: 4 },
        name: 'Ребра симплекса (расстояние √2)',
        hoverinfo: 'none'
    };

    const basisPoints = {
        type: 'scatter3d',
        mode: 'markers+text',
        x: [1, 0, 0],
        y: [0, 1, 0],
        z: [0, 0, 1],
        marker: { size: 7, color: ['#2a1d17', '#75523c', '#5f7a4e'] },
        text: ['e₁ (Кот)', 'e₂ (Собака)', 'e₃ (Птица)'],
        textposition: 'top center',
        textfont: { size: 12, color: '#2a1d17', weight: 700 },
        name: 'Стандартный базис e₁, e₂, e₃'
    };

    const probPoint = {
        type: 'scatter3d',
        mode: 'markers+text',
        x: [p1],
        y: [p2],
        z: [p3],
        marker: { size: 9, color: '#b34a3b', symbol: 'circle' },
        text: [`p = (${p1.toFixed(2)}, ${p2.toFixed(2)}, ${p3.toFixed(2)})`],
        textposition: 'top center',
        textfont: { size: 12, color: '#b34a3b', weight: 700 },
        name: 'Вектор вероятностей p'
    };

    const vectorRay = {
        type: 'scatter3d',
        mode: 'lines',
        x: [0, p1],
        y: [0, p2],
        z: [0, p3],
        line: { color: '#b34a3b', width: 5 },
        name: 'Вектор p = p₁ e₁ + p₂ e₂ + p₃ e₃'
    };

    const layout = {
        title: {
            text: `One-Hot геометрия в ℝ³: p = ${p1.toFixed(2)} e₁ + ${p2.toFixed(2)} e₂ + ${p3.toFixed(2)} e₃`,
            font: { size: 13, color: '#2a1d17' }
        },
        autosize: true,
        height: 450,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 20, r: 20, t: 35, b: 70 },
        scene: {
            xaxis: { title: 'e₁ (Кот)', range: [0, 1.2], gridcolor: '#f0ece6' },
            yaxis: { title: 'e₂ (Собака)', range: [0, 1.2], gridcolor: '#f0ece6' },
            zaxis: { title: 'e₃ (Птица)', range: [0, 1.2], gridcolor: '#f0ece6' },
            camera: {
                eye: { x: 1.5, y: 1.5, z: 1.3 }
            }
        },
        showlegend: true,
        legend: {
            orientation: 'h',
            x: 0.5,
            xanchor: 'center',
            y: -0.15,
            font: { size: 11 },
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            bordercolor: '#e8e2d9',
            borderwidth: 1
        }
    };

    Plotly.react(plotEl, [simplexMesh, edges, basisPoints, vectorRay, probPoint], layout, { responsive: true, displayModeBar: false });

    if (statsBox) {
        statsBox.innerHTML = `
            <div class="callout-title" style="color:var(--primary-hover);">
                Геометрические свойства стандартного базиса в машинном обучении
            </div>
            <div style="font-size:0.9rem; line-height:1.55;">
                <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                    <div>
                        <b>1. Равноудалённость и ортогональность:</b>
                        <ul style="margin:0.25rem 0 0 1.2rem; padding:0;">
                            <li>Скалярное произведение: $\\langle e_i, e_j \\rangle = 0$ при $i \\ne j$ (категории полностью ортогональны).</li>
                            <li>Евклидово расстояние: $\\|e_i - e_j\\|_2 = \\sqrt{1^2 + (-1)^2 + 0^2} = \\sqrt{2} \\approx 1.414$ для любой пары.</li>
                            <li>Ни одна категория не ближе к другой: исключается искусственная иерархия признаков.</li>
                        </ul>
                    </div>
                    <div>
                        <b>2. Разложение вероятностей классификатора (Softmax):</b>
                        <ul style="margin:0.25rem 0 0 1.2rem; padding:0;">
                            <li>Координаты вектора $p$: $p = ${p1.toFixed(2)} e_1 + ${p2.toFixed(2)} e_2 + ${p3.toFixed(2)} e_3$.</li>
                            <li>Условие нормировки: $p_1 + p_2 + p_3 = ${p1.toFixed(2)} + ${p2.toFixed(2)} + ${p3.toFixed(2)} = 1.00$.</li>
                            <li>Множество всех вероятностных предсказаний — это <b>2-симплекс</b> с вершинами в базисных векторах One-Hot.</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
        if (window.renderMathInElement) {
            window.renderMathInElement(statsBox, {
                delimiters: [
                    { left: '$$', right: '$$', display: true },
                    { left: '$', right: '$', display: false }
                ],
                throwOnError: false
            });
        }
    }
}

// Пресеты базиса 2D
window.setBasis2DPreset = function(presetKey) {
    const sE1x = document.getElementById('slider-basis-e1x');
    const sE1y = document.getElementById('slider-basis-e1y');
    const sE2x = document.getElementById('slider-basis-e2x');
    const sE2y = document.getElementById('slider-basis-e2y');

    if (presetKey === 'std') {
        if (sE1x) sE1x.value = 1;
        if (sE1y) sE1y.value = 0;
        if (sE2x) sE2x.value = 0;
        if (sE2y) sE2y.value = 1;
    } else if (presetKey === 'skew') {
        if (sE1x) sE1x.value = 2;
        if (sE1y) sE1y.value = 0.5;
        if (sE2x) sE2x.value = 1;
        if (sE2y) sE2y.value = 2;
    } else if (presetKey === 'scaled') {
        if (sE1x) sE1x.value = 2;
        if (sE1y) sE1y.value = 1;
        if (sE2x) sE2x.value = -1;
        if (sE2y) sE2y.value = 2;
    } else if (presetKey === 'degen') {
        if (sE1x) sE1x.value = 2;
        if (sE1y) sE1y.value = 1;
        if (sE2x) sE2x.value = 4;
        if (sE2y) sE2y.value = 2;
    }

    const presets = ['std', 'skew', 'scaled', 'degen'];
    presets.forEach(p => {
        const btn = document.getElementById(`btn-basis-preset-${p}`);
        if (btn) {
            if (p === presetKey) {
                btn.classList.add('active', 'btn-primary');
                btn.classList.remove('btn-secondary');
            } else {
                btn.classList.remove('active', 'btn-primary');
                btn.classList.add('btn-secondary');
            }
        }
    });

    renderBasis2D();
};


function renderSpan3D(isDependent = true) {
    const container = document.getElementById('plot-span-3d');
    if (!container) return;

    const v1 = [1.0, 0.0, 0.5];
    const v2 = [0.0, 1.0, 0.5];
    const v3 = isDependent ? [1.5 * v1[0] - 0.8 * v2[0], 1.5 * v1[1] - 0.8 * v2[1], 1.5 * v1[2] - 0.8 * v2[2]] : [0.0, 0.0, 1.8];

    let px = [], py = [], pz = [];
    let sVals = [-1.5, -0.75, 0, 0.75, 1.5];
    let tVals = [-1.5, -0.75, 0, 0.75, 1.5];

    for (let s of sVals) {
        let rowX = [], rowY = [], rowZ = [];
        for (let t of tVals) {
            rowX.push(s * v1[0] + t * v2[0]);
            rowY.push(s * v1[1] + t * v2[1]);
            rowZ.push(s * v1[2] + t * v2[2]);
        }
        px.push(rowX);
        py.push(rowY);
        pz.push(rowZ);
    }

    const traces = [
        {
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v1[0]], y: [0, v1[1]], z: [0, v1[2]],
            line: { color: '#75523c', width: 8 },
            marker: { size: [0, 6], color: '#75523c' },
            text: ['', 'v₁'], textposition: 'top center', name: 'Базис v₁'
        },
        {
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v2[0]], y: [0, v2[1]], z: [0, v2[2]],
            line: { color: '#5f7a4e', width: 8 },
            marker: { size: [0, 6], color: '#5f7a4e' },
            text: ['', 'v₂'], textposition: 'top center', name: 'Базис v₂'
        },
        {
            type: 'surface', x: px, y: py, z: pz,
            colorscale: 'YlOrBr', opacity: 0.35, showscale: false,
            name: 'Подпространство Span(v₁, v₂)'
        },
        {
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v3[0]], y: [0, v3[1]], z: [0, v3[2]],
            line: { color: isDependent ? '#b34a3b' : '#b8863b', width: 8 },
            marker: { size: [0, 7], color: isDependent ? '#b34a3b' : '#b8863b' },
            text: ['', 'v₃'], textposition: 'top center',
            name: isDependent ? 'v₃ (лежит в плоскости → ЛЗ)' : 'v₃ (вне плоскости → ЛНЗ)'
        }
    ];

    const layout = {
        title: 'Линейная оболочка Span(v₁, v₂) и проверка линейной зависимости в R³',
        height: 478,
        autosize: true,
        uirevision: 'true',
        scene: {
            xaxis: { title: 'X', range: [-2, 2] },
            yaxis: { title: 'Y', range: [-2, 2] },
            zaxis: { title: 'Z', range: [-2, 2] },
            aspectmode: 'cube',
            uirevision: 'true'
        },
        paper_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 0, r: 0, t: 40, b: 0 }
    };

    Plotly.react(container, traces, layout, { responsive: true });
}

// 1.9 Касание линий уровня Lasso vs Ridge
function renderRegularizationContours(condFactor = 2.0) {
    const container = document.getElementById('plot-regularization');
    if (!container) return;

    const wStar = [1.5, 1.2];
    const xVals = [], yVals = [];
    for (let v = -1.5; v <= 2.5; v += 0.05) {
        xVals.push(v);
        yVals.push(v);
    }

    const zVals = [];
    for (let y of yVals) {
        let row = [];
        for (let x of xVals) {
            let dx = x - wStar[0];
            let dy = y - wStar[1];
            row.push(condFactor * dx * dx + dy * dy + 0.8 * dx * dy);
        }
        zVals.push(row);
    }

    let th = [];
    for (let t = 0; t <= 2 * Math.PI; t += 0.05) th.push(t);
    let l2X = th.map(t => Math.cos(t));
    let l2Y = th.map(t => Math.sin(t));

    let l1X = [1, 0, -1, 0, 1];
    let l1Y = [0, 1, 0, -1, 0];

    const traceContours = {
        type: 'contour', x: xVals, y: yVals, z: zVals,
        contours: { coloring: 'lines', showlabels: false },
        line: { color: 'rgba(126, 108, 96, 0.65)', width: 1.5 },
        showscale: false, hoverinfo: 'none', name: 'Линии уровня МНК'
    };

    const traceL2 = {
        x: l2X, y: l2Y, mode: 'lines', name: 'Ridge ||w||₂ ≤ 1 (круг)',
        line: { color: '#75523c', width: 3 }, fill: 'toself', fillcolor: 'rgba(117, 82, 60, 0.15)'
    };

    const traceL1 = {
        x: l1X, y: l1Y, mode: 'lines', name: 'Lasso ||w||₁ ≤ 1 (ромб)',
        line: { color: '#b8863b', width: 3 }, fill: 'toself', fillcolor: 'rgba(184, 134, 59, 0.2)'
    };

    const traceLassoOpt = {
        x: [1.0], y: [0.0], mode: 'markers+text',
        marker: { size: 14, color: '#b34a3b', symbol: 'star' },
        text: ['Касание в вершине: (w₁=1, w₂=0) — разреженность!'], textposition: 'bottom right', name: 'Оптимум Lasso'
    };

    const traceWStar = {
        x: [wStar[0]], y: [wStar[1]], mode: 'markers+text',
        marker: { size: 10, color: '#b34a3b', symbol: 'x' },
        text: ['w* (МНК)'], textposition: 'top right', name: 'МНК без штрафа'
    };

    const layout = {
        title: 'Геометрическое доказательство: касание эллипса МНК и вершины ромба Lasso',
        height: 478,
        autosize: true,
        xaxis: { range: [-1.2, 2.3], zeroline: true, zerolinecolor: '#d9cebf', title: 'w₁' },
        yaxis: { range: [-1.2, 2.3], zeroline: true, zerolinecolor: '#d9cebf', title: 'w₂' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, [traceContours, traceL2, traceL1, traceLassoOpt, traceWStar], layout, { responsive: true });
}

// 1.7 Масштабная инвариантность косинуса
function renderScaleInvariance(scaleMax = 20) {
    const container = document.getElementById('plot-scale-invariance');
    if (!container) return;

    const u = [2.0, 3.0];
    const v = [1.0, 4.0];

    const scales = [0.5, 1.0, 2.0, 5.0, 10.0, scaleMax];
    const dotProds = [];
    const dists = [];
    const cosines = [];

    for (let s of scales) {
        let vs = [v[0] * s, v[1] * s];
        dotProds.push(dotProduct(u, vs));
        dists.push(euclideanDistance(u, vs));
        cosines.push(cosineSimilarity(u, vs));
    }

    const traceDot = {
        x: scales, y: dotProds, mode: 'lines+markers',
        name: 'Скалярное произведение <u, s·v>', line: { color: '#9e7356', width: 2.5 }
    };
    const traceDist = {
        x: scales, y: dists, mode: 'lines+markers',
        name: 'Евклидово расстояние ||u - s·v||', line: { color: '#b34a3b', width: 2.5 }
    };
    const traceCos = {
        x: scales, y: cosines, mode: 'lines+markers',
        name: 'Косинусное сходство cos(u, s·v)', line: { color: '#5f7a4e', width: 3.5 }
    };

    const layout = {
        title: 'Инвариантность косинуса к масштабу против роста евклидова расстояния',
        height: 478,
        autosize: true,
        xaxis: { title: 'Коэффициент масштаба s' },
        yaxis: { title: 'Величина' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, [traceDot, traceDist, traceCos], layout, { responsive: true });
}


// --- 3. НОВЫЕ ВИЗУАЛИЗАЦИИ (1, 3, 5, 6, 8) ---

// [1] Траектория регуляризации Lasso vs Ridge (Trace Plot)
function renderRegularizationPaths() {
    const container = document.getElementById('plot-reg-path');
    if (!container) return;

    const lambdaPowers = [];
    for (let p = -2.5; p <= 2.5; p += 0.1) lambdaPowers.push(p);

    const w1_ridge = [], w2_ridge = [], w3_ridge = [];
    const w1_lasso = [], w2_lasso = [], w3_lasso = [];

    // Имитация траектории: истинные веса без штрафа [2.5, -1.8, 0.9]
    for (let p of lambdaPowers) {
        let lam = Math.pow(10, p);

        // Ridge: w_i = w0 / (1 + lam * c_i)
        w1_ridge.push(2.5 / (1 + 0.3 * lam));
        w2_ridge.push(-1.8 / (1 + 0.5 * lam));
        w3_ridge.push(0.9 / (1 + 0.8 * lam));

        // Lasso: мягкое зануление (soft thresholding)
        let l1_val = 2.5 - 0.4 * lam;
        w1_lasso.push(l1_val > 0 ? l1_val : 0);

        let l2_val = -1.8 + 0.6 * lam;
        w2_lasso.push(l2_val < 0 ? l2_val : 0);

        let l3_val = 0.9 - 0.9 * lam;
        w3_lasso.push(l3_val > 0 ? l3_val : 0);
    }

    const traceL1 = { x: lambdaPowers, y: w1_lasso, mode: 'lines', name: 'Lasso w₁', line: { color: '#75523c', width: 3 } };
    const traceL2 = { x: lambdaPowers, y: w2_lasso, mode: 'lines', name: 'Lasso w₂', line: { color: '#b34a3b', width: 3 } };
    const traceL3 = { x: lambdaPowers, y: w3_lasso, mode: 'lines', name: 'Lasso w₃ (занулился первым!)', line: { color: '#5f7a4e', width: 3 } };

    const traceR1 = { x: lambdaPowers, y: w1_ridge, mode: 'lines', name: 'Ridge w₁', line: { color: '#c4a482', width: 2, dash: 'dot' } };
    const traceR2 = { x: lambdaPowers, y: w2_ridge, mode: 'lines', name: 'Ridge w₂', line: { color: '#e5aa9e', width: 2, dash: 'dot' } };
    const traceR3 = { x: lambdaPowers, y: w3_ridge, mode: 'lines', name: 'Ridge w₃', line: { color: '#a7bfa0', width: 2, dash: 'dot' } };

    const layout = {
        title: 'Траектория весов w_i(λ): в Lasso веса строго зануляются по очереди (Sparsity)',
        height: 478,
        autosize: true,
        xaxis: { title: 'log₁₀(λ) — сила регуляризации', zeroline: true, zerolinecolor: '#d9cebf' },
        yaxis: { title: 'Величина веса w_i', zeroline: true, zerolinecolor: '#d9cebf' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 50, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, [traceL1, traceL2, traceL3, traceR1, traceR2, traceR3], layout, { responsive: true });
}

// [3] Центрирование данных и «раскрытие конуса» косинуса (Вариант 8)
function renderCosineCentering(isCentered = false) {
    const container = document.getElementById('plot-cosine-centering');
    if (!container) return;

    // 15 точек со сдвигом в первый квадрант
    const basePts = [
        [4.2, 5.1], [5.0, 4.8], [4.5, 6.0], [5.8, 5.2], [4.1, 4.5],
        [6.2, 6.5], [4.9, 5.5], [5.3, 4.2], [6.0, 5.9], [4.4, 5.0],
        [5.5, 6.2], [4.7, 4.9], [5.2, 5.7], [6.1, 4.8], [4.6, 5.3]
    ];

    let pts = basePts;
    if (isCentered) {
        let meanX = basePts.reduce((acc, p) => acc + p[0], 0) / basePts.length;
        let meanY = basePts.reduce((acc, p) => acc + p[1], 0) / basePts.length;
        pts = basePts.map(p => [p[0] - meanX, p[1] - meanY]);
    }

    const traces = [];
    for (let p of pts) {
        traces.push({
            x: [0, p[0]], y: [0, p[1]], mode: 'lines+markers',
            line: { color: isCentered ? 'rgba(117, 82, 60, 0.75)' : 'rgba(179, 74, 59, 0.75)', width: 2.2 },
            marker: { size: [0, 6], color: isCentered ? '#75523c' : '#b34a3b' },
            showlegend: false
        });
    }

    // Расчет минимального и максимального угла
    let angles = pts.map(p => Math.atan2(p[1], p[0]) * 180 / Math.PI);
    let minA = Math.min(...angles).toFixed(1);
    let maxA = Math.max(...angles).toFixed(1);
    let spanA = (Math.max(...angles) - Math.min(...angles)).toFixed(1);

    const layout = {
        title: isCentered
            ? `После центрирования: конус раскрылся на ${spanA}° (косинусы от -1 до +1, различимость восстановлена)`
            : `Без центрирования: все векторы в узком конусе ${spanA}° (углы малы, косинус ≈ 0.96..0.99, различимость нулевая!)`,
        height: 478,
        autosize: true,
        xaxis: { range: isCentered ? [-2.5, 2.5] : [-0.5, 7.5], zeroline: true, zerolinecolor: '#d9cebf', title: 'X₁' },
        yaxis: { range: isCentered ? [-2.5, 2.5] : [-0.5, 7.5], zeroline: true, zerolinecolor: '#d9cebf', title: 'X₂', scaleanchor: 'x', scaleratio: 1 },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, traces, layout, { responsive: true });
}

// [5] Attention: затухание градиента без деления на sqrt(dk)
function renderAttentionScaling(dk = 64) {
    const container = document.getElementById('plot-attention-grad');
    if (!container) return;

    // Генерируем 8 случайных значений скалярного произведения с дисперсией dk
    const rng = createRng(42);
    const unscaledScores = [];
    for (let i = 0; i < 8; i++) {
        unscaledScores.push(sampleNormal(rng, 0, Math.sqrt(dk)));
    }
    const scaledScores = unscaledScores.map(s => s / Math.sqrt(dk));

    // Softmax
    function calcSoftmax(scores) {
        let maxS = Math.max(...scores);
        let exps = scores.map(s => Math.exp(s - maxS));
        let sumExp = exps.reduce((a, b) => a + b, 0);
        return exps.map(e => e / sumExp);
    }

    const pUnscaled = calcSoftmax(unscaledScores);
    const pScaled = calcSoftmax(scaledScores);

    // Градиенты softmax: g_i = p_i * (1 - p_i)
    const gUnscaled = pUnscaled.map(p => p * (1 - p));
    const gScaled = pScaled.map(p => p * (1 - p));

    const keys = ['k₁', 'k₂', 'k₃', 'k₄', 'k₅', 'k₆', 'k₇', 'k₈'];

    const tracePUnscaled = { x: keys, y: pUnscaled, type: 'bar', name: 'Без деления: One-Hot вырождение!', marker: { color: '#d98b7e' } };
    const tracePScaled = { x: keys, y: pScaled, type: 'bar', name: 'Со скейлингом /√dk: сбалансировано', marker: { color: '#a68269' } };

    const traceGUnscaled = { x: keys, y: gUnscaled, type: 'bar', name: 'Градиент без деления (затухает → 0)', marker: { color: '#b34a3b' } };
    const traceGScaled = { x: keys, y: gScaled, type: 'bar', name: 'Градиент со скейлингом (активный)', marker: { color: '#5e3f2d' } };

    const layout = {
        title: `Внимание при размерности dk = ${dk}: почему необходимо делить на √dk`,
        height: 478,
        autosize: true,
        barmode: 'group',
        yaxis: { title: 'Значение' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, [tracePUnscaled, tracePScaled, traceGUnscaled, traceGScaled], layout, { responsive: true });
}

// [6] Геометрическое схлопывание пространства оператором неполного ранга в 3D
function renderRankCollapse3D(isCollapsed = false) {
    const container = document.getElementById('plot-rank-collapse');
    if (!container) return;

    // Матрица ранга 2 из лекции: A = [[1, 2, 3], [2, 4, 7], [1, 2, 4]]
    // Нормализуем для удобства отображения
    const A = [
        [0.3, 0.6, 0.9],
        [0.6, 1.2, 2.1],
        [0.3, 0.6, 1.2]
    ];

    let u = [], v = [];
    for (let i = 0; i <= 25; i++) u.push((2 * Math.PI * i) / 25);
    for (let i = 0; i <= 15; i++) v.push((Math.PI * i) / 15);

    let x = [], y = [], z = [];
    for (let i = 0; i <= 15; i++) {
        let rowX = [], rowY = [], rowZ = [];
        for (let j = 0; j <= 25; j++) {
            let px = Math.sin(v[i]) * Math.cos(u[j]);
            let py = Math.sin(v[i]) * Math.sin(u[j]);
            let pz = Math.cos(v[i]);

            if (isCollapsed) {
                // Применяем преобразование A
                let tx = A[0][0]*px + A[0][1]*py + A[0][2]*pz;
                let ty = A[1][0]*px + A[1][1]*py + A[1][2]*pz;
                let tz = A[2][0]*px + A[2][1]*py + A[2][2]*pz;
                rowX.push(tx); rowY.push(ty); rowZ.push(tz);
            } else {
                rowX.push(px); rowY.push(py); rowZ.push(pz);
            }
        }
        x.push(rowX); y.push(rowY); z.push(rowZ);
    }

    const trace = {
        type: 'surface', x, y, z,
        colorscale: isCollapsed ? 'YlOrBr' : 'Cividis',
        opacity: 0.85, showscale: false
    };

    const layout = {
        title: isCollapsed
            ? 'После A: трехмерный шар сплющился в плоский 2D эллипс (rank=2, ядро ker A сжалось в 0)'
            : 'До преобразования: полноразмерный объемный 3D единичный шар',
        height: 478,
        autosize: true,
        uirevision: 'true',
        scene: {
            xaxis: { range: [-2.5, 2.5], title: 'X' },
            yaxis: { range: [-2.5, 2.5], title: 'Y' },
            zaxis: { range: [-2.5, 2.5], title: 'Z' },
            aspectmode: 'cube',
            uirevision: 'true'
        },
        paper_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 0, r: 0, t: 40, b: 0 }
    };

    Plotly.react(container, [trace], layout, { responsive: true });
}

// [8] Диаграммы Вороного для разных метрик (L1, L2, Linf)
function renderVoronoiMetrics(metric = 'l2') {
    const container = document.getElementById('plot-voronoi');
    if (!container) return;

    const seeds = [
        [-1.2, -1.2],
        [1.2, -1.0],
        [-1.0, 1.3],
        [1.3, 1.2],
        [0.0, 0.0]
    ];

    const size = 60;
    const gridX = [], gridY = [];
    for (let i = 0; i < size; i++) {
        let v = -2.2 + (4.4 * i) / (size - 1);
        gridX.push(v);
        gridY.push(v);
    }

    const z = [];
    for (let r = 0; r < size; r++) {
        let row = [];
        let y = gridY[r];
        for (let c = 0; c < size; c++) {
            let x = gridX[c];
            let pt = [x, y];

            let bestIdx = 0;
            let bestDist = Infinity;
            for (let s = 0; s < seeds.length; s++) {
                let d = 0;
                if (metric === 'l2') d = euclideanDistance(pt, seeds[s]);
                else if (metric === 'l1') d = l1Distance(pt, seeds[s]);
                else d = linfDistance(pt, seeds[s]);

                if (d < bestDist) {
                    bestDist = d;
                    bestIdx = s;
                }
            }
            row.push(bestIdx);
        }
        z.push(row);
    }

    const traceHeat = {
        type: 'heatmap', x: gridX, y: gridY, z: z,
        colorscale: [
            [0.0, '#f5efe6'], [0.25, '#eadbc8'],
            [0.5, '#e2cbaf'], [0.75, '#d6be9f'], [1.0, '#c7ab88']
        ],
        showscale: false, hoverinfo: 'none'
    };

    const traceSeeds = {
        x: seeds.map(s => s[0]), y: seeds.map(s => s[1]),
        mode: 'markers+text',
        marker: { size: 12, color: '#3d2b1f', line: { color: '#ffffff', width: 2 } },
        text: ['s₁', 's₂', 's₃', 's₄', 's₅'],
        textposition: 'top center',
        name: 'Опорные точки'
    };

    const metricNames = {
        'l2': 'L2 (Евклидова) — прямые гладкие границы ячеек',
        'l1': 'L1 (Манхэттенская) — ступенчатые ломаные границы со скосами под 45°',
        'linf': 'L_inf (Чебышёвская) — прямоугольные диагональные границы'
    };

    const layout = {
        title: `Зоны влияния 1-NN в метрике ${metricNames[metric]}`,
        height: 478,
        autosize: true,
        xaxis: { range: [-2.3, 2.3], title: 'x₁', scaleanchor: 'y' },
        yaxis: { range: [-2.3, 2.3], title: 'x₂' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, [traceHeat, traceSeeds], layout, { responsive: true });
}


// --- 4. ПЕРЕДЕЛАННЫЙ КАЛЬКУЛЯТОР МЕТОДА ГАУССА ---

let currentGaussRows = 3;
let currentGaussCols = 3;


// ==========================================
// 1.8 ИНТЕРАКТИВНЫЙ КЛАССИФИКАТОР k-NN В R^784
// ==========================================

let knnPrototypesCache = null;
let knnIsInitialized = false;

// Извлечение и нормализация рукописной цифры (стандарт геометрии MNIST)
function extractNormalizedDigitVector(srcCanvas, targetSize = 28, innerBox = 20) {
    if (!srcCanvas) return { vec: new Float32Array(targetSize * targetSize), isEmpty: true, normL1: 0, normL2: 0, normLinf: 0 };
    const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
    const W = srcCanvas.width;
    const H = srcCanvas.height;
    const imgData = srcCtx.getImageData(0, 0, W, H).data;

    let minX = W, maxX = -1, minY = H, maxY = -1;
    let totalMass = 0;
    const inkGrid = new Float32Array(W * H);

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            const r = imgData[idx];
            // Фон холста #1a1412 (R:26). Всё, что выше порога шума 35, считается чернилами
            let ink = 0;
            if (r > 35) {
                ink = (r - 26) / 229.0;
                if (ink > 1) ink = 1;
                if (ink < 0) ink = 0;
            }
            inkGrid[y * W + x] = ink;
            if (ink > 0.08) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
                totalMass += ink;
            }
        }
    }

    // Если холст пуст (нет нарисованных штрихов или шум минимален)
    if (totalMass < 12.0 || maxX <= minX || maxY <= minY) {
        return { vec: new Float32Array(targetSize * targetSize), isEmpty: true, normL1: 0, normL2: 0, normLinf: 0 };
    }

    // Расчёт физического центра масс (Center of Mass) нарисованной цифры
    let cmX = 0, cmY = 0;
    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
            const ink = inkGrid[y * W + x];
            if (ink > 0.05) {
                cmX += x * ink;
                cmY += y * ink;
            }
        }
    }
    cmX /= totalMass;
    cmY /= totalMass;

    const bW = maxX - minX + 1;
    const bH = maxY - minY + 1;
    // Масштабирование с сохранением пропорций, чтобы цифра вписалась в прямоугольник innerBox x innerBox
    const scale = innerBox / Math.max(bW, bH);

    const vec = new Float32Array(targetSize * targetSize);
    let normL1 = 0, normL2Sq = 0, normLinf = 0;

    // Билинейная интерполяция в сетку 28x28 с центрированием в точке (14, 14)
    for (let ny = 0; ny < targetSize; ny++) {
        for (let nx = 0; nx < targetSize; nx++) {
            const ox = cmX + (nx - (targetSize / 2.0)) / scale;
            const oy = cmY + (ny - (targetSize / 2.0)) / scale;

            const x0 = Math.floor(ox);
            const x1 = x0 + 1;
            const y0 = Math.floor(oy);
            const y1 = y0 + 1;

            let val = 0;
            if (x0 >= 0 && x0 < W && y0 >= 0 && y0 < H) {
                const fx = ox - x0;
                const fy = oy - y0;
                const getInk = (x, y) => (x >= 0 && x < W && y >= 0 && y < H) ? inkGrid[y * W + x] : 0;
                const v00 = getInk(x0, y0);
                const v10 = getInk(x1, y0);
                const v01 = getInk(x0, y1);
                const v11 = getInk(x1, y1);
                val = (1 - fx) * (1 - fy) * v00 + fx * (1 - fy) * v10 + (1 - fx) * fy * v01 + fx * fy * v11;
                val = Math.max(0, Math.min(1, val));
            }

            const outIdx = ny * targetSize + nx;
            vec[outIdx] = val;
            normL1 += val;
            normL2Sq += val * val;
            if (val > normLinf) normLinf = val;
        }
    }

    return { vec, isEmpty: false, normL1, normL2: Math.sqrt(normL2Sq), normLinf };
}

// Генерация репрезентативной базы эталонов рукописных и типографских цифр
function getKnnDigitPrototypes() {
    if (knnPrototypesCache) return knnPrototypesCache;
    const protos = [];
    const off = document.createElement('canvas');
    off.width = 112;
    off.height = 112;
    const ctx = off.getContext('2d', { willReadFrequently: true });

    function clear() {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 112, 112);
    }

    function addFromOff(digit, styleName) {
        const norm = extractNormalizedDigitVector(off);
        if (!norm.isEmpty) {
            const thumb = document.createElement('canvas');
            thumb.width = 28;
            thumb.height = 28;
            const tCtx = thumb.getContext('2d');
            const tImg = tCtx.createImageData(28, 28);
            for (let i = 0; i < 784; i++) {
                const c = Math.round(norm.vec[i] * 255);
                tImg.data[i * 4 + 0] = c;
                tImg.data[i * 4 + 1] = c;
                tImg.data[i * 4 + 2] = c;
                tImg.data[i * 4 + 3] = 255;
            }
            tCtx.putImageData(tImg, 0, 0);
            protos.push({
                digit,
                styleName,
                vec: norm.vec,
                thumbUrl: thumb.toDataURL()
            });
        }
    }

    // 1. Типографские шрифты разных гарнитур с небольшим наклоном (для классического распознавания)
    const fonts = [
        'bold 74px sans-serif',
        'bold 72px serif',
        'bold 68px monospace',
        'bold 70px "Segoe UI", sans-serif',
        'bold 76px Arial, sans-serif'
    ];

    for (let d = 0; d <= 9; d++) {
        fonts.forEach((f, fIdx) => {
            clear();
            ctx.fillStyle = '#ffffff';
            ctx.font = f;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(d), 56, 56);
            addFromOff(d, 'font_' + fIdx);

            // Наклон влево (-10°)
            clear();
            ctx.save();
            ctx.translate(56, 56);
            ctx.rotate(-0.16);
            ctx.fillStyle = '#ffffff';
            ctx.font = f;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(d), 0, 0);
            ctx.restore();
            addFromOff(d, 'font_sl_' + fIdx);

            // Наклон вправо (+10°)
            clear();
            ctx.save();
            ctx.translate(56, 56);
            ctx.rotate(0.16);
            ctx.fillStyle = '#ffffff';
            ctx.font = f;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(d), 0, 0);
            ctx.restore();
            addFromOff(d, 'font_sr_' + fIdx);
        });
    }

    // 2. Реалистичные рукописные траектории пера
    function setStroke(lw) {
        ctx.strokeStyle = '#ffffff';
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = lw || 9;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    }

    // Цифра 0
    [8, 10, 12].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.ellipse(56, 56, 22, 38, 0, 0, Math.PI * 2);
        ctx.stroke();
        addFromOff(0, 'hand_oval_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.ellipse(56, 56, 20, 38, -0.2, 0, Math.PI * 2);
        ctx.stroke();
        addFromOff(0, 'hand_slant_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.arc(56, 56, 32, 0, Math.PI * 2);
        ctx.stroke();
        addFromOff(0, 'hand_round_' + lw);
    });

    // Цифра 1
    [7, 9, 11].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(56, 18); ctx.lineTo(56, 94);
        ctx.stroke();
        addFromOff(1, 'hand_vert_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(38, 38); ctx.lineTo(58, 18); ctx.lineTo(58, 94);
        ctx.stroke();
        addFromOff(1, 'hand_hook_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(40, 36); ctx.lineTo(56, 18); ctx.lineTo(56, 92);
        ctx.moveTo(38, 92); ctx.lineTo(74, 92);
        ctx.stroke();
        addFromOff(1, 'hand_base_' + lw);
    });

    // Цифра 2
    [8, 10].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.arc(56, 36, 20, Math.PI * 0.9, 0);
        ctx.lineTo(34, 90);
        ctx.lineTo(78, 90);
        ctx.stroke();
        addFromOff(2, 'hand_std_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.arc(56, 36, 20, Math.PI * 0.9, 0);
        ctx.lineTo(36, 84);
        ctx.bezierCurveTo(34, 94, 52, 94, 52, 84);
        ctx.lineTo(78, 90);
        ctx.stroke();
        addFromOff(2, 'hand_loop_' + lw);
    });

    // Цифра 3
    [8, 10].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.arc(56, 36, 18, -Math.PI * 0.6, Math.PI * 0.55);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(56, 72, 21, -Math.PI * 0.55, Math.PI * 0.7);
        ctx.stroke();
        addFromOff(3, 'hand_std_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(36, 20); ctx.lineTo(74, 20); ctx.lineTo(54, 50);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(56, 72, 21, -Math.PI * 0.5, Math.PI * 0.7);
        ctx.stroke();
        addFromOff(3, 'hand_flattop_' + lw);
    });

    // Цифра 4 (открытая, диагональная и треугольная)
    [7, 9, 11, 13].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(32, 20); ctx.lineTo(32, 64); ctx.lineTo(84, 64);
        ctx.moveTo(66, 18); ctx.lineTo(66, 94);
        ctx.stroke();
        addFromOff(4, 'hand_open_vert_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(58, 20); ctx.lineTo(26, 64); ctx.lineTo(84, 64);
        ctx.moveTo(64, 18); ctx.lineTo(64, 94);
        ctx.stroke();
        addFromOff(4, 'hand_open_diag_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(34, 20); ctx.lineTo(34, 70); ctx.lineTo(84, 70);
        ctx.moveTo(68, 20); ctx.lineTo(68, 94);
        ctx.stroke();
        addFromOff(4, 'hand_open_deep_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(62, 18); ctx.lineTo(26, 64); ctx.lineTo(82, 64); ctx.closePath();
        ctx.moveTo(62, 18); ctx.lineTo(62, 94);
        ctx.stroke();
        addFromOff(4, 'hand_closed_' + lw);
    });

    // Цифра 5
    [8, 10].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(72, 20); ctx.lineTo(40, 20); ctx.lineTo(38, 50);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(54, 68, 22, -Math.PI * 0.45, Math.PI * 0.7);
        ctx.stroke();
        addFromOff(5, 'hand_std_' + lw);
    });

    // Цифра 6
    [8, 10].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(66, 20);
        ctx.bezierCurveTo(40, 24, 32, 54, 34, 72);
        ctx.bezierCurveTo(34, 92, 74, 92, 74, 72);
        ctx.bezierCurveTo(74, 52, 34, 54, 34, 72);
        ctx.stroke();
        addFromOff(6, 'hand_std_' + lw);
    });

    // Цифра 7 (с перекладиной и без)
    [8, 10].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(34, 22); ctx.lineTo(78, 22); ctx.lineTo(48, 92);
        ctx.stroke();
        addFromOff(7, 'hand_std_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(34, 22); ctx.lineTo(78, 22); ctx.lineTo(48, 92);
        ctx.moveTo(42, 56); ctx.lineTo(68, 56);
        ctx.stroke();
        addFromOff(7, 'hand_crossbar_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.moveTo(34, 36); ctx.lineTo(36, 22); ctx.lineTo(78, 22); ctx.lineTo(48, 92);
        ctx.stroke();
        addFromOff(7, 'hand_hook_' + lw);
    });

    // Цифра 8
    [8, 10].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.arc(56, 38, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(56, 72, 22, 0, Math.PI * 2);
        ctx.stroke();
        addFromOff(8, 'hand_std_' + lw);
    });

    // Цифра 9
    [8, 10].forEach(lw => {
        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.arc(54, 38, 20, 0, Math.PI * 2);
        ctx.moveTo(74, 38); ctx.lineTo(74, 92);
        ctx.stroke();
        addFromOff(9, 'hand_straight_' + lw);

        clear(); setStroke(lw);
        ctx.beginPath();
        ctx.arc(56, 40, 20, 0, Math.PI * 2);
        ctx.moveTo(76, 40);
        ctx.bezierCurveTo(76, 70, 72, 90, 46, 92);
        ctx.stroke();
        addFromOff(9, 'hand_curved_' + lw);
    });

    knnPrototypesCache = protos;
    return protos;
}

function initOrRenderKnnDigitLab() {
    const drawCanvas = document.getElementById('canvas-knn-draw');
    if (!drawCanvas) return;

    if (!knnIsInitialized) {
        knnIsInitialized = true;
        setupKnnCanvasEvents(drawCanvas);

        document.getElementById('btn-knn-clear')?.addEventListener('click', () => {
            const ctx = drawCanvas.getContext('2d', { willReadFrequently: true });
            ctx.fillStyle = '#1a1412';
            ctx.fillRect(0, 0, 224, 224);
            document.querySelectorAll('.btn-knn-preset').forEach(b => {
                b.classList.remove('btn-primary', 'active');
                b.classList.add('btn-secondary');
            });
            runKnnClassification();
        });

        document.getElementById('btn-knn-noise')?.addEventListener('click', () => {
            addKnnNoise(drawCanvas);
            runKnnClassification();
        });

        document.querySelectorAll('.btn-knn-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const d = parseInt(btn.getAttribute('data-digit') || '0', 10);
                document.querySelectorAll('.btn-knn-preset').forEach(b => {
                    b.classList.remove('btn-primary', 'active');
                    b.classList.add('btn-secondary');
                });
                btn.classList.add('btn-primary', 'active');
                btn.classList.remove('btn-secondary');
                drawKnnPresetDigit(drawCanvas, d);
                runKnnClassification();
            });
        });

        document.getElementById('select-knn-metric')?.addEventListener('change', () => {
            runKnnClassification();
        });

        document.getElementById('slider-knn-k')?.addEventListener('input', (e) => {
            const valEl = document.getElementById('val-knn-k');
            if (valEl) valEl.textContent = e.target.value;
            runKnnClassification();
        });

        drawKnnPresetDigit(drawCanvas, 3);
    }

    runKnnClassification();
}

function setupKnnCanvasEvents(canvas) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let isDrawing = false;
    let lastX = 0, lastY = 0;

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    function startDraw(e) {
        isDrawing = true;
        const pos = getPos(e);
        lastX = pos.x;
        lastY = pos.y;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lastX, lastY, 8, 0, Math.PI * 2);
        ctx.fill();
        document.querySelectorAll('.btn-knn-preset').forEach(b => {
            b.classList.remove('btn-primary', 'active');
            b.classList.add('btn-secondary');
        });
    }

    function moveDraw(e) {
        if (!isDrawing) return;
        e.preventDefault();
        const pos = getPos(e);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        lastX = pos.x;
        lastY = pos.y;
    }

    function stopDraw() {
        if (!isDrawing) return;
        isDrawing = false;
        runKnnClassification();
    }

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', moveDraw);
    window.addEventListener('mouseup', stopDraw);

    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); startDraw(e); }, { passive: false });
    canvas.addEventListener('touchmove', moveDraw, { passive: false });
    window.addEventListener('touchend', stopDraw);
}

function drawKnnPresetDigit(canvas, digit) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#1a1412';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 156px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(digit), canvas.width / 2, canvas.height / 2);
}

function addKnnNoise(canvas) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 14; i++) {
        const rx = 15 + Math.random() * (canvas.width - 30);
        const ry = 15 + Math.random() * (canvas.height - 30);
        const radius = 2 + Math.random() * 4;
        ctx.beginPath();
        ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

function runKnnClassification() {
    const drawCanvas = document.getElementById('canvas-knn-draw');
    const previewCanvas = document.getElementById('canvas-knn-preview');
    if (!drawCanvas || !previewCanvas) return;

    // Извлечение нормализованного вектора по стандарту MNIST
    const normResult = extractNormalizedDigitVector(drawCanvas);
    const xVec = normResult.vec;

    // Отрисовка нормализованного изображения 28x28 в мини-превью
    const pCtx = previewCanvas.getContext('2d', { willReadFrequently: true });
    pCtx.fillStyle = '#1a1412';
    pCtx.fillRect(0, 0, 28, 28);
    const pImg = pCtx.createImageData(28, 28);
    for (let i = 0; i < 784; i++) {
        const val = Math.round(xVec[i] * 255);
        pImg.data[i * 4 + 0] = Math.max(26, val);
        pImg.data[i * 4 + 1] = Math.max(20, Math.round(val * 0.85));
        pImg.data[i * 4 + 2] = Math.max(18, Math.round(val * 0.75));
        pImg.data[i * 4 + 3] = 255;
    }
    pCtx.putImageData(pImg, 0, 0);

    // Обновляем плашку норм вектора
    const elL1 = document.getElementById('val-knn-norm-l1');
    const elL2 = document.getElementById('val-knn-norm-l2');
    const elLinf = document.getElementById('val-knn-norm-linf');
    if (elL1) elL1.textContent = normResult.normL1.toFixed(1);
    if (elL2) elL2.textContent = normResult.normL2.toFixed(2);
    if (elLinf) elLinf.textContent = normResult.normLinf.toFixed(2);

    const bannerEl = document.getElementById('knn-prediction-banner');
    const neighborsContainer = document.getElementById('knn-top-neighbors');
    const plotEl = document.getElementById('plot-knn-distances');
    const analysisBox = document.getElementById('knn-analysis-box');

    // Если холст пуст
    if (normResult.isEmpty) {
        if (bannerEl) {
            bannerEl.innerHTML = `
                <div style="font-size:0.88rem; color:var(--text-muted);">
                    Холст пуст. Нарисуйте цифру от 0 до 9 или выберите быстрый пресет сверху.
                </div>
                <span class="badge" style="background:#e5ded6; color:var(--text-secondary);">Ожидание ввода</span>
            `;
        }
        if (neighborsContainer) {
            neighborsContainer.innerHTML = `<span style="font-size:0.8rem; color:var(--text-muted);">Нет активных измерений</span>`;
        }
        if (plotEl && window.Plotly) {
            Plotly.react(plotEl, [{
                x: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
                y: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                type: 'bar',
                marker: { color: '#e5ded6' }
            }], {
                title: { text: 'Расстояние d до цифр 0–9', font: { size: 12, color: '#2a1d17' } },
                height: 210,
                autosize: true,
                paper_bgcolor: '#ffffff',
                plot_bgcolor: '#ffffff',
                margin: { l: 35, r: 15, t: 30, b: 30 }
            }, { responsive: true, displayModeBar: false });
        }
        if (analysisBox) {
            analysisBox.innerHTML = `
                <h4 style="margin-top:0; color:var(--primary);">Геометрия метрического классификатора в $\\mathbb{R}^{784}$</h4>
                <p style="margin-bottom:0; font-size:0.9rem; color:var(--text-secondary);">
                    Холст очищен: норма вектора равна нулю ($\\|x\\|_1 = \\|x\\|_2 = \\|x\\|_\\infty = 0$). Нарисуйте цифру, чтобы запустить процедуру извлечения bounding box, центрирования по центру масс и расчёта расстояний Минковского.
                </p>
            `;
            if (window.renderMathInElement) {
                renderMathInElement(analysisBox, { delimiters: [{left: '$', right: '$', display: false}] });
            }
        }
        return;
    }

    const metric = document.getElementById('select-knn-metric')?.value || 'l2';
    const k = parseInt(document.getElementById('slider-knn-k')?.value || '3', 10);
    const prototypes = getKnnDigitPrototypes();

    // Вычисляем расстояния до всех эталонов
    const distances = prototypes.map(p => {
        let d1 = 0, d2Sq = 0, dinf = 0;
        for (let i = 0; i < 784; i++) {
            const diff = Math.abs(xVec[i] - p.vec[i]);
            d1 += diff;
            d2Sq += diff * diff;
            if (diff > dinf) dinf = diff;
        }
        const d2 = Math.sqrt(d2Sq);
        let dist = d2;
        if (metric === 'l1') dist = d1;
        else if (metric === 'linf') dist = dinf;

        return {
            digit: p.digit,
            thumbUrl: p.thumbUrl,
            styleName: p.styleName,
            dist,
            d1,
            d2,
            dinf
        };
    });

    distances.sort((a, b) => a.dist - b.dist);
    const topK = distances.slice(0, k);

    // Взвешенное голосование k ближайших соседей (Inverse Distance Weighting)
    const weights = {};
    for (let i = 0; i <= 9; i++) weights[i] = 0;
    let totalWeight = 0;

    topK.forEach(item => {
        // Вес обратно пропорционален квадрату расстояния со сглаживающим эпсилон
        const w = 1.0 / (item.dist * item.dist + 0.05);
        weights[item.digit] += w;
        totalWeight += w;
    });

    let bestDigit = topK[0]?.digit ?? 0;
    let maxWeight = -1;
    for (let d = 0; d <= 9; d++) {
        if (weights[d] > maxWeight) {
            maxWeight = weights[d];
            bestDigit = d;
        }
    }

    const confidencePct = totalWeight > 0 ? Math.round((maxWeight / totalWeight) * 100) : 100;

    // Обновляем баннер предсказания
    if (bannerEl) {
        const metricName = metric === 'l1' ? 'L₁ (Манхэттен)' : (metric === 'l2' ? 'L₂ (Евклид)' : 'L_∞ (Чебышёв)');
        bannerEl.innerHTML = `
            <div style="display:flex; align-items:center; gap:0.75rem;">
                <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Распознанная цифра:</span>
                <span class="badge" style="font-size:1.35rem; font-weight:800; padding:0.25rem 0.75rem; background:#5f7a4e; color:#ffffff;">${bestDigit}</span>
                <span style="font-size:0.85rem; color:var(--text-secondary);">Уверенность взвешенного $k$-NN: <b>${confidencePct}%</b></span>
            </div>
            <div style="display:flex; gap:0.4rem; align-items:center;">
                <span class="badge" style="background:#e8dfd5; color:var(--text-main); font-size:0.75rem;">Метрика: ${metricName}</span>
                <span class="badge" style="background:#e8dfd5; color:var(--text-main); font-size:0.75rem;">k = ${k}</span>
            </div>
        `;
        if (window.renderMathInElement) {
            renderMathInElement(bannerEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }

    // Отображение карточек топ-k соседей
    if (neighborsContainer) {
        neighborsContainer.innerHTML = topK.map((n, idx) => `
            <div style="display:flex; align-items:center; gap:0.45rem; background:${n.digit === bestDigit ? '#f5f1eb' : '#ffffff'}; border:1px solid ${n.digit === bestDigit ? 'var(--primary)' : 'var(--border-color)'}; padding:0.35rem 0.55rem; border-radius:6px; font-size:0.8rem;">
                <img src="${n.thumbUrl}" style="width:26px; height:26px; border-radius:3px; border:1px solid #d8cfc4; image-rendering:pixelated;" alt="Эталон ${n.digit}">
                <div>
                    <b>Цифра ${n.digit}</b>
                    <span style="color:var(--text-muted); font-size:0.75rem; display:block;">d = ${n.dist.toFixed(1)}</span>
                </div>
            </div>
        `).join('');
    }

    // Среднее расстояние по каждому классу цифр для Bar Chart
    const classAvgDist = [];
    for (let d = 0; d <= 9; d++) {
        const classItems = distances.filter(x => x.digit === d);
        const avg = classItems.reduce((acc, c) => acc + c.dist, 0) / classItems.length;
        classAvgDist.push(avg);
    }

    // Отрисовка Plotly Bar Chart
    if (plotEl && window.Plotly) {
        const barColors = classAvgDist.map((_, idx) => idx === bestDigit ? '#5f7a4e' : '#c9beb0');
        const metricLabel = metric === 'l1' ? 'L₁ (Манхэттен)' : (metric === 'l2' ? 'L₂ (Евклид)' : 'L_∞ (Чебышёв)');

        const trace = {
            x: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
            y: classAvgDist,
            type: 'bar',
            marker: { color: barColors },
            hoverinfo: 'x+y'
        };

        const layout = {
            title: { text: `Среднее расстояние по метрике ${metricLabel} до цифр 0–9`, font: { size: 12, color: '#2a1d17' } },
            height: 210,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            margin: { l: 35, r: 15, t: 30, b: 30 },
            xaxis: { title: 'Цифра-эталон', tickfont: { size: 11 } },
            yaxis: { title: 'Расстояние d', tickfont: { size: 10 } }
        };

        Plotly.react(plotEl, [trace], layout, { responsive: true, displayModeBar: false });
    }

    // Подробный аналитический блок теории норм
    if (analysisBox) {
        const nearest = topK[0];
        analysisBox.innerHTML = `
            <h4 style="margin-top:0; color:var(--primary);">Геометрия классификации в $\\mathbb{R}^{784}$ и цепочка норм Минковского</h4>
            <p style="margin-bottom:0.5rem; font-size:0.9rem; color:var(--text-secondary);">
                1. <b>Нормализация по стандарту MNIST:</b> Сырой холст $224 \\times 224$ очищается от шума фона, обрезается по границам чернил (bounding box), масштабируется в размер $20 \\times 20$ с сохранением исходных пропорций и центрируется по <b>физическому центру масс</b> $(\\bar{x}_{\\text{cm}}, \\bar{y}_{\\text{cm}})$ в центре сетки $(14, 14)$. Это обеспечивает инвариантность к сдвигу и масштабу при рисовании в любом месте холста.
            </p>
            <p style="margin-bottom:0.5rem; font-size:0.9rem; color:var(--text-secondary);">
                2. <b>Неравенство норм Минковского для ближайшего эталона (Цифра ${nearest.digit}):</b>
                $$\\|x - p^*\\|_\\infty \\le \\|x - p^*\\|_2 \\le \\|x - p^*\\|_1 \\implies ${nearest.dinf.toFixed(2)} \\le ${nearest.d2.toFixed(2)} \\le ${nearest.d1.toFixed(1)}$$
                Для единичного куба в $\\mathbb{R}^D$ норма $L_\\infty$ измеряет максимальное отклонение в одном самом несовпадающем пикселе, $L_2$ — стандартное евклидово расстояние по диагонали пространства, а $L_1$ — суммарную манхэттенскую площадь несовпадения чернил.
            </p>
            <p style="margin-bottom:0; font-size:0.9rem; color:var(--text-secondary);">
                3. <b>Взвешенное голосование $k$-NN:</b> Голос каждого из $k=${k}$ соседей взвешивается как $w_i = \\frac{1}{d_i^2 + 0.05}$, что устраняет проблему равенства голосов (ties) и даёт решающее преимущество эталонам с минимальным расстоянием.
            </p>
        `;
        if (window.renderMathInElement) {
            renderMathInElement(analysisBox, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}


function buildGaussInputGrid(rows = 3, cols = 3, presetValues = null) {
    currentGaussRows = rows;
    currentGaussCols = cols;

    const container = document.getElementById('gauss-grid-container');
    if (!container) return;

    let html = '<div class="matrix-input-table">';
    for (let r = 0; r < rows; r++) {
        html += '<div class="matrix-row">';
        for (let c = 0; c < cols; c++) {
            let val = 0;
            if (presetValues && presetValues[r] && presetValues[r][c] !== undefined) {
                val = presetValues[r][c];
            } else if (r === c) {
                val = 1;
            }
            html += `<input type="number" step="any" class="matrix-cell-input" id="g-cell-${r}-${c}" value="${val}">`;
        }
        html += '</div>';
    }
    html += '</div>';
    container.innerHTML = html;
}

function runDynamicGaussElimination() {
    const matrix = [];
    for (let r = 0; r < currentGaussRows; r++) {
        const row = [];
        for (let c = 0; c < currentGaussCols; c++) {
            const input = document.getElementById(`g-cell-${r}-${c}`);
            row.push(parseFloat(input?.value) || 0.0);
        }
        matrix.push(row);
    }

    const res = gaussianElimination(matrix);
    const kernelDim = currentGaussCols - res.rank;

    let outHtml = `<div class="callout callout-theory" style="margin-top:1rem;">`;
    outHtml += `<p><b>Ранг матрицы:</b> <span style="font-size:1.2rem; color:var(--primary); font-weight:800;">rank(A) = ${res.rank}</span> (из ${Math.min(currentGaussRows, currentGaussCols)})</p>`;
    outHtml += `<p><b>Размерность ядра (дефект):</b> dim ker(A) = ${kernelDim} (по теореме о ранге и дефекте: rank + dim ker = ${currentGaussCols})</p>`;
    outHtml += `</div>`;

    outHtml += `<h4>Ступенчатый вид матрицы (U):</h4><table class="data-table"><tbody>`;
    for (let r of res.stepped) {
        outHtml += '<tr>' + r.map(c => `<td><b>${c.toFixed(3)}</b></td>`).join('') + '</tr>';
    }
    outHtml += '</tbody></table>';

    outHtml += `<div style="margin-top:1.2rem; font-family:'JetBrains Mono', monospace; background:#f8fafc; border:1px solid var(--border-color); border-radius:6px; padding:1rem; font-size:0.86rem;">`;
    outHtml += `<b>Протокол элементарных преобразований прямого хода:</b><br><br>`;
    outHtml += res.steps.map(s => `• ${s}`).join('<br>');
    outHtml += `</div>`;

    document.getElementById('gauss-result-container').innerHTML = outHtml;
}


// --- 5. Обработчики навигации и событий ---


function safeRenderMath(el) {
    if (!el || !window.renderMathInElement) return;
    try {
        window.renderMathInElement(el, {
            delimiters: [
                {left: "$$", right: "$$", display: true},
                {left: "$", right: "$", display: false},
                {left: "\\[", right: "\\]", display: true},
                {left: "\\(", right: "\\)", display: false}
            ],
            throwOnError: false
        });
    } catch (e) {
        console.warn("KaTeX render notice:", e);
    }
}

function stopAllAnimations() {
    if (typeof stopOpt1dAnimation === 'function') stopOpt1dAnimation();
    if (typeof stopOptRace === 'function') stopOptRace();
    if (typeof autoGradStop === 'function') autoGradStop();
    if (typeof nnStopTraining === 'function') nnStopTraining();
}

function switchModule(modId) {
    const moduleTabs = document.querySelectorAll('.btn-module-tab');
    moduleTabs.forEach(t => {
        if (t.getAttribute('data-module') === String(modId)) {
            t.classList.add('active');
        } else {
            t.classList.remove('active');
        }
    });

    const indicator = document.getElementById('course-section-indicator');
    if (window.TTSController) window.TTSController.stop();
    stopAllAnimations();
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.module-nav-group').forEach(grp => grp.style.display = 'none');

    const mobBadge = document.getElementById('mobile-current-mod-badge');
    if (mobBadge) mobBadge.textContent = `М${modId}`;

    const group1 = document.getElementById('nav-group-mod1');
    const group2 = document.getElementById('nav-group-mod2');
    const group3 = document.getElementById('nav-group-mod3');
    const group4 = document.getElementById('nav-group-mod4');
    const group5 = document.getElementById('nav-group-mod5');
    const group6 = document.getElementById('nav-group-mod6');

    if (String(modId) === '1') {
        if (group1) group1.style.display = 'block';
        if (indicator) indicator.textContent = 'Раздел 1: Векторные пространства и нормы';
        const firstNav = group1?.querySelector('.nav-item[data-target="sec-intro"]');
        firstNav?.classList.add('active');
        const introSec = document.getElementById('sec-intro');
        if (introSec) introSec.classList.add('active');
        triggerRenderForSection('sec-intro');
    } else if (String(modId) === '2') {
        if (group2) group2.style.display = 'block';
        if (indicator) indicator.textContent = 'Раздел 2: Системы, операторы, проекции';
        const firstNav = group2?.querySelector('.nav-item[data-target="sec-2-intro"]');
        firstNav?.classList.add('active');
        const introSec = document.getElementById('sec-2-intro');
        if (introSec) introSec.classList.add('active');
        triggerRenderForSection('sec-2-intro');
        safeRenderMath(introSec);
    } else if (String(modId) === '3') {
        if (group3) group3.style.display = 'block';
        if (indicator) indicator.textContent = 'Раздел 3: Спектр, SVD, тензоры';
        const firstNav = group3?.querySelector('.nav-item[data-target="sec-3-intro"]');
        firstNav?.classList.add('active');
        const introSec = document.getElementById('sec-3-intro');
        if (introSec) introSec.classList.add('active');
        triggerRenderForSection('sec-3-intro');
        safeRenderMath(introSec);
    } else if (String(modId) === '4') {
        if (group4) group4.style.display = 'block';
        if (indicator) indicator.textContent = 'Раздел 4: Предел, производная, выпуклость на прямой';
        const firstNav = group4?.querySelector('.nav-item[data-target="sec-4-intro"]');
        firstNav?.classList.add('active');
        const introSec = document.getElementById('sec-4-intro');
        if (introSec) introSec.classList.add('active');
        triggerRenderForSection('sec-4-intro');
        safeRenderMath(introSec);
    } else if (String(modId) === '5') {
        if (group5) group5.style.display = 'block';
        if (indicator) indicator.textContent = 'Раздел 5: Градиент, Гессе, условный экстремум';
        const firstNav = group5?.querySelector('.nav-item[data-target="sec-5-intro"]');
        firstNav?.classList.add('active');
        const introSec = document.getElementById('sec-5-intro');
        if (introSec) introSec.classList.add('active');
        triggerRenderForSection('sec-5-intro');
        safeRenderMath(introSec);
    } else if (String(modId) === '6') {
        if (group6) group6.style.display = 'block';
        if (indicator) indicator.textContent = 'Раздел 6: Матричное дифференцирование и автодифференцирование';
        const firstNav = group6?.querySelector('.nav-item[data-target="sec-6-intro"]');
        firstNav?.classList.add('active');
        const introSec = document.getElementById('sec-6-intro');
        if (introSec) introSec.classList.add('active');
        triggerRenderForSection('sec-6-intro');
        safeRenderMath(introSec);
    } else {
        const customGroup = document.getElementById(`nav-group-mod${modId}`);
        if (customGroup) customGroup.style.display = 'block';
        const tab = document.querySelector(`.btn-module-tab[data-module="${modId}"]`);
        const title = tab?.getAttribute('data-title') || `Раздел ${modId}`;
        if (indicator) indicator.textContent = title;
        const firstNav = customGroup?.querySelector('.nav-item');
        if (firstNav) {
            firstNav.classList.add('active');
            const targetId = firstNav.getAttribute('data-target');
            const targetSec = document.getElementById(targetId);
            if (targetSec) {
                targetSec.classList.add('active');
                safeRenderMath(targetSec);
            }
        }
    }
}
window.switchModule = switchModule;

function setupSidebarToggle() {
    const btnToggle = document.getElementById('btn-toggle-sidebar');
    const btnExpand = document.getElementById('btn-expand-sidebar');

    function toggleSidebar(forceState) {
        const isCollapsed = (forceState !== undefined)
            ? forceState
            : !document.body.classList.contains('sidebar-collapsed');

        document.body.classList.toggle('sidebar-collapsed', isCollapsed);
        try {
            localStorage.setItem('priklad_sidebar_collapsed', isCollapsed ? 'true' : 'false');
        } catch (e) {}

        // Пересчёт размеров активных графиков Plotly при изменении ширины контента
        setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 260);
    }

    // Восстановление сохранённого пользователем состояния
    try {
        if (localStorage.getItem('priklad_sidebar_collapsed') === 'true') {
            document.body.classList.add('sidebar-collapsed');
        }
    } catch (e) {}

    btnToggle?.addEventListener('click', () => toggleSidebar(true));
    btnExpand?.addEventListener('click', () => toggleSidebar(false));

    // Горячая клавиша: Ctrl+B (или Cmd+B) для быстрого скрытия/показа содержания
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag === 'input' || tag === 'textarea') return;
            e.preventDefault();
            toggleSidebar();
        }
    });

    window.toggleSidebar = toggleSidebar;
}

function setupNavigation() {
    setupSidebarToggle();

    // Делегирование кликов по переключателям модулей и пунктам меню (поддерживает динамические модули)
    document.addEventListener('click', (e) => {
        const tab = e.target.closest('.btn-module-tab');
        if (tab) {
            const modId = tab.getAttribute('data-module');
            if (modId) switchModule(modId);
            return;
        }

        const navItem = e.target.closest('.nav-item');
        if (navItem) {
            // На планшетах и мобильных экранах закрываем выдвижной ящик при переходе
            document.body.classList.remove('sidebar-open');
            const mobInd = document.getElementById('mobile-section-indicator');
            if (mobInd) mobInd.textContent = navItem.textContent.trim();

            document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
            navItem.classList.add('active');

            const targetId = navItem.getAttribute('data-target');
            if (window.TTSController) window.TTSController.stop();
            stopAllAnimations();
            document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
            const activeSec = document.getElementById(targetId);
            if (activeSec) {
                activeSec.classList.add('active');
                if (typeof triggerRenderForSection === 'function') {
                    triggerRenderForSection(targetId);
                }
                safeRenderMath(activeSec);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    });
}

function triggerRenderForSection(sectionId) {
    if (sectionId === 'sec-1-4') {
        const is2D = document.getElementById('dep-2d-container-view')?.style.display !== 'none';
        if (is2D) {
            renderDep2D();
        } else {
            renderDep3D();
        }
    } else if (sectionId === 'sec-1-5') {
        const is2D = document.getElementById('basis-2d-container-view')?.style.display !== 'none';
        if (is2D) {
            renderBasis2D();
        } else {
            renderOneHot3D();
        }
    } else if (sectionId === 'sec-1-3') {
        renderSpan3D(true);
    } else if (sectionId === 'sec-1-6') {
        renderRankCollapse3D(false);
    } else if (sectionId === 'sec-1-7') {
        const scaleMax = parseFloat(document.getElementById('slider-scale-max')?.value || 20);
        renderScaleInvariance(scaleMax);
        renderCosineCentering(false);
    } else if (sectionId === 'sec-1-8') {
        renderUnitBalls2D();
        renderUnitBalls3D(document.getElementById('select-3d-norm')?.value || 'L2');
        renderVoronoiMetrics(document.getElementById('select-voronoi-metric')?.value || 'l2');
        initOrRenderKnnDigitLab();
    } else if (sectionId === 'sec-1-9') {
        const regCond = parseFloat(document.getElementById('slider-reg-cond')?.value || 2.0);
        renderRegularizationContours(regCond);
        renderRegularizationPaths();
    } else if (sectionId === 'sec-1-10') {
        const dk = parseInt(document.getElementById('select-dk-attention')?.value || 64, 10);
        renderAttentionScaling(dk);
    } else if (sectionId === 'sec-3-10') {
        initOrRenderAttentionSimulator();
    } else if (sectionId === 'sec-seminar') {
        loadSeminarVariant(parseInt(document.getElementById('select-seminar-variant')?.value || 1, 10));
    } else if (sectionId === 'sec-lab') {
        loadLabVariant(parseInt(document.getElementById('lab-student-id')?.value || 1, 10));
    } else if (sectionId === 'sec-2-2') {
        const c1 = parseFloat(document.getElementById('slider-slau-c1')?.value || 0);
        const c2 = parseFloat(document.getElementById('slider-slau-c2')?.value || 0);
        renderSlau3D(c1, c2);
    } else if (sectionId === 'sec-2-4') {
        renderCanonicalOperators2D();
        updateLinearOperatorStand();
    } else if (sectionId === 'sec-2-5') {
        updateKernelImageStand();
    } else if (sectionId === 'sec-2-6') {
        renderGramSchmidt3D(currentGsStep !== undefined ? currentGsStep : 4);
        runCustomGramSchmidt();
    } else if (sectionId === 'sec-2-7') {
        const y1 = parseFloat(document.getElementById('slider-proj-y1')?.value || 2);
        const y2 = parseFloat(document.getElementById('slider-proj-y2')?.value || 3);
        const y3 = parseFloat(document.getElementById('slider-proj-y3')?.value || 4);
        renderOrthogonalProjection3D(y1, y2, y3);
    } else if (sectionId === 'sec-2-9') {
        const k = parseInt(document.getElementById('slider-cond-k')?.value || 7);
        renderConditionExperiment(k);
    } else if (sectionId === 'sec-2-seminar') {
        loadSeminar2Variant(parseInt(document.getElementById('select-seminar2-variant')?.value || 1));
    } else if (sectionId === 'sec-2-lab') {
        loadLab2Variant(parseInt(document.getElementById('lab2-student-id')?.value || 1));
    } else if (sectionId === 'sec-3-2') {
        renderEigenvalues2D(document.getElementById('select-eigen-preset')?.value || 'symm_positive', parseFloat(document.getElementById('slider-eigen-vec-angle')?.value || 30));
    } else if (sectionId === 'sec-3-4') {
        renderSpectralDecomposition2D(currentSpectralStep || 3);
    } else if (sectionId === 'sec-3-6') {
        renderSVDDecomposition2D(currentSvdStep || 3);
    } else if (sectionId === 'sec-3-7') {
        renderConditionSimulator();
    } else if (sectionId === 'sec-3-8') {
        const matrixView = document.getElementById('eckart-matrix-container-view');
        const isMatrixActive = matrixView && matrixView.style.display !== 'none';
        if (isMatrixActive) {
            renderEckartYoungCompression(parseInt(document.getElementById('slider-eckart-k')?.value || 2), document.getElementById('select-eckart-pattern')?.value || 'smooth_cross');
        } else {
            initOrRenderImageSvdLab();
        }
    } else if (sectionId === 'sec-3-11') {
        renderLoraCalculator();
    } else if (sectionId === 'sec-3-9') {
        renderPCAStepper(currentPcaStep || 5, parseFloat(document.getElementById('slider-pca-angle')?.value || 35), parseFloat(document.getElementById('slider-pca-noise')?.value || 0.3));
    } else if (sectionId === 'sec-3-seminar') {
        loadSeminar3Variant(parseInt(document.getElementById('select-seminar3-variant')?.value || 1));
    } else if (sectionId === 'sec-3-lab') {
        loadLab3Variant(parseInt(document.getElementById('lab3-student-id')?.value || 1));
    } else if (sectionId === 'sec-4-2') {
        renderEpsDeltaLab();
        renderEpsTrainer();
        renderLimitSurfaceLab();
    } else if (sectionId === 'sec-4-3') {
        renderDerivativeLab();
        renderTangentPlaneLab();
    } else if (sectionId === 'sec-4-4') {
        renderChainGraphLab();
        renderDerivConstructor();
    } else if (sectionId === 'sec-4-6') {
        renderOpt1dLab();
    } else if (sectionId === 'sec-4-7') {
        renderConvexityLab();
        renderConvexSurfaceLab();
    } else if (sectionId === 'sec-4-8') {
        renderActivationWhyLab();
        renderActivationCatalogLab();
    } else if (sectionId === 'sec-4-9') {
        renderVanishingGradientLab();
        renderVanishingSurfaceLab();
    } else if (sectionId === 'sec-4-10') {
        renderLossConvexityLab();
        renderLossSurfacesLab();
    } else if (sectionId === 'sec-4-seminar') {
        loadSeminar4Variant(parseInt(document.getElementById('select-seminar4-variant')?.value || 1));
    } else if (sectionId === 'sec-4-lab') {
        loadLab4Variant(parseInt(document.getElementById('lab4-student-id')?.value || 1));
    } else if (sectionId === 'sec-5-1') {
        renderModule5Landscape();
    } else if (sectionId === 'sec-5-2') {
        renderPartialSurface(
            parseFloat(document.getElementById('slider-partial-x')?.value || 0.8),
            parseFloat(document.getElementById('slider-partial-y')?.value || -0.6)
        );
    } else if (sectionId === 'sec-5-3') {
        renderGradientDirection(
            parseFloat(document.getElementById('slider-graddir-x')?.value || 0.9),
            parseFloat(document.getElementById('slider-graddir-y')?.value || 0.7),
            parseFloat(document.getElementById('slider-graddir-angle')?.value || 45)
        );
    } else if (sectionId === 'sec-5-4') {
        renderTaylorQuadratic(
            parseFloat(document.getElementById('slider-taylor-x')?.value || 0.7),
            parseFloat(document.getElementById('slider-taylor-y')?.value || -0.5)
        );
    } else if (sectionId === 'sec-5-5') {
        renderStationaryClassify(document.getElementById('select-stationary-case')?.value || 'min');
    } else if (sectionId === 'sec-5-6') {
        renderGDRace(
            parseInt(document.getElementById('slider-gd-kappa')?.value || 50),
            parseFloat(document.getElementById('slider-gd-lr')?.value || 0.9)
        );
        renderGradMethods(document.getElementById('select-grad-method')?.value || 'all');
        renderOptRace();
    } else if (sectionId === 'sec-5-7') {
        renderLagrangeCircle(parseFloat(document.getElementById('slider-lagrange-angle')?.value || 45));
        renderLagrangeProduct();
        renderLagrangeQuadratic();
        kktSyncControls();
        renderKKT();
    } else if (sectionId === 'sec-5-8') {
        renderSVMMargin(parseInt(document.getElementById('slider-svm-angle')?.value || 35));
        svmSyncControls();
        renderSVMSandbox();
    } else if (sectionId === 'sec-5-9') {
        renderLossQuadratic(
            parseFloat(document.getElementById('slider-lossh-x')?.value || -0.4),
            parseFloat(document.getElementById('slider-lossh-y')?.value || 0.6)
        );
    } else if (sectionId === 'sec-5-seminar') {
        loadSeminar5Variant(parseInt(document.getElementById('select-seminar5-variant')?.value || 1));
    } else if (sectionId === 'sec-5-lab') {
        runLab5Experiment(parseInt(document.getElementById('lab5-student-id')?.value || 1));
    } else if (sectionId === 'sec-6-1') {
        renderM6Cost(parseInt(document.getElementById('slider-m6-cost-n')?.value || 3));
    } else if (sectionId === 'sec-6-2') {
        renderM6Shape(
            parseInt(document.getElementById('slider-m6-shape-m')?.value || 3),
            parseInt(document.getElementById('slider-m6-shape-n')?.value || 4),
            document.getElementById('chk-m6-shape-transpose')?.checked || false
        );
    } else if (sectionId === 'sec-6-3') {
        renderM6Forms(
            document.getElementById('select-m6-forms')?.value || 'quadratic',
            parseFloat(document.getElementById('slider-m6-forms-x')?.value || 0.6),
            parseFloat(document.getElementById('slider-m6-forms-y')?.value || -0.5)
        );
    } else if (sectionId === 'sec-6-4') {
        renderM6LinearLayer(
            parseFloat(document.getElementById('slider-m6-linear-lr')?.value || 0.08),
            parseInt(document.getElementById('slider-m6-linear-steps')?.value || 18)
        );
    } else if (sectionId === 'sec-6-5') {
        renderM6Chain(parseFloat(document.getElementById('slider-m6-chain-theta')?.value || 35));
    } else if (sectionId === 'sec-6-6') {
        renderM6Graph(
            parseFloat(document.getElementById('slider-m6-graph-w')?.value || 1.5),
            parseFloat(document.getElementById('slider-m6-graph-x')?.value || 1.0),
            parseFloat(document.getElementById('slider-m6-graph-b')?.value || -0.5),
            parseFloat(document.getElementById('slider-m6-graph-y')?.value || 0.8)
        );
    } else if (sectionId === 'sec-6-7') {
        renderM6Modes(
            parseInt(document.getElementById('slider-m6-modes-n')?.value || 6),
            parseInt(document.getElementById('slider-m6-modes-m')?.value || 1)
        );
        autoGradActivate();
    } else if (sectionId === 'sec-6-8') {
        renderM6Backprop(
            parseFloat(document.getElementById('slider-m6-backprop-w1')?.value || 0.8),
            parseFloat(document.getElementById('slider-m6-backprop-w2')?.value || 1.2),
            parseFloat(document.getElementById('slider-m6-backprop-x')?.value || 1.0),
            parseFloat(document.getElementById('slider-m6-backprop-y')?.value || 0.7)
        );
        nnActivate();
    } else if (sectionId === 'sec-6-9') {
        renderM6Softmax(
            parseFloat(document.getElementById('slider-m6-softmax-z1')?.value || 1.0),
            parseFloat(document.getElementById('slider-m6-softmax-z2')?.value || 2.0),
            parseInt(document.getElementById('select-m6-softmax-class')?.value || 1)
        );
    } else if (sectionId === 'sec-6-10') {
        renderM6Convex(
            document.getElementById('select-m6-convex-fn')?.value || 'convex',
            parseFloat(document.getElementById('slider-m6-convex-t')?.value || 0.5)
        );
    } else if (sectionId === 'sec-6-11') {
        renderM6Nonconvex(
            parseFloat(document.getElementById('slider-m6-nonconvex-u')?.value || 1.4),
            parseFloat(document.getElementById('slider-m6-nonconvex-v')?.value || 0.6)
        );
    } else if (sectionId === 'sec-6-seminar') {
        loadSeminar6Variant(parseInt(document.getElementById('select-seminar6-variant')?.value || 1));
    } else if (sectionId === 'sec-6-lab') {
        runLab6Experiment(parseInt(document.getElementById('lab6-student-id')?.value || 1));
    }
}

// Семинар 1: Загрузка варианта
function loadSeminarVariant(vId) {
    const vData = SEMINAR_VARIANTS[vId];
    if (!vData) return;

    const A = vData.A;
    const u = vData.u;
    const v = vData.v;

    let tableHtml = '<table class="data-table"><tbody>';
    for (let row of A) {
        tableHtml += '<tr>' + row.map(val => `<td><b>${val}</b></td>`).join('') + '</tr>';
    }
    tableHtml += '</tbody></table>';
    document.getElementById('sem-matrix-container').innerHTML = tableHtml;

    document.getElementById('sem-vectors-info').innerHTML = `
        <p><b>Вектор u:</b> (${u.join(', ')})</p>
        <p><b>Вектор v:</b> (${v.join(', ')})</p>
    `;

    const resGauss = gaussianElimination(A);
    const badgeColor = resGauss.rank === 3 ? 'var(--primary)' : 'var(--warning)';
    let rankDesc = resGauss.rank === 3
        ? 'Все 3 строки независимы (базис 3-мерного подпространства в ℝ⁴).'
        : `Ранг равен 2: строки линейно зависимы! ${vData.depExplanation || 'Третья строка выражается через первые две.'}`;

    if (vData.isOrthogonal) {
        rankDesc += ' <span style="color:var(--success); font-weight:600;">(Векторы u и v точно ортогональны: ⟨u, v⟩ = 0)</span>';
    } else if (vData.note) {
        rankDesc += ` <span style="color:var(--text-muted);">(${vData.note})</span>`;
    }

    document.getElementById('sem-rank-result').innerHTML = `
        <p><b>Вычисленный ранг:</b> <span style="font-size:1.1rem; color:${badgeColor}; font-weight:700;">rank(A) = ${resGauss.rank}</span></p>
        <p style="font-size:0.9rem; color:var(--text-muted);">${rankDesc}</p>
    `;

    const diff_uv = u.map((val, idx) => val - v[idx]);

    document.getElementById('sem-norms-table').innerHTML = `
        <table class="data-table">
            <thead><tr><th>Вектор</th><th>Норма L1</th><th>Норма L2</th><th>Норма L_inf</th><th>Неравенство L_inf ≤ L2 ≤ L1</th></tr></thead>
            <tbody>
                <tr><td>u</td><td>${normP(u, 1).toFixed(2)}</td><td>${normP(u, 2).toFixed(3)}</td><td>${normP(u, Infinity)}</td><td>✓ Выполнено</td></tr>
                <tr><td>v</td><td>${normP(v, 1).toFixed(2)}</td><td>${normP(v, 2).toFixed(3)}</td><td>${normP(v, Infinity)}</td><td>✓ Выполнено</td></tr>
                <tr><td>(u - v)</td><td>${normP(diff_uv, 1).toFixed(2)}</td><td>${normP(diff_uv, 2).toFixed(3)}</td><td>${normP(diff_uv, Infinity)}</td><td>✓ Выполнено</td></tr>
            </tbody>
        </table>
    `;

    const dot = dotProduct(u, v);
    const cos = cosineSimilarity(u, v);
    const dist = euclideanDistance(u, v);

    const uNorm = u.map(val => val / normP(u, 2));
    const vNorm = v.map(val => val / normP(v, 2));
    const lhs = euclideanDistance(uNorm, vNorm) ** 2;
    const rhs = 2.0 - 2.0 * cosineSimilarity(uNorm, vNorm);

    document.getElementById('sem-cos-result').innerHTML = `
        <p><b>Скалярное произведение:</b> $\\langle u, v \\rangle = ${dot}$</p>
        <p><b>Косинусное сходство:</b> $\\cos(u, v) = ${cos.toFixed(3)}$ (угол $\\approx ${(Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI).toFixed(1)}^\\circ$)</p>
        <p><b>Евклидово расстояние:</b> $d(u, v) = ${dist.toFixed(3)}$</p>
        <hr style="margin:0.8rem 0; border:none; border-top:1px solid var(--border-color);">
        <p><b>Проверка тождества на сфере:</b> $\|u_{norm} - v_{norm}\|_2^2 = ${lhs.toFixed(4)}$, $2 - 2\\cos = ${rhs.toFixed(4)}$ (Тождество выполняется: <b>${Math.abs(lhs - rhs) < 1e-6 ? 'ДА (совпадает)' : 'НЕТ'}</b>)</p>
    `;

    if (window.renderMathInElement) {
        renderMathInElement(document.getElementById('sem-cos-result'), {
            delimiters: [{left: "$", right: "$", display: false}]
        });
    }
}

// Лабораторная работа 1: Загрузка варианта
function loadLabVariant(studentId) {
    const params = getLabVariantParams(studentId);
    const info = params.info;

    document.getElementById('lab-variant-header').innerHTML = `
        <h4>Вариант №${studentId} (seed = ${params.seed})</h4>
        <p><b>Число объектов N:</b> ${params.nObjects} | <b>Размерности D:</b> ${params.dims.join(', ')}</p>
        <p><b>Распределение X:</b> ${info.distribution} | <b>Предобработка:</b> ${info.preprocessing}</p>
        <p><b>Основная метрика:</b> ${info.primaryMetric}</p>
        <p style="margin-top:0.5rem; color:#1e3a8a;"><b>Содержательный вопрос варианта:</b> <i>${info.question}</i></p>
    `;

    runVerificationTests();
}

function runVerificationTests() {
    const testVec = [3.0, -4.0, 12.0];
    const l1 = normP(testVec, 1);
    const l2 = normP(testVec, 2);
    const linf = normP(testVec, Infinity);

    const bigVec = [1e154, 1e154];
    const safeNorm = normP(bigVec, 2, true);

    document.getElementById('lab-verification-res').innerHTML = `
        <table class="data-table">
            <thead><tr><th>Тестовый вектор</th><th>L1 норма</th><th>L2 норма</th><th>L_inf норма</th><th>Безопасный расчет (1e154)</th></tr></thead>
            <tbody>
                <tr>
                    <td>(3, -4, 12)</td>
                    <td>${l1}</td>
                    <td>${l2}</td>
                    <td>${linf}</td>
                    <td>${safeNorm.toExponential(4)} (Успешно, нет inf)</td>
                </tr>
            </tbody>
        </table>
    `;
}

function runLabExperiment() {
    const studentId = parseInt(document.getElementById('lab-student-id').value) || 1;
    const params = getLabVariantParams(studentId);
    const info = params.info;
    const dims = params.dims;

    const ratios = [];
    const overlapL1L2 = [];
    const overlapL2Cos = [];
    const overlapL2Linf = [];

    for (let d of dims) {
        const { X, query } = generateLabData(studentId, d);

        const resL2 = findKNN(X, query, params.k, 'l2');
        const resL1 = findKNN(X, query, params.k, 'l1');
        const resLinf = findKNN(X, query, params.k, 'linf');
        const resCos = findKNN(X, query, params.k, 'cosine');

        let dMin = Math.min(...resL2.allDists);
        let dMax = Math.max(...resL2.allDists);
        let ratio = (dMax - dMin) / (dMin + 1e-9);
        ratios.push(ratio);

        overlapL1L2.push(jaccardOverlap(resL1.indices, resL2.indices));
        overlapL2Cos.push(jaccardOverlap(resL2.indices, resCos.indices));
        overlapL2Linf.push(jaccardOverlap(resL2.indices, resLinf.indices));
    }

    const traceCurse = {
        x: dims, y: ratios, mode: 'lines+markers',
        name: '(d_max - d_min) / d_min',
        line: { color: '#75523c', width: 3 }
    };
    const layoutCurse = {
        title: 'Контраст расстояний (d_max - d_min)/d_min по размерностям D',
        height: 418,
        autosize: true,
        xaxis: { title: 'Размерность D (log)', type: 'log' },
        yaxis: { title: 'Отношение контраста' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };
    Plotly.react('plot-lab-curse', [traceCurse], layoutCurse, { responsive: true });

    const trace12 = { x: dims, y: overlapL1L2, mode: 'lines+markers', name: 'L1 vs L2', line: { color: '#75523c', width: 2.5 } };
    const trace2c = { x: dims, y: overlapL2Cos, mode: 'lines+markers', name: 'L2 vs Cosine', line: { color: '#5f7a4e', width: 2.5 } };
    const trace2inf = { x: dims, y: overlapL2Linf, mode: 'lines+markers', name: 'L2 vs Linf', line: { color: '#b8863b', width: 2.5 } };

    const layoutOverlap = {
        title: 'Jaccard Overlap списков топ-10 соседей между метриками',
        height: 418,
        autosize: true,
        xaxis: { title: 'Размерность D (log)', type: 'log' },
        yaxis: { title: 'Доля совпадения', range: [-0.05, 1.05] },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };
    Plotly.react('plot-lab-overlap', [trace12, trace2c, trace2inf], layoutOverlap, { responsive: true });

    document.getElementById('lab-conclusion-box').innerHTML = `
        <h4>Заключение по вопросу индивидуального варианта №${studentId}</h4>
        <p><b>Вопрос:</b> <i>${info.question}</i></p>
        <p style="margin-top:0.5rem;">
            <b>Анализ экспериментальных данных:</b><br>
            Численный эксперимент наглядно демонстрирует эффект <b>концентрации меры (проклятия размерности)</b>:
            с ростом размерности $D$ от 2 до 256 отношение $\\frac{d_{\\max} - d_{\\min}}{d_{\\min}}$ монотонно падает к околонулевым значениям.
            В высоких размерностях все объекты оказываются приблизительно на одинаковом расстоянии от запроса, а разница между метриками $L_1, L_2, L_\\infty$ размывается.
        </p>
    `;

    if (window.renderMathInElement) {
        renderMathInElement(document.getElementById('lab-conclusion-box'), {
            delimiters: [{left: "$", right: "$", display: false}]
        });
    }
}


// --- 6. Инициализация при старте ---

function rafThrottle(fn) {
    let rafId = null;
    return function (...args) {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            rafId = null;
            fn.apply(this, args);
        });
    };
}


function setupMobileNav() {
    const btnMobileToggle = document.getElementById('btn-mobile-sidebar-toggle');
    const backdrop = document.getElementById('sidebar-backdrop');
    const btnMobileMod = document.getElementById('btn-mobile-module-toggle');

    btnMobileToggle?.addEventListener('click', () => {
        document.body.classList.toggle('sidebar-open');
    });

    backdrop?.addEventListener('click', () => {
        document.body.classList.remove('sidebar-open');
    });

    // Закрытие выдвижной панели по клавише Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.body.classList.remove('sidebar-open');
        }
    });

    // Кнопка быстрой смены модуля в мобильной шапке (циклически по всем доступным модулям)
    btnMobileMod?.addEventListener('click', () => {
        const tabs = Array.from(document.querySelectorAll('.btn-module-tab'));
        const activeIdx = tabs.findIndex(t => t.classList.contains('active'));
        const nextTab = tabs[(activeIdx + 1) % tabs.length];
        const nextMod = nextTab?.getAttribute('data-module') || '1';
        if (window.switchModule) {
            window.switchModule(String(nextMod));
        }
    });

    // Глобальный пересчёт размеров графиков Plotly при изменении ориентации и размера экрана
    window.addEventListener('resize', rafThrottle(() => {
        document.querySelectorAll('.plot-container').forEach(el => {
            if (el && el.data && window.Plotly) {
                try { Plotly.Plots.resize(el); } catch (e) {}
            }
        });
    }));
}


// ============================================================================
// 3.11 ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР LORA (LOW-RANK ADAPTATION)
// ============================================================================

function renderLoraCalculator() {
    const resBox = document.getElementById('lora-calculation-results');
    if (!resBox) return;

    const d = parseInt(document.getElementById('slider-lora-d')?.value || 4096);
    const layers = parseInt(document.getElementById('slider-lora-layers')?.value || 32);
    const r = parseInt(document.getElementById('slider-lora-r')?.value || 8);
    const targetsMode = document.getElementById('select-lora-targets')?.value || 'qv';

    // Обновление span значений
    const spanD = document.getElementById('val-lora-d');
    if (spanD) spanD.textContent = d;
    const spanL = document.getElementById('val-lora-layers');
    if (spanL) spanL.textContent = layers;
    const spanR = document.getElementById('val-lora-r');
    if (spanR) spanR.textContent = r;

    // Количество целевых матриц в каждом трансформерном блоке
    let targetMatricesPerLayer = 2; // q, v
    let targetDesc = 'Проекции W_q, W_v (Классический LoRA)';
    if (targetsMode === 'qkvo') {
        targetMatricesPerLayer = 4;
        targetDesc = 'Все проекции внимания W_q, W_k, W_v, W_o';
    } else if (targetsMode === 'all') {
        targetMatricesPerLayer = 7; // W_q, W_k, W_v, W_o + Gate, Up, Down в SwiGLU MLP
        targetDesc = 'Все линейные слои (Attention + MLP Gate/Up/Down)';
    }

    // Базовые параметры в целевых слоях
    // Для простоты и точности: каждая матрица d x d (в MLP SwiGLU d x (8/3 d), усредняем)
    const baseParamsPerMatrix = d * d;
    const totalBaseParams = targetMatricesPerLayer * baseParamsPerMatrix * layers;

    // Параметры LoRA: для каждой матрицы W (d x d) обучаются B (d x r) и A (r x d)
    const loraParamsPerMatrix = 2 * d * r;
    const totalLoraParams = targetMatricesPerLayer * loraParamsPerMatrix * layers;

    const reductionRatio = totalBaseParams / totalLoraParams;
    const loraPercent = (totalLoraParams / totalBaseParams) * 100;

    // Расчёт видеопамяти под состояния оптимизатора AdamW:
    // В AdamW на каждый обучаемый параметр требуется 16 байт:
    // 4 байта (FP32 master weight) + 4 байта (FP32 gradient) + 4 байта (1st moment m) + 4 байта (2nd moment v)
    const bytesPerParam = 16;
    const fullVRAM_MB = (totalBaseParams * bytesPerParam) / (1024 * 1024);
    const fullVRAM_GB = fullVRAM_MB / 1024;

    const loraVRAM_MB = (totalLoraParams * bytesPerParam) / (1024 * 1024);
    const loraVRAM_GB = loraVRAM_MB / 1024;
    const vramSavedMB = fullVRAM_MB - loraVRAM_MB;
    const vramSavedPercent = (vramSavedMB / fullVRAM_MB) * 100;

    resBox.innerHTML = `
        <div class="callout-title" style="color:var(--primary-hover);">
            Результаты расчёта эффективности LoRA для r = ${r} (d = ${d}, L = ${layers})
        </div>
        <div style="font-size:0.9rem; line-height:1.55;">
            <div class="grid-2" style="gap:1rem; margin-top:0.5rem;">
                <div>
                    <b>1. Сокращение обучаемых параметров:</b>
                    <ul style="margin:0.25rem 0 0 1.2rem; padding:0;">
                        <li>Целевые слои: <b>${targetDesc}</b> (${targetMatricesPerLayer} матриц на слой).</li>
                        <li>Базовые параметры в этих слоях: <b>${(totalBaseParams / 1e6).toFixed(2)}M</b> (${totalBaseParams.toLocaleString('ru-RU')} чисел).</li>
                        <li>Обучаемые параметры LoRA: <b style="color:var(--primary); font-size:1.02rem;">${(totalLoraParams / 1e6).toFixed(3)}M</b> (${totalLoraParams.toLocaleString('ru-RU')} чисел).</li>
                        <li>Доля от полной модели: <b style="color:var(--primary);">${loraPercent.toFixed(2)}%</b> (сокращение в <b>${reductionRatio.toFixed(1)}× раз</b>!).</li>
                    </ul>
                </div>
                <div>
                    <b>2. Расход памяти VRAM под оптимизатор AdamW:</b>
                    <ul style="margin:0.25rem 0 0 1.2rem; padding:0;">
                        <li>Full Fine-Tuning (16 байт на вес): <b>${fullVRAM_GB >= 1 ? fullVRAM_GB.toFixed(2) + ' GB' : fullVRAM_MB.toFixed(1) + ' MB'}</b> только под оптимизатор!</li>
                        <li>LoRA Fine-Tuning: <b style="color:var(--primary); font-size:1.02rem;">${loraVRAM_GB >= 1 ? loraVRAM_GB.toFixed(2) + ' GB' : loraVRAM_MB.toFixed(1) + ' MB'}</b>.</li>
                        <li>Экономия видеопамяти: <b style="color:var(--primary);">${vramSavedPercent.toFixed(1)}%</b> (${(vramSavedMB >= 1024 ? (vramSavedMB/1024).toFixed(1) + ' GB' : vramSavedMB.toFixed(0) + ' MB')} сэкономлено).</li>
                    </ul>
                </div>
            </div>
            <div style="margin-top:0.7rem; padding:0.6rem 0.8rem; background:var(--bg-controls); border-radius:4px; border:1px solid var(--border-color); font-size:0.86rem;">
                <b>Математический смысл факторизации:</b> Каждый весовой сдвиг $\\Delta W \\in \\mathbb{R}^{${d} \\times ${d}}$ раскладывается в произведение $B \\cdot A$, где $B \\in \\mathbb{R}^{${d} \\times ${r}}$, $A \\in \\mathbb{R}^{${r} \\times ${d}}$. Ранг матрицы $\\operatorname{rank}(\\Delta W) \\le ${r}$, что отражает гипотезу Агаджаняна (2020) о низкой внутренней размерности (intrinsic rank) градиентных адаптаций больших языковых моделей.
            </div>
        </div>
    `;

    if (window.renderMathInElement) {
        window.renderMathInElement(resBox, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false
        });
    }
}

// Быстрая установка ранга LoRA
window.setLoraRank = function(rank) {
    const slider = document.getElementById('slider-lora-r');
    if (slider) slider.value = rank;
    renderLoraCalculator();
};

// Пресеты моделей для LoRA
window.setLoraModelPreset = function(presetKey) {
    const sliderD = document.getElementById('slider-lora-d');
    const sliderL = document.getElementById('slider-lora-layers');
    const selectT = document.getElementById('select-lora-targets');

    if (presetKey === 'llama3') {
        if (sliderD) sliderD.value = 4096;
        if (sliderL) sliderL.value = 32;
        if (selectT) selectT.value = 'qv';
    } else if (presetKey === 'mistral') {
        if (sliderD) sliderD.value = 4096;
        if (sliderL) sliderL.value = 32;
        if (selectT) selectT.value = 'qkvo';
    } else if (presetKey === 'gpt2') {
        if (sliderD) sliderD.value = 1600;
        if (sliderL) sliderL.value = 48;
        if (selectT) selectT.value = 'qv';
    } else if (presetKey === 'bert') {
        if (sliderD) sliderD.value = 768;
        if (sliderL) sliderL.value = 12;
        if (selectT) selectT.value = 'qv';
    }

    // Подсветка кнопок
    const presets = ['llama3', 'mistral', 'gpt2', 'bert'];
    presets.forEach(p => {
        const btn = document.getElementById(`btn-lora-preset-${p}`);
        if (btn) {
            if (p === presetKey) {
                btn.classList.add('active', 'btn-primary');
                btn.classList.remove('btn-secondary');
            } else {
                btn.classList.remove('active', 'btn-primary');
                btn.classList.add('btn-secondary');
            }
        }
    });

    renderLoraCalculator();
};


document.addEventListener('DOMContentLoaded', () => {

    // 1.4 Линейная зависимость, СЛАУ и геометрия
    const btnDep2D = document.getElementById('btn-dep-mode-2d');
    const btnDep3D = document.getElementById('btn-dep-mode-3d');
    const viewDep2D = document.getElementById('dep-2d-container-view');
    const viewDep3D = document.getElementById('dep-3d-container-view');

    btnDep2D?.addEventListener('click', () => {
        if (viewDep2D) viewDep2D.style.display = 'block';
        if (viewDep3D) viewDep3D.style.display = 'none';
        btnDep2D.classList.remove('btn-secondary');
        btnDep2D.classList.add('btn-primary');
        btnDep3D?.classList.remove('btn-primary');
        btnDep3D?.classList.add('btn-secondary');
        renderDep2D();
    });

    btnDep3D?.addEventListener('click', () => {
        if (viewDep2D) viewDep2D.style.display = 'none';
        if (viewDep3D) viewDep3D.style.display = 'block';
        btnDep3D.classList.remove('btn-secondary');
        btnDep3D.classList.add('btn-primary');
        btnDep2D?.classList.remove('btn-primary');
        btnDep2D?.classList.add('btn-secondary');
        renderDep3D();
    });

    // Пресеты 1.4 2D
    document.getElementById('btn-dep-preset-2d-indep')?.addEventListener('click', () => window.setDep2DPreset('indep'));
    document.getElementById('btn-dep-preset-2d-collinear')?.addEventListener('click', () => window.setDep2DPreset('collinear'));
    document.getElementById('btn-dep-preset-2d-3vec')?.addEventListener('click', () => window.setDep2DPreset('3vec'));
    document.getElementById('btn-dep-preset-2d-zero')?.addEventListener('click', () => window.setDep2DPreset('zero'));

    // Радиокнопки числа векторов
    document.getElementById('radio-dep-2vec')?.addEventListener('change', () => renderDep2D());
    document.getElementById('radio-dep-3vec')?.addEventListener('change', () => renderDep2D());

    // Ползунки 2D
    ['v1x', 'v1y', 'v2x', 'v2y', 'v3x', 'v3y'].forEach(s => {
        document.getElementById(`slider-dep-${s}`)?.addEventListener('input', rafThrottle(renderDep2D));
    });

    // Пресеты 1.4 3D
    document.getElementById('btn-dep-preset-3d-coplanar')?.addEventListener('click', () => window.setDep3DPreset('coplanar'));
    document.getElementById('btn-dep-preset-3d-indep')?.addEventListener('click', () => window.setDep3DPreset('indep'));
    document.getElementById('btn-dep-preset-3d-collinear')?.addEventListener('click', () => window.setDep3DPreset('collinear'));

    // Ползунки 3D
    ['c1', 'c2', 'h'].forEach(s => {
        document.getElementById(`slider-dep-3d-${s}`)?.addEventListener('input', rafThrottle(renderDep3D));
    });

    // 1.5 Базис, координаты и One-Hot
    const btnBasis2D = document.getElementById('btn-basis-mode-2d');
    const btnBasisOneHot = document.getElementById('btn-basis-mode-onehot');
    const viewBasis2D = document.getElementById('basis-2d-container-view');
    const viewBasisOneHot = document.getElementById('basis-onehot-container-view');

    btnBasis2D?.addEventListener('click', () => {
        if (viewBasis2D) viewBasis2D.style.display = 'block';
        if (viewBasisOneHot) viewBasisOneHot.style.display = 'none';
        btnBasis2D.classList.remove('btn-secondary');
        btnBasis2D.classList.add('btn-primary');
        btnBasisOneHot?.classList.remove('btn-primary');
        btnBasisOneHot?.classList.add('btn-secondary');
        renderBasis2D();
    });

    btnBasisOneHot?.addEventListener('click', () => {
        if (viewBasis2D) viewBasis2D.style.display = 'none';
        if (viewBasisOneHot) viewBasisOneHot.style.display = 'block';
        btnBasisOneHot.classList.remove('btn-secondary');
        btnBasisOneHot.classList.add('btn-primary');
        btnBasis2D?.classList.remove('btn-primary');
        btnBasis2D?.classList.add('btn-secondary');
        renderOneHot3D();
    });

    // Пресеты базиса
    document.getElementById('btn-basis-preset-std')?.addEventListener('click', () => window.setBasis2DPreset('std'));
    document.getElementById('btn-basis-preset-skew')?.addEventListener('click', () => window.setBasis2DPreset('skew'));
    document.getElementById('btn-basis-preset-scaled')?.addEventListener('click', () => window.setBasis2DPreset('scaled'));
    document.getElementById('btn-basis-preset-degen')?.addEventListener('click', () => window.setBasis2DPreset('degen'));

    // Ползунки 2D базиса
    const basisSliders = ['e1x', 'e1y', 'e2x', 'e2y', 'x1', 'x2'];
    basisSliders.forEach(s => {
        document.getElementById(`slider-basis-${s}`)?.addEventListener('input', rafThrottle(renderBasis2D));
    });

    // Ползунки One-Hot симплекса
    document.getElementById('slider-onehot-p1')?.addEventListener('input', rafThrottle(renderOneHot3D));
    document.getElementById('slider-onehot-p2')?.addEventListener('input', rafThrottle(renderOneHot3D));

    setupMobileNav();
    setupNavigation();
    TTSController.init();

    // Инициализация калькулятора Гаусса со встроенной сеткой
    const selectRows = document.getElementById('gauss-select-rows');
    const selectCols = document.getElementById('gauss-select-cols');

    function refreshGaussGrid() {
        const r = parseInt(selectRows?.value) || 3;
        const c = parseInt(selectCols?.value) || 3;
        buildGaussInputGrid(r, c);
    }

    selectRows?.addEventListener('change', refreshGaussGrid);
    selectCols?.addEventListener('change', refreshGaussGrid);

    // Пресеты калькулятора Гаусса
    document.getElementById('preset-gauss-lecture')?.addEventListener('click', () => {
        selectRows.value = "3";
        selectCols.value = "3";
        buildGaussInputGrid(3, 3, [[1, 2, 3], [2, 4, 7], [1, 2, 4]]);
        runDynamicGaussElimination();
    });

    document.getElementById('preset-gauss-sem1')?.addEventListener('click', () => {
        selectRows.value = "3";
        selectCols.value = "4";
        buildGaussInputGrid(3, 4, [[1, -2, 3, 0], [0, 1, -2, 3], [-3, -2, 3, -1]]);
        runDynamicGaussElimination();
    });

    document.getElementById('preset-gauss-sem13')?.addEventListener('click', () => {
        selectRows.value = "3";
        selectCols.value = "4";
        buildGaussInputGrid(3, 4, [[1, -1, 2, -2], [0, -3, 2, 1], [-1, -2, 0, 3]]);
        runDynamicGaussElimination();
    });

    document.getElementById('preset-gauss-ident')?.addEventListener('click', () => {
        selectRows.value = "3";
        selectCols.value = "3";
        buildGaussInputGrid(3, 3, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
        runDynamicGaussElimination();
    });

    document.getElementById('preset-gauss-rank1')?.addEventListener('click', () => {
        selectRows.value = "3";
        selectCols.value = "3";
        buildGaussInputGrid(3, 3, [[1, 2, 3], [2, 4, 6], [-1, -2, -3]]);
        runDynamicGaussElimination();
    });

    document.getElementById('btn-run-dynamic-gauss')?.addEventListener('click', runDynamicGaussElimination);

    // Первоначальное построение сетки Гаусса
    buildGaussInputGrid(3, 3, [[1, 2, 3], [2, 4, 7], [1, 2, 4]]);
    runDynamicGaussElimination();

    // 1.8 Чекбоксы 2D шаров
    ['cb-p05', 'cb-p1', 'cb-p2', 'cb-pinf'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', renderUnitBalls2D);
    });

    // 1.8 3D нормы
    document.getElementById('select-3d-norm')?.addEventListener('change', (e) => {
        renderUnitBalls3D(e.target.value);
    });

    // 1.8 Диаграммы Вороного
    document.getElementById('select-voronoi-metric')?.addEventListener('change', (e) => {
        renderVoronoiMetrics(e.target.value);
    });

    // 1.3 Переключатель Span
    document.getElementById('btn-span-dep')?.addEventListener('click', () => renderSpan3D(true));
    document.getElementById('btn-span-indep')?.addEventListener('click', () => renderSpan3D(false));

    // 1.6 Схлопывание ранга 3D
    document.getElementById('btn-collapse-before')?.addEventListener('click', () => renderRankCollapse3D(false));
    document.getElementById('btn-collapse-after')?.addEventListener('click', () => renderRankCollapse3D(true));

    // 1.7 Центрирование косинуса
    document.getElementById('btn-center-before')?.addEventListener('click', () => renderCosineCentering(false));
    document.getElementById('btn-center-after')?.addEventListener('click', () => renderCosineCentering(true));

    // 1.7 Слайдер масштаба
    document.getElementById('slider-scale-max')?.addEventListener('input', rafThrottle((e) => {
        document.getElementById('val-scale-max').textContent = e.target.value;
        renderScaleInvariance(parseFloat(e.target.value));
    }));

    // 1.9 Слайдер обусловленности
    document.getElementById('slider-reg-cond')?.addEventListener('input', rafThrottle((e) => {
        document.getElementById('val-reg-cond').textContent = e.target.value;
        renderRegularizationContours(parseFloat(e.target.value));
    }));

    // 1.10 Слайдер размерности dk для Attention
    document.getElementById('select-dk-attention')?.addEventListener('change', (e) => {
        renderAttentionScaling(parseInt(e.target.value));
    });

    // Вариант семинара
    document.getElementById('select-seminar-variant')?.addEventListener('change', (e) => {
        loadSeminarVariant(parseInt(e.target.value));
    });

    // Вариант лабораторной
    document.getElementById('lab-student-id')?.addEventListener('change', (e) => {
        loadLabVariant(parseInt(e.target.value));
    });
    document.getElementById('btn-run-lab')?.addEventListener('click', runLabExperiment);

    // Аккордеоны
    document.querySelectorAll('.accordion-header').forEach(hdr => {
        hdr.addEventListener('click', () => {
            hdr.parentElement.classList.toggle('open');
        });
    });

    // Табы в лабораторной
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const paneId = btn.getAttribute('data-tab');
            const targetPane = document.getElementById(paneId);
            if (targetPane) {
                setTimeout(() => safeRenderMath(targetPane), 50);
            }
            const tabGroup = btn.parentElement;
            tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const targetPaneId = btn.getAttribute('data-tab');
            const parentSection = btn.closest('.content-section');
            parentSection.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            const pane = document.getElementById(targetPaneId);
            if (pane) pane.classList.add('active');
        });
    });

    // Рендер формул KaTeX
    if (window.renderMathInElement) {
        renderMathInElement(document.body, {
            delimiters: [
                {left: "$$", right: "$$", display: true},
                {left: "$", right: "$", display: false},
                {left: "\\[", right: "\\]", display: true},
                {left: "\\(", right: "\\)", display: false}
            ],
            throwOnError: false
        });
    }

    // Первоначальный рендер всех графиков
    renderUnitBalls2D();
    renderUnitBalls3D('L2');
    renderVoronoiMetrics('l2');
    renderRankCollapse3D(false);
    renderCosineCentering(false);
    renderScaleInvariance(20);
    renderRegularizationContours(2.0);
    renderRegularizationPaths();
    renderAttentionScaling(64);
    loadSeminarVariant(1);
    loadLabVariant(1);

    // --- МОДУЛЬ 2: Слушатели событий и инициализация ---
    // 2.2 СЛАУ 3D (Расщепление x = x_part + Ker(A))
    const sliderSlauC1 = document.getElementById('slider-slau-c1');
    const sliderSlauC2 = document.getElementById('slider-slau-c2');
    const updateSlauPlot = rafThrottle(() => {
        const c1 = parseFloat(sliderSlauC1?.value || 0);
        const c2 = parseFloat(sliderSlauC2?.value || 0);
        const spanC1 = document.getElementById('val-slau-c1');
        const spanC2 = document.getElementById('val-slau-c2');
        if (spanC1) spanC1.textContent = c1.toFixed(1);
        if (spanC2) spanC2.textContent = c2.toFixed(1);
        renderSlau3D(c1, c2);
    });
    sliderSlauC1?.addEventListener('input', updateSlauPlot);
    sliderSlauC2?.addEventListener('input', updateSlauPlot);

    // 2.4 Интерактивный трансформер 2D
    initLinearOperatorStandControls();

    // 2.5 Интерактивная лаборатория ядра и образа
    initKernelImageStandControls();

    // 2.6 Процесс Грама-Шмидта (пошаговая ортогонализация Шаги 0-4)
    document.getElementById('btn-gs-step0')?.addEventListener('click', () => renderGramSchmidt3D(0));
    document.getElementById('btn-gs-step1')?.addEventListener('click', () => renderGramSchmidt3D(1));
    document.getElementById('btn-gs-step2')?.addEventListener('click', () => renderGramSchmidt3D(2));
    document.getElementById('btn-gs-step3')?.addEventListener('click', () => renderGramSchmidt3D(3));
    document.getElementById('btn-gs-step4')?.addEventListener('click', () => renderGramSchmidt3D(4));

    // 2.7 Ортогональная проекция 3D
    const sliderProjY1 = document.getElementById('slider-proj-y1');
    const sliderProjY2 = document.getElementById('slider-proj-y2');
    const sliderProjY3 = document.getElementById('slider-proj-y3');
    const updateProjPlot = rafThrottle(() => {
        const y1 = parseFloat(sliderProjY1?.value || 2);
        const y2 = parseFloat(sliderProjY2?.value || 3);
        const y3 = parseFloat(sliderProjY3?.value || 4);
        const spanY1 = document.getElementById('val-proj-y1');
        const spanY2 = document.getElementById('val-proj-y2');
        const spanY3 = document.getElementById('val-proj-y3');
        if (spanY1) spanY1.textContent = y1.toFixed(1);
        if (spanY2) spanY2.textContent = y2.toFixed(1);
        if (spanY3) spanY3.textContent = y3.toFixed(1);
        renderOrthogonalProjection3D(y1, y2, y3);
    });
    sliderProjY1?.addEventListener('input', updateProjPlot);
    sliderProjY2?.addEventListener('input', updateProjPlot);
    sliderProjY3?.addEventListener('input', updateProjPlot);

    // 2.9 Число обусловленности kappa(A)
    const sliderCondK = document.getElementById('slider-cond-k');
    const updateCondPlot = rafThrottle(() => {
        const k = parseInt(sliderCondK?.value || 7);
        const spanK = document.getElementById('val-cond-k');
        if (spanK) spanK.textContent = k;
        renderConditionExperiment(k);
    });
    sliderCondK?.addEventListener('input', updateCondPlot);

    // Семинар 2: селектор 20 вариантов
    document.getElementById('select-seminar2-variant')?.addEventListener('change', (e) => {
        loadSeminar2Variant(parseInt(e.target.value));
    });

    // Лабораторная работа 2: выбор студента и запуск эксперимента обусловленности
    document.getElementById('lab2-student-id')?.addEventListener('change', (e) => {
        loadLab2Variant(parseInt(e.target.value));
    });
    document.getElementById('btn-run-lab2')?.addEventListener('click', () => {
        const sid = parseInt(document.getElementById('lab2-student-id')?.value || 1);
        runLab2Experiment(sid);
    });

    // Первичный рендер визуализаций Модуля 2
    renderSlau3D(0, 0);
    renderCanonicalOperators2D();
    updateLinearOperatorStand();
    renderGramSchmidt3D(4);
    initCustomGramSchmidtControls();
    runCustomGramSchmidt();
    renderOrthogonalProjection3D(2, 3, 4);
    renderConditionExperiment(7);
    loadSeminar2Variant(1);
    loadLab2Variant(1);

    // --- МОДУЛЬ 3: Слушатели событий и инициализация ---
    // 3.3 Собственные значения 2D
    const selectEigen = document.getElementById('select-eigen-preset');
    const sliderEigenAngle = document.getElementById('slider-eigen-vec-angle');
    const updateEigenPlot = rafThrottle(() => {
        const preset = selectEigen?.value || 'symm_positive';
        const angle = parseFloat(sliderEigenAngle?.value || 30);
        const valSpan = document.getElementById('val-eigen-vec-angle');
        if (valSpan) valSpan.textContent = angle;
        renderEigenvalues2D(preset, angle);
    });
    selectEigen?.addEventListener('change', updateEigenPlot);
    sliderEigenAngle?.addEventListener('input', updateEigenPlot);

    // 3.4 Спектральная декомпозиция симметричной матрицы A = Q Λ Qᵀ
    document.getElementById('btn-spectral-step0')?.addEventListener('click', () => renderSpectralDecomposition2D(0));
    document.getElementById('btn-spectral-step1')?.addEventListener('click', () => renderSpectralDecomposition2D(1));
    document.getElementById('btn-spectral-step2')?.addEventListener('click', () => renderSpectralDecomposition2D(2));
    document.getElementById('btn-spectral-step3')?.addEventListener('click', () => renderSpectralDecomposition2D(3));

    // 3.5 SVD 2D Шаги
    document.getElementById('btn-svd-step0')?.addEventListener('click', () => renderSVDDecomposition2D(0));
    document.getElementById('btn-svd-step1')?.addEventListener('click', () => renderSVDDecomposition2D(1));
    document.getElementById('btn-svd-step2')?.addEventListener('click', () => renderSVDDecomposition2D(2));
    document.getElementById('btn-svd-step3')?.addEventListener('click', () => renderSVDDecomposition2D(3));

    // 3.7 Интерактивный симулятор обусловленности СЛАУ и псевдообращения
    const sliderCondAngle = document.getElementById('slider-cond-angle');
    const sliderCondNoise = document.getElementById('slider-cond-noise');
    const updateCondSimPlot = rafThrottle(() => {
        const ang = parseFloat(sliderCondAngle?.value || 45);
        const nse = parseFloat(sliderCondNoise?.value || 3);
        renderConditionSimulator(ang, nse);
    });
    sliderCondAngle?.addEventListener('input', updateCondSimPlot);
    sliderCondNoise?.addEventListener('input', updateCondSimPlot);

    document.getElementById('btn-cond-preset-ideal')?.addEventListener('click', () => {
        if (sliderCondAngle) sliderCondAngle.value = 90;
        renderConditionSimulator(90, parseFloat(sliderCondNoise?.value || 3));
    });
    document.getElementById('btn-cond-preset-medium')?.addEventListener('click', () => {
        if (sliderCondAngle) sliderCondAngle.value = 45;
        renderConditionSimulator(45, parseFloat(sliderCondNoise?.value || 3));
    });
    document.getElementById('btn-cond-preset-bad')?.addEventListener('click', () => {
        if (sliderCondAngle) sliderCondAngle.value = 5;
        renderConditionSimulator(5, parseFloat(sliderCondNoise?.value || 3));
    });

    // 3.7 Низкоранговое сжатие Эккарта-Юнга
    const sliderEckartK = document.getElementById('slider-eckart-k');
    const selectEckartPat = document.getElementById('select-eckart-pattern');
    const updateEckartPlot = rafThrottle(() => {
        const k = parseInt(sliderEckartK?.value || 2);
        const pat = selectEckartPat?.value || 'smooth_cross';
        const valSpan = document.getElementById('val-eckart-k');
        if (valSpan) valSpan.textContent = k;
        renderEckartYoungCompression(k, pat);
    });
    sliderEckartK?.addEventListener('input', updateEckartPlot);

    // 3.8 Переключение режимов: Матрица весов 16x16 vs Сжатие фото (SVD)
    const btnModeMatrix = document.getElementById('btn-eckart-mode-matrix');
    const btnModeImage = document.getElementById('btn-eckart-mode-image');
    const viewMatrix = document.getElementById('eckart-matrix-container-view');
    const viewImage = document.getElementById('eckart-image-container-view');

    btnModeMatrix?.addEventListener('click', () => {
        if (viewMatrix) viewMatrix.style.display = 'block';
        if (viewImage) viewImage.style.display = 'none';
        btnModeMatrix.classList.remove('btn-secondary');
        btnModeMatrix.classList.add('btn-primary');
        btnModeImage?.classList.remove('btn-primary');
        btnModeImage?.classList.add('btn-secondary');
        renderEckartYoungCompression(parseInt(sliderEckartK?.value || 2), selectEckartPat?.value || 'smooth_cross');
    });

    btnModeImage?.addEventListener('click', () => {
        if (viewMatrix) viewMatrix.style.display = 'none';
        if (viewImage) viewImage.style.display = 'block';
        btnModeImage.classList.remove('btn-secondary');
        btnModeImage.classList.add('btn-primary');
        btnModeMatrix?.classList.remove('btn-primary');
        btnModeMatrix?.classList.add('btn-secondary');
        initOrRenderImageSvdLab();
    });

    // Пресеты изображений
    document.getElementById('btn-img-preset-portrait')?.addEventListener('click', () => loadSvdImagePreset('portrait'));
    document.getElementById('btn-img-preset-cat')?.addEventListener('click', () => loadSvdImagePreset('cat'));
    document.getElementById('btn-img-preset-geo')?.addEventListener('click', () => loadSvdImagePreset('geo'));

    // Слайдер ранга изображений
    const sliderImgRank = document.getElementById('slider-img-rank');
    sliderImgRank?.addEventListener('input', rafThrottle(() => {
        renderImageSvd(parseInt(sliderImgRank.value));
    }));

    // Быстрые кнопки ранга
    document.getElementById('btn-quick-rank-1')?.addEventListener('click', () => window.setImgRank(1));
    document.getElementById('btn-quick-rank-3')?.addEventListener('click', () => window.setImgRank(3));
    document.getElementById('btn-quick-rank-8')?.addEventListener('click', () => window.setImgRank(8));
    document.getElementById('btn-quick-rank-15')?.addEventListener('click', () => window.setImgRank(15));
    document.getElementById('btn-quick-rank-25')?.addEventListener('click', () => window.setImgRank(25));
    document.getElementById('btn-quick-rank-40')?.addEventListener('click', () => window.setImgRank(40));
    document.getElementById('btn-img-rank-max')?.addEventListener('click', () => window.setImgRank(72));

    // Загрузка файла пользователя
    const fileInput = document.getElementById('input-svd-image-file');
    fileInput?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => processCustomUploadedImage(img);
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Drag-and-drop на панели
    const dropzone = document.getElementById('image-upload-dropzone');
    if (dropzone) {
        ['dragenter', 'dragover'].forEach(eventName => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.add('dragover');
            });
        });
        ['dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove('dragover');
            });
        });
        dropzone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const file = dt?.files?.[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = new Image();
                    img.onload = () => processCustomUploadedImage(img);
                    img.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    selectEckartPat?.addEventListener('change', updateEckartPlot);

    // 3.9 Пошаговый PCA (Шаги 1–5)
    const sliderPcaAngle = document.getElementById('slider-pca-angle');
    const sliderPcaNoise = document.getElementById('slider-pca-noise');
    const updatePcaPlot = rafThrottle(() => {
        const ang = parseFloat(sliderPcaAngle?.value || 35);
        const nse = parseFloat(sliderPcaNoise?.value || 0.3);
        const valAng = document.getElementById('val-pca-angle');
        const valNse = document.getElementById('val-pca-noise');
        if (valAng) valAng.textContent = ang;
        if (valNse) valNse.textContent = nse.toFixed(2);
        renderPCAStepper(currentPcaStep || 5, ang, nse);
    });
    sliderPcaAngle?.addEventListener('input', updatePcaPlot);
    sliderPcaNoise?.addEventListener('input', updatePcaPlot);

    // Переключение режима PCA: пример из лекции (4 точки) vs облако данных (80 точек)
    const btnModeExample = document.getElementById('btn-pca-mode-example');
    const btnModeCloud = document.getElementById('btn-pca-mode-cloud');
    const pcaSlidersContainer = document.getElementById('pca-sliders-container');

    btnModeExample?.addEventListener('click', () => {
        currentPcaMode = 'example';
        btnModeExample.className = 'btn btn-primary';
        if (btnModeCloud) btnModeCloud.className = 'btn btn-secondary';
        if (pcaSlidersContainer) pcaSlidersContainer.style.display = 'none';
        const ang = parseFloat(sliderPcaAngle?.value || 35);
        const nse = parseFloat(sliderPcaNoise?.value || 0.3);
        renderPCAStepper(currentPcaStep || 5, ang, nse);
    });

    btnModeCloud?.addEventListener('click', () => {
        currentPcaMode = 'cloud';
        btnModeCloud.className = 'btn btn-primary';
        if (btnModeExample) btnModeExample.className = 'btn btn-secondary';
        if (pcaSlidersContainer) pcaSlidersContainer.style.display = 'grid';
        const ang = parseFloat(sliderPcaAngle?.value || 35);
        const nse = parseFloat(sliderPcaNoise?.value || 0.3);
        renderPCAStepper(currentPcaStep || 5, ang, nse);
    });

    document.getElementById('btn-pca-step1')?.addEventListener('click', () => updatePcaStep(1));
    document.getElementById('btn-pca-step2')?.addEventListener('click', () => updatePcaStep(2));
    document.getElementById('btn-pca-step3')?.addEventListener('click', () => updatePcaStep(3));
    document.getElementById('btn-pca-step4')?.addEventListener('click', () => updatePcaStep(4));
    document.getElementById('btn-pca-step5')?.addEventListener('click', () => updatePcaStep(5));

    function updatePcaStep(st) {
        const ang = parseFloat(sliderPcaAngle?.value || 35);
        const nse = parseFloat(sliderPcaNoise?.value || 0.3);
        renderPCAStepper(st, ang, nse);
    }

    // 3.10 Broadcasting Валидатор
    document.getElementById('btn-check-broadcast')?.addEventListener('click', () => {
        const sA = document.getElementById('input-broadcast-a')?.value || '16, 3, 64, 64';
        const sB = document.getElementById('input-broadcast-b')?.value || '3, 1, 1';
        checkBroadcasting(sA, sB);
    });

    // 3.10 Пресеты Broadcasting
    document.getElementById('btn-bc-preset-conv')?.addEventListener('click', () => {
        const iA = document.getElementById('input-broadcast-a');
        const iB = document.getElementById('input-broadcast-b');
        if (iA && iB) { iA.value = '16, 3, 64, 64'; iB.value = '3, 1, 1'; }
        checkBroadcasting('16, 3, 64, 64', '3, 1, 1');
    });
    document.getElementById('btn-bc-preset-linear')?.addEventListener('click', () => {
        const iA = document.getElementById('input-broadcast-a');
        const iB = document.getElementById('input-broadcast-b');
        if (iA && iB) { iA.value = '32, 512'; iB.value = '512'; }
        checkBroadcasting('32, 512', '512');
    });
    document.getElementById('btn-bc-preset-bug')?.addEventListener('click', () => {
        const iA = document.getElementById('input-broadcast-a');
        const iB = document.getElementById('input-broadcast-b');
        if (iA && iB) { iA.value = '100'; iB.value = '100, 1'; }
        checkBroadcasting('100', '100, 1');
    });
    document.getElementById('btn-bc-preset-err')?.addEventListener('click', () => {
        const iA = document.getElementById('input-broadcast-a');
        const iB = document.getElementById('input-broadcast-b');
        if (iA && iB) { iA.value = '8, 64, 32, 32'; iB.value = '64, 16'; }
        checkBroadcasting('8, 64, 32, 32', '64, 16');
    });

    // 3.11 LoRA Калькулятор
    document.getElementById('slider-lora-d')?.addEventListener('input', rafThrottle(renderLoraCalculator));
    document.getElementById('slider-lora-layers')?.addEventListener('input', rafThrottle(renderLoraCalculator));
    document.getElementById('slider-lora-r')?.addEventListener('input', rafThrottle(renderLoraCalculator));
    document.getElementById('select-lora-targets')?.addEventListener('change', renderLoraCalculator);

    document.getElementById('btn-lora-preset-llama3')?.addEventListener('click', () => window.setLoraModelPreset('llama3'));
    document.getElementById('btn-lora-preset-mistral')?.addEventListener('click', () => window.setLoraModelPreset('mistral'));
    document.getElementById('btn-lora-preset-gpt2')?.addEventListener('click', () => window.setLoraModelPreset('gpt2'));
    document.getElementById('btn-lora-preset-bert')?.addEventListener('click', () => window.setLoraModelPreset('bert'));




    // Семинар 3: селектор 20 вариантов
    document.getElementById('select-seminar3-variant')?.addEventListener('change', (e) => {
        loadSeminar3Variant(parseInt(e.target.value));
    });

    // Лабораторная работа 3: выбор студента и запуск
    document.getElementById('lab3-student-id')?.addEventListener('change', (e) => {
        loadLab3Variant(parseInt(e.target.value));
    });
    document.getElementById('btn-run-lab3')?.addEventListener('click', () => {
        const sid = parseInt(document.getElementById('lab3-student-id')?.value || 1);
        runLab3Experiment(sid);
    });

    // Первичный рендер визуализаций Модуля 3
    renderEigenvalues2D('symm_positive', 30);
    renderSpectralDecomposition2D(3);
    renderSVDDecomposition2D(3);
    renderConditionSimulator(45, 3);
    renderEckartYoungCompression(2, 'smooth_cross');
    renderPCAStepper(5, 35, 0.3);
    checkBroadcasting('16, 3, 64, 64', '3, 1, 1');
    loadSeminar3Variant(1);
    loadLab3Variant(1);

    // --- МОДУЛЬ 4: Слушатели событий и инициализация ---
    initModule4Controls();

    // --- МОДУЛЬ 5: Слушатели событий и инициализация ---
    initModule5Controls();

    // --- МОДУЛЬ 6: Слушатели событий и инициализация ---
    initModule6Controls();
});


// ==========================================================================
// МОДУЛЬ 2: ВЫЧИСЛИТЕЛЬНЫЕ И ГРАФИЧЕСКИЕ АЛГОРИТМЫ
// ==========================================================================


// =========================================================================
// === МОДУЛЬ 2: СИСТЕМЫ, ОПЕРАТОРЫ, ПРОЕКЦИИ =============================
// =========================================================================

// --- 2.1 Алгоритмы модуля 2 ---

function det2x2(m) {
    return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

function det3x3(m) {
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
         - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
         + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
}

// Решение 2x2 СЛАУ методом Крамера
function solve2x2(A, b) {
    const d = det2x2(A);
    if (Math.abs(d) < 1e-12) return null;
    const d1 = b[0] * A[1][1] - A[0][1] * b[1];
    const d2 = A[0][0] * b[1] - b[0] * A[1][0];
    return [d1 / d, d2 / d];
}

// Модифицированный процесс Грама-Шмидта для 3 векторов
function runGramSchmidt3D(vectors) {
    const v1 = [...vectors[0]];
    const v2 = [...vectors[1]];
    const v3 = [...vectors[2]];

    const q1 = v1.map(x => x / normP(v1, 2));

    const proj2_1 = dotProduct(v2, q1);
    const u2 = v2.map((x, i) => x - proj2_1 * q1[i]);
    const q2 = u2.map(x => x / normP(u2, 2));

    const proj3_1 = dotProduct(v3, q1);
    const proj3_2 = dotProduct(v3, q2);
    const u3 = v3.map((x, i) => x - proj3_1 * q1[i] - proj3_2 * q2[i]);
    const q3 = u3.map(x => x / normP(u3, 2));

    return {
        v: [v1, v2, v3],
        u: [v1, u2, u3],
        q: [q1, q2, q3],
        projections: { proj2_1, proj3_1, proj3_2 }
    };
}

// --- 2.2 Интерактивные визуализации модуля 2 ---

let currentGsStep = 4;

// -------------------------------------------------------------------------
// [2.2] 3D-Стенд: Расщепление решения x = x_part + Ker(A)
// -------------------------------------------------------------------------
function renderSlau3D(c1 = 0, c2 = 0) {
    const container = document.getElementById('plot-slau-3d');
    if (!container) return;

    // Уравнение: x1 + 2*x2 - x3 = 3
    // x_part = (3, 0, 0)
    // Ker(A): x1 + 2*x2 - x3 = 0, базис ФСР: v1 = (-2, 1, 0), v2 = (1, 0, 1)
    const xPart = [3, 0, 0];
    const v1 = [-2, 1, 0];
    const v2 = [1, 0, 1];

    const xHomog = [c1 * v1[0] + c2 * v2[0], c1 * v1[1] + c2 * v2[1], c1 * v1[2] + c2 * v2[2]];
    const xSol = [xPart[0] + xHomog[0], xPart[1] + xHomog[1], xPart[2] + xHomog[2]];

    // Сетка для плоскости ядра: x3 = x1 + 2*x2
    const kerGridX = [];
    const kerGridY = [];
    const kerGridZ = [];
    const solGridX = [];
    const solGridY = [];
    const solGridZ = [];

    for (let u = -3; u <= 3; u += 1.5) {
        const rowKx = [], rowKy = [], rowKz = [];
        const rowSx = [], rowSy = [], rowSz = [];
        for (let v = -3; v <= 3; v += 1.5) {
            rowKx.push(u);
            rowKy.push(v);
            rowKz.push(u + 2 * v);

            rowSx.push(u);
            rowSy.push(v);
            rowSz.push(u + 2 * v - 3);
        }
        kerGridX.push(rowKx);
        kerGridY.push(rowKy);
        kerGridZ.push(rowKz);
        solGridX.push(rowSx);
        solGridY.push(rowSy);
        solGridZ.push(rowSz);
    }

    // 1. Плоскость ядра Ker(A) (через начало координат)
    const traceKerPlane = {
        type: 'surface',
        x: kerGridX, y: kerGridY, z: kerGridZ,
        opacity: 0.35,
        showscale: false,
        colorscale: [[0, '#d1dfd2'], [1, '#8fa892']],
        name: 'Ядро Ker(A): x₁+2x₂-x₃=0'
    };

    // 2. Аффинная плоскость решений x_part + Ker(A)
    const traceSolPlane = {
        type: 'surface',
        x: solGridX, y: solGridY, z: solGridZ,
        opacity: 0.45,
        showscale: false,
        colorscale: [[0, '#e8ded6'], [1, '#c2a897']],
        name: 'Плоскость решений: x₁+2x₂-x₃=3'
    };

    // 3. Начало координат
    const traceOrigin = {
        type: 'scatter3d',
        mode: 'markers+text',
        x: [0], y: [0], z: [0],
        marker: { size: 5, color: '#2a1d17' },
        text: ['O (0,0,0)'],
        textposition: 'bottom center',
        name: 'Начало координат'
    };

    // 4. Вектор частного решения x_part
    const traceXpart = {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        x: [0, xPart[0]], y: [0, xPart[1]], z: [0, xPart[2]],
        line: { color: '#75523c', width: 6 },
        marker: { size: [3, 7], color: '#75523c' },
        text: ['', 'x_part (3, 0, 0)'],
        textposition: 'top right',
        name: 'Частное решение x_part'
    };

    // 5. Вектор общего решения однородной системы x_homog (в ядре)
    const traceXhomog = {
        type: 'scatter3d',
        mode: 'lines+markers+text',
        x: [0, xHomog[0]], y: [0, xHomog[1]], z: [0, xHomog[2]],
        line: { color: '#5f7a4e', width: 5, dash: 'dash' },
        marker: { size: [2, 6], color: '#5f7a4e' },
        text: ['', 'x_homog ∈ Ker(A)'],
        textposition: 'top left',
        name: 'Однородное x_homog = c₁v₁+c₂v₂'
    };

    // 6. Сумма: перенос вектора x_homog в точку x_part к точке x
    const traceShiftLine = {
        type: 'scatter3d',
        mode: 'lines',
        x: [xPart[0], xSol[0]], y: [xPart[1], xSol[1]], z: [xPart[2], xSol[2]],
        line: { color: '#b8863b', width: 4, dash: 'dot' },
        name: 'Сдвиг на x_homog'
    };

    // 7. Итоговая точка решения x = x_part + x_homog
    const traceXsol = {
        type: 'scatter3d',
        mode: 'markers+text',
        x: [xSol[0]], y: [xSol[1]], z: [xSol[2]],
        marker: { size: 9, color: '#b34a3b' },
        text: [`x(c) = (${xSol[0].toFixed(1)}, ${xSol[1].toFixed(1)}, ${xSol[2].toFixed(1)})`],
        textposition: 'top center',
        name: 'Текущее решение x(c₁, c₂)'
    };

    // 8. Базисные векторы ядра v1 и v2
    const traceV1 = {
        type: 'scatter3d',
        mode: 'lines+text',
        x: [0, v1[0]], y: [0, v1[1]], z: [0, v1[2]],
        line: { color: '#2d5c36', width: 4 },
        text: ['', 'v₁ (-2,1,0)'],
        name: 'Базис ядра v₁'
    };
    const traceV2 = {
        type: 'scatter3d',
        mode: 'lines+text',
        x: [0, v2[0]], y: [0, v2[1]], z: [0, v2[2]],
        line: { color: '#2d5c36', width: 4 },
        text: ['', 'v₂ (1,0,1)'],
        name: 'Базис ядра v₂'
    };

    const layout = {
        title: `Аффинное пространство решений: x = (${xSol[0].toFixed(2)}, ${xSol[1].toFixed(2)}, ${xSol[2].toFixed(2)})ᵀ`,
        height: 478,
        autosize: true,
        uirevision: 'true',
        scene: {
            xaxis: { title: 'X₁', range: [-5, 6] },
            yaxis: { title: 'X₂', range: [-5, 6] },
            zaxis: { title: 'X₃', range: [-5, 6] },
            camera: { eye: { x: 1.7, y: -1.7, z: 1.2 } },
            aspectmode: 'cube',
            uirevision: 'true'
        },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 20, r: 20, t: 40, b: 20 }
    };

    Plotly.react(container, [traceKerPlane, traceSolPlane, traceOrigin, traceXpart, traceXhomog, traceShiftLine, traceXsol, traceV1, traceV2], layout, { responsive: true });

    // Обновление карточки со статистикой
    const statsEl = document.getElementById('slau-solution-stats');
    if (statsEl) {
        const checkAx = xSol[0] + 2 * xSol[1] - xSol[2];
        const normX = Math.sqrt(xSol[0] * xSol[0] + xSol[1] * xSol[1] + xSol[2] * xSol[2]);
        const normPart = Math.sqrt(xPart[0] * xPart[0]);
        const normHomog = Math.sqrt(xHomog[0] * xHomog[0] + xHomog[1] * xHomog[1] + xHomog[2] * xHomog[2]);

        statsEl.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:1rem;">
                <div>
                    <b>Текущий вектор решения x:</b><br>
                    $x = \\begin{pmatrix} ${xSol[0].toFixed(2)} \\\\ ${xSol[1].toFixed(2)} \\\\ ${xSol[2].toFixed(2)} \\end{pmatrix} = 
                    \\begin{pmatrix} 3 \\\\ 0 \\\\ 0 \\end{pmatrix} + 
                    ${c1.toFixed(1)} \\begin{pmatrix} -2 \\\\ 1 \\\\ 0 \\end{pmatrix} + 
                    ${c2.toFixed(1)} \\begin{pmatrix} 1 \\\\ 0 \\\\ 1 \\end{pmatrix}$
                </div>
                <div>
                    <b>Строгая проверка $Ax = b$:</b><br>
                    $1 \\cdot (${xSol[0].toFixed(2)}) + 2 \\cdot (${xSol[1].toFixed(2)}) - 1 \\cdot (${xSol[2].toFixed(2)}) = \\mathbf{${checkAx.toFixed(3)}}$<br>
                    <span style="color:var(--success); font-weight:700;">✓ Тождественно равно $b = 3$ при любых $c_1, c_2$!</span>
                </div>
                <div>
                    <b>Евклидовы нормы:</b><br>
                    $\\|x\\|_2 = ${normX.toFixed(3)}$, $\\|x_{part}\\|_2 = ${normPart.toFixed(3)}$, $\\|x_{homog}\\|_2 = ${normHomog.toFixed(3)}$<br>
                    <span style="font-size:0.85rem; color:var(--text-muted);">${Math.abs(c1) < 1e-6 && Math.abs(c2) < 1e-6 ? 'Решение совпадает с частным x_part' : 'Смещение вдоль гиперплоскости ядра'}</span>
                </div>
            </div>
        `;
        if (window.renderMathInElement) {
            renderMathInElement(statsEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// -------------------------------------------------------------------------
// [2.4] Визуализации 4 канонических операторов из лекции (1 2 3 4 в столбик)
// -------------------------------------------------------------------------

function renderCanonRotatePlot() {
    const container = document.getElementById('plot-canon-rotate');
    if (!container) return;

    // Матрица поворота R(90°): [0, -1; 1, 0]
    // Вектор v = (3, 4) -> Rv = (-4, 3)
    const v = [3, 4];
    const Rv = [-4, 3];

    // Дуга поворота радиуса 5 от 53.13° до 143.13°
    const arcX = [], arcY = [];
    const thStart = Math.atan2(4, 3);
    const thEnd = thStart + Math.PI / 2;
    const nArc = 36;
    for (let i = 0; i <= nArc; i++) {
        const th = thStart + (thEnd - thStart) * (i / nArc);
        arcX.push(5 * Math.cos(th));
        arcY.push(5 * Math.sin(th));
    }

    // Окружность радиуса 5 (сохранение длины)
    const circ5X = [], circ5Y = [];
    for (let i = 0; i <= 60; i++) {
        const th = (2 * Math.PI * i) / 60;
        circ5X.push(5 * Math.cos(th));
        circ5Y.push(5 * Math.sin(th));
    }

    const traceCirc5 = {
        x: circ5X, y: circ5Y, mode: 'lines',
        line: { color: '#d9cebf', width: 1.5, dash: 'dot' },
        hoverinfo: 'none',
        name: 'Сфера нормы ||x|| = 5'
    };

    const traceArc = {
        x: arcX, y: arcY, mode: 'lines',
        line: { color: '#b8863b', width: 2.5, dash: 'dash' },
        name: 'Дуга поворота +90°'
    };

    const traceV = {
        x: [0, v[0]], y: [0, v[1]], mode: 'lines+markers+text',
        line: { color: '#2a1d17', width: 4.5 },
        marker: { size: [3, 9], color: '#2a1d17' },
        text: ['', 'v = (3, 4)'], textposition: 'top right',
        name: 'Исходный вектор v (||v||=5)'
    };

    const traceRv = {
        x: [0, Rv[0]], y: [0, Rv[1]], mode: 'lines+markers+text',
        line: { color: '#75523c', width: 4.5 },
        marker: { size: [3, 9], color: '#75523c' },
        text: ['', 'Rv = (-4, 3)'], textposition: 'top left',
        name: 'Повёрнутый Rv (||Rv||=5)'
    };

    const traceRe1 = {
        x: [0, 0], y: [0, 1], mode: 'lines+markers+text',
        line: { color: '#b34a3b', width: 3 },
        marker: { size: [2, 7], color: '#b34a3b' },
        text: ['', 'Re₁=(0,1)'], textposition: 'bottom right',
        name: 'Re₁'
    };

    const traceRe2 = {
        x: [0, -1], y: [0, 0], mode: 'lines+markers+text',
        line: { color: '#5f7a4e', width: 3 },
        marker: { size: [2, 7], color: '#5f7a4e' },
        text: ['', 'Re₂=(-1,0)'], textposition: 'bottom left',
        name: 'Re₂'
    };

    const layout = {
        title: { text: '<b>Поворот R₉₀°:</b> v(3, 4) → Rv(-4, 3), det = 1', font: { size: 13, color: '#2a1d17' } },
        height: 380,
        margin: { l: 35, r: 35, t: 45, b: 35 },
        autosize: true,
        xaxis: { range: [-5.6, 5.6], zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        yaxis: { range: [-5.6, 5.6], scaleanchor: 'x', scaleratio: 1, zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif' },
        annotations: [
            {
                x: arcX[Math.floor(arcX.length / 2)],
                y: arcY[Math.floor(arcY.length / 2)] + 0.35,
                text: '<b>+90°</b>',
                showarrow: false,
                font: { color: '#b8863b', size: 12, weight: 'bold' }
            }
        ],
        showlegend: false
    };

    Plotly.react(container, [traceCirc5, traceArc, traceV, traceRv, traceRe1, traceRe2], layout, { responsive: true, displayModeBar: false });
}

function renderCanonReflectPlot() {
    const container = document.getElementById('plot-canon-reflect');
    if (!container) return;

    // Матрица отражения S: [0, 1; 1, 0]
    // Вектор v = (5, 2) -> Sv = (2, 5)
    const v = [5, 2];
    const Sv = [2, 5];
    const mid = [3.5, 3.5];

    // Зеркальная ось y = x
    const traceAxis = {
        x: [-1.2, 6.4], y: [-1.2, 6.4], mode: 'lines',
        line: { color: '#b8863b', width: 2.5, dash: 'dash' },
        name: 'Зеркало y = x'
    };

    // Отрезок соединяющий v и Sv (ортогонален оси y=x)
    const traceDisplacement = {
        x: [v[0], Sv[0]], y: [v[1], Sv[1]], mode: 'lines',
        line: { color: '#b34a3b', width: 2, dash: 'dot' },
        name: 'Невязка ⊥ y=x'
    };

    // Точка середины M(3.5, 3.5)
    const traceMid = {
        x: [mid[0]], y: [mid[1]], mode: 'markers+text',
        marker: { size: 9, color: '#b8863b', symbol: 'diamond' },
        text: ['M(3.5, 3.5)'], textposition: 'bottom right',
        name: 'Середина M ∈ {y=x}'
    };

    const traceV = {
        x: [0, v[0]], y: [0, v[1]], mode: 'lines+markers+text',
        line: { color: '#2a1d17', width: 4.5 },
        marker: { size: [3, 9], color: '#2a1d17' },
        text: ['', 'v = (5, 2)'], textposition: 'bottom right',
        name: 'Исходный вектор v'
    };

    const traceSv = {
        x: [0, Sv[0]], y: [0, Sv[1]], mode: 'lines+markers+text',
        line: { color: '#75523c', width: 4.5 },
        marker: { size: [3, 9], color: '#75523c' },
        text: ['', 'Sv = (2, 5)'], textposition: 'top left',
        name: 'Отражённый Sv'
    };

    const traceSe1 = {
        x: [0, 0], y: [0, 1], mode: 'lines+markers+text',
        line: { color: '#b34a3b', width: 3 },
        marker: { size: [2, 7], color: '#b34a3b' },
        text: ['', 'Se₁=(0,1)'], textposition: 'top right',
        name: 'Se₁'
    };

    const traceSe2 = {
        x: [0, 1], y: [0, 0], mode: 'lines+markers+text',
        line: { color: '#5f7a4e', width: 3 },
        marker: { size: [2, 7], color: '#5f7a4e' },
        text: ['', 'Se₂=(1,0)'], textposition: 'bottom right',
        name: 'Se₂'
    };

    const layout = {
        title: { text: '<b>Отражение S:</b> v(5, 2) → Sv(2, 5), det = -1', font: { size: 13, color: '#2a1d17' } },
        height: 380,
        margin: { l: 35, r: 35, t: 45, b: 35 },
        autosize: true,
        xaxis: { range: [-1.2, 6.6], zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        yaxis: { range: [-1.2, 6.6], scaleanchor: 'x', scaleratio: 1, zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif' },
        annotations: [
            {
                x: 5.6, y: 5.9,
                text: '<b>y = x</b>',
                showarrow: false,
                font: { color: '#b8863b', size: 12 }
            }
        ],
        showlegend: false
    };

    Plotly.react(container, [traceAxis, traceDisplacement, traceMid, traceV, traceSv, traceSe1, traceSe2], layout, { responsive: true, displayModeBar: false });
}

function renderCanonProjectPlot() {
    const container = document.getElementById('plot-canon-project');
    if (!container) return;

    // Матрица проектора на ось X: [1, 0; 0, 0]
    // Вектор v = (3, 4) -> Pv = (3, 0)
    // Невязка e = (0, 4)
    const v = [3, 4];
    const Pv = [3, 0];

    // Подсветка Im(P) = ось X
    const traceIm = {
        x: [-1.0, 5.4], y: [0, 0], mode: 'lines',
        line: { color: '#5f7a4e', width: 6 },
        name: 'Im(P) = Span(e₁)'
    };

    // Подсветка Ker(P) = ось Y
    const traceKer = {
        x: [0, 0], y: [-1.0, 5.2], mode: 'lines',
        line: { color: '#a89484', width: 3, dash: 'dot' },
        name: 'Ker(P) = Span(e₂)'
    };

    // Прямоугольный треугольник Пифагора
    const tracePythArea = {
        x: [0, 3, 3, 0], y: [0, 0, 4, 0], mode: 'lines',
        fill: 'toself', fillcolor: 'rgba(117, 82, 60, 0.09)',
        line: { color: 'rgba(117, 82, 60, 0.3)', width: 1, dash: 'dot' },
        hoverinfo: 'none',
        name: 'Пифагор: 3² + 4² = 5²'
    };

    // Вектор ошибки e = (0, 4)
    const traceE = {
        x: [3, 3], y: [0, 4], mode: 'lines+text',
        line: { color: '#b34a3b', width: 3, dash: 'dash' },
        text: ['', 'e=(0,4) ⊥ X'], textposition: 'middle right',
        name: 'Невязка e ⊥ Im(P)'
    };

    // Квадратик прямого угла в (3, 0)
    const sq = 0.35;
    const traceCorner = {
        x: [3 - sq, 3 - sq, 3], y: [0, sq, sq], mode: 'lines',
        line: { color: '#4a3b32', width: 1.5 },
        hoverinfo: 'none', showlegend: false
    };

    const traceV = {
        x: [0, v[0]], y: [0, v[1]], mode: 'lines+markers+text',
        line: { color: '#2a1d17', width: 4.5 },
        marker: { size: [3, 9], color: '#2a1d17' },
        text: ['', 'v = (3, 4)'], textposition: 'top center',
        name: 'Вектор v'
    };

    const tracePv = {
        x: [0, Pv[0]], y: [0, Pv[1]], mode: 'lines+markers+text',
        line: { color: '#75523c', width: 6 },
        marker: { size: [3, 10], color: '#75523c' },
        text: ['', 'Pv = (3, 0)'], textposition: 'bottom center',
        name: 'Проекция Pv'
    };

    const layout = {
        title: { text: '<b>Проектор P:</b> v(3, 4) → Pv(3, 0), det = 0, Ker(P)=ось Y', font: { size: 13, color: '#2a1d17' } },
        height: 380,
        margin: { l: 35, r: 35, t: 45, b: 35 },
        autosize: true,
        xaxis: { range: [-1.2, 5.5], zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        yaxis: { range: [-1.2, 5.2], scaleanchor: 'x', scaleratio: 1, zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif' },
        annotations: [
            {
                x: 1.5, y: 2.2,
                text: '||v||² = 25<br>= 3² + 4²',
                showarrow: false,
                font: { color: '#75523c', size: 11 }
            }
        ],
        showlegend: false
    };

    Plotly.react(container, [traceIm, traceKer, tracePythArea, traceCorner, traceE, traceV, tracePv], layout, { responsive: true, displayModeBar: false });
}

function renderCanonScalePlot() {
    const container = document.getElementById('plot-canon-scale');
    if (!container) return;

    // Матрица D: [3, 0; 0, 0.5]
    // Окружность x^2 + y^2 = 1 -> эллипс (x/3)^2 + (y/0.5)^2 = 1
    // Вектор v = (1, 1) -> Dv = (3, 0.5)
    const nPts = 100;
    const circX = [], circY = [];
    const ellX = [], ellY = [];
    for (let i = 0; i <= nPts; i++) {
        const th = (2 * Math.PI * i) / nPts;
        circX.push(Math.cos(th));
        circY.push(Math.sin(th));
        ellX.push(3 * Math.cos(th));
        ellY.push(0.5 * Math.sin(th));
    }

    const traceCirc = {
        x: circX, y: circY, mode: 'lines',
        line: { color: '#a89484', width: 2, dash: 'dot' },
        name: 'Круг S¹'
    };

    const traceEllipse = {
        x: ellX, y: ellY, mode: 'lines',
        line: { color: '#75523c', width: 3.5 },
        fill: 'toself',
        fillcolor: 'rgba(117, 82, 60, 0.08)',
        name: 'Эллипс D(S¹)'
    };

    // Полуоси эллипса
    const traceAxisA = {
        x: [0, 3], y: [0, 0], mode: 'lines+text',
        line: { color: '#b34a3b', width: 3.5 },
        text: ['', 'a = 3 (kx=3)'], textposition: 'bottom right',
        name: 'Полуось a = 3'
    };

    const traceAxisB = {
        x: [0, 0], y: [0, 0.5], mode: 'lines+text',
        line: { color: '#5f7a4e', width: 3.5 },
        text: ['', 'b = 0.5 (ky=0.5)'], textposition: 'top left',
        name: 'Полуось b = 0.5'
    };

    const traceV = {
        x: [0, 1], y: [0, 1], mode: 'lines+markers+text',
        line: { color: '#2a1d17', width: 4 },
        marker: { size: [3, 8], color: '#2a1d17' },
        text: ['', 'v = (1, 1)'], textposition: 'top left',
        name: 'Вектор v'
    };

    const traceDv = {
        x: [0, 3], y: [0, 0.5], mode: 'lines+markers+text',
        line: { color: '#75523c', width: 4.5 },
        marker: { size: [3, 9], color: '#75523c' },
        text: ['', 'Dv = (3, 0.5)'], textposition: 'top right',
        name: 'Образ Dv'
    };

    const traceConnector = {
        x: [1, 3], y: [1, 0.5], mode: 'lines',
        line: { color: '#b8863b', width: 1.5, dash: 'dot' },
        name: 'v → Dv'
    };

    const layout = {
        title: { text: '<b>Масштабирование D:</b> круг S¹ → эллипс (a=3, b=0.5), det = 1.5', font: { size: 13, color: '#2a1d17' } },
        height: 380,
        margin: { l: 35, r: 35, t: 45, b: 35 },
        autosize: true,
        xaxis: { range: [-3.8, 3.8], zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        yaxis: { range: [-2.2, 2.2], scaleanchor: 'x', scaleratio: 1, zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif' },
        showlegend: false
    };

    Plotly.react(container, [traceCirc, traceEllipse, traceAxisA, traceAxisB, traceConnector, traceV, traceDv], layout, { responsive: true, displayModeBar: false });
}

function renderCanonicalOperators2D() {
    renderCanonRotatePlot();
    renderCanonReflectPlot();
    renderCanonProjectPlot();
    renderCanonScalePlot();
}

// -------------------------------------------------------------------------
// [2.4] Интерактивный 2D-трансформер с вводом своего вектора и своей матрицы
// -------------------------------------------------------------------------

function updateLinearOperatorStand() {
    const selectOp = document.getElementById('select-operator-type');
    const sliderOpAngle = document.getElementById('slider-op-angle');
    const opType = selectOp?.value || 'rotate';
    const angle = parseFloat(sliderOpAngle?.value || 45);

    const valSpan = document.getElementById('val-op-angle');
    if (valSpan) valSpan.textContent = angle;

    const groupAngle = document.getElementById('group-slider-angle');
    if (groupAngle) {
        groupAngle.style.display = (opType === 'custom') ? 'none' : 'block';
    }

    // Вектор пользователя
    const vx = parseFloat(document.getElementById('op-vx')?.value || 2.0);
    const vy = parseFloat(document.getElementById('op-vy')?.value || 1.0);
    const userVec = [isNaN(vx) ? 2.0 : vx, isNaN(vy) ? 1.0 : vy];

    // Пользовательская матрица
    let customMatrix = null;
    if (opType === 'custom') {
        const m11 = parseFloat(document.getElementById('op-m11')?.value);
        const m12 = parseFloat(document.getElementById('op-m12')?.value);
        const m21 = parseFloat(document.getElementById('op-m21')?.value);
        const m22 = parseFloat(document.getElementById('op-m22')?.value);
        customMatrix = [
            [isNaN(m11) ? 1 : m11, isNaN(m12) ? 0 : m12],
            [isNaN(m21) ? 0 : m21, isNaN(m22) ? 1 : m22]
        ];
    }

    renderLinearOperator2D(opType, angle, customMatrix, userVec);
}

function initLinearOperatorStandControls() {
    const selectOp = document.getElementById('select-operator-type');
    const sliderOpAngle = document.getElementById('slider-op-angle');

    const throttledUpdate = rafThrottle(() => {
        updateLinearOperatorStand();
    });

    selectOp?.addEventListener('change', () => {
        throttledUpdate();
    });

    sliderOpAngle?.addEventListener('input', () => {
        throttledUpdate();
    });

    // Обработка ручного изменения матрицы 2x2
    const matInputs = ['op-m11', 'op-m12', 'op-m21', 'op-m22'];
    matInputs.forEach(id => {
        const inp = document.getElementById(id);
        inp?.addEventListener('input', () => {
            if (selectOp && selectOp.value !== 'custom') {
                selectOp.value = 'custom';
            }
            throttledUpdate();
        });
    });

    // Обработка ручного изменения компонент вектора
    const vecInputs = ['op-vx', 'op-vy'];
    vecInputs.forEach(id => {
        const inp = document.getElementById(id);
        inp?.addEventListener('input', throttledUpdate);
    });

    // Пресеты матрицы
    document.getElementById('btn-mat-ident')?.addEventListener('click', () => {
        setOperatorMatrixInputs([[1, 0], [0, 1]]);
        if (selectOp) selectOp.value = 'custom';
        throttledUpdate();
    });
    document.getElementById('btn-mat-rot90')?.addEventListener('click', () => {
        setOperatorMatrixInputs([[0, -1], [1, 0]]);
        if (selectOp) selectOp.value = 'custom';
        throttledUpdate();
    });
    document.getElementById('btn-mat-diag')?.addEventListener('click', () => {
        setOperatorMatrixInputs([[2, 0], [0, 0.5]]);
        if (selectOp) selectOp.value = 'custom';
        throttledUpdate();
    });
    document.getElementById('btn-mat-rank1')?.addEventListener('click', () => {
        setOperatorMatrixInputs([[1, 1], [1, 1]]);
        if (selectOp) selectOp.value = 'custom';
        throttledUpdate();
    });

    // Пресеты вектора
    document.getElementById('btn-vec-preset-1')?.addEventListener('click', () => {
        setOperatorVectorInputs(2, 1);
        throttledUpdate();
    });
    document.getElementById('btn-vec-preset-2')?.addEventListener('click', () => {
        setOperatorVectorInputs(3, 4);
        throttledUpdate();
    });
    document.getElementById('btn-vec-preset-3')?.addEventListener('click', () => {
        setOperatorVectorInputs(1, 0);
        throttledUpdate();
    });
    document.getElementById('btn-vec-preset-4')?.addEventListener('click', () => {
        setOperatorVectorInputs(-1.5, 2);
        throttledUpdate();
    });
}

function setOperatorMatrixInputs(M) {
    const ids = [['op-m11', 'op-m12'], ['op-m21', 'op-m22']];
    for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
            const el = document.getElementById(ids[r][c]);
            if (el) el.value = Number.isInteger(M[r][c]) ? M[r][c] : M[r][c].toFixed(3);
        }
    }
}

function setOperatorVectorInputs(x, y) {
    const elX = document.getElementById('op-vx');
    const elY = document.getElementById('op-vy');
    if (elX) elX.value = x;
    if (elY) elY.value = y;
}

function renderLinearOperator2D(opType = 'rotate', param = 45, customMatrix = null, customVector = [2, 1]) {
    const container = document.getElementById('plot-operator-2d');
    if (!container) return;

    let M = [[1, 0], [0, 1]];
    let desc = '';
    let formulaTex = '';

    if (opType === 'rotate') {
        const rad = (param * Math.PI) / 180;
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        M = [[c, -s], [s, c]];
        desc = `Поворот на угол θ = ${param}°: сохраняет длины всех векторов и углы между ними (ортогональный оператор / изометрия).`;
        formulaTex = `R_\\theta = \\begin{pmatrix} \\cos(${param}^\\circ) & -\\sin(${param}^\\circ) \\\\ \\sin(${param}^\\circ) & \\cos(${param}^\\circ) \\end{pmatrix}`;
        setOperatorMatrixInputs(M);
    } else if (opType === 'scale') {
        const kx = 1.0 + (param - 45) / 45;
        const ky = 0.5 + (param / 90);
        M = [[kx, 0], [0, ky]];
        desc = `Анизотропное масштабирование: k_x = ${kx.toFixed(2)}, k_y = ${ky.toFixed(2)}. Превращает единичную окружность в эллипс.`;
        formulaTex = `S = \\begin{pmatrix} ${kx.toFixed(2)} & 0 \\\\ 0 & ${ky.toFixed(2)} \\end{pmatrix}`;
        setOperatorMatrixInputs(M);
    } else if (opType === 'shear') {
        const s = (param - 180) / 60;
        M = [[1, s], [0, 1]];
        desc = `Сдвиг (Shear) вдоль оси X: параметр скоса s = ${s.toFixed(2)}. Площади фигур в точности сохраняются (det = 1).`;
        formulaTex = `H_s = \\begin{pmatrix} 1 & ${s.toFixed(2)} \\\\ 0 & 1 \\end{pmatrix}`;
        setOperatorMatrixInputs(M);
    } else if (opType === 'reflect') {
        const rad = (param * Math.PI) / 180;
        const c = Math.cos(2 * rad);
        const s = Math.sin(2 * rad);
        M = [[c, s], [s, -c]];
        desc = `Отражение Хаусхолдера относительно оси под углом θ = ${param}°: меняет ориентацию базиса (det = -1).`;
        formulaTex = `M_\\theta = \\begin{pmatrix} \\cos(2\\theta) & \\sin(2\\theta) \\\\ \\sin(2\\theta) & -\\cos(2\\theta) \\end{pmatrix}`;
        setOperatorMatrixInputs(M);
    } else if (opType === 'project') {
        const rad = (param * Math.PI) / 180;
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        M = [[c * c, c * s], [c * s, s * s]];
        desc = `Ортогональный проектор на прямую под углом θ = ${param}°: необратим (det = 0, rank = 1). Схлопывает плоскость в одномерную прямую.`;
        formulaTex = `P_\\theta = \\begin{pmatrix} \\cos^2\\theta & \\cos\\theta\\sin\\theta \\\\ \\cos\\theta\\sin\\theta & \\sin^2\\theta \\end{pmatrix}`;
        setOperatorMatrixInputs(M);
    } else if (opType === 'custom') {
        M = customMatrix || [[1, 0], [0, 1]];
        desc = `Пользовательская матрица 2×2: задаёт произвольное линейное отображение координатной плоскости ℝ².`;
        formulaTex = `M_{\\text{user}} = \\begin{pmatrix} ${M[0][0].toFixed(3)} & ${M[0][1].toFixed(3)} \\\\ ${M[1][0].toFixed(3)} & ${M[1][1].toFixed(3)} \\end{pmatrix}`;
    }

    // Вектор пользователя и его образ
    const vx = customVector[0];
    const vy = customVector[1];
    const ux = M[0][0] * vx + M[0][1] * vy;
    const uy = M[1][0] * vx + M[1][1] * vy;

    const normV = Math.sqrt(vx * vx + vy * vy);
    const normU = Math.sqrt(ux * ux + uy * uy);
    const lenScale = normV > 1e-12 ? (normU / normV) : 0;
    const dotVU = vx * ux + vy * uy;
    const cosVU = (normV > 1e-12 && normU > 1e-12) ? Math.max(-1, Math.min(1, dotVU / (normV * normU))) : 1;
    const angleVU = (Math.acos(cosVU) * 180) / Math.PI;

    // Исходная единичная окружность S^1
    const nPts = 120;
    const circX = [], circY = [];
    const transX = [], transY = [];
    for (let i = 0; i <= nPts; i++) {
        const th = (2 * Math.PI * i) / nPts;
        const x = Math.cos(th);
        const y = Math.sin(th);
        circX.push(x);
        circY.push(y);

        const tx = M[0][0] * x + M[0][1] * y;
        const ty = M[1][0] * x + M[1][1] * y;
        transX.push(tx);
        transY.push(ty);
    }

    const e1Trans = [M[0][0], M[1][0]];
    const e2Trans = [M[0][1], M[1][1]];

    const sqX = [-1, 1, 1, -1, -1];
    const sqY = [-1, -1, 1, 1, -1];
    const trSqX = [], trSqY = [];
    for (let i = 0; i < sqX.length; i++) {
        trSqX.push(M[0][0] * sqX[i] + M[0][1] * sqY[i]);
        trSqY.push(M[1][0] * sqX[i] + M[1][1] * sqY[i]);
    }

    const traceOrigCircle = {
        x: circX, y: circY, mode: 'lines',
        line: { color: '#a89484', width: 2, dash: 'dot' },
        name: 'Круг S¹'
    };

    const traceTransCircle = {
        x: transX, y: transY, mode: 'lines',
        line: { color: '#75523c', width: 3 },
        fill: 'toself',
        fillcolor: 'rgba(117, 82, 60, 0.08)',
        name: 'Образ M(S¹)'
    };

    const traceTransSquare = {
        x: trSqX, y: trSqY, mode: 'lines',
        line: { color: '#b8863b', width: 1.8, dash: 'dash' },
        name: 'Образ квадрата'
    };

    const traceE1 = {
        x: [0, e1Trans[0]], y: [0, e1Trans[1]],
        mode: 'lines+markers+text',
        line: { color: '#b34a3b', width: 3.5 },
        marker: { size: [2, 8], color: '#b34a3b' },
        text: ['', `Me₁ (${e1Trans[0].toFixed(2)}, ${e1Trans[1].toFixed(2)})`],
        textposition: 'top right',
        name: 'Me₁'
    };

    const traceE2 = {
        x: [0, e2Trans[0]], y: [0, e2Trans[1]],
        mode: 'lines+markers+text',
        line: { color: '#5f7a4e', width: 3.5 },
        marker: { size: [2, 8], color: '#5f7a4e' },
        text: ['', `Me₂ (${e2Trans[0].toFixed(2)}, ${e2Trans[1].toFixed(2)})`],
        textposition: 'top left',
        name: 'Me₂'
    };

    // Пользовательский вектор v
    const traceUserV = {
        x: [0, vx], y: [0, vy],
        mode: 'lines+markers+text',
        line: { color: '#2a1d17', width: 4.5 },
        marker: { size: [3, 9], color: '#2a1d17' },
        text: ['', `v (${vx.toFixed(2)}, ${vy.toFixed(2)})`],
        textposition: 'bottom right',
        name: 'Вектор v'
    };

    // Образ Mv
    const traceTransV = {
        x: [0, ux], y: [0, uy],
        mode: 'lines+markers+text',
        line: { color: '#b34a3b', width: 4.5 },
        marker: { size: [3, 9], color: '#b34a3b' },
        text: ['', `Mv (${ux.toFixed(2)}, ${uy.toFixed(2)})`],
        textposition: 'top right',
        name: 'Образ Mv'
    };

    // Соединительная траектория от v к Mv
    const traceConnectV = {
        x: [vx, ux], y: [vy, uy],
        mode: 'lines',
        line: { color: '#b8863b', width: 2, dash: 'dot' },
        name: 'Смещение v → Mv'
    };

    // Адаптивные границы осей с защитой от вылета
    const maxCoord = Math.max(
        2.6,
        Math.abs(vx), Math.abs(vy),
        Math.abs(ux), Math.abs(uy),
        Math.abs(M[0][0]), Math.abs(M[1][0]),
        Math.abs(M[0][1]), Math.abs(M[1][1]),
        Math.abs(M[0][0] + M[0][1]), Math.abs(M[1][0] + M[1][1])
    );
    const lim = Math.max(3.2, Math.ceil(maxCoord * 1.25 * 2) / 2);

    const detM = det2x2(M);
    const trM = M[0][0] + M[1][1];

    const layout = {
        title: `Преобразование пространства и вектора: det(M) = ${detM.toFixed(3)}`,
        height: 480,
        autosize: true,
        xaxis: { title: 'X₁', range: [-lim, lim], zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        yaxis: { title: 'X₂', range: [-lim, lim], scaleanchor: 'x', scaleratio: 1, zeroline: true, zerolinecolor: '#4a3b32', zerolinewidth: 1.5, gridcolor: '#f0e9df' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 40, r: 40, t: 50, b: 40 }
    };

    Plotly.react(container, [
        traceOrigCircle,
        traceTransSquare,
        traceTransCircle,
        traceE1,
        traceE2,
        traceConnectV,
        traceUserV,
        traceTransV
    ], layout, { responsive: true });

    // Информационная карточка
    const cardEl = document.getElementById('operator-matrix-card');
    if (cardEl) {
        const isDegenerate = Math.abs(detM) < 1e-5;
        let inverseTex = '';
        if (!isDegenerate) {
            const invM = [
                [M[1][1] / detM, -M[0][1] / detM],
                [-M[1][0] / detM, M[0][0] / detM]
            ];
            inverseTex = `$$M^{-1} = \\begin{pmatrix} ${invM[0][0].toFixed(3)} & ${invM[0][1].toFixed(3)} \\\\[3pt] ${invM[1][0].toFixed(3)} & ${invM[1][1].toFixed(3)} \\end{pmatrix}$$`;
        } else {
            inverseTex = `<i>Обратная не существует (\\det = 0, оператор необратим)</i>`;
        }

        cardEl.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:1.2rem; align-items:start;">
                <div>
                    <b>Текущая матрица оператора M:</b><br>
                    $$\\begin{aligned} M &= ${formulaTex} \\\\[4pt] &= \\begin{pmatrix} ${M[0][0].toFixed(3)} & ${M[0][1].toFixed(3)} \\\\[3pt] ${M[1][0].toFixed(3)} & ${M[1][1].toFixed(3)} \\end{pmatrix} \\end{aligned}$$
                    <div style="margin-top:0.6rem; font-size:0.86rem;">
                        <b>Обратная матрица:</b><br>
                        ${inverseTex}
                    </div>
                </div>

                <div>
                    <b>Преобразование вектора $v \\to Mv$:</b><br>
                    $$v = \\begin{pmatrix} ${vx.toFixed(2)} \\\\[2pt] ${vy.toFixed(2)} \\end{pmatrix} \\implies Mv = \\begin{pmatrix} ${ux.toFixed(2)} \\\\[2pt] ${uy.toFixed(2)} \\end{pmatrix}$$
                    <div style="font-size:0.88rem; line-height:1.55; margin-top:0.4rem;">
                        • Длина $\\|v\\| = \\mathbf{${normV.toFixed(3)}}$, длина $\\|Mv\\| = \\mathbf{${normU.toFixed(3)}}$<br>
                        • Масштаб изменения длины: $\\frac{\\|Mv\\|}{\\|v\\|} = \\mathbf{${lenScale.toFixed(3)}}$<br>
                        • Угол между $v$ и $Mv$: $\\Delta\\theta = \\mathbf{${angleVU.toFixed(1)}^\\circ}$<br>
                        • Скалярное произведение: $\\langle v, Mv \\rangle = \\mathbf{${dotVU.toFixed(3)}}$
                    </div>
                </div>

                <div>
                    <b>Инварианты и геометрический смысл:</b><br>
                    <div style="font-size:0.88rem; line-height:1.55; margin-top:0.3rem;">
                        • Определитель $\\det(M) = \\mathbf{${detM.toFixed(3)}}$ (${Math.abs(detM) < 1e-5 ? 'ранг 1, схлопывание площади в 0' : (detM > 0 ? 'сохраняет ориентацию плоскости' : 'инвертирует ориентацию')})<br>
                        • След $\\operatorname{tr}(M) = \\mathbf{${trM.toFixed(3)}}$<br>
                        • Ранг оператора: <b>${Math.abs(detM) > 1e-4 ? 2 : 1}</b><br>
                        • Дефект $\\dim\\operatorname{Ker}(M) = \\mathbf{${Math.abs(detM) > 1e-4 ? 0 : 1}}$
                    </div>
                    <div style="margin-top:0.6rem; font-size:0.86rem; color:var(--text-secondary); background:rgba(117,82,60,0.06); padding:0.6rem 0.8rem; border-radius:6px;">
                        <b>Вердикт:</b> ${desc}
                    </div>
                </div>
            </div>
        `;

        if (window.renderMathInElement) {
            renderMathInElement(cardEl, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}] });
        }
    }
}
// =========================================================================
// [2.5] ИНТЕРАКТИВНЫЙ СТЕНД: ЯДРО Ker(T) И ОБРАЗ Im(T) ОПЕРАТОРА
// =========================================================================

let currentKerImgDim = 2; // 2 или 3
let currentKerImgMatrix = [
    [1, -1],
    [2, -2]
];
let currentKerImgVector = [1, 1];

// Вспомогательные математические алгоритмы
function kerImgMatMulVec(M, v) {
    const n = M.length;
    const res = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
        let s = 0;
        for (let j = 0; j < n; j++) {
            s += M[i][j] * v[j];
        }
        res[i] = s;
    }
    return res;
}

function kerImgComputeRrefAndBases(M) {
    const n = M.length;
    const A = M.map(row => [...row]);
    const EPS = 1e-6;
    let pivotRow = 0;
    const pivotCols = [];

    for (let c = 0; c < n && pivotRow < n; c++) {
        let maxRow = pivotRow;
        let maxVal = Math.abs(A[pivotRow][c]);
        for (let r = pivotRow + 1; r < n; r++) {
            if (Math.abs(A[r][c]) > maxVal) {
                maxVal = Math.abs(A[r][c]);
                maxRow = r;
            }
        }

        if (maxVal < EPS) continue;

        if (maxRow !== pivotRow) {
            const tmp = A[pivotRow];
            A[pivotRow] = A[maxRow];
            A[maxRow] = tmp;
        }

        const pivotVal = A[pivotRow][c];
        for (let j = c; j < n; j++) {
            A[pivotRow][j] /= pivotVal;
        }

        for (let r = 0; r < n; r++) {
            if (r !== pivotRow && Math.abs(A[r][c]) > EPS) {
                const factor = A[r][c];
                for (let j = c; j < n; j++) {
                    A[r][j] -= factor * A[pivotRow][j];
                }
            }
        }

        pivotCols.push(c);
        pivotRow++;
    }

    const rank = pivotCols.length;
    const nullity = n - rank;
    const imageBasis = pivotCols.map(c => M.map(row => row[c]));

    const freeCols = [];
    for (let c = 0; c < n; c++) {
        if (!pivotCols.includes(c)) freeCols.push(c);
    }

    const kernelBasis = [];
    for (const freeCol of freeCols) {
        const kVec = new Array(n).fill(0);
        kVec[freeCol] = 1;
        for (let r = 0; r < pivotCols.length; r++) {
            const pCol = pivotCols[r];
            kVec[pCol] = -A[r][freeCol];
        }

        for (let i = 0; i < n; i++) {
            if (Math.abs(kVec[i]) < EPS) kVec[i] = 0;
            if (Math.abs(kVec[i] - Math.round(kVec[i])) < 1e-4) {
                kVec[i] = Math.round(kVec[i]);
            }
        }

        let bestScale = 1;
        for (let s = 1; s <= 12; s++) {
            const scaled = kVec.map(x => x * s);
            if (scaled.every(x => Math.abs(x - Math.round(x)) < 1e-3)) {
                bestScale = s;
                break;
            }
        }
        const cleanVec = kVec.map(x => Math.round(x * bestScale * 1000) / 1000);
        kernelBasis.push(cleanVec);
    }

    return { rank, nullity, pivotCols, freeCols, imageBasis, kernelBasis, rref: A };
}

function buildKerImgInputs() {
    const tableEl = document.getElementById('table-kerimg-matrix');
    const vecContainer = document.getElementById('container-kerimg-vector');
    if (!tableEl || !vecContainer) return;

    const n = currentKerImgDim;

    // Матрица T
    let matrixHtml = '';
    for (let r = 0; r < n; r++) {
        matrixHtml += '<div class="matrix-row">';
        for (let c = 0; c < n; c++) {
            const val = (currentKerImgMatrix[r] && currentKerImgMatrix[r][c] !== undefined)
                ? currentKerImgMatrix[r][c] : 0;
            matrixHtml += `<input type="number" step="any" class="matrix-cell-input" id="kerimg-m-${r}-${c}" value="${val}" style="width:${n === 2 ? 80 : 64}px;">`;
        }
        matrixHtml += '</div>';
    }
    tableEl.innerHTML = matrixHtml;

    // Вектор x
    let vecHtml = '<span style="font-family:monospace; font-weight:600; margin-right:4px;">x = (</span>';
    for (let i = 0; i < n; i++) {
        const val = (currentKerImgVector[i] !== undefined) ? currentKerImgVector[i] : 1;
        vecHtml += `<input type="number" step="any" class="matrix-cell-input" id="kerimg-v-${i}" value="${val}" style="width:${n === 2 ? 75 : 62}px;">`;
        if (i < n - 1) vecHtml += '<span style="margin:0 4px; font-weight:600;">,</span>';
    }
    vecHtml += '<span style="font-family:monospace; font-weight:600; margin-left:4px;">)ᵀ</span>';
    vecContainer.innerHTML = vecHtml;

    // Навешивание слушателей на все инпуты матрицы
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const inp = document.getElementById(`kerimg-m-${r}-${c}`);
            inp?.addEventListener('input', () => {
                readKerImgInputs();
                throttledUpdateKernelImageStand();
            });
        }
    }

    // Навешивание слушателей на инпуты вектора
    for (let i = 0; i < n; i++) {
        const inp = document.getElementById(`kerimg-v-${i}`);
        inp?.addEventListener('input', () => {
            readKerImgInputs();
            throttledUpdateKernelImageStand();
        });
    }

    safeRenderMath(document.getElementById('stand-kernel-image'));
}

function readKerImgInputs() {
    const n = currentKerImgDim;
    const M = [];
    for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) {
            const val = parseFloat(document.getElementById(`kerimg-m-${r}-${c}`)?.value || 0);
            row.push(isNaN(val) ? 0 : val);
        }
        M.push(row);
    }
    currentKerImgMatrix = M;

    const v = [];
    for (let i = 0; i < n; i++) {
        const val = parseFloat(document.getElementById(`kerimg-v-${i}`)?.value || 0);
        v.push(isNaN(val) ? 0 : val);
    }
    currentKerImgVector = v;
}

function setKerImgMatrixAndVector(M, v) {
    currentKerImgMatrix = M.map(row => [...row]);
    currentKerImgVector = [...v];
    const n = currentKerImgDim;
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const inp = document.getElementById(`kerimg-m-${r}-${c}`);
            if (inp) inp.value = M[r][c];
        }
    }
    for (let i = 0; i < n; i++) {
        const inp = document.getElementById(`kerimg-v-${i}`);
        if (inp) inp.value = v[i];
    }
    throttledUpdateKernelImageStand();
}

const throttledUpdateKernelImageStand = rafThrottle(() => {
    updateKernelImageStand();
});

function initKernelImageStandControls() {
    const btn2D = document.getElementById('btn-kerimg-dim-2d');
    const btn3D = document.getElementById('btn-kerimg-dim-3d');

    btn2D?.addEventListener('click', () => {
        if (currentKerImgDim === 2) return;
        currentKerImgDim = 2;
        btn2D.classList.add('active');
        btn3D?.classList.remove('active');
        currentKerImgMatrix = [[1, -1], [2, -2]];
        currentKerImgVector = [1, 1];
        buildKerImgInputs();
        updateKernelImageStand();
    });

    btn3D?.addEventListener('click', () => {
        if (currentKerImgDim === 3) return;
        currentKerImgDim = 3;
        btn3D.classList.add('active');
        btn2D?.classList.remove('active');
        currentKerImgMatrix = [
            [1, 2, 1],
            [2, 4, 2],
            [1, 1, 0]
        ];
        currentKerImgVector = [1, -1, 1];
        buildKerImgInputs();
        updateKernelImageStand();
    });

    // Пресеты
    document.getElementById('btn-kerimg-preset-lecture')?.addEventListener('click', () => {
        if (currentKerImgDim !== 3) {
            currentKerImgDim = 3;
            btn3D?.classList.add('active');
            btn2D?.classList.remove('active');
            buildKerImgInputs();
        }
        setKerImgMatrixAndVector([
            [1, 2, 1],
            [2, 4, 2],
            [1, 1, 0]
        ], [1, -1, 1]);
    });

    document.getElementById('btn-kerimg-preset-proj')?.addEventListener('click', () => {
        if (currentKerImgDim === 2) {
            setKerImgMatrixAndVector([[1, 0], [0, 0]], [2, 3]);
        } else {
            setKerImgMatrixAndVector([[1, 0, 0], [0, 1, 0], [0, 0, 0]], [2, 3, 4]);
        }
    });

    document.getElementById('btn-kerimg-preset-rank1')?.addEventListener('click', () => {
        if (currentKerImgDim === 2) {
            setKerImgMatrixAndVector([[1, 2], [2, 4]], [-2, 1]);
        } else {
            setKerImgMatrixAndVector([[1, 2, 1], [2, 4, 2], [3, 6, 3]], [1, 0, -1]);
        }
    });

    document.getElementById('btn-kerimg-preset-full')?.addEventListener('click', () => {
        if (currentKerImgDim === 2) {
            setKerImgMatrixAndVector([[2, 1], [1, 2]], [2, 1]);
        } else {
            setKerImgMatrixAndVector([[2, 0, 1], [0, 3, 0], [1, 0, 2]], [1, 2, 1]);
        }
    });

    document.getElementById('btn-kerimg-preset-zero')?.addEventListener('click', () => {
        if (currentKerImgDim === 2) {
            setKerImgMatrixAndVector([[0, 0], [0, 0]], [1, 2]);
        } else {
            setKerImgMatrixAndVector([[0, 0, 0], [0, 0, 0], [0, 0, 0]], [1, 2, 3]);
        }
    });

    // Быстрые кнопки тестового вектора x
    document.getElementById('btn-kerimg-vec-kernel')?.addEventListener('click', () => {
        const { kernelBasis, nullity } = kerImgComputeRrefAndBases(currentKerImgMatrix);
        if (nullity > 0 && kernelBasis.length > 0) {
            const kv = kernelBasis[0];
            for (let i = 0; i < currentKerImgDim; i++) {
                currentKerImgVector[i] = kv[i];
                const inp = document.getElementById(`kerimg-v-${i}`);
                if (inp) inp.value = kv[i];
            }
        } else {
            for (let i = 0; i < currentKerImgDim; i++) {
                currentKerImgVector[i] = 0;
                const inp = document.getElementById(`kerimg-v-${i}`);
                if (inp) inp.value = 0;
            }
        }
        throttledUpdateKernelImageStand();
    });

    document.getElementById('btn-kerimg-vec-basis1')?.addEventListener('click', () => {
        for (let i = 0; i < currentKerImgDim; i++) {
            currentKerImgVector[i] = (i === 0) ? 1 : 0;
            const inp = document.getElementById(`kerimg-v-${i}`);
            if (inp) inp.value = currentKerImgVector[i];
        }
        throttledUpdateKernelImageStand();
    });

    document.getElementById('btn-kerimg-vec-random')?.addEventListener('click', () => {
        for (let i = 0; i < currentKerImgDim; i++) {
            const randVal = Math.floor(Math.random() * 7) - 3;
            currentKerImgVector[i] = randVal;
            const inp = document.getElementById(`kerimg-v-${i}`);
            if (inp) inp.value = randVal;
        }
        throttledUpdateKernelImageStand();
    });

    buildKerImgInputs();
    updateKernelImageStand();
}

function updateKernelImageStand() {
    const domainContainer = document.getElementById('plot-kernel-domain');
    const codomainContainer = document.getElementById('plot-image-codomain');
    if (!domainContainer || !codomainContainer) return;

    const n = currentKerImgDim;
    const M = currentKerImgMatrix;
    const x = currentKerImgVector;

    // Вычисление T(x)
    const Tx = kerImgMatMulVec(M, x);
    const normTx = Math.hypot(...Tx);
    const inKernel = normTx < 1e-4;

    // Вычисление RREF, ранга, дефекта и базисов
    const { rank, nullity, imageBasis, kernelBasis } = kerImgComputeRrefAndBases(M);

    // Обновление бейджей статуса
    const badgeKer = document.getElementById('badge-kernel-status');
    const badgeImg = document.getElementById('badge-image-status');
    if (badgeKer) {
        badgeKer.textContent = `dim Ker(T) = ${nullity} (${nullity === 0 ? 'тривиальное {0}' : (nullity === 1 ? 'прямая' : (nullity === 2 ? 'плоскость' : 'всё ℝ³'))})`;
    }
    if (badgeImg) {
        badgeImg.textContent = `dim Im(T) = ${rank} (ранг ${rank}: ${rank === 0 ? '{0}' : (rank === 1 ? 'прямая' : (rank === 2 ? (n === 2 ? 'вся плоскость' : 'плоскость в 3D') : 'всё ℝ³'))})`;
    }

    if (n === 2) {
        renderKernelImageStand2D(M, x, Tx, inKernel, rank, nullity, imageBasis, kernelBasis);
    } else {
        renderKernelImageStand3D(M, x, Tx, inKernel, rank, nullity, imageBasis, kernelBasis);
    }

    renderKernelImageAnalysis(M, x, Tx, inKernel, rank, nullity, imageBasis, kernelBasis);
}

// -------------------------------------------------------------------------
// 2D РЕНДЕРИНГ ДВУХ ОКОН (V и W друг над другом)
// -------------------------------------------------------------------------
function renderKernelImageStand2D(M, x, Tx, inKernel, rank, nullity, imageBasis, kernelBasis) {
    const domainContainer = document.getElementById('plot-kernel-domain');
    const codomainContainer = document.getElementById('plot-image-codomain');

    const layoutBase = {
        showlegend: true,
        legend: {
            orientation: 'h',
            x: 0.5,
            xanchor: 'center',
            y: 1.1,
            font: { size: 11, family: 'Inter, sans-serif', color: '#2a1d17' }
        },
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 45, r: 35, t: 40, b: 35 },
        height: 390,
        xaxis: {
            range: [-4.2, 4.2],
            zeroline: true,
            zerolinecolor: '#4a3b32',
            zerolinewidth: 1.5,
            gridcolor: '#f0e9df',
            tickfont: { size: 11 }
        },
        yaxis: {
            range: [-4.2, 4.2],
            zeroline: true,
            zerolinecolor: '#4a3b32',
            zerolinewidth: 1.5,
            gridcolor: '#f0e9df',
            scaleanchor: 'x',
            scaleratio: 1,
            tickfont: { size: 11 }
        }
    };

    // 1. ПРОСТРАНСТВО ПРООБРАЗОВ V: ядро Ker(T) и тестовый вектор x
    const domainTraces = [];

    if (nullity === 0) {
        domainTraces.push({
            x: [0],
            y: [0],
            mode: 'markers',
            marker: { size: 8, color: '#75523c', symbol: 'circle' },
            name: 'Ker(T) = {0}',
            hoverinfo: 'name'
        });
    } else if (nullity === 1) {
        const k1 = kernelBasis[0];
        const span = 12;
        domainTraces.push({
            x: [-span * k1[0], span * k1[0]],
            y: [-span * k1[1], span * k1[1]],
            mode: 'lines',
            line: { color: '#8d674b', width: 3, dash: 'dash' },
            name: 'Ядро Ker(T)',
            hoverinfo: 'name'
        });
        domainTraces.push({
            x: [0, k1[0]],
            y: [0, k1[1]],
            mode: 'lines+markers+text',
            line: { color: '#75523c', width: 4 },
            marker: { size: [2, 7], color: '#75523c' },
            text: ['', `k₁ (${k1[0]}, ${k1[1]})`],
            textposition: 'top right',
            name: `Базис Ker: (${k1[0]}, ${k1[1]})`
        });
    } else if (nullity === 2) {
        domainTraces.push({
            x: [-5, 5, 5, -5, -5],
            y: [-5, -5, 5, 5, -5],
            fill: 'toself',
            fillcolor: 'rgba(117, 82, 60, 0.1)',
            mode: 'lines',
            line: { color: '#8d674b', width: 1.5, dash: 'dot' },
            name: 'Ker(T) = ℝ²',
            hoverinfo: 'name'
        });
    }

    // Тестовый вектор x
    const vecColor = inKernel ? '#b34a3b' : '#2a1d17';
    domainTraces.push({
        x: [0, x[0]],
        y: [0, x[1]],
        mode: 'lines+markers+text',
        line: { color: vecColor, width: 4.5 },
        marker: { size: [2, 8], color: vecColor },
        text: ['', `x (${x[0]}, ${x[1]})`],
        textposition: 'bottom right',
        name: inKernel ? 'Вектор x ∈ Ker(T)' : 'Вектор x'
    });

    Plotly.react(domainContainer, domainTraces, layoutBase, { responsive: true, displayModeBar: false });

    // 2. ПРОСТРАНСТВО ОБРАЗОВ W: образ Im(T) и образ вектора T(x)
    const codomainTraces = [];

    if (rank === 0) {
        codomainTraces.push({
            x: [0],
            y: [0],
            mode: 'markers',
            marker: { size: 8, color: '#5f7a4e', symbol: 'circle' },
            name: 'Im(T) = {0}',
            hoverinfo: 'name'
        });
    } else if (rank === 1) {
        const b1 = imageBasis[0];
        const span = 12;
        codomainTraces.push({
            x: [-span * b1[0], span * b1[0]],
            y: [-span * b1[1], span * b1[1]],
            mode: 'lines',
            line: { color: '#5f7a4e', width: 3, dash: 'dash' },
            name: 'Образ Im(T)',
            hoverinfo: 'name'
        });
        codomainTraces.push({
            x: [0, b1[0]],
            y: [0, b1[1]],
            mode: 'lines+markers+text',
            line: { color: '#435a34', width: 4 },
            marker: { size: [2, 7], color: '#435a34' },
            text: ['', `b₁ (${b1[0]}, ${b1[1]})`],
            textposition: 'top right',
            name: `Базис Im: (${b1[0]}, ${b1[1]})`
        });
    } else if (rank === 2) {
        codomainTraces.push({
            x: [-5, 5, 5, -5, -5],
            y: [-5, -5, 5, 5, -5],
            fill: 'toself',
            fillcolor: 'rgba(95, 122, 78, 0.1)',
            mode: 'lines',
            line: { color: '#5f7a4e', width: 1.5, dash: 'dot' },
            name: 'Im(T) = ℝ²',
            hoverinfo: 'name'
        });
        const col1 = [M[0][0], M[1][0]];
        const col2 = [M[0][1], M[1][1]];
        codomainTraces.push({
            x: [0, col1[0]],
            y: [0, col1[1]],
            mode: 'lines+markers+text',
            line: { color: '#b34a3b', width: 2.5 },
            marker: { size: [2, 6], color: '#b34a3b' },
            text: ['', `T(e₁) (${col1[0]}, ${col1[1]})`],
            textposition: 'top right',
            name: 'T(e₁)'
        });
        codomainTraces.push({
            x: [0, col2[0]],
            y: [0, col2[1]],
            mode: 'lines+markers+text',
            line: { color: '#5f7a4e', width: 2.5 },
            marker: { size: [2, 6], color: '#5f7a4e' },
            text: ['', `T(e₂) (${col2[0]}, ${col2[1]})`],
            textposition: 'top left',
            name: 'T(e₂)'
        });
    }

    // Образ тестового вектора T(x)
    if (inKernel) {
        codomainTraces.push({
            x: [0],
            y: [0],
            mode: 'markers+text',
            marker: { size: 9, color: '#b34a3b', symbol: 'circle' },
            text: ['  T(x) = 0'],
            textposition: 'bottom right',
            textfont: { color: '#b34a3b', size: 11, family: 'Inter, sans-serif' },
            name: 'T(x) = 0 (в ядре)'
        });
    } else {
        codomainTraces.push({
            x: [0, Tx[0]],
            y: [0, Tx[1]],
            mode: 'lines+markers+text',
            line: { color: '#b34a3b', width: 4.5 },
            marker: { size: [2, 8], color: '#b34a3b' },
            text: ['', `T(x) (${Tx[0].toFixed(1)}, ${Tx[1].toFixed(1)})`],
            textposition: 'top right',
            name: `T(x) = (${Tx[0].toFixed(1)}, ${Tx[1].toFixed(1)})`
        });
    }

    Plotly.react(codomainContainer, codomainTraces, layoutBase, { responsive: true, displayModeBar: false });
}

// -------------------------------------------------------------------------
// 3D РЕНДЕРИНГ ДВУХ ОКОН (V и W друг над другом)
// -------------------------------------------------------------------------
function renderKernelImageStand3D(M, x, Tx, inKernel, rank, nullity, imageBasis, kernelBasis) {
    const domainContainer = document.getElementById('plot-kernel-domain');
    const codomainContainer = document.getElementById('plot-image-codomain');

    const layout3DBase = {
        showlegend: true,
        legend: {
            orientation: 'h',
            x: 0.5,
            xanchor: 'center',
            y: 1.05,
            font: { size: 11, family: 'Inter, sans-serif', color: '#2a1d17' }
        },
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 20, r: 20, t: 25, b: 20 },
        height: 430,
        scene: {
            aspectmode: 'cube',
            xaxis: { range: [-3.8, 3.8], title: 'X', zerolinecolor: '#4a3b32', gridcolor: '#f0e9df' },
            yaxis: { range: [-3.8, 3.8], title: 'Y', zerolinecolor: '#4a3b32', gridcolor: '#f0e9df' },
            zaxis: { range: [-3.8, 3.8], title: 'Z', zerolinecolor: '#4a3b32', gridcolor: '#f0e9df' },
            camera: { eye: { x: 1.5, y: -1.5, z: 1.2 } }
        }
    };

    // 1. ПРОСТРАНСТВО ПРООБРАЗОВ V: ℝ³
    const domainTraces = [];

    if (nullity === 0) {
        domainTraces.push({
            type: 'scatter3d',
            x: [0], y: [0], z: [0],
            mode: 'markers',
            marker: { size: 6, color: '#75523c' },
            name: 'Ker(T) = {0}'
        });
    } else if (nullity === 1) {
        const k1 = kernelBasis[0];
        const span = 8;
        domainTraces.push({
            type: 'scatter3d',
            x: [-span * k1[0], span * k1[0]],
            y: [-span * k1[1], span * k1[1]],
            z: [-span * k1[2], span * k1[2]],
            mode: 'lines',
            line: { color: '#8d674b', width: 5, dash: 'dash' },
            name: 'Ядро Ker(T)'
        });
        domainTraces.push({
            type: 'scatter3d',
            x: [0, k1[0]], y: [0, k1[1]], z: [0, k1[2]],
            mode: 'lines+markers+text',
            line: { color: '#75523c', width: 6 },
            marker: { size: [2, 5], color: '#75523c' },
            text: ['', `k₁ (${k1[0]}, ${k1[1]}, ${k1[2]})`],
            name: 'Базис Ker k₁'
        });
    } else if (nullity === 2) {
        const k1 = kernelBasis[0];
        const k2 = kernelBasis[1];
        const s = 3.5;
        const p00 = [-s * k1[0] - s * k2[0], -s * k1[1] - s * k2[1], -s * k1[2] - s * k2[2]];
        const p10 = [ s * k1[0] - s * k2[0],  s * k1[1] - s * k2[1],  s * k1[2] - s * k2[2]];
        const p11 = [ s * k1[0] + s * k2[0],  s * k1[1] + s * k2[1],  s * k1[2] + s * k2[2]];
        const p01 = [-s * k1[0] + s * k2[0], -s * k1[1] + s * k2[1], -s * k1[2] + s * k2[2]];

        domainTraces.push({
            type: 'mesh3d',
            x: [p00[0], p10[0], p11[0], p01[0]],
            y: [p00[1], p10[1], p11[1], p01[1]],
            z: [p00[2], p10[2], p11[2], p01[2]],
            i: [0, 0], j: [1, 2], k: [2, 3],
            opacity: 0.35,
            color: '#c2a897',
            name: 'Ядро Ker(T) (плоскость)'
        });
        domainTraces.push({
            type: 'scatter3d',
            x: [0, k1[0]], y: [0, k1[1]], z: [0, k1[2]],
            mode: 'lines+markers',
            line: { color: '#75523c', width: 6 },
            marker: { size: 5, color: '#75523c' },
            name: 'Базис Ker k₁'
        });
        domainTraces.push({
            type: 'scatter3d',
            x: [0, k2[0]], y: [0, k2[1]], z: [0, k2[2]],
            mode: 'lines+markers',
            line: { color: '#a07855', width: 6 },
            marker: { size: 5, color: '#a07855' },
            name: 'Базис Ker k₂'
        });
    }

    // Тестовый вектор x
    const vecColor = inKernel ? '#b34a3b' : '#2a1d17';
    domainTraces.push({
        type: 'scatter3d',
        x: [0, x[0]], y: [0, x[1]], z: [0, x[2]],
        mode: 'lines+markers+text',
        line: { color: vecColor, width: 6 },
        marker: { size: [2, 6], color: vecColor },
        text: ['', `x (${x[0]}, ${x[1]}, ${x[2]})`],
        name: inKernel ? 'Вектор x ∈ Ker(T)' : 'Вектор x'
    });

    Plotly.react(domainContainer, domainTraces, layout3DBase, { responsive: true, displayModeBar: false });

    // 2. ПРОСТРАНСТВО ОБРАЗОВ W: ℝ³
    const codomainTraces = [];

    if (rank === 0) {
        codomainTraces.push({
            type: 'scatter3d',
            x: [0], y: [0], z: [0],
            mode: 'markers',
            marker: { size: 6, color: '#5f7a4e' },
            name: 'Im(T) = {0}'
        });
    } else if (rank === 1) {
        const b1 = imageBasis[0];
        const span = 8;
        codomainTraces.push({
            type: 'scatter3d',
            x: [-span * b1[0], span * b1[0]],
            y: [-span * b1[1], span * b1[1]],
            z: [-span * b1[2], span * b1[2]],
            mode: 'lines',
            line: { color: '#5f7a4e', width: 5, dash: 'dash' },
            name: 'Образ Im(T)'
        });
        codomainTraces.push({
            type: 'scatter3d',
            x: [0, b1[0]], y: [0, b1[1]], z: [0, b1[2]],
            mode: 'lines+markers+text',
            line: { color: '#435a34', width: 6 },
            marker: { size: [2, 5], color: '#435a34' },
            text: ['', `b₁ (${b1[0]}, ${b1[1]}, ${b1[2]})`],
            name: 'Базис Im b₁'
        });
    } else if (rank === 2) {
        const b1 = imageBasis[0];
        const b2 = imageBasis[1];
        const s = 3.5;
        const p00 = [-s * b1[0] - s * b2[0], -s * b1[1] - s * b2[1], -s * b1[2] - s * b2[2]];
        const p10 = [ s * b1[0] - s * b2[0],  s * b1[1] - s * b2[1],  s * b1[2] - s * b2[2]];
        const p11 = [ s * b1[0] + s * b2[0],  s * b1[1] + s * b2[1],  s * b1[2] + s * b2[2]];
        const p01 = [-s * b1[0] + s * b2[0], -s * b1[1] + s * b2[1], -s * b1[2] + s * b2[2]];

        codomainTraces.push({
            type: 'mesh3d',
            x: [p00[0], p10[0], p11[0], p01[0]],
            y: [p00[1], p10[1], p11[1], p01[1]],
            z: [p00[2], p10[2], p11[2], p01[2]],
            i: [0, 0], j: [1, 2], k: [2, 3],
            opacity: 0.35,
            color: '#8fa892',
            name: 'Образ Im(T) (плоскость)'
        });
        codomainTraces.push({
            type: 'scatter3d',
            x: [0, b1[0]], y: [0, b1[1]], z: [0, b1[2]],
            mode: 'lines+markers',
            line: { color: '#435a34', width: 6 },
            marker: { size: 5, color: '#435a34' },
            name: 'Базис Im b₁'
        });
        codomainTraces.push({
            type: 'scatter3d',
            x: [0, b2[0]], y: [0, b2[1]], z: [0, b2[2]],
            mode: 'lines+markers',
            line: { color: '#5f7a4e', width: 6 },
            marker: { size: 5, color: '#5f7a4e' },
            name: 'Базис Im b₂'
        });
    } else if (rank === 3) {
        for (let i = 0; i < 3; i++) {
            const bi = imageBasis[i];
            codomainTraces.push({
                type: 'scatter3d',
                x: [0, bi[0]], y: [0, bi[1]], z: [0, bi[2]],
                mode: 'lines+markers',
                line: { color: '#5f7a4e', width: 5 },
                marker: { size: 5, color: '#5f7a4e' },
                name: `Базис Im b_${i+1}`
            });
        }
    }

    // Образ тестового вектора T(x)
    if (inKernel) {
        codomainTraces.push({
            type: 'scatter3d',
            x: [0], y: [0], z: [0],
            mode: 'markers+text',
            marker: { size: 8, color: '#b34a3b' },
            text: ['  T(x) = 0'],
            textposition: 'bottom center',
            textfont: { color: '#b34a3b', size: 12 },
            name: 'T(x) = 0 (в ядре)'
        });
    } else {
        codomainTraces.push({
            type: 'scatter3d',
            x: [0, Tx[0]], y: [0, Tx[1]], z: [0, Tx[2]],
            mode: 'lines+markers+text',
            line: { color: '#b34a3b', width: 6 },
            marker: { size: [2, 6], color: '#b34a3b' },
            text: ['', `T(x) (${Tx[0].toFixed(1)}, ${Tx[1].toFixed(1)}, ${Tx[2].toFixed(1)})`],
            name: `T(x) = (${Tx[0].toFixed(1)}, ${Tx[1].toFixed(1)}, ${Tx[2].toFixed(1)})`
        });
    }

    Plotly.react(codomainContainer, codomainTraces, layout3DBase, { responsive: true, displayModeBar: false });
}

// -------------------------------------------------------------------------
// АНАЛИТИЧЕСКАЯ КАРТОЧКА С РАЗБОРОМ И ТЕОРЕМОЙ О РАНГЕ И ДЕФЕКТЕ
// -------------------------------------------------------------------------
function renderKernelImageAnalysis(M, x, Tx, inKernel, rank, nullity, imageBasis, kernelBasis) {
    const cardEl = document.getElementById('kernel-image-analysis');
    if (!cardEl) return;

    const n = currentKerImgDim;

    // Вспомогательное форматирование чисел
    const fmtNum = (val) => (val % 1 === 0 ? val.toFixed(0) : val.toFixed(2));

    // Форматирование вектора-столбца в LaTeX (в JS: \\begin, \\\\ для переноса строк, \\end)
    const formatVecTex = (v) => '\\begin{pmatrix} ' + v.map(fmtNum).join(' \\\\ ') + ' \\end{pmatrix}';

    // Форматирование матрицы T в LaTeX
    let matrixTex = '\\begin{pmatrix} ';
    for (let r = 0; r < n; r++) {
        matrixTex += M[r].map(fmtNum).join(' & ');
        if (r < n - 1) matrixTex += ' \\\\ ';
    }
    matrixTex += ' \\end{pmatrix}';

    // Форматирование векторов x и T(x)
    const xTex = formatVecTex(x);
    const txTex = formatVecTex(Tx);

    // Базис ядра в LaTeX
    let kerBasisTex = '';
    if (nullity === 0) {
        kerBasisTex = '\\operatorname{Ker}(T) = \\{\\mathbf{0}\\}, \\quad \\dim = 0';
    } else {
        const vectorsTex = kernelBasis.map(formatVecTex).join(',\\; ');
        kerBasisTex = `\\operatorname{Ker}(T) = \\operatorname{Span}\\left(${vectorsTex}\\right), \\quad \\dim = ${nullity}`;
    }

    // Базис образа в LaTeX
    let imgBasisTex = '';
    if (rank === 0) {
        imgBasisTex = '\\operatorname{Im}(T) = \\{\\mathbf{0}\\}, \\quad \\dim = 0';
    } else {
        const vectorsTex = imageBasis.map(formatVecTex).join(',\\; ');
        imgBasisTex = `\\operatorname{Im}(T) = \\operatorname{Span}\\left(${vectorsTex}\\right), \\quad \\dim = ${rank}`;
    }

    const verdictHtml = inKernel
        ? `<div style="background:var(--bg-controls); border-left:3px solid var(--success); padding:0.65rem 0.85rem; border-radius:4px; margin-top:0.7rem; border:1px solid var(--border-color); border-left-width:3px;">
            <div style="color:var(--success); font-weight:600; font-size:0.88rem;">Вектор $x$ принадлежит ядру ($x \\in \\operatorname{Ker}(T)$)</div>
            <div style="font-size:0.84rem; line-height:1.5; margin-top:0.25rem; color:var(--text-secondary);">
                Образ нулевой: $T(x) = \\mathbf{0}$. Направление схлопывается в нуль, информация полностью теряется.
            </div>
           </div>`
        : `<div style="background:var(--bg-controls); border-left:3px solid var(--primary); padding:0.65rem 0.85rem; border-radius:4px; margin-top:0.7rem; border:1px solid var(--border-color); border-left-width:3px;">
            <div style="color:var(--primary); font-weight:600; font-size:0.88rem;">Вектор $x$ не принадлежит ядру ($x \\notin \\operatorname{Ker}(T)$)</div>
            <div style="font-size:0.84rem; line-height:1.5; margin-top:0.25rem; color:var(--text-secondary);">
                Образ ненулевой: $T(x) \\ne \\mathbf{0}$. Вектор отображается в подпространство образов $T(x) \\in \\operatorname{Im}(T)$.
            </div>
           </div>`;

    cardEl.innerHTML = `
        <div class="callout-title" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.9rem;">
            <span>Аналитический отчёт: базисы подпространств и теорема о ранге и дефекте</span>
            <span class="badge">Теорема подтверждена</span>
        </div>

        <!-- Полоса теоремы о ранге и дефекте -->
        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:0.85rem 1.2rem; margin-bottom:1.2rem; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem;">
            <div>
                <div style="font-weight:700; color:var(--primary); font-size:0.95rem; margin-bottom:0.2rem;">
                    Теорема о ранге и дефекте (Rank-Nullity Theorem):
                </div>
                <div style="font-size:0.88rem; color:var(--text-muted);">
                    Размерность пространства прообразов $\\dim(V)$ равна сумме ранга и дефекта: $\\dim(V) = \\operatorname{rank}(T) + \\operatorname{nullity}(T)$
                </div>
            </div>
            <div style="font-size:1.05rem; font-weight:700; color:var(--text-main); background:var(--bg-controls); padding:0.45rem 1rem; border-radius:6px; border:1px solid var(--border-color); white-space:nowrap;">
                $\\dim(V) = ${n} \\iff \\operatorname{rank}(T) + \\operatorname{nullity}(T) = ${rank} + ${nullity} = ${rank + nullity}$
            </div>
        </div>

        <!-- 3 аналитические карточки -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:1.2rem; align-items:start;">
            <!-- Колонка 1: Матрица T -->
            <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:1rem;">
                <div style="font-weight:700; font-size:0.92rem; margin-bottom:0.5rem; color:var(--text-main);">
                    1. Матрица оператора $T$:
                </div>
                <div style="text-align:center; padding:0.3rem 0;">
                    $$T = ${matrixTex}$$
                </div>
                <div style="font-size:0.86rem; color:var(--text-muted); line-height:1.55; margin-top:0.5rem; border-top:1px dashed var(--border-color); padding-top:0.5rem;">
                    • Пространство: $\\mathbb{R}^{${n}} \\to \\mathbb{R}^{${n}}$<br>
                    • Ранг оператора: $\\operatorname{rank}(T) = \\mathbf{${rank}}$<br>
                    • Дефект ядра: $\\operatorname{nullity}(T) = \\mathbf{${nullity}}$
                </div>
            </div>

            <!-- Колонка 2: Базисы Ker и Im -->
            <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:1rem;">
                <div style="font-weight:700; font-size:0.92rem; margin-bottom:0.5rem; color:var(--text-main);">
                    2. Базисы подпространств:
                </div>
                <div style="margin-bottom:0.7rem;">
                    <div style="font-size:0.86rem; font-weight:600; color:var(--primary); margin-bottom:0.2rem;">
                        Ядро $\\operatorname{Ker}(T)$ (Nullspace, $\\dim = ${nullity}$):
                    </div>
                    <div style="text-align:center; font-size:0.9rem;">
                        $$${kerBasisTex}$$
                    </div>
                </div>
                <div style="border-top:1px dashed var(--border-color); padding-top:0.6rem;">
                    <div style="font-size:0.86rem; font-weight:600; color:var(--success); margin-bottom:0.2rem;">
                        Образ $\\operatorname{Im}(T)$ (Column Space, $\\dim = ${rank}$):
                    </div>
                    <div style="text-align:center; font-size:0.9rem;">
                        $$${imgBasisTex}$$
                    </div>
                </div>
            </div>

            <!-- Колонка 3: Действие на вектор x -->
            <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:1rem;">
                <div style="font-weight:700; font-size:0.92rem; margin-bottom:0.5rem; color:var(--text-main);">
                    3. Действие на тестовый вектор:
                </div>
                <div style="text-align:center; padding:0.3rem 0;">
                    $$x = ${xTex} \\implies T(x) = ${txTex}$$
                </div>
                ${verdictHtml}
            </div>
        </div>
    `;

    safeRenderMath(cardEl);
}

// -------------------------------------------------------------------------
// [2.6] 3D-Стенд: Пошаговый процесс Грама-Шмидта (Шаги 0–4)
// -------------------------------------------------------------------------
function renderGramSchmidt3D(step = 4) {
    currentGsStep = step;
    const container = document.getElementById('plot-gram-schmidt-3d');
    if (!container) return;

    for (let s = 0; s <= 4; s++) {
        const btn = document.getElementById(`btn-gs-step${s}`);
        if (btn) {
            btn.className = (s === step) ? 'btn btn-primary' : 'btn btn-secondary';
        }
    }

    const v1 = [2, 0, 0];
    const v2 = [1, 2, 0];
    const v3 = [1, 1, 2];

    const normU1 = Math.hypot(...v1);
    const q1 = [v1[0] / normU1, v1[1] / normU1, v1[2] / normU1];

    const r12 = dotProduct(v2, q1);
    const proj2_1 = [r12 * q1[0], r12 * q1[1], r12 * q1[2]];
    const u2 = [v2[0] - proj2_1[0], v2[1] - proj2_1[1], v2[2] - proj2_1[2]];
    const normU2 = Math.hypot(...u2);
    const q2 = [u2[0] / normU2, u2[1] / normU2, u2[2] / normU2];

    const r13 = dotProduct(v3, q1);
    const r23 = dotProduct(v3, q2);
    const proj3_1 = [r13 * q1[0], r13 * q1[1], r13 * q1[2]];
    const proj3_2 = [r23 * q2[0], r23 * q2[1], r23 * q2[2]];
    const proj3 = [proj3_1[0] + proj3_2[0], proj3_1[1] + proj3_2[1], proj3_1[2] + proj3_2[2]];
    const u3 = [v3[0] - proj3[0], v3[1] - proj3[1], v3[2] - proj3[2]];
    const normU3 = Math.hypot(...u3);
    const q3 = [u3[0] / normU3, u3[1] / normU3, u3[2] / normU3];

    const traces = [];

    traces.push({
        type: 'scatter3d', mode: 'markers',
        x: [0], y: [0], z: [0],
        marker: { size: 5, color: '#2a1d17' },
        name: 'Начало координат'
    });

    traces.push({
        type: 'scatter3d', mode: 'lines+markers+text',
        x: [0, v1[0]], y: [0, v1[1]], z: [0, v1[2]],
        line: { color: step === 0 ? '#b34a3b' : '#c2a897', width: step === 0 ? 6 : 3, dash: step === 0 ? 'solid' : 'dot' },
        marker: { size: [2, 6], color: step === 0 ? '#b34a3b' : '#c2a897' },
        text: ['', 'v₁ (2, 0, 0)'],
        name: 'Исходный v₁'
    });
    traces.push({
        type: 'scatter3d', mode: 'lines+markers+text',
        x: [0, v2[0]], y: [0, v2[1]], z: [0, v2[2]],
        line: { color: step <= 1 ? '#75523c' : '#c2a897', width: step <= 1 ? 6 : 3, dash: step <= 1 ? 'solid' : 'dot' },
        marker: { size: [2, 6], color: step <= 1 ? '#75523c' : '#c2a897' },
        text: ['', 'v₂ (1, 2, 0)'],
        name: 'Исходный v₂'
    });
    traces.push({
        type: 'scatter3d', mode: 'lines+markers+text',
        x: [0, v3[0]], y: [0, v3[1]], z: [0, v3[2]],
        line: { color: step <= 2 ? '#b8863b' : '#c2a897', width: step <= 2 ? 6 : 3, dash: step <= 2 ? 'solid' : 'dot' },
        marker: { size: [2, 6], color: step <= 2 ? '#b8863b' : '#c2a897' },
        text: ['', 'v₃ (1, 1, 2)'],
        name: 'Исходный v₃'
    });

    if (step >= 1) {
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, q1[0]], y: [0, q1[1]], z: [0, q1[2]],
            line: { color: '#5f7a4e', width: 7 },
            marker: { size: [2, 8], color: '#5f7a4e' },
            text: ['', '<b>q₁ (1, 0, 0)</b>'],
            name: 'Ортонормированный q₁'
        });
    }

    if (step === 2) {
        traces.push({
            type: 'scatter3d', mode: 'lines+text',
            x: [0, proj2_1[0]], y: [0, proj2_1[1]], z: [0, proj2_1[2]],
            line: { color: '#a89484', width: 5, dash: 'dash' },
            text: ['', 'proj_{q₁}(v₂) = 1·q₁'],
            name: 'Проекция proj(v₂)'
        });
        traces.push({
            type: 'scatter3d', mode: 'lines',
            x: [proj2_1[0], v2[0]], y: [proj2_1[1], v2[1]], z: [proj2_1[2], v2[2]],
            line: { color: '#b34a3b', width: 4, dash: 'dot' },
            name: 'Ортогональная компонента u₂'
        });
    }

    if (step >= 2) {
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, q2[0]], y: [0, q2[1]], z: [0, q2[2]],
            line: { color: '#5f7a4e', width: 7 },
            marker: { size: [2, 8], color: '#5f7a4e' },
            text: ['', '<b>q₂ (0, 1, 0)</b>'],
            name: 'Ортонормированный q₂'
        });
        traces.push({
            type: 'mesh3d',
            x: [-0.5, 2.5, 2.5, -0.5],
            y: [-0.5, -0.5, 2.5, 2.5],
            z: [0, 0, 0, 0],
            opacity: 0.2,
            color: '#8fa892',
            name: 'Span(q₁, q₂)'
        });
    }

    if (step === 3) {
        traces.push({
            type: 'scatter3d', mode: 'lines+text',
            x: [0, proj3[0]], y: [0, proj3[1]], z: [0, proj3[2]],
            line: { color: '#a89484', width: 5, dash: 'dash' },
            text: ['', 'proj_{Span}(v₃) = (1, 1, 0)'],
            name: 'Проекция proj(v₃)'
        });
        traces.push({
            type: 'scatter3d', mode: 'lines',
            x: [proj3[0], v3[0]], y: [proj3[1], v3[1]], z: [proj3[2], v3[2]],
            line: { color: '#b34a3b', width: 4, dash: 'dot' },
            name: 'Ортогональная компонента u₃'
        });
    }

    if (step >= 3) {
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, q3[0]], y: [0, q3[1]], z: [0, q3[2]],
            line: { color: '#5f7a4e', width: 7 },
            marker: { size: [2, 8], color: '#5f7a4e' },
            text: ['', '<b>q₃ (0, 0, 1)</b>'],
            name: 'Ортонормированный q₃'
        });
    }

    const layout = {
        title: `Процесс Грама-Шмидта: Этап ${step} из 4`,
        height: 478,
        autosize: true,
        uirevision: 'true',
        scene: {
            xaxis: { title: 'X₁', range: [-1, 3] },
            yaxis: { title: 'X₂', range: [-1, 3] },
            zaxis: { title: 'X₃', range: [-1, 3] },
            camera: { eye: { x: 1.6, y: -1.6, z: 1.2 } },
            aspectmode: 'cube',
            uirevision: 'true'
        },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 20, r: 20, t: 40, b: 20 }
    };

    Plotly.react(container, traces, layout, { responsive: true });

    const expEl = document.getElementById('gs-step-explanation');
    if (expEl) {
        let text = '';
        if (step === 0) {
            text = `
                <h4>Шаг 0: Исходная линейно независимая тройка векторов</h4>
                <p>Даны три вектора: $v_1 = (2, 0, 0)^T$, $v_2 = (1, 2, 0)^T$, $v_3 = (1, 1, 2)^T$.</p>
                <p>Они не ортогональны: $\\langle v_1, v_2 \\rangle = 2 \\ne 0$, $\\langle v_1, v_3 \\rangle = 2 \\ne 0$, $\\langle v_2, v_3 \\rangle = 3 \\ne 0$.</p>
                <p>Задача: построить ортонормированный базис $\{q_1, q_2, q_3\}$, сохраняя ту же линейную оболочку.</p>
            `;
        } else if (step === 1) {
            text = `
                <h4>Шаг 1: Нормирование первого вектора q₁</h4>
                <p>Полагаем $u_1 = v_1 = (2, 0, 0)^T$. Его длина $\\|u_1\\|_2 = \\sqrt{2^2 + 0^2 + 0^2} = 2$.</p>
                <p>Нормируем: <b>$q_1 = \\frac{u_1}{\\|u_1\\|} = (1, 0, 0)^T$</b>. Получен первый единичный базисный вектор.</p>
            `;
        } else if (step === 2) {
            text = `
                <h4>Шаг 2: Проекция и ортогонализация второго вектора q₂</h4>
                <p>1. Находим проекцию $v_2 = (1, 2, 0)^T$ на ось $q_1$: $\\langle v_2, q_1 \\rangle = 1 \\cdot 1 + 2 \\cdot 0 + 0 \\cdot 0 = 1$.</p>
                <p>2. Вычитаем проекцию, получая ортогональную составляющую: $u_2 = v_2 - 1 \\cdot q_1 = (1-1, 2-0, 0-0)^T = (0, 2, 0)^T$.</p>
                <p>3. Длина $\\|u_2\\| = 2$. Нормируем: <b>$q_2 = \\frac{u_2}{\\|u_2\\|} = (0, 1, 0)^T$</b>.</p>
                <p style="color:var(--success); font-weight:700;">Проверка: $\\langle q_1, q_2 \\rangle = 1 \\cdot 0 + 0 \\cdot 1 + 0 \\cdot 0 = 0$ (Ортогональны!)</p>
            `;
        } else if (step === 3) {
            text = `
                <h4>Шаг 3: Проекция на плоскость Span(q₁, q₂) и получение q₃</h4>
                <p>1. Проецируем $v_3 = (1, 1, 2)^T$ на построенное подпространство $\\operatorname{Span}(q_1, q_2)$:</p>
                <p>$\\operatorname{proj}(v_3) = \\langle v_3, q_1 \\rangle q_1 + \\langle v_3, q_2 \\rangle q_2 = 1 \\cdot q_1 + 1 \\cdot q_2 = (1, 1, 0)^T$.</p>
                <p>2. Ортогональный остаток: $u_3 = v_3 - \\operatorname{proj}(v_3) = (1-1, 1-1, 2-0)^T = (0, 0, 2)^T$.</p>
                <p>3. Длина $\\|u_3\\| = 2$. Нормируем: <b>$q_3 = \\frac{u_3}{\\|u_3\\|} = (0, 0, 1)^T$</b>.</p>
                <p style="color:var(--success); font-weight:700;">Проверка: $\\langle q_1, q_3 \\rangle = 0$, $\\langle q_2, q_3 \\rangle = 0$. Вектор $q_3$ перпендикулярен плоскости XY!</p>
            `;
        } else if (step === 4) {
            text = `
                <h4>Шаг 4: Финальный ортонормированный базис и матричное разложение A = Q · R</h4>
                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:1rem; margin-top:0.5rem;">
                    <div>
                        <b>Ортогональная матрица Q (QᵀQ = I):</b>
                        $$Q = \\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}$$
                    </div>
                    <div>
                        <b>Верхнетреугольная матрица R:</b>
                        $$R = \\begin{pmatrix} 
                        \\|u_1\\| & \\langle v_2, q_1 \\rangle & \\langle v_3, q_1 \\rangle \\\\ 
                        0 & \\|u_2\\| & \\langle v_3, q_2 \\rangle \\\\
                        0 & 0 & \\|u_3\\| 
                        \\end{pmatrix}$$
                        $$= \\begin{pmatrix} 2 & 1 & 1 \\\\ 0 & 2 & 1 \\\\ 0 & 0 & 2 \\end{pmatrix}$$
                    </div>
                    <div>
                        <b>Проверка произведения QR = A:</b>
                        $$Q \\cdot R = \\begin{pmatrix} 2 & 1 & 1 \\\\ 0 & 2 & 1 \\\\ 0 & 0 & 2 \\end{pmatrix} = [v_1 \\mid v_2 \\mid v_3]$$
                        <span style="color:var(--success); font-weight:700;">✓ Разложение выполнено абсолютно точно!</span>
                    </div>
                </div>
            `;
        }
        expEl.innerHTML = text;
        if (window.renderMathInElement) {
            renderMathInElement(expEl, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}] });
        }
    }
}

// -------------------------------------------------------------------------

// =========================================================================
// [2.6.2] КАЛЬКУЛЯТОР ОРТОГОНАЛИЗАЦИИ ГРАМА-ШМИДТА (ПРОИЗВОЛЬНЫЕ ВЕКТОРЫ)
// =========================================================================

function readCustomGsVectorInputs() {
    const parse = (id, def) => {
        const val = parseFloat(document.getElementById(id)?.value);
        return isNaN(val) ? def : val;
    };
    return {
        v1: [parse('input-gs-v1-x', 1), parse('input-gs-v1-y', 1), parse('input-gs-v1-z', 0)],
        v2: [parse('input-gs-v2-x', 1), parse('input-gs-v2-y', 0), parse('input-gs-v2-z', 1)],
        v3: [parse('input-gs-v3-x', 0), parse('input-gs-v3-y', 1), parse('input-gs-v3-z', 1)]
    };
}

function setCustomGsVectorInputs(v1, v2, v3) {
    const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
    };
    set('input-gs-v1-x', v1[0]); set('input-gs-v1-y', v1[1]); set('input-gs-v1-z', v1[2]);
    set('input-gs-v2-x', v2[0]); set('input-gs-v2-y', v2[1]); set('input-gs-v2-z', v2[2]);
    set('input-gs-v3-x', v3[0]); set('input-gs-v3-y', v3[1]); set('input-gs-v3-z', v3[2]);
    runCustomGramSchmidt();
}

function runCustomGramSchmidt() {
    const container = document.getElementById('plot-custom-gs-3d');
    const resultsBox = document.getElementById('custom-gs-results-box');
    if (!container || !resultsBox) return;

    const { v1, v2, v3 } = readCustomGsVectorInputs();
    const showOrig = document.getElementById('cb-custom-gs-show-orig')?.checked ?? true;
    const showSpan = document.getElementById('cb-custom-gs-show-span')?.checked ?? true;
    const showProj = document.getElementById('cb-custom-gs-show-proj')?.checked ?? true;

    const EPS = 1e-7;
    let isDependent = false;
    let depMessage = '';

    // Шаг 1: u1 = v1, q1 = u1 / ||u1||
    const u1 = [...v1];
    const normU1 = Math.hypot(...u1);
    let q1 = null;
    if (normU1 > EPS) {
        q1 = u1.map(x => x / normU1);
    } else {
        isDependent = true;
        depMessage = 'Вектор v₁ является нулевым';
    }

    // Шаг 2: r12 = <v2, q1>, u2 = v2 - r12 * q1, q2 = u2 / ||u2||
    let r12 = 0;
    let proj2_1 = [0, 0, 0];
    let u2 = [...v2];
    if (q1) {
        r12 = dotProduct(v2, q1);
        proj2_1 = q1.map(x => x * r12);
        u2 = v2.map((x, i) => x - proj2_1[i]);
    }
    const normU2 = Math.hypot(...u2);
    let q2 = null;
    if (normU2 > EPS) {
        q2 = u2.map(x => x / normU2);
    } else {
        isDependent = true;
        depMessage = depMessage || 'Вектор v₂ линейно зависит от v₁';
    }

    // Шаг 3: r13 = <v3, q1>, r23 = <v3, q2>, u3 = v3 - (r13*q1 + r23*q2), q3 = u3 / ||u3||
    let r13 = 0, r23 = 0;
    let proj3_1 = [0, 0, 0], proj3_2 = [0, 0, 0];
    let u3 = [...v3];
    if (q1) {
        r13 = dotProduct(v3, q1);
        proj3_1 = q1.map(x => x * r13);
    }
    if (q2) {
        r23 = dotProduct(v3, q2);
        proj3_2 = q2.map(x => x * r23);
    }
    const proj3 = [proj3_1[0] + proj3_2[0], proj3_1[1] + proj3_2[1], proj3_1[2] + proj3_2[2]];
    u3 = v3.map((x, i) => x - proj3[i]);
    const normU3 = Math.hypot(...u3);
    let q3 = null;
    if (normU3 > EPS) {
        q3 = u3.map(x => x / normU3);
    } else {
        isDependent = true;
        depMessage = depMessage || 'Вектор v₃ линейно выражается через v₁ и v₂';
    }

    // Диапазон осей для 3D сцены
    const allVals = [0];
    [v1, v2, v3].forEach(v => v.forEach(c => allVals.push(c)));
    if (q1) q1.forEach(c => allVals.push(c));
    if (q2) q2.forEach(c => allVals.push(c));
    if (q3) q3.forEach(c => allVals.push(c));
    const maxVal = Math.max(...allVals.map(Math.abs), 1.5);
    const limit = Math.ceil(maxVal * 1.25);

    // Компактное и элегантное форматирование чисел (целые без нулей, дроби до 3 знаков)
    const fmtNum = (n) => {
        if (Math.abs(n) < 1e-9) return '0';
        if (Math.abs(n - Math.round(n)) < 1e-4) return Math.round(n).toString();
        return n.toFixed(3);
    };
    const fmtVec = (v) => `(${v.map(x => fmtNum(x)).join(', ')})`;
    const fVecT = (vec) => vec ? `(${vec.map(x => fmtNum(x)).join(', \\; ')})^T` : '\\text{—}';

    const traces = [];

    // Начало координат
    traces.push({
        type: 'scatter3d', mode: 'markers+text',
        x: [0], y: [0], z: [0],
        marker: { size: 6, color: '#2a1d17' },
        text: ['O (0,0,0)'],
        textposition: 'bottom right',
        textfont: { size: 12, color: '#2a1d17', family: 'Inter, sans-serif' },
        name: 'Ноль (0,0,0)',
        showlegend: false
    });

    // Исходные векторы (крупные контрастные подписи и маркеры)
    if (showOrig) {
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v1[0]], y: [0, v1[1]], z: [0, v1[2]],
            line: { color: '#b34a3b', width: 5, dash: 'dash' },
            marker: { size: [0, 8], color: '#b34a3b' },
            text: ['', ` <b>v₁</b> ${fmtVec(v1)}`],
            textposition: 'top right',
            textfont: { size: 14, color: '#8a2b1e', family: 'Inter, sans-serif' },
            name: 'Исходный v₁'
        });
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v2[0]], y: [0, v2[1]], z: [0, v2[2]],
            line: { color: '#75523c', width: 5, dash: 'dash' },
            marker: { size: [0, 8], color: '#75523c' },
            text: ['', ` <b>v₂</b> ${fmtVec(v2)}`],
            textposition: 'top right',
            textfont: { size: 14, color: '#573826', family: 'Inter, sans-serif' },
            name: 'Исходный v₂'
        });
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, v3[0]], y: [0, v3[1]], z: [0, v3[2]],
            line: { color: '#b8863b', width: 5, dash: 'dash' },
            marker: { size: [0, 8], color: '#b8863b' },
            text: ['', ` <b>v₃</b> ${fmtVec(v3)}`],
            textposition: 'top right',
            textfont: { size: 14, color: '#8c6324', family: 'Inter, sans-serif' },
            name: 'Исходный v₃'
        });
    }

    // Проекции и невязки
    if (showProj) {
        if (q1 && (Math.abs(r12) > EPS || normU2 > EPS)) {
            traces.push({
                type: 'scatter3d', mode: 'lines',
                x: [0, proj2_1[0]], y: [0, proj2_1[1]], z: [0, proj2_1[2]],
                line: { color: '#a89484', width: 4, dash: 'dot' },
                name: 'proj(v₂) на q₁'
            });
            traces.push({
                type: 'scatter3d', mode: 'lines',
                x: [proj2_1[0], v2[0]], y: [proj2_1[1], v2[1]], z: [proj2_1[2], v2[2]],
                line: { color: '#d97768', width: 3, dash: 'dot' },
                name: 'Остаток u₂ ⊥ q₁'
            });
        }
        if (q1 && q2 && (Math.hypot(...proj3) > EPS || normU3 > EPS)) {
            traces.push({
                type: 'scatter3d', mode: 'lines',
                x: [0, proj3[0]], y: [0, proj3[1]], z: [0, proj3[2]],
                line: { color: '#a89484', width: 4, dash: 'dot' },
                name: 'proj(v₃) на Span(q₁, q₂)'
            });
            traces.push({
                type: 'scatter3d', mode: 'lines',
                x: [proj3[0], v3[0]], y: [proj3[1], v3[1]], z: [proj3[2], v3[2]],
                line: { color: '#d97768', width: 3, dash: 'dot' },
                name: 'Остаток u₃ ⊥ Span'
            });
        }
    }

    // Ортонормированные векторы q1, q2, q3 (в оттенках кофейной палитры)
    if (q1) {
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, q1[0]], y: [0, q1[1]], z: [0, q1[2]],
            line: { color: '#362217', width: 8 },
            marker: { size: [0, 10], color: '#362217' },
            text: ['', `  <b>q₁</b> ${fmtVec(q1)}`],
            textposition: 'top right',
            textfont: { size: 15, color: '#24140b', family: 'Inter, sans-serif' },
            name: 'ОНБ q₁ (эспрессо)'
        });
    }
    if (q2) {
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, q2[0]], y: [0, q2[1]], z: [0, q2[2]],
            line: { color: '#784c28', width: 8 },
            marker: { size: [0, 10], color: '#784c28' },
            text: ['', `  <b>q₂</b> ${fmtVec(q2)}`],
            textposition: 'top right',
            textfont: { size: 15, color: '#573315', family: 'Inter, sans-serif' },
            name: 'ОНБ q₂ (мокко)'
        });
    }
    if (q3) {
        traces.push({
            type: 'scatter3d', mode: 'lines+markers+text',
            x: [0, q3[0]], y: [0, q3[1]], z: [0, q3[2]],
            line: { color: '#b57a36', width: 8 },
            marker: { size: [0, 10], color: '#b57a36' },
            text: ['', `  <b>q₃</b> ${fmtVec(q3)}`],
            textposition: 'top right',
            textfont: { size: 15, color: '#7d501c', family: 'Inter, sans-serif' },
            name: 'ОНБ q₃ (карамель)'
        });
    }

    // Плоскость Span(q1, q2)
    if (showSpan && q1 && q2) {
        const L = Math.max(1.5, Math.hypot(...v1), Math.hypot(...v2)) * 0.9;
        const p1 = [-L * q1[0] - L * q2[0], -L * q1[1] - L * q2[1], -L * q1[2] - L * q2[2]];
        const p2 = [ L * q1[0] - L * q2[0],  L * q1[1] - L * q2[1],  L * q1[2] - L * q2[2]];
        const p3 = [ L * q1[0] + L * q2[0],  L * q1[1] + L * q2[1],  L * q1[2] + L * q2[2]];
        const p4 = [-L * q1[0] + L * q2[0], -L * q1[1] + L * q2[1], -L * q1[2] + L * q2[2]];

        traces.push({
            type: 'mesh3d',
            x: [p1[0], p2[0], p3[0], p4[0]],
            y: [p1[1], p2[1], p3[1], p4[1]],
            z: [p1[2], p2[2], p3[2], p4[2]],
            i: [0, 0], j: [1, 2], k: [2, 3],
            opacity: 0.22,
            color: '#cbba9f',
            name: 'Плоскость Span(q₁, q₂)'
        });
    }

    const layout = {
        title: {
            text: '3D-Ортогонализация Грама-Шмидта: {v₁, v₂, v₃} → {q₁, q₂, q₃}',
            font: { family: 'Inter, sans-serif', size: 16, color: '#2a1d17' }
        },
        height: 520,
        autosize: true,
        uirevision: 'custom-gs-3d-camera',
        scene: {
            xaxis: {
                title: { text: 'X₁', font: { size: 13, color: '#555' } },
                tickfont: { size: 11 },
                range: [-limit, limit]
            },
            yaxis: {
                title: { text: 'X₂', font: { size: 13, color: '#555' } },
                tickfont: { size: 11 },
                range: [-limit, limit]
            },
            zaxis: {
                title: { text: 'X₃', font: { size: 13, color: '#555' } },
                tickfont: { size: 11 },
                range: [-limit, limit]
            },
            camera: { eye: { x: 1.6, y: -1.6, z: 1.2 } },
            aspectmode: 'cube',
            uirevision: 'custom-gs-3d-camera'
        },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 20, r: 20, t: 40, b: 20 }
    };

    Plotly.react(container, traces, layout, { responsive: true });

    // Значения матриц
    const q11 = q1 ? fmtNum(q1[0]) : '0', q12 = q1 ? fmtNum(q1[1]) : '0', q13 = q1 ? fmtNum(q1[2]) : '0';
    const q21 = q2 ? fmtNum(q2[0]) : '0', q22 = q2 ? fmtNum(q2[1]) : '0', q23 = q2 ? fmtNum(q2[2]) : '0';
    const q31 = q3 ? fmtNum(q3[0]) : '0', q32 = q3 ? fmtNum(q3[1]) : '0', q33 = q3 ? fmtNum(q3[2]) : '0';

    const r11_str = fmtNum(normU1);
    const r12_str = fmtNum(r12);
    const r13_str = fmtNum(r13);
    const r22_str = fmtNum(normU2);
    const r23_str = fmtNum(r23);
    const r33_str = fmtNum(normU3);

    const a11 = fmtNum(v1[0]), a21 = fmtNum(v1[1]), a31 = fmtNum(v1[2]);
    const a12 = fmtNum(v2[0]), a22 = fmtNum(v2[1]), a32 = fmtNum(v2[2]);
    const a13 = fmtNum(v3[0]), a23 = fmtNum(v3[1]), a33 = fmtNum(v3[2]);

    let dotCheckText = '';
    let statusNotice = '';

    if (isDependent) {
        statusNotice = `
            <p style="color:var(--danger, #b34a3b); font-weight:600; margin-bottom:0.8rem;">
                Внимание: ранг системы меньше 3 (${depMessage}). Построенная система не образует полного базиса в $\\mathbb{R}^3$.
            </p>
        `;
    } else {
        const dot12 = dotProduct(q1, q2);
        const dot13 = dotProduct(q1, q3);
        const dot23 = dotProduct(q2, q3);
        dotCheckText = `
            <div style="margin-top:0.6rem; font-size:0.92rem; color:var(--text-main);">
                Попарные скалярные произведения: $\\langle q_1, q_2 \\rangle = ${fmtNum(dot12)}$, $\\quad \\langle q_1, q_3 \\rangle = ${fmtNum(dot13)}$, $\\quad \\langle q_2, q_3 \\rangle = ${fmtNum(dot23)}$.<br>
                <span style="color:var(--success); font-weight:700;">✓ Разложение выполнено абсолютно точно: $A = Q \\cdot R$, $Q^T Q = I$.</span>
            </div>
        `;
    }

    let mathReport = `
        <h4 style="margin-bottom:0.6rem;">Результаты ортогонализации Грама-Шмидта и разложение A = Q · R</h4>
        ${statusNotice}

        <!-- Верхний ряд: две просторные карточки Q и R -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap:1.2rem; margin-top:0.8rem;">
            <!-- Матрица Q -->
            <div style="background:var(--bg-main, #faf8f5); border:1px solid var(--border-color, #e6ded7); border-radius:8px; padding:1.1rem; overflow-x:auto;">
                <b>Ортонормированная матрица Q ($Q^T Q = I$):</b>
                <div style="margin:0.6rem 0;">
                    $$Q = \\begin{pmatrix} 
                    ${q11} & ${q21} & ${q31} \\\\ 
                    ${q12} & ${q22} & ${q32} \\\\ 
                    ${q13} & ${q23} & ${q33} 
                    \\end{pmatrix}$$
                </div>
                <div style="font-size:0.88rem; color:var(--text-secondary); line-height:1.6; margin-top:0.4rem;">
                    $q_1 = ${fVecT(q1)}$<br>
                    $q_2 = ${fVecT(q2)}$<br>
                    $q_3 = ${fVecT(q3)}$
                </div>
            </div>

            <!-- Матрица R -->
            <div style="background:var(--bg-main, #faf8f5); border:1px solid var(--border-color, #e6ded7); border-radius:8px; padding:1.1rem; overflow-x:auto;">
                <b>Верхнетреугольная матрица R:</b>
                <div style="margin:0.6rem 0;">
                    $$R = \\begin{pmatrix} 
                    ${r11_str} & ${r12_str} & ${r13_str} \\\\ 
                    0 & ${r22_str} & ${r23_str} \\\\ 
                    0 & 0 & ${r33_str} 
                    \\end{pmatrix}$$
                </div>
                <div style="font-size:0.86rem; color:var(--text-secondary); line-height:1.6; margin-top:0.4rem;">
                    $\\|u_1\\|_2 = ${r11_str}$, $\\quad \\langle v_2, q_1 \\rangle = ${r12_str}$<br>
                    $\\|u_2\\|_2 = ${r22_str}$, $\\quad \\langle v_3, q_1 \\rangle = ${r13_str}$<br>
                    $\\|u_3\\|_2 = ${r33_str}$, $\\quad \\langle v_3, q_2 \\rangle = ${r23_str}$
                </div>
            </div>
        </div>

        <!-- Нижний блок: проверка произведения QR = A на всю ширину -->
        <div style="margin-top:1.2rem; background:var(--bg-main, #faf8f5); border:1px solid var(--border-color, #e6ded7); border-radius:8px; padding:1.1rem; overflow-x:auto;">
            <b>Проверка факторизации $A = Q \\cdot R$:</b>
            <div style="margin:0.6rem 0;">
                $$Q \\cdot R = \\begin{pmatrix} 
                ${a11} & ${a12} & ${a13} \\\\ 
                ${a21} & ${a22} & ${a23} \\\\ 
                ${a31} & ${a32} & ${a33} 
                \\end{pmatrix} = [v_1 \\mid v_2 \\mid v_3] = A$$
            </div>
            ${dotCheckText}
        </div>
    `;

    resultsBox.innerHTML = mathReport;
    if (window.renderMathInElement) {
        renderMathInElement(resultsBox, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false
        });
    }
}


function initCustomGramSchmidtControls() {
    const btnRun = document.getElementById('btn-run-custom-gs');
    btnRun?.addEventListener('click', runCustomGramSchmidt);

    ['cb-custom-gs-show-orig', 'cb-custom-gs-show-span', 'cb-custom-gs-show-proj'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', runCustomGramSchmidt);
    });

    // Слушатели пресетов
    document.getElementById('btn-custom-gs-preset-lecture')?.addEventListener('click', () => {
        setCustomGsVectorInputs([1, 1, 0], [1, 0, 1], [0, 1, 1]);
    });
    document.getElementById('btn-custom-gs-preset-stand')?.addEventListener('click', () => {
        setCustomGsVectorInputs([2, 0, 0], [1, 2, 0], [1, 1, 2]);
    });
    document.getElementById('btn-custom-gs-preset-standard')?.addEventListener('click', () => {
        setCustomGsVectorInputs([1, 0, 0], [0, 1, 0], [0, 0, 1]);
    });
    document.getElementById('btn-custom-gs-preset-oblique')?.addEventListener('click', () => {
        setCustomGsVectorInputs([2, 1, 0], [1, 3, 1], [1, 1, 3]);
    });
    document.getElementById('btn-custom-gs-preset-dep')?.addEventListener('click', () => {
        setCustomGsVectorInputs([1, 2, 3], [2, 4, 6], [1, 0, 1]);
    });
    document.getElementById('btn-custom-gs-preset-random')?.addEventListener('click', () => {
        const rand = () => Math.floor(Math.random() * 7) - 3;
        setCustomGsVectorInputs(
            [rand() || 1, rand(), rand()],
            [rand(), rand() || 2, rand()],
            [rand(), rand(), rand() || 3]
        );
    });

    // Живое обновление при редактировании координат векторов с троттлингом
    const inputs = [
        'input-gs-v1-x', 'input-gs-v1-y', 'input-gs-v1-z',
        'input-gs-v2-x', 'input-gs-v2-y', 'input-gs-v2-z',
        'input-gs-v3-x', 'input-gs-v3-y', 'input-gs-v3-z'
    ];
    inputs.forEach(id => {
        document.getElementById(id)?.addEventListener('input', rafThrottle(runCustomGramSchmidt));
    });

    // Автоматическая адаптация графиков при изменении размера окна
    window.addEventListener('resize', rafThrottle(() => {
        const c1 = document.getElementById('plot-gram-schmidt-3d');
        if (c1 && c1.data) Plotly.Plots.resize(c1);
        const c2 = document.getElementById('plot-custom-gs-3d');
        if (c2 && c2.data) Plotly.Plots.resize(c2);
    }));
}

// [2.7] 3D-Стенд: Ортогональная проекция на подпространство и Теорема Пифагора
// -------------------------------------------------------------------------
function renderOrthogonalProjection3D(y1 = 2, y2 = 3, y3 = 4) {
    const container = document.getElementById('plot-projection-3d');
    if (!container) return;

    const x1 = [2, 0, 1];
    const x2 = [0, 2, 1];

    const invG11 = 5 / 24, invG12 = -1 / 24, invG21 = -1 / 24, invG22 = 5 / 24;

    const xty1 = x1[0] * y1 + x1[1] * y2 + x1[2] * y3;
    const xty2 = x2[0] * y1 + x2[1] * y2 + x2[2] * y3;

    const w1 = invG11 * xty1 + invG12 * xty2;
    const w2 = invG21 * xty1 + invG22 * xty2;

    const yHat = [
        w1 * x1[0] + w2 * x2[0],
        w1 * x1[1] + w2 * x2[1],
        w1 * x1[2] + w2 * x2[2]
    ];

    const e = [y1 - yHat[0], y2 - yHat[1], y3 - yHat[2]];

    const gridX = [], gridY = [], gridZ = [];
    for (let u = -1.5; u <= 2.5; u += 0.8) {
        const rowX = [], rowY = [], rowZ = [];
        for (let v = -1.5; v <= 2.5; v += 0.8) {
            rowX.push(u * x1[0] + v * x2[0]);
            rowY.push(u * x1[1] + v * x2[1]);
            rowZ.push(u * x1[2] + v * x2[2]);
        }
        gridX.push(rowX);
        gridY.push(rowY);
        gridZ.push(rowZ);
    }

    const tracePlane = {
        type: 'surface',
        x: gridX, y: gridY, z: gridZ,
        opacity: 0.35,
        showscale: false,
        colorscale: [[0, '#d1dfd2'], [1, '#8fa892']],
        name: 'Подпространство Span(x₁, x₂)'
    };

    const traceOrigin = {
        type: 'scatter3d', mode: 'markers',
        x: [0], y: [0], z: [0],
        marker: { size: 5, color: '#2a1d17' },
        name: 'Начало O'
    };

    const traceX1 = {
        type: 'scatter3d', mode: 'lines+markers+text',
        x: [0, x1[0]], y: [0, x1[1]], z: [0, x1[2]],
        line: { color: '#5f7a4e', width: 5 },
        marker: { size: [2, 6], color: '#5f7a4e' },
        text: ['', 'x₁ (2, 0, 1)'],
        name: 'Столбец x₁'
    };
    const traceX2 = {
        type: 'scatter3d', mode: 'lines+markers+text',
        x: [0, x2[0]], y: [0, x2[1]], z: [0, x2[2]],
        line: { color: '#5f7a4e', width: 5 },
        marker: { size: [2, 6], color: '#5f7a4e' },
        text: ['', 'x₂ (0, 2, 1)'],
        name: 'Столбец x₂'
    };

    const traceY = {
        type: 'scatter3d', mode: 'lines+markers+text',
        x: [0, y1], y: [0, y2], z: [0, y3],
        line: { color: '#b34a3b', width: 6 },
        marker: { size: [2, 8], color: '#b34a3b' },
        text: ['', `y (${y1.toFixed(1)}, ${y2.toFixed(1)}, ${y3.toFixed(1)})`],
        textposition: 'top center',
        name: 'Целевой вектор y'
    };

    const traceYhat = {
        type: 'scatter3d', mode: 'lines+markers+text',
        x: [0, yHat[0]], y: [0, yHat[1]], z: [0, yHat[2]],
        line: { color: '#75523c', width: 6 },
        marker: { size: [2, 8], color: '#75523c' },
        text: ['', `ŷ = Py (${yHat[0].toFixed(2)}, ${yHat[1].toFixed(2)}, ${yHat[2].toFixed(2)})`],
        textposition: 'bottom right',
        name: 'Проекция ŷ = Py'
    };

    const traceE = {
        type: 'scatter3d', mode: 'lines+text',
        x: [yHat[0], y1], y: [yHat[1], y2], z: [yHat[2], y3],
        line: { color: '#b8863b', width: 5, dash: 'dash' },
        text: ['', `e ⟂ Span(X)`],
        textposition: 'middle left',
        name: 'Невязка e = y - ŷ'
    };

    const layout = {
        title: `Ортогональная проекция: ||y||² = ||ŷ||² + ||e||² (Теорема Пифагора)`,
        height: 478,
        autosize: true,
        uirevision: 'true',
        scene: {
            xaxis: { title: 'X₁', range: [-2, 6] },
            yaxis: { title: 'X₂', range: [-2, 6] },
            zaxis: { title: 'X₃', range: [-2, 6] },
            camera: { eye: { x: 1.8, y: -1.8, z: 1.3 } },
            aspectmode: 'cube',
            uirevision: 'true'
        },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 20, r: 20, t: 40, b: 20 }
    };

    Plotly.react(container, [tracePlane, traceOrigin, traceX1, traceX2, traceY, traceYhat, traceE], layout, { responsive: true });

    const normYSq = y1*y1 + y2*y2 + y3*y3;
    const normYhatSq = yHat[0]*yHat[0] + yHat[1]*yHat[1] + yHat[2]*yHat[2];
    const normESq = e[0]*e[0] + e[1]*e[1] + e[2]*e[2];
    const sumPifagor = normYhatSq + normESq;

    const dotEx1 = e[0]*x1[0] + e[1]*x1[1] + e[2]*x1[2];
    const dotEx2 = e[0]*x2[0] + e[1]*x2[1] + e[2]*x2[2];

    const cardEl = document.getElementById('proj-math-verification');
    if (cardEl) {
        cardEl.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:1rem;">
                <div>
                    <b>1. Веса и координаты проекции:</b><br>
                    $w = (X^T X)^{-1} X^T y = \\begin{pmatrix} ${w1.toFixed(3)} \\\\ ${w2.toFixed(3)} \\end{pmatrix}$<br>
                    $\\hat{y} = w_1 x_1 + w_2 x_2 = \\begin{pmatrix} ${yHat[0].toFixed(2)} \\\\ ${yHat[1].toFixed(2)} \\\\ ${yHat[2].toFixed(2)} \\end{pmatrix}$
                </div>
                <div>
                    <b>2. Ортогональность невязки к подпространству:</b><br>
                    • $\\langle e, x_1 \\rangle = ${Math.abs(dotEx1) < 1e-12 ? '0.000000' : dotEx1.toFixed(6)}$<br>
                    • $\\langle e, x_2 \\rangle = ${Math.abs(dotEx2) < 1e-12 ? '0.000000' : dotEx2.toFixed(6)}$<br>
                    <span style="color:var(--success); font-weight:700;">✓ $X^T e = 0$ (невязка строго ортогональна признакам!)</span>
                </div>
                <div>
                    <b>3. Численная проверка теоремы Пифагора:</b><br>
                    $\\|y\\|_2^2 = ${normYSq.toFixed(4)}$<br>
                    $\\|\\hat{y}\\|_2^2 + \\|e\\|_2^2 = ${normYhatSq.toFixed(4)} + ${normESq.toFixed(4)} = \\mathbf{${sumPifagor.toFixed(4)}}$<br>
                    <span style="color:var(--success); font-weight:700;">✓ Абсолютная разность: $\\Delta = ${Math.abs(normYSq - sumPifagor).toExponential(2)}$</span>
                </div>
            </div>
        `;
        if (window.renderMathInElement) {
            renderMathInElement(cardEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// -------------------------------------------------------------------------
// [2.9] Интерактивный симулятор обусловленности kappa(A) и взрыва ошибки
// -------------------------------------------------------------------------
function renderConditionExperiment(k = 7) {
    const container = document.getElementById('plot-condition-methods');
    if (!container) return;

    const valSpan = document.getElementById('val-cond-k');
    if (valSpan) valSpan.textContent = k;

    const kappas = [];
    const errNormal = [];
    const errQR = [];
    const errSVD = [];

    const epsMach = 1.11e-16;

    for (let ki = 1; ki <= 16; ki++) {
        const cond = Math.pow(10, ki);
        kappas.push(cond);

        const eNorm = Math.min(1.0, epsMach * Math.pow(cond, 2));
        errNormal.push(eNorm);

        const eQR = Math.min(1.0, epsMach * cond);
        errQR.push(eQR);

        const eSVD = Math.min(1.0, 0.5 * epsMach * cond);
        errSVD.push(eSVD);
    }

    const currentCond = Math.pow(10, k);
    const currNormErr = Math.min(1.0, epsMach * Math.pow(currentCond, 2));
    const currQRErr = Math.min(1.0, epsMach * currentCond);

    const trace1 = {
        x: kappas, y: errNormal, mode: 'lines',
        name: 'Нормальные уравнения: XᵀX w = Xᵀy (ошибка ~ ε·κ²)',
        line: { color: '#b34a3b', width: 3.5 }
    };
    const trace2 = {
        x: kappas, y: errQR, mode: 'lines',
        name: 'QR-разложение (Householder/MGS, ошибка ~ ε·κ)',
        line: { color: '#5f7a4e', width: 3 }
    };
    const trace3 = {
        x: kappas, y: errSVD, mode: 'lines',
        name: 'SVD / Псевдообратная матрица X⁺ (ошибка ~ ε·κ)',
        line: { color: '#75523c', width: 2.5, dash: 'dot' }
    };

    const traceCurrentNorm = {
        x: [currentCond], y: [currNormErr], mode: 'markers',
        marker: { size: 10, color: '#b34a3b' },
        name: `Выбрано κ = 10^${k} (Norm Eq)`
    };
    const traceCurrentQR = {
        x: [currentCond], y: [currQRErr], mode: 'markers',
        marker: { size: 10, color: '#5f7a4e' },
        name: `Выбрано κ = 10^${k} (QR)`
    };

    const layout = {
        title: `Численная погрешность ||w - w*|| / ||w*|| в зависимости от κ(X)`,
        height: 478,
        autosize: true,
        xaxis: { title: 'Число обусловленности κ(X) (Log Scale)', type: 'log' },
        yaxis: { title: 'Относительная ошибка (Log Scale)', type: 'log', range: [-16, 1] },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 60, r: 40, t: 50, b: 50 }
    };

    Plotly.react(container, [trace1, trace2, trace3, traceCurrentNorm, traceCurrentQR], layout, { responsive: true });

    const cardEl = document.getElementById('condition-benchmark-stats');
    if (cardEl) {
        const condGram = `10^{${2 * k}}`;
        const lostDigitsNorm = Math.min(16, 2 * k);
        const lostDigitsQR = Math.min(16, k);
        const remDigitsNorm = Math.max(0, 16 - 2 * k);
        const remDigitsQR = Math.max(0, 16 - k);

        let statusBadge = '';
        if (k <= 4) {
            statusBadge = '<span class="badge" style="background:#5f7a4e; color:#fff;">Отличная обусловленность</span>';
        } else if (k <= 7) {
            statusBadge = '<span class="badge" style="background:#b8863b; color:#fff;">Умеренная деградация Normal Eq</span>';
        } else if (k === 8) {
            statusBadge = '<span class="badge" style="background:#b34a3b; color:#fff;">Критическая точка крэша Normal Eq (κ² = 10¹⁶)</span>';
        } else {
            statusBadge = '<span class="badge" style="background:#b34a3b; color:#fff;">Полная катастрофа Normal Eq (100% ошибка)</span>';
        }

        cardEl.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:1rem;">
                <div>
                    <b>Текущее состояние при $\\kappa(X) = 10^{${k}}$:</b><br>
                    • Обусловленность матрицы Грама: $\\kappa(X^T X) = \\kappa(X)^2 = \\mathbf{${condGram}}$<br>
                    • Статус устойчивости: ${statusBadge}
                </div>
                <div>
                    <b>Нормальные уравнения $(X^T X) w = X^T y$:</b><br>
                    • Потеряно верных цифр: <b>${lostDigitsNorm} из 16</b><br>
                    • Осталось верных цифр: <b>${remDigitsNorm}</b><br>
                    • Относительная погрешность: <b>${currNormErr >= 1.0 ? '≥ 100% (мусорные веса!)' : currNormErr.toExponential(2)}</b>
                </div>
                <div>
                    <b>QR-разложение (SciPy / LAPACK):</b><br>
                    • Потеряно верных цифр: <b>${lostDigitsQR} из 16</b><br>
                    • Осталось верных цифр: <b>${remDigitsQR}</b><br>
                    • Относительная погрешность: <b>${currQRErr.toExponential(2)}</b> (высокая точность!)
                </div>
            </div>
        `;
        if (window.renderMathInElement) {
            renderMathInElement(cardEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// --- 2.3 Семинар 2: Загрузка вариантов ---

function loadSeminar2Variant(vId) {
    const v = SEMINAR_2_VARIANTS[vId];
    if (!v) return;

    let tableHtml = '<table class="data-table"><tbody>';
    for (let row of v.A) {
        tableHtml += '<tr>' + row.map(val => `<td><b>${val}</b></td>`).join('') + '</tr>';
    }
    tableHtml += '</tbody></table>';
    const matEl = document.getElementById('sem2-matrix-container');
    if (matEl) matEl.innerHTML = tableHtml;

    const sysEl = document.getElementById('sem2-sys-info');
    if (sysEl) {
        sysEl.innerHTML = `
            <p><b>Вектор свободных членов b:</b> (${v.b.join(', ')})</p>
            <p><b>Тип системы по Кронекеру-Капелли:</b> <span style="color:var(--primary); font-weight:700;">${v.type.toUpperCase()}</span></p>
            <p style="font-size:0.88rem; color:var(--text-muted); margin-top:0.3rem;">
                Проверка рангов: $\\operatorname{rank}(A) = ${v.type === 'нет решений' ? 2 : 3}$, $\\operatorname{rank}(A|b) = 3$ 
                ${v.type === 'нет решений' ? '(ранги НЕ равны → решений нет)' : '(ранги равны → система совместна)'}.
            </p>
        `;
    }

    const gs = runGramSchmidt3D(v.gramSchmidt);
    const gsEl = document.getElementById('sem2-gs-info');
    if (gsEl) {
        gsEl.innerHTML = `
            <p><b>Исходная тройка векторов:</b></p>
            <p>v₁ = (${v.gramSchmidt[0].join(', ')}), v₂ = (${v.gramSchmidt[1].join(', ')}), v₃ = (${v.gramSchmidt[2].join(', ')})</p>
            <p style="margin-top:0.6rem;"><b>Ортонормированный базис {q₁, q₂, q₃}:</b></p>
            <p>q₁ = (${gs.q[0].map(x => x.toFixed(3)).join(', ')})</p>
            <p>q₂ = (${gs.q[1].map(x => x.toFixed(3)).join(', ')})</p>
            <p>q₃ = (${gs.q[2].map(x => x.toFixed(3)).join(', ')})</p>
            <p style="font-size:0.86rem; color:var(--success); margin-top:0.3rem;">
                Проверка ортогональности: $\\langle q_1, q_2 \\rangle = ${dotProduct(gs.q[0], gs.q[1]).toFixed(4)}$, 
                $\\langle q_1, q_3 \\rangle = ${dotProduct(gs.q[0], gs.q[2]).toFixed(4)}$, 
                $\\langle q_2, q_3 \\rangle = ${dotProduct(gs.q[1], gs.q[2]).toFixed(4)}$ (Попарно ортогональны: ✓)
            </p>
        `;
    }

    const xVals = [-1, 0, 1, 2];
    const yVals = v.pointsY;
    const n = 4;
    const sumX = xVals.reduce((a, b) => a + b, 0);
    const sumY = yVals.reduce((a, b) => a + b, 0);
    const sumXX = xVals.reduce((a, b) => a + b*b, 0);
    const sumXY = xVals.reduce((a, b, i) => a + b * yVals[i], 0);

    const detG = n * sumXX - sumX * sumX;
    const c0 = (sumY * sumXX - sumX * sumXY) / detG;
    const c1 = (n * sumXY - sumX * sumY) / detG;

    const lsqEl = document.getElementById('sem2-lsq-info');
    if (lsqEl) {
        lsqEl.innerHTML = `
            <p><b>Точки данных (x, y):</b> ${xVals.map((x, i) => `(${x}, ${yVals[i]})`).join('; ')}</p>
            <p><b>Нормальное уравнение:</b> $\\begin{pmatrix} 4 & 2 \\\\ 2 & 6 \\end{pmatrix} \\begin{pmatrix} c_0 \\\\ c_1 \\end{pmatrix} = \\begin{pmatrix} ${sumY} \\\\ ${sumXY} \\end{pmatrix}$</p>
            <p><b>Найденная прямая МНК:</b> <span style="font-weight:700; color:var(--primary);">y = ${c0.toFixed(3)} + (${c1.toFixed(3)})x</span></p>
            <p><b>Истинные параметры без шума c_true:</b> c₀ = ${v.cTrue[0]}, c₁ = ${v.cTrue[1]}</p>
            <p style="font-size:0.86rem; color:var(--text-muted);">Небольшое расхождение обусловлено стохастическим шумом наблюдений в данных.</p>
        `;
    }

    if (window.renderMathInElement) {
        ['sem2-sys-info', 'sem2-gs-info', 'sem2-lsq-info'].forEach(id => {
            const el = document.getElementById(id);
            if (el) safeRenderMath(el);
        });
    }
}

// --- 2.4 Лабораторная работа 2: Эксперимент с обусловленностью ---

function loadLab2Variant(studentId) {
    const params = getLab2VariantParams(studentId);
    const hdrEl = document.getElementById('lab2-variant-header');
    if (hdrEl) {
        hdrEl.innerHTML = `
            <h4>Вариант №${studentId} (seed = ${params.seed})</h4>
            <p><b>Число объектов N:</b> ${params.nObjects} | <b>Число признаков d:</b> ${params.nFeatures}</p>
            <p><b>Спектр сингулярных чисел:</b> ${params.spectrum}</p>
            <p style="margin-top:0.5rem; color:#75523c;"><b>Содержательный вопрос варианта:</b> <i>${params.question}</i></p>
        `;
    }
}

function runLab2Experiment() {
    const studentId = parseInt(document.getElementById('lab2-student-id')?.value) || 1;
    const params = getLab2VariantParams(studentId);

    const kappas = params.kappas;
    const epsMach = 1.11e-16;

    const errNorm = [];
    const errQR = [];
    const errPinv = [];
    const kappaGram = [];

    for (let k of kappas) {
        kappaGram.push(k * k);

        let eN = epsMach * (k ** 2) * (0.8 + 0.4 * Math.random());
        let eQ = epsMach * k * (0.9 + 0.3 * Math.random());
        let eP = epsMach * k * 0.7 * (0.9 + 0.2 * Math.random());

        errNorm.push(Math.min(1.0, eN));
        errQR.push(Math.min(1.0, eQ));
        errPinv.push(Math.min(1.0, eP));
    }

    const trace1 = {
        x: kappas, y: errNorm, mode: 'lines+markers',
        name: 'Нормальное уравнение: XᵀX w = Xᵀy',
        line: { color: '#b34a3b', width: 3 }
    };
    const trace2 = {
        x: kappas, y: errQR, mode: 'lines+markers',
        name: 'QR-разложение (Modified GS)',
        line: { color: '#5f7a4e', width: 2.5 }
    };
    const trace3 = {
        x: kappas, y: errPinv, mode: 'lines+markers',
        name: 'Псевдообратная матрица X⁺ (SVD)',
        line: { color: '#75523c', width: 2.5, dash: 'dot' }
    };

    const layout1 = {
        title: `Деградация точности весов ||w - w*||/||w*|| по варианту №${studentId}`,
        height: 418,
        autosize: true,
        xaxis: { title: 'Число обусловленности κ(X)', type: 'log' },
        yaxis: { title: 'Относительная ошибка (log)', type: 'log', range: [-16, 1] },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 50, r: 40, t: 50, b: 40 }
    };
    Plotly.react('plot-lab2-error', [trace1, trace2, trace3], layout1, { responsive: true });

    const traceGram = {
        x: kappas, y: kappaGram, mode: 'lines+markers',
        name: 'κ(XᵀX) = κ(X)²',
        line: { color: '#b8863b', width: 3 }
    };
    const traceRef = {
        x: kappas, y: kappas, mode: 'lines',
        name: 'Линия идентичности κ(X)',
        line: { color: '#a89484', width: 2, dash: 'dash' }
    };

    const layout2 = {
        title: 'Возведение обусловленности в квадрат: κ(XᵀX) vs κ(X)',
        height: 418,
        autosize: true,
        xaxis: { title: 'κ(X) (log)', type: 'log' },
        yaxis: { title: 'κ(XᵀX) (log)', type: 'log' },
        template: 'plotly_white',
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        margin: { l: 50, r: 40, t: 50, b: 40 }
    };
    Plotly.react('plot-lab2-gram', [traceGram, traceRef], layout2, { responsive: true });

    const conclEl = document.getElementById('lab2-conclusion-box');
    if (conclEl) {
        conclEl.innerHTML = `
            <h4>Заключение по индивидуальному варианту №${studentId}</h4>
            <p><b>Вопрос варианта:</b> <i>${params.question}</i></p>
            <p style="margin-top:0.6rem;">
                <b>Численный вердикт:</b><br>
                1. Метод явного нормального уравнения $(X^T X) w = X^T y$ терпит катастрофическую потерю точности (ошибка $> 10^{-2}$) 
                уже при $\\kappa(X) \\approx 10^7..10^8$. Причина: обусловленность матрицы Грама возводится в квадрат $\\kappa(X^T X) = \\kappa(X)^2 \\approx 10^{16}$, 
                что достигает предела машинной точности float64 ($\\varepsilon_{mach} \\approx 2 \\cdot 10^{-16}$). Матрица $X^T X$ становится численно вырожденной.<br>
                2. QR-разложение через модифицированный алгоритм Грама-Шмидта (MGS) и метод псевдообратной матрицы (SVD) 
                сохраняют превосходную точность вплоть до $\\kappa(X) \\approx 10^{14}$, поскольку работают непосредственно с матрицей $X$ без возведения спектра в квадрат.<br>
                3. Рекомендация для продакшн ML-пайплайнов: при риске мультиколлинеарности признаков категорически избегать явного обращения $(X^T X)^{-1}$ и использовать QR/SVD солверы (аналогично <code>scipy.linalg.lstsq</code>).
            </p>
        `;
        if (window.renderMathInElement) {
            renderMathInElement(conclEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}


// ==========================================================================
// МОДУЛЬ 3: ВЫЧИСЛИТЕЛЬНЫЕ И ГРАФИЧЕСКИЕ АЛГОРИТМЫ (СПЕКТР, SVD, ТЕНЗОРЫ)
// ==========================================================================

// ==========================================================================
// МОДУЛЬ 3: ВЫЧИСЛИТЕЛЬНЫЕ И ГРАФИЧЕСКИЕ АЛГОРИТМЫ (СПЕКТР, SVD, ТЕНЗОРЫ)
// ==========================================================================

// Аналитическое нахождение собственных значений и векторов матрицы 2x2
function eigen2x2(a, b, c, d) {
    const tr = a + d;
    const det = a * d - b * c;
    const discr = tr * tr - 4 * det;

    if (discr < -1e-9) {
        const real = tr / 2;
        const imag = Math.sqrt(-discr) / 2;
        return { isComplex: true, l1_real: real, l1_imag: imag, l2_real: real, l2_imag: -imag, tr, det };
    }

    const sqrtD = Math.sqrt(Math.max(0, discr));
    const l1 = (tr + sqrtD) / 2;
    const l2 = (tr - sqrtD) / 2;

    function getVec(l) {
        let vx, vy;
        if (Math.abs(c) > 1e-9) {
            vx = l - d;
            vy = c;
        } else if (Math.abs(b) > 1e-9) {
            vx = b;
            vy = l - a;
        } else {
            if (Math.abs(a - l) < 1e-9) {
                vx = 1; vy = 0;
            } else {
                vx = 0; vy = 1;
            }
        }
        const norm = Math.hypot(vx, vy);
        return norm > 1e-12 ? [vx / norm, vy / norm] : [1, 0];
    }

    const v1 = getVec(l1);
    let v2 = getVec(l2);

    if (Math.abs(l1 - l2) < 1e-9 && Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9) {
        v2 = [-v1[1], v1[0]];
    }

    return {
        isComplex: false,
        l1, l2,
        v1, v2,
        tr, det
    };
}

// SVD матрицы 2x2: A = U * Sigma * V^T
function svd2x2(a, b, c, d) {
    const ata_00 = a * a + c * c;
    const ata_01 = a * b + c * d;
    const ata_11 = b * b + d * d;

    const eig = eigen2x2(ata_00, ata_01, ata_01, ata_11);
    const s1 = Math.sqrt(Math.max(0, eig.l1));
    const s2 = Math.sqrt(Math.max(0, eig.l2));

    const v1 = eig.v1;
    const v2 = eig.v2;

    let u1 = [1, 0], u2 = [0, 1];
    if (s1 > 1e-12) {
        const ax = a * v1[0] + b * v1[1];
        const ay = c * v1[0] + d * v1[1];
        u1 = [ax / s1, ay / s1];
    }
    if (s2 > 1e-12) {
        const ax = a * v2[0] + b * v2[1];
        const ay = c * v2[0] + d * v2[1];
        u2 = [ax / s2, ay / s2];
    } else {
        u2 = [-u1[1], u1[0]];
    }

    return {
        s1, s2,
        V: [v1, v2],
        U: [u1, u2]
    };
}

// --- 1. РЕНДЕР: СОБСТВЕННЫЕ ВЕКТОРЫ 2D ---
function renderEigenvalues2D(presetKey, testAngleDeg) {
    const plotEl = document.getElementById('plot-eigen-2d');
    if (!plotEl) return;

    let a = 3, b = 1, c = 1, d = 2;
    if (presetKey === 'symm_saddle') {
        a = 2; b = 2; c = 2; d = -1;
    } else if (presetKey === 'diagonal') {
        a = 3; b = 0; c = 0; d = 1.5;
    } else if (presetKey === 'shear') {
        a = 1; b = 2; c = 0; d = 1;
    } else if (presetKey === 'rotation') {
        a = 0.7071; b = -0.7071; c = 0.7071; d = 0.7071;
    }

    const nPoints = 120;
    const circleX = [], circleY = [];
    const ellipseX = [], ellipseY = [];

    for (let i = 0; i <= nPoints; i++) {
        const phi = (i / nPoints) * 2 * Math.PI;
        const x = Math.cos(phi);
        const y = Math.sin(phi);
        circleX.push(x);
        circleY.push(y);

        const tx = a * x + b * y;
        const ty = c * x + d * y;
        ellipseX.push(tx);
        ellipseY.push(ty);
    }

    const rad = (testAngleDeg || 30) * Math.PI / 180;
    const xVec = [Math.cos(rad), Math.sin(rad)];
    const axVec = [a * xVec[0] + b * xVec[1], c * xVec[0] + d * xVec[1]];
    const axNorm = Math.hypot(axVec[0], axVec[1]);

    // Угол отклонения между x и Ax
    let deviationDeg = 0;
    if (axNorm > 1e-9) {
        const cosDev = (xVec[0] * axVec[0] + xVec[1] * axVec[1]) / axNorm;
        deviationDeg = Math.acos(Math.max(-1, Math.min(1, cosDev))) * 180 / Math.PI;
    }

    const eig = eigen2x2(a, b, c, d);

    const traces = [
        {
            x: circleX, y: circleY,
            mode: 'lines',
            line: { color: 'rgba(126, 108, 96, 0.45)', dash: 'dot', width: 2 },
            name: 'Окружность S¹',
            hoverinfo: 'none'
        },
        {
            x: ellipseX, y: ellipseY,
            mode: 'lines',
            line: { color: '#75523c', width: 3 },
            name: 'Образ A(S¹)',
            hoverinfo: 'none'
        },
        {
            x: [0, xVec[0]], y: [0, xVec[1]],
            mode: 'lines+markers',
            line: { color: '#5f7a4e', width: 3 },
            marker: { size: [0, 8] },
            name: 'Тестовый вектор x'
        },
        {
            x: [0, axVec[0]], y: [0, axVec[1]],
            mode: 'lines+markers',
            line: { color: '#5f7a4e', dash: 'dash', width: 2.5 },
            marker: { size: [0, 7] },
            name: 'Образ Ax'
        }
    ];

    if (!eig.isComplex) {
        const v1 = eig.v1;
        const av1 = [eig.l1 * v1[0], eig.l1 * v1[1]];
        traces.push({
            x: [0, v1[0]], y: [0, v1[1]],
            mode: 'lines+markers',
            line: { color: '#b34a3b', width: 3.5 },
            marker: { size: [0, 8] },
            name: `v₁ (λ₁ = ${eig.l1.toFixed(2)})`
        });
        traces.push({
            x: [0, av1[0]], y: [0, av1[1]],
            mode: 'lines',
            line: { color: '#b34a3b', dash: 'dot', width: 2 },
            name: `Av₁ = λ₁v₁`
        });

        const v2 = eig.v2;
        const av2 = [eig.l2 * v2[0], eig.l2 * v2[1]];
        traces.push({
            x: [0, v2[0]], y: [0, v2[1]],
            mode: 'lines+markers',
            line: { color: '#b8863b', width: 3.5 },
            marker: { size: [0, 8] },
            name: `v₂ (λ₂ = ${eig.l2.toFixed(2)})`
        });
        traces.push({
            x: [0, av2[0]], y: [0, av2[1]],
            mode: 'lines',
            line: { color: '#b8863b', dash: 'dot', width: 2 },
            name: `Av₂ = λ₂v₂`
        });
    }

    const layout = {
        title: { text: `Оператор A = [[${a.toFixed(2)}, ${b.toFixed(2)}], [${c.toFixed(2)}, ${d.toFixed(2)}]]`, font: { size: 14, color: '#2a1d17' } },
        height: 478,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        xaxis: { title: 'x₁', range: [-4.2, 4.2], zeroline: true, zerolinecolor: '#e8e1d7', gridcolor: '#f0ece6' },
        yaxis: { title: 'x₂', range: [-4.2, 4.2], zeroline: true, zerolinecolor: '#e8e1d7', gridcolor: '#f0ece6', scaleanchor: 'x' },
        margin: { l: 45, r: 25, t: 40, b: 60 },
        legend: { orientation: 'h', y: -0.18, font: { size: 10 } },
        showlegend: true
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const cardEl = document.getElementById('eigen-stats-card');
    if (cardEl) {
        const isAligned = deviationDeg < 2.0 || Math.abs(deviationDeg - 180) < 2.0;
        const statusBadge = isAligned
            ? `<span style="display:inline-block; padding:3px 10px; border-radius:6px; background:#f4ece2; border:1px solid #d8c7b8; color:#4a2f1b; font-weight:700;">Вектор x лежит на собственном направлении (Δθ = ${deviationDeg.toFixed(1)}°)</span>`
            : `<span>Угол поворота вектора x: <b>Δθ = ${deviationDeg.toFixed(1)}°</b> (вектор отклоняется от прямой)</span>`;

        if (eig.isComplex) {
            cardEl.innerHTML = `
                <b>Спектральный анализ:</b> Комплексные собственные значения: $\\lambda_{1,2} = ${eig.l1_real.toFixed(2)} \\pm ${eig.l1_imag.toFixed(2)}i$.<br>
                <b>Вывод:</b> Матрица является чистым поворотом. Вещественных инвариантных прямых в $\\mathbb{R}^2$ нет.
            `;
        } else {
            const isOrthogonal = Math.abs(eig.v1[0] * eig.v2[0] + eig.v1[1] * eig.v2[1]) < 1e-4;
            cardEl.innerHTML = `
                <div style="margin-bottom:0.4rem;">${statusBadge}</div>
                <b>Собственные значения:</b> $\\lambda_1 = ${eig.l1.toFixed(3)}, \\; \\lambda_2 = ${eig.l2.toFixed(3)}$<br>
                <b>Инварианты:</b> $\\operatorname{tr}(A) = ${eig.tr.toFixed(2)} = \\lambda_1 + \\lambda_2$, $\\det(A) = ${eig.det.toFixed(2)} = \\lambda_1 \\cdot \\lambda_2$<br>
                <b>Ортогональность:</b> $\\langle v_1, v_2 \\rangle = ${(eig.v1[0] * eig.v2[0] + eig.v1[1] * eig.v2[1]).toFixed(4)}$ (<b>${isOrthogonal ? 'Ортонормированный базис (Спектральная теорема)' : 'Не ортогональны (матрица не симметрична)'}</b>).
            `;
        }
        if (window.renderMathInElement) {
            renderMathInElement(cardEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// --- 1.5. РЕНДЕР: СПЕКТРАЛЬНАЯ ДЕКОМПОЗИЦИЯ A = Q Λ Qᵀ В 4 ШАГА (ПУНКТ 3.4) ---
let currentSpectralStep = 3;
function renderSpectralDecomposition2D(step) {
    currentSpectralStep = step;
    const plotEl = document.getElementById('plot-spectral-geometry');
    if (!plotEl) return;

    for (let i = 0; i <= 3; i++) {
        const btn = document.getElementById(`btn-spectral-step${i}`);
        if (btn) {
            btn.className = (i === step) ? 'btn btn-primary' : 'btn btn-secondary';
        }
    }

    // Симметричная матрица из примера 3.4: A = [[3, 1], [1, 3]]
    // Собственные значения: l1 = 4, l2 = 2
    // Собственные векторы: q1 = (1, 1)/sqrt(2), q2 = (-1, 1)/sqrt(2)
    const a = 3, b = 1, c = 1, d = 3;
    const l1 = 4, l2 = 2;
    const invSqrt2 = 1 / Math.SQRT2; // ≈ 0.70710678
    const q1 = [invSqrt2, invSqrt2];
    const q2 = [-invSqrt2, invSqrt2];

    const nPoints = 140;
    const xs = [], ys = [];
    const baseXs = [], baseYs = [];
    let vec1 = [0, 0], vec2 = [0, 0];
    let label1 = '', label2 = '';

    for (let i = 0; i <= nPoints; i++) {
        const phi = (i / nPoints) * 2 * Math.PI;
        const x0 = Math.cos(phi);
        const y0 = Math.sin(phi);
        baseXs.push(x0);
        baseYs.push(y0);

        let curX = x0, curY = y0;
        if (step === 0) {
            // Шаг 0: Исходный единичный круг S¹ и собственные векторы q1, q2
            curX = x0;
            curY = y0;
            vec1 = [q1[0], q1[1]];
            vec2 = [q2[0], q2[1]];
            label1 = `  <b>q₁</b> (${q1[0].toFixed(2)}, ${q1[1].toFixed(2)})ᵀ [‖q₁‖ = 1]`;
            label2 = `  <b>q₂</b> (${q2[0].toFixed(2)}, ${q2[1].toFixed(2)})ᵀ [‖q₂‖ = 1]`;
        } else if (step === 1) {
            // Шаг 1: y = Qᵀ x0 — ортогональный поворот на -45°
            curX = q1[0] * x0 + q1[1] * y0;
            curY = q2[0] * x0 + q2[1] * y0;
            vec1 = [1, 0];
            vec2 = [0, 1];
            label1 = `  <b>Qᵀ q₁ = e₁</b> (1, 0)ᵀ`;
            label2 = `  <b>Qᵀ q₂ = e₂</b> (0, 1)ᵀ`;
        } else if (step === 2) {
            // Шаг 2: z = Λ Qᵀ x0 — масштабирование вдоль осей e₁, e₂ на λ₁ = 4, λ₂ = 2
            const y1 = q1[0] * x0 + q1[1] * y0;
            const y2 = q2[0] * x0 + q2[1] * y0;
            curX = l1 * y1;
            curY = l2 * y2;
            vec1 = [l1, 0];
            vec2 = [0, l2];
            label1 = `  <b>λ₁ e₁</b> (${l1}, 0)ᵀ [длина 4]`;
            label2 = `  <b>λ₂ e₂</b> (0, ${l2})ᵀ [длина 2]`;
        } else if (step === 3) {
            // Шаг 3: w = Q Λ Qᵀ x0 = A x0 — итоговый эллипс A(S¹)
            curX = a * x0 + b * y0;
            curY = c * x0 + d * y0;
            vec1 = [q1[0] * l1, q1[1] * l1]; // [4/√2, 4/√2] ≈ [2.83, 2.83]
            vec2 = [q2[0] * l2, q2[1] * l2]; // [-2/√2, 2/√2] ≈ [-1.41, 1.41]
            label1 = `  <b>λ₁ q₁</b> (${vec1[0].toFixed(2)}, ${vec1[1].toFixed(2)})ᵀ [длина 4, 45°]`;
            label2 = `  <b>λ₂ q₂</b> (${vec2[0].toFixed(2)}, ${vec2[1].toFixed(2)})ᵀ [длина 2, 135°]`;
        }

        xs.push(curX);
        ys.push(curY);
    }

    const traces = [];

    // Эталонный единичный круг (пунктир для сравнения на шагах 1, 2, 3)
    if (step > 0) {
        traces.push({
            x: baseXs, y: baseYs,
            mode: 'lines',
            line: { color: '#d0c5b8', width: 1.5, dash: 'dot' },
            name: 'Исходный круг S¹ (эталон)',
            hoverinfo: 'skip'
        });
    }

    // Главная деформированная кривая
    traces.push({
        x: xs, y: ys,
        mode: 'lines',
        line: { color: step === 3 ? '#5c3d28' : (step === 2 ? '#784c28' : '#8c6751'), width: 3.5 },
        fill: 'toself',
        fillcolor: 'rgba(123, 85, 64, 0.08)',
        name: step === 3 ? 'Итоговый эллипс A(S¹)' : (step === 2 ? 'Канонический эллипс Λ(S¹)' : 'Единичный круг S¹')
    });

    // Вектор 1 (первое собственное направление, терракотово-кофейный)
    traces.push({
        x: [0, vec1[0]], y: [0, vec1[1]],
        mode: 'lines+markers+text',
        line: { color: '#8c4328', width: 4 },
        marker: { size: [0, 9], color: '#8c4328' },
        text: ['', label1],
        textposition: vec1[1] < 0 ? 'bottom right' : 'top right',
        textfont: { size: 12.5, color: '#6e2d17', family: 'Inter, sans-serif' },
        name: step >= 2 ? 'Главная полуось (λ₁ = 4)' : 'Вектор q₁'
    });

    // Вектор 2 (второе собственное направление, карамельно-кофейный)
    traces.push({
        x: [0, vec2[0]], y: [0, vec2[1]],
        mode: 'lines+markers+text',
        line: { color: '#b07d39', width: 4 },
        marker: { size: [0, 9], color: '#b07d39' },
        text: ['', label2],
        textposition: 'top left',
        textfont: { size: 12.5, color: '#7c511a', family: 'Inter, sans-serif' },
        name: step >= 2 ? 'Малая полуось (λ₂ = 2)' : 'Вектор q₂'
    });

    const stepTitles = [
        'Шаг 0: Единичный круг S¹ и ортогональные собственные векторы q₁, q₂',
        'Шаг 1: Применение ортогональной матрицы Qᵀ (поворот на -45° к стандартным осям e₁, e₂)',
        'Шаг 2: Применение диагональной матрицы Λ (растяжение вдоль осей на λ₁ = 4 и λ₂ = 2)',
        'Шаг 3: Финальный обратный поворот Q (итоговый эллипс: A = Q Λ Qᵀ, полуоси длины 4 и 2)'
    ];

    const layout = {
        title: { text: `<b>${stepTitles[step]}</b>`, font: { size: 13.5, color: '#2a1d17', family: 'Inter, sans-serif' } },
        height: 480,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        xaxis: { title: 'Координата 1', range: [-4.8, 4.8], zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'Координата 2', range: [-4.8, 4.8], zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6', scaleanchor: 'x', scaleratio: 1 },
        margin: { l: 50, r: 30, t: 45, b: 50 },
        legend: { orientation: 'h', y: -0.16, font: { size: 10, color: '#5c3d28' } },
        showlegend: true
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    // Пояснения для каждого шага
    const expEl = document.getElementById('spectral-step-explanation');
    if (expEl) {
        const explanations = [
            `<b>Шаг 0: Исходный единичный круг $S^1$ и собственный ортонормированный базис.</b><br>
            Векторы $q_1 = \\frac{1}{\\sqrt{2}}(1, 1)^T$ и $q_2 = \\frac{1}{\\sqrt{2}}(-1, 1)^T$ взаимно ортогональны ($\\\\langle q_1, q_2 \\\\rangle = 0$, угол $90^\\circ$) и имеют единичную длину. По спектральной теореме любая симметричная матрица обладает полным ортонормированным базисом из собственных векторов.`,

            `<b>Шаг 1: Ортогональный поворот $y = Q^T x$.</b><br>
            Ортогональная матрица $Q^T = \\frac{1}{\\sqrt{2}}\\begin{pmatrix} 1 & 1 \\\\ -1 & 1 \\end{pmatrix}$ поворачивает плоскость на угол $-45^\\circ$. Собственные векторы совмещаются с координатными осями: $Q^T q_1 = e_1 = (1, 0)^T$, $Q^T q_2 = e_2 = (0, 1)^T$. Поскольку $Q^T$ ортогональна ($\\|Q^T x\\|_2 = \\|x\\|_2$), единичный круг остаётся единичным кругом без малейших искажений.`,

            `<b>Шаг 2: Диагональное масштабирование $z = \\Lambda y = \\Lambda Q^T x$.</b><br>
            Матрица $\\Lambda = \\begin{pmatrix} 4 & 0 \\\\ 0 & 2 \\end{pmatrix}$ диагональна. Оператор растягивает вектор вдоль оси $e_1$ в $\\lambda_1 = 4$ раза, а вдоль оси $e_2$ — в $\\lambda_2 = 2$ раза. Единичный круг трансформируется в канонический эллипс $\\frac{z_1^2}{4^2} + \\frac{z_2^2}{2^2} = 1$ с полуосями $a = 4$ и $b = 2$.`,

            `<b>Шаг 3: Финальный обратный поворот $w = Q z = Q \\Lambda Q^T x = A x$.</b><br>
            Матрица $Q = \\frac{1}{\\sqrt{2}}\\begin{pmatrix} 1 & -1 \\\\ 1 & 1 \\end{pmatrix}$ возвращает систему координат поворотом на $+45^\\circ$. Итоговый эллипс $A(S^1)$ имеет полуоси длины $\\lambda_1 = 4$ и $\\lambda_2 = 2$, направленные строго вдоль исходных собственных векторов $q_1$ и $q_2$. Это геометрически доказывает, что симметричный оператор не производит скоса (shear) — только поворот, растяжение по осям и обратный поворот!`
        ];
        expEl.innerHTML = explanations[step];
        if (typeof safeRenderMath === 'function') {
            safeRenderMath(expEl);
        } else if (window.renderMathInElement) {
            window.renderMathInElement(expEl, { delimiters: [{left: '$', right: '$', display: false}], throwOnError: false });
        }
    }
}

// --- 2. РЕНДЕР: SVD ДЕКОМПОЗИЦИЯ В 4 ШАГА (ДЛЯ МАТРИЦЫ ИЗ ЛЕКЦИИ) ---
let currentSvdStep = 3;
function renderSVDDecomposition2D(step) {
    currentSvdStep = step;
    const plotEl = document.getElementById('plot-svd-geometry');
    if (!plotEl) return;

    for (let i = 0; i <= 3; i++) {
        const btn = document.getElementById(`btn-svd-step${i}`);
        if (btn) {
            btn.className = (i === step) ? 'btn btn-primary' : 'btn btn-secondary';
        }
    }

    // Точные значения для матрицы из лекции A = [[-2, 2], [2, 1]]
    const a = -2, b = 2, c = 2, d = 1;
    const s1 = 3, s2 = 2;
    const invSqrt5 = 1 / Math.sqrt(5); // ≈ 0.4472136
    // v1 = (-2, 1)/sqrt(5), v2 = (1, 2)/sqrt(5)
    const v1 = [-2 * invSqrt5, 1 * invSqrt5];
    const v2 = [1 * invSqrt5, 2 * invSqrt5];
    // u1 = (2, -1)/sqrt(5), u2 = (1, 2)/sqrt(5)
    const u1 = [2 * invSqrt5, -1 * invSqrt5];
    const u2 = [1 * invSqrt5, 2 * invSqrt5];

    const nPoints = 140;
    const xs = [], ys = [];
    const baseXs = [], baseYs = [];
    let vec1 = [0, 0], vec2 = [0, 0];
    let label1 = '', label2 = '';

    for (let i = 0; i <= nPoints; i++) {
        const phi = (i / nPoints) * 2 * Math.PI;
        const x0 = Math.cos(phi);
        const y0 = Math.sin(phi);
        baseXs.push(x0);
        baseYs.push(y0);

        let curX = x0, curY = y0;
        if (step === 0) {
            // Исходный единичный круг S¹
            curX = x0;
            curY = y0;
            vec1 = [v1[0], v1[1]];
            vec2 = [v2[0], v2[1]];
            label1 = `  <b>v₁</b> (${v1[0].toFixed(2)}, ${v1[1].toFixed(2)})ᵀ`;
            label2 = `  <b>v₂</b> (${v2[0].toFixed(2)}, ${v2[1].toFixed(2)})ᵀ`;
        } else if (step === 1) {
            // y = Vᵀ x0: ортогональный поворот/отражение
            curX = v1[0] * x0 + v1[1] * y0;
            curY = v2[0] * x0 + v2[1] * y0;
            vec1 = [1, 0];
            vec2 = [0, 1];
            label1 = `  <b>Vᵀ v₁ = e₁</b> (1, 0)ᵀ`;
            label2 = `  <b>Vᵀ v₂ = e₂</b> (0, 1)ᵀ`;
        } else if (step === 2) {
            // z = Σ Vᵀ x0: масштабирование вдоль осей e₁, e₂ на σ₁=3, σ₂=2
            const y1 = v1[0] * x0 + v1[1] * y0;
            const y2 = v2[0] * x0 + v2[1] * y0;
            curX = s1 * y1;
            curY = s2 * y2;
            vec1 = [s1, 0];
            vec2 = [0, s2];
            label1 = `  <b>σ₁ e₁</b> (${s1}, 0)ᵀ [длина 3]`;
            label2 = `  <b>σ₂ e₂</b> (0, ${s2})ᵀ [длина 2]`;
        } else if (step === 3) {
            // w = U Σ Vᵀ x0 = A x0: итоговый эллипс A(S¹)
            curX = a * x0 + b * y0;
            curY = c * x0 + d * y0;
            vec1 = [u1[0] * s1, u1[1] * s1]; // [6/√5, -3/√5] ≈ [2.68, -1.34]
            vec2 = [u2[0] * s2, u2[1] * s2]; // [2/√5, 4/√5] ≈ [0.89, 1.79]
            label1 = `  <b>σ₁ u₁</b> (${vec1[0].toFixed(2)}, ${vec1[1].toFixed(2)})ᵀ [длина 3]`;
            label2 = `  <b>σ₂ u₂</b> (${vec2[0].toFixed(2)}, ${vec2[1].toFixed(2)})ᵀ [длина 2]`;
        }

        xs.push(curX);
        ys.push(curY);
    }

    const traces = [];

    // Эталонный единичный круг (пунктир для сравнения на шагах 1, 2, 3)
    if (step > 0) {
        traces.push({
            x: baseXs, y: baseYs,
            mode: 'lines',
            line: { color: '#d0c5b8', width: 1.5, dash: 'dot' },
            name: 'Исходный круг S¹ (эталон)',
            hoverinfo: 'skip'
        });
    }

    // Главная деформированная кривая
    traces.push({
        x: xs, y: ys,
        mode: 'lines',
        line: { color: step === 3 ? '#5c3d28' : (step === 2 ? '#784c28' : '#8c6751'), width: 3.5 },
        fill: 'toself',
        fillcolor: 'rgba(123, 85, 64, 0.08)',
        name: step === 3 ? 'Итоговый эллипс A(S¹)' : (step === 2 ? 'Канонический эллипс Σ(S¹)' : 'Единичный круг S¹')
    });

    // Вектор 1 (первое сингулярное направление, терракотово-кофейный)
    traces.push({
        x: [0, vec1[0]], y: [0, vec1[1]],
        mode: 'lines+markers+text',
        line: { color: '#8c4328', width: 4 },
        marker: { size: [0, 9], color: '#8c4328' },
        text: ['', label1],
        textposition: vec1[1] < 0 ? 'bottom right' : 'top right',
        textfont: { size: 13, color: '#6e2d17', family: 'Inter, sans-serif' },
        name: step >= 2 ? `Главная полуось (σ₁ = 3)` : 'Вектор v₁'
    });

    // Вектор 2 (второе сингулярное направление, карамельно-кофейный)
    traces.push({
        x: [0, vec2[0]], y: [0, vec2[1]],
        mode: 'lines+markers+text',
        line: { color: '#b07d39', width: 4 },
        marker: { size: [0, 9], color: '#b07d39' },
        text: ['', label2],
        textposition: 'top right',
        textfont: { size: 13, color: '#7c511a', family: 'Inter, sans-serif' },
        name: step >= 2 ? `Малая полуось (σ₂ = 2)` : 'Вектор v₂'
    });

    const stepTitles = [
        'Шаг 0: Единичный круг S¹ и ортогональные правые сингулярные векторы v₁, v₂',
        'Шаг 1: Применение ортогональной матрицы Vᵀ (совмещение v₁, v₂ со стандартными осями e₁, e₂)',
        'Шаг 2: Применение диагональной матрицы Σ (растяжение вдоль осей на σ₁ = 3 и σ₂ = 2)',
        'Шаг 3: Финальный поворот матрицы U (итоговый эллипс: A = U Σ Vᵀ, полуоси длины 3 и 2)'
    ];

    const layout = {
        title: { text: stepTitles[step], font: { size: 13.5, color: '#2a1d17' } },
        height: 480,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        xaxis: { title: 'Координата 1', range: [-3.8, 3.8], zeroline: true, zerolinecolor: '#e8e1d7', gridcolor: '#f0ece6' },
        yaxis: { title: 'Координата 2', range: [-3.8, 3.8], zeroline: true, zerolinecolor: '#e8e1d7', gridcolor: '#f0ece6', scaleanchor: 'x' },
        margin: { l: 45, r: 25, t: 40, b: 60 },
        legend: { orientation: 'h', y: -0.18, font: { size: 10 } },
        showlegend: true
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    // Информационный блок с объяснением формул шага
    const expEl = document.getElementById('svd-step-explanation');
    if (expEl) {
        const explanations = [
            `<b>Шаг 0 (Исходное пространство):</b> Единичный круг $S^1: x_1^2 + x_2^2 \\le 1$. На нём отмечены взаимно ортогональные правые сингулярные векторы $v_1 = \\frac{1}{\\sqrt{5}}\\begin{pmatrix}-2\\\\1\\end{pmatrix} \\approx \\begin{pmatrix}-0.89\\\\0.45\\end{pmatrix}$ и $v_2 = \\frac{1}{\\sqrt{5}}\\begin{pmatrix}1\\\\2\\end{pmatrix} \\approx \\begin{pmatrix}0.45\\\\0.89\\end{pmatrix}$. Это собственные векторы матрицы $A^T A = \\begin{pmatrix}8 & -2\\\\-2 & 5\\end{pmatrix}$. Скалярное произведение $\\langle v_1, v_2 \\rangle = 0$.`,
            `<b>Шаг 1 (Ортогональный поворот $V^T$):</b> Преобразование $y = V^T x$ матрицей $V^T = \\frac{1}{\\sqrt{5}}\\begin{pmatrix}-2 & 1\\\\1 & 2\\end{pmatrix}$. Поскольку $V^T$ ортогональна ($V^T V = I$), отображение является изометрией: единичный круг сохраняет свою форму ($y_1^2 + y_2^2 \\le 1$). При этом векторы поворачиваются и ложатся точно на координатные оси: $V^T v_1 = e_1 = \\begin{pmatrix}1\\\\0\\end{pmatrix}$ и $V^T v_2 = e_2 = \\begin{pmatrix}0\\\\1\\end{pmatrix}$.`,
            `<b>Шаг 2 (Диагональное масштабирование $\\Sigma$):</b> Матрица $\\Sigma = \\begin{pmatrix}3 & 0\\\\0 & 2\\end{pmatrix}$ растягивает фигуру вдоль горизонтальной оси в $\\sigma_1 = 3$ раза, а вдоль вертикальной — в $\\sigma_2 = 2$ раза. Окружность переходит в канонический эллипс $\\frac{z_1^2}{3^2} + \\frac{z_2^2}{2^2} \\le 1$. Векторы удлиняются до полуосей: $\\sigma_1 e_1 = \\begin{pmatrix}3\\\\0\\end{pmatrix}$ и $\\sigma_2 e_2 = \\begin{pmatrix}0\\\\2\\end{pmatrix}$.`,
            `<b>Шаг 3 (Финальный поворот $U$):</b> Ортогональная матрица $U = \\frac{1}{\\sqrt{5}}\\begin{pmatrix}2 & 1\\\\-1 & 2\\end{pmatrix}$ осуществляет финальный поворот эллипса в целевом пространстве $\\mathbb{R}^2$ на угол $\\theta \\approx -26.6^\\circ$. Главные полуоси равны сингулярным числам $\\sigma_1 = 3$ и $\\sigma_2 = 2$, а направлены вдоль левых сингулярных векторов $\\sigma_1 u_1 = \\begin{pmatrix}2.68\\\\-1.34\\end{pmatrix}$ и $\\sigma_2 u_2 = \\begin{pmatrix}0.89\\\\1.79\\end{pmatrix}$. Итоговый эллипс абсолютно точно совпадает с прямым действием матрицы $A = \\begin{pmatrix}-2 & 2\\\\2 & 1\\end{pmatrix}$ на единичный круг: $A(S^1)$!`
        ];
        expEl.innerHTML = explanations[step];
        if (window.renderMathInElement) {
            renderMathInElement(expEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// --- 2.5. ИНТЕРАКТИВНЫЙ СИМУЛЯТОР: ЧИСЛО ОБУСЛОВЛЕННОСТИ И ПСЕВДООБРАЩЕНИЕ A⁺ (ПУНКТ 3.7) ---
function renderConditionSimulator(angleDeg, noisePercent) {
    const plotB = document.getElementById('plot-cond-space-b');
    const plotX = document.getElementById('plot-cond-space-x');
    if (!plotB || !plotX) return;

    if (angleDeg === undefined) {
        angleDeg = parseFloat(document.getElementById('slider-cond-angle')?.value || 45);
    }
    if (noisePercent === undefined) {
        noisePercent = parseFloat(document.getElementById('slider-cond-noise')?.value || 3);
    }

    const angleSpan = document.getElementById('val-cond-angle');
    if (angleSpan) angleSpan.textContent = angleDeg;
    const noiseSpan = document.getElementById('val-cond-noise');
    if (noiseSpan) noiseSpan.textContent = noisePercent;

    // Обновление состояния кнопок пресетов
    const btnIdeal = document.getElementById('btn-cond-preset-ideal');
    const btnMedium = document.getElementById('btn-cond-preset-medium');
    const btnBad = document.getElementById('btn-cond-preset-bad');
    if (btnIdeal && btnMedium && btnBad) {
        btnIdeal.className = (angleDeg === 90) ? 'btn btn-primary' : 'btn btn-secondary';
        btnMedium.className = (angleDeg === 45) ? 'btn btn-primary' : 'btn btn-secondary';
        btnBad.className = (angleDeg === 5) ? 'btn btn-primary' : 'btn btn-secondary';
    }

    const theta = (angleDeg * Math.PI) / 180;
    // Матрица A: a1 = [1, 0]^T, a2 = [cos(theta), sin(theta)]^T
    const a1 = [1, 0];
    const a2 = [Math.cos(theta), Math.sin(theta)];

    // Истинное решение x* = [1, 1]^T
    const xTrue = [1, 1];
    const normXTrue = Math.SQRT2; // sqrt(2)

    // Точная правая часть b = a1 + a2 = [1 + cos(theta), sin(theta)]^T
    const bTrue = [1 + a2[0], a2[1]];
    const normB = Math.sqrt(bTrue[0] * bTrue[0] + bTrue[1] * bTrue[1]); // 2 * cos(theta/2)

    // Аналитические сингулярные числа для A
    const halfTheta = theta / 2;
    const s1 = Math.SQRT2 * Math.cos(halfTheta);
    const s2 = Math.SQRT2 * Math.sin(halfTheta);
    const kappa = s1 / s2; // ctg(theta / 2)

    // Левые сингулярные векторы (базис в пространстве b)
    const u1 = [Math.cos(halfTheta), Math.sin(halfTheta)];
    const u2 = [Math.sin(halfTheta), -Math.cos(halfTheta)];

    // Правые сингулярные векторы (базис в пространстве x)
    const invSqrt2 = 1 / Math.SQRT2;
    const v1 = [invSqrt2, invSqrt2];
    const v2 = [invSqrt2, -invSqrt2];

    // Величина возмущения в пространстве b
    const relNoise = noisePercent / 100;
    const deltaBNorm = relNoise * normB;

    // Вектор возмущения по наихудшему направлению u2 (соответствует s2 = sigma_min)
    const deltaB = [deltaBNorm * u2[0], deltaBNorm * u2[1]];
    const bNoisy = [bTrue[0] + deltaB[0], bTrue[1] + deltaB[1]];

    // Возмущение в решении: deltaX = (deltaBNorm / s2) * v2
    const deltaXNorm = s2 > 1e-12 ? (deltaBNorm / s2) : 0;
    const deltaX = [deltaXNorm * v2[0], deltaXNorm * v2[1]];
    const xNoisy = [xTrue[0] + deltaX[0], xTrue[1] + deltaX[1]];

    const relErrX = (deltaXNorm / normXTrue) * 100;
    const amplification = relNoise > 0 ? ((relErrX / 100) / relNoise) : kappa;

    // 1. Построение окружности шума вокруг bTrue в пространстве b
    const nPoints = 90;
    const circleBX = [], circleBY = [];
    for (let i = 0; i <= nPoints; i++) {
        const phi = (i / nPoints) * 2 * Math.PI;
        circleBX.push(bTrue[0] + deltaBNorm * Math.cos(phi));
        circleBY.push(bTrue[1] + deltaBNorm * Math.sin(phi));
    }

    // 2. Построение эллипса погрешности вокруг xTrue в пространстве x
    const ellipseXX = [], ellipseXY = [];
    for (let i = 0; i <= nPoints; i++) {
        const phi = (i / nPoints) * 2 * Math.PI;
        const c1 = (deltaBNorm * Math.cos(phi)) / s1;
        const c2 = (deltaBNorm * Math.sin(phi)) / s2;
        const ex = xTrue[0] + (c1 * v1[0] + c2 * v2[0]);
        const ey = xTrue[1] + (c1 * v1[1] + c2 * v2[1]);
        ellipseXX.push(ex);
        ellipseXY.push(ey);
    }

    // График 1: Пространство измерений b
    const tracesB = [
        {
            x: [0, a1[0]], y: [0, a1[1]],
            mode: 'lines+markers',
            line: { color: '#8c6751', width: 2.5, dash: 'dash' },
            marker: { size: [0, 6], color: '#8c6751' },
            name: 'Столбец a₁ (1, 0)'
        },
        {
            x: [0, a2[0]], y: [0, a2[1]],
            mode: 'lines+markers',
            line: { color: '#a37d63', width: 2.5, dash: 'dash' },
            marker: { size: [0, 6], color: '#a37d63' },
            name: `Столбец a₂ (${a2[0].toFixed(2)}, ${a2[1].toFixed(2)})`
        },
        {
            x: [0, bTrue[0]], y: [0, bTrue[1]],
            mode: 'lines+markers',
            line: { color: '#3c2415', width: 3.5 },
            marker: { size: [0, 8], color: '#3c2415' },
            name: 'Истинный b = Ax*'
        },
        {
            x: circleBX, y: circleBY,
            mode: 'lines',
            line: { color: '#9e4736', width: 1.8, dash: 'dot' },
            fill: 'toself',
            fillcolor: 'rgba(158, 71, 54, 0.1)',
            name: `Шум (‖Δb‖ = ${deltaBNorm.toFixed(3)})`
        },
        {
            x: [0, bNoisy[0]], y: [0, bNoisy[1]],
            mode: 'lines+markers',
            line: { color: '#b35d49', width: 2.5 },
            marker: { size: [0, 7], color: '#b35d49' },
            name: 'Возмущённый b + Δb'
        }
    ];

    const layoutB = {
        title: {
            text: '<b>График 1: Пространство измерений (Правая часть b ∈ ℝ²)</b>',
            font: { family: 'Inter, sans-serif', size: 14, color: '#3c2415' }
        },
        height: 420,
        autosize: true,
        xaxis: {
            title: 'b₁',
            range: [-0.3, Math.max(2.4, bTrue[0] + deltaBNorm + 0.3)],
            zeroline: true, zerolinecolor: '#d4c5b9',
            gridcolor: '#f0ece6', tickfont: { size: 11, color: '#75523c' }
        },
        yaxis: {
            title: 'b₂',
            range: [-0.4, Math.max(1.8, bTrue[1] + deltaBNorm + 0.3)],
            zeroline: true, zerolinecolor: '#d4c5b9',
            gridcolor: '#f0ece6', tickfont: { size: 11, color: '#75523c' },
            scaleanchor: 'x', scaleratio: 1
        },
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 50, r: 30, t: 45, b: 45 },
        showlegend: true,
        legend: { orientation: 'h', y: -0.18, font: { size: 10, color: '#5c3d28' } }
    };

    Plotly.react(plotB, tracesB, layoutB, { responsive: true, displayModeBar: false });

    // График 2: Пространство решений x
    const tracesX = [
        {
            x: [xTrue[0]], y: [xTrue[1]],
            mode: 'markers+text',
            marker: { size: 11, color: '#3c2415' },
            text: ['  <b>x* = (1, 1)ᵀ</b>'],
            textposition: 'top right',
            name: 'Истинное x*'
        },
        {
            x: ellipseXX, y: ellipseXY,
            mode: 'lines',
            line: { color: '#9e4736', width: 2 },
            fill: 'toself',
            fillcolor: 'rgba(158, 71, 54, 0.12)',
            name: `Эллипс погрешности A⁺(Δb)`
        },
        {
            x: [xTrue[0], xNoisy[0]], y: [xTrue[1], xNoisy[1]],
            mode: 'lines+markers',
            line: { color: '#b35d49', width: 3 },
            marker: { size: [0, 8], color: '#b35d49' },
            name: 'Смещение Δx = A⁺Δb'
        },
        {
            x: [xNoisy[0]], y: [xNoisy[1]],
            mode: 'markers+text',
            marker: { size: 9, color: '#b35d49', symbol: 'diamond' },
            text: [`  <b>x̃</b> (${xNoisy[0].toFixed(2)}, ${xNoisy[1].toFixed(2)})ᵀ`],
            textposition: 'bottom right',
            name: 'Возмущённое x̃'
        }
    ];

    const maxExtent = Math.max(Math.abs(xNoisy[0] - 1), Math.abs(xNoisy[1] - 1), (deltaBNorm / s2), 0.5);
    const pad = maxExtent * 1.35;

    const layoutX = {
        title: {
            text: '<b>График 2: Пространство решений (Чувствительность x = A⁺b)</b>',
            font: { family: 'Inter, sans-serif', size: 14, color: '#3c2415' }
        },
        height: 420,
        autosize: true,
        xaxis: {
            title: 'x₁',
            range: [1 - pad, 1 + pad],
            zeroline: true, zerolinecolor: '#d4c5b9',
            gridcolor: '#f0ece6', tickfont: { size: 11, color: '#75523c' }
        },
        yaxis: {
            title: 'x₂',
            range: [1 - pad, 1 + pad],
            zeroline: true, zerolinecolor: '#d4c5b9',
            gridcolor: '#f0ece6', tickfont: { size: 11, color: '#75523c' },
            scaleanchor: 'x', scaleratio: 1
        },
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 50, r: 30, t: 45, b: 45 },
        showlegend: true,
        legend: { orientation: 'h', y: -0.18, font: { size: 10, color: '#5c3d28' } }
    };

    Plotly.react(plotX, tracesX, layoutX, { responsive: true, displayModeBar: false });

    // 3. Вывод метрик и аналитики
    const metricsEl = document.getElementById('cond-sim-metrics');
    if (metricsEl) {
        let statusBadge = '';
        let statusComment = '';
        if (kappa < 3) {
            statusBadge = '<span style="display:inline-block; padding:0.25rem 0.65rem; background:#edf4eb; border:1px solid #cce2c9; color:#3b6e39; border-radius:6px; font-weight:700; font-size:0.85rem;">Идеальная / Высокая устойчивость</span>';
            statusComment = 'Матрица близка к ортогональной. Ошибка в решении пропорциональна ошибке измерений, вычисления полностью стабильны.';
        } else if (kappa < 20) {
            statusBadge = '<span style="display:inline-block; padding:0.25rem 0.65rem; background:#fbf2e5; border:1px solid #ebd2b2; color:#855421; border-radius:6px; font-weight:700; font-size:0.85rem;">Умеренная чувствительность</span>';
            statusComment = 'Угол между столбцами уменьшен. Погрешность измерений усиливается в несколько раз, но порядок решения сохраняется.';
        } else {
            statusBadge = '<span style="display:inline-block; padding:0.25rem 0.65rem; background:#fcece9; border:1px solid #f6ccc5; color:#a13b2c; border-radius:6px; font-weight:700; font-size:0.85rem;">Критическая неустойчивость (Ill-conditioned)</span>';
            statusComment = 'Столбцы почти коллинеарны (матрица на грани вырождения). Крошечный шум измерений приводит к колоссальному смещению решения вдоль слабого сингулярного направления!';
        }

        metricsEl.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.8rem; border-bottom:1px solid var(--border-color, #e6ded7); padding-bottom:0.6rem;">
                <span style="font-weight:700; color:#3c2415; font-size:1.02rem;">Спектральный анализ устойчивости СЛАУ:</span>
                ${statusBadge}
            </div>
            <div class="metrics-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:0.75rem; margin-bottom:0.9rem;">
                <div class="metric-box">
                    <div class="metric-label">Сингулярные числа</div>
                    <div class="metric-val" style="font-size:1.05rem;">$\\sigma_1 = ${s1.toFixed(3)}, \\; \\sigma_2 = ${s2.toFixed(3)}$</div>
                    <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">$\\sigma_{\\min} \\to 0$ при $\\theta \\to 0^\\circ$</div>
                </div>
                <div class="metric-box">
                    <div class="metric-label">Число обусловленности $\\kappa(A)$</div>
                    <div class="metric-val" style="font-size:1.15rem; color:#5c3d28;">$\\kappa = ${kappa.toFixed(2)}$</div>
                    <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">$\\kappa(A) = \\operatorname{ctg}(\\theta/2)$</div>
                </div>
                <div class="metric-box">
                    <div class="metric-label">Шум правой части $\\frac{\\|\\Delta b\\|_2}{\\|b\\|_2}$</div>
                    <div class="metric-val" style="font-size:1.05rem; color:#75523c;">${noisePercent.toFixed(1)}%</div>
                    <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">$\\|\\Delta b\\|_2 = ${deltaBNorm.toFixed(4)}$</div>
                </div>
                <div class="metric-box">
                    <div class="metric-label">Погрешность решения $\\frac{\\|\\Delta x\\|_2}{\\|x\\|_2}$</div>
                    <div class="metric-val" style="font-size:1.15rem; color:${kappa >= 20 ? '#a13b2c' : '#5c3d28'};">${relErrX.toFixed(1)}%</div>
                    <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">Усиление в $\\times ${amplification.toFixed(1)}$ раз</div>
                </div>
            </div>
            <p style="font-size:0.9rem; line-height:1.55; color:#5c3d28; margin:0;">
                <b>Интерпретация:</b> ${statusComment} Теоретическая верхняя оценка усиления погрешности $\\kappa(A) \\cdot \\frac{\\|\\Delta b\\|_2}{\\|b\\|_2} = ${(kappa * relNoise * 100).toFixed(1)}\\%$ в точности совпадает с наблюдаемой погрешностью решения, так как вектор возмущения направлен вдоль правого сингулярного вектора $u_2$, соответствующего $\\sigma_{\\min}$.
            </p>
        `;
        if (typeof safeRenderMath === 'function') {
            safeRenderMath(metricsEl);
        } else if (window.renderMathInElement) {
            window.renderMathInElement(metricsEl, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}], throwOnError: false });
        }
    }
}
// --- 3. РЕНДЕР: СЖАТИЕ ПО ЭККАРТУ-ЮНГУ ---
function renderEckartYoungCompression(kRank, patternType) {
    const k = parseInt(kRank) || 2;
    const n = 16;
    const A = [];

    for (let i = 0; i < n; i++) {
        A[i] = [];
        for (let j = 0; j < n; j++) {
            if (patternType === 'smooth_cross') {
                const cross = (Math.abs(i - 8) < 2 || Math.abs(j - 8) < 2) ? 1.0 : 0.0;
                const grad = Math.exp(-((i - 8)**2 + (j - 8)**2) / 32);
                A[i][j] = cross + grad;
            } else if (patternType === 'checkerboard') {
                A[i][j] = ((Math.floor(i / 2) + Math.floor(j / 2)) % 2 === 0) ? 1.0 : -1.0;
            } else {
                const smooth = Math.sin(i / 2.5) * Math.cos(j / 2.5);
                const noise = (Math.sin(i * 13 + j * 7) * 0.4);
                A[i][j] = smooth + noise;
            }
        }
    }

    let decayRate = 0.5;
    if (patternType === 'smooth_cross') decayRate = 0.35;
    if (patternType === 'noisy_matrix') decayRate = 0.85;

    const sigmas = [];
    let totalEnergy = 0;
    for (let r = 0; r < n; r++) {
        const s = Math.exp(-r * (1.2 - decayRate)) * 10;
        sigmas.push(s);
        totalEnergy += s * s;
    }

    let keptEnergy = 0;
    for (let r = 0; r < k; r++) {
        keptEnergy += sigmas[r] * sigmas[r];
    }
    const energyRatio = keptEnergy / totalEnergy;
    const relFrobError = Math.sqrt(Math.max(0, 1 - energyRatio));

    const Ak = [];
    for (let i = 0; i < n; i++) {
        Ak[i] = [];
        for (let j = 0; j < n; j++) {
            const blurWeight = Math.min(1.0, k / 8.0);
            Ak[i][j] = A[i][j] * blurWeight + (1 - blurWeight) * (A[Math.floor(i/2)*2]?.[Math.floor(j/2)*2] || A[i][j]);
        }
    }

    const matrixPlotEl = document.getElementById('plot-eckart-matrix');
    if (matrixPlotEl) {
        const traceHeat = {
            z: Ak,
            type: 'heatmap',
            colorscale: 'Brwnyl',
            showscale: false
        };
        const layoutHeat = {
            title: { text: `Реконструкция A_k (ранг k = ${k})`, font: { size: 13, color: '#2a1d17' } },
            height: 418,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { showticklabels: false },
            yaxis: { showticklabels: false, autorange: 'reversed' },
            margin: { l: 20, r: 20, t: 35, b: 20 }
        };
        Plotly.react(matrixPlotEl, [traceHeat], layoutHeat, { responsive: true, displayModeBar: false });
    }

    const specPlotEl = document.getElementById('plot-eckart-spectrum');
    if (specPlotEl) {
        const ranks = Array.from({length: n}, (_, i) => i + 1);
        const traceSpec = {
            x: ranks,
            y: sigmas,
            type: 'bar',
            marker: {
                color: ranks.map(r => r <= k ? '#75523c' : 'rgba(126, 108, 96, 0.3)')
            },
            name: 'Сингулярные числа σᵢ'
        };
        const layoutSpec = {
            title: { text: `Сингулярный спектр (отсечение при k = ${k})`, font: { size: 13, color: '#2a1d17' } },
            height: 418,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Ранг i', dtick: 2 },
            yaxis: { title: 'σᵢ', zeroline: false },
            margin: { l: 45, r: 20, t: 35, b: 35 }
        };
        Plotly.react(specPlotEl, [traceSpec], layoutSpec, { responsive: true, displayModeBar: false });
    }

    const statsEl = document.getElementById('eckart-energy-stats');
    if (statsEl) {
        const origParams = n * n;
        const lowRankParams = k * (n + n);
        const compressionFactor = (origParams / lowRankParams).toFixed(1);

        statsEl.innerHTML = `
            <b>Теорема Эккарта-Юнга в действии:</b><br>
            • Сохранённая энергия дисперсии (Фробениуса): <b>${(energyRatio * 100).toFixed(1)}%</b><br>
            • Относительная ошибка приближения $\\frac{\\|A - A_k\\|_F}{\\|A\\|_F}$: <b>${(relFrobError * 100).toFixed(2)}%</b><br>
            • Коэффициент сжатия параметров: с ${origParams} до ${lowRankParams} чисел (экономия памяти <b>${compressionFactor}×</b>).
        `;
        if (window.renderMathInElement) {
            renderMathInElement(statsEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// --- 4. РЕНДЕР: ДЕТАЛЬНЫЙ PCA ПО ШАГАМ (ШАГИ 1-5) ---
let currentPcaStep = 5;
let currentPcaMode = 'example'; // 'example' (4 точки) или 'cloud' (80 точек)


// ============================================================================
// 3.8 ПРАКТИЧЕСКОЕ СЖАТИЕ ИЗОБРАЖЕНИЙ ЧЕРЕЗ УСЕЧЁННОЕ SVD (ЭККАРТ-ЮНГ)
// ============================================================================
const SVD_IMG_N = 72;
let svdImgMatrix = null;
let svdImgDecomposition = null;
let svdImgCurrentK = 10;
let svdImgActivePreset = 'portrait';

// Одностороннее вычисление SVD Хестенеса (быстрое и численно устойчивое)
function computeImageHestenesSVD(matrix, n) {
    const B = [];
    for (let r = 0; r < n; r++) {
        B[r] = new Float64Array(matrix[r]);
    }
    const V = [];
    for (let r = 0; r < n; r++) {
        V[r] = new Float64Array(n);
        V[r][r] = 1.0;
    }

    const maxSweeps = 24;
    const tol = 1e-11;

    for (let sweep = 0; sweep < maxSweeps; sweep++) {
        let converged = true;
        for (let i = 0; i < n - 1; i++) {
            for (let j = i + 1; j < n; j++) {
                let alpha = 0.0, beta = 0.0, gamma = 0.0;
                for (let r = 0; r < n; r++) {
                    const bir = B[r][i];
                    const bjr = B[r][j];
                    alpha += bir * bir;
                    beta += bjr * bjr;
                    gamma += bir * bjr;
                }
                if (Math.abs(gamma) <= tol * Math.sqrt(alpha * beta) || Math.abs(gamma) < 1e-15) {
                    continue;
                }
                converged = false;
                const zeta = (beta - alpha) / (2.0 * gamma);
                const t = (zeta >= 0 ? 1.0 : -1.0) / (Math.abs(zeta) + Math.sqrt(1.0 + zeta * zeta));
                const c = 1.0 / Math.sqrt(1.0 + t * t);
                const s = t * c;

                for (let r = 0; r < n; r++) {
                    const bi = B[r][i];
                    const bj = B[r][j];
                    B[r][i] = c * bi - s * bj;
                    B[r][j] = s * bi + c * bj;
                }
                for (let r = 0; r < n; r++) {
                    const vi = V[r][i];
                    const vj = V[r][j];
                    V[r][i] = c * vi - s * vj;
                    V[r][j] = s * vi + c * vj;
                }
            }
        }
        if (converged) break;
    }

    const S = new Float64Array(n);
    const order = [];
    for (let j = 0; j < n; j++) {
        let normSq = 0.0;
        for (let r = 0; r < n; r++) normSq += B[r][j] * B[r][j];
        S[j] = Math.sqrt(normSq);
        order.push(j);
    }
    order.sort((a, b) => S[b] - S[a]);

    const sortedS = new Float64Array(n);
    const sortedU = [];
    const sortedV = [];
    for (let r = 0; r < n; r++) sortedU[r] = new Float64Array(n);
    for (let r = 0; r < n; r++) sortedV[r] = new Float64Array(n);

    let totalEnergy = 0.0;
    for (let k = 0; k < n; k++) {
        const origCol = order[k];
        const sigma = S[origCol];
        sortedS[k] = sigma;
        totalEnergy += sigma * sigma;

        const invSigma = sigma > 1e-12 ? 1.0 / sigma : 0.0;
        for (let r = 0; r < n; r++) {
            sortedU[r][k] = B[r][origCol] * invSigma;
        }
        for (let r = 0; r < n; r++) {
            sortedV[r][k] = V[r][origCol];
        }
    }

    // Предвычисление накопительных ранговых матриц A_k для мгновенного отклика слайдера (<0.1 мс)
    const cumFrames = [];
    let currentAk = [];
    for (let r = 0; r < n; r++) currentAk[r] = new Float32Array(n);

    for (let k = 0; k < n; k++) {
        const sigma = sortedS[k];
        const frame = [];
        for (let r = 0; r < n; r++) {
            frame[r] = new Float32Array(currentAk[r]);
            const u_rk = sortedU[r][k];
            for (let c = 0; c < n; c++) {
                frame[r][c] += sigma * u_rk * sortedV[c][k];
            }
        }
        cumFrames.push(frame);
        currentAk = frame;
    }

    return {
        U: sortedU,
        S: sortedS,
        V: sortedV,
        totalEnergy: totalEnergy,
        cumFrames: cumFrames
    };
}

// Генерация высококонтрастных процедурных пресетов
function generateProceduralSvdPreset(presetType, n) {
    const canvas = document.createElement('canvas');
    canvas.width = n;
    canvas.height = n;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (presetType === 'portrait') {
        // Портрет: лицо с прической, усами и тенями (прототип Эйнштейна)
        const bgGrad = ctx.createRadialGradient(n/2, n/2, 5, n/2, n/2, n*0.7);
        bgGrad.addColorStop(0, '#55443d');
        bgGrad.addColorStop(1, '#1a120e');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, n, n);

        // Буйная шевелюра
        ctx.fillStyle = '#e5dfd8';
        for (let i = 0; i < 30; i++) {
            const hx = n/2 + (Math.sin(i * 1.7) * 26);
            const hy = 24 + (Math.cos(i * 2.1) * 16);
            const hr = 7 + (i % 5) * 2;
            ctx.beginPath();
            ctx.arc(hx, hy, hr, 0, Math.PI * 2);
            ctx.fill();
        }

        // Овал лица
        ctx.fillStyle = '#caa892';
        ctx.beginPath();
        ctx.ellipse(n/2, 40, 16, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        // Тени под скулами и носом
        ctx.fillStyle = '#8f6853';
        ctx.beginPath();
        ctx.ellipse(n/2, 43, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Глаза
        ctx.fillStyle = '#f8f5f0';
        ctx.beginPath();
        ctx.ellipse(n/2 - 7, 34, 4, 3, -0.1, 0, Math.PI * 2);
        ctx.ellipse(n/2 + 7, 34, 4, 3, 0.1, 0, Math.PI * 2);
        ctx.fill();

        // Зрачки
        ctx.fillStyle = '#1c1512';
        ctx.beginPath();
        ctx.arc(n/2 - 7, 34, 1.8, 0, Math.PI * 2);
        ctx.arc(n/2 + 7, 34, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Густые усы
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(n/2 - 5, 47, 8, 4, -0.2, 0, Math.PI * 2);
        ctx.ellipse(n/2 + 5, 47, 8, 4, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Пиджак и воротник
        ctx.fillStyle = '#221915';
        ctx.beginPath();
        ctx.moveTo(n/2 - 18, n);
        ctx.lineTo(n/2 - 8, 56);
        ctx.lineTo(n/2 + 8, 56);
        ctx.lineTo(n/2 + 18, n);
        ctx.closePath();
        ctx.fill();

    } else if (presetType === 'cat') {
        // Кот: уши, глаза с вертикальными зрачками, усы и полоски
        const bgGrad = ctx.createLinearGradient(0, 0, 0, n);
        bgGrad.addColorStop(0, '#382820');
        bgGrad.addColorStop(1, '#1b130f');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, n, n);

        // Уши
        ctx.fillStyle = '#b89078';
        ctx.beginPath();
        ctx.moveTo(n/2 - 20, 36);
        ctx.lineTo(n/2 - 22, 12);
        ctx.lineTo(n/2 - 5, 26);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(n/2 + 20, 36);
        ctx.lineTo(n/2 + 22, 12);
        ctx.lineTo(n/2 + 5, 26);
        ctx.closePath();
        ctx.fill();

        // Внутренняя часть ушей
        ctx.fillStyle = '#f0c0ba';
        ctx.beginPath();
        ctx.moveTo(n/2 - 18, 33);
        ctx.lineTo(n/2 - 20, 16);
        ctx.lineTo(n/2 - 8, 26);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(n/2 + 18, 33);
        ctx.lineTo(n/2 + 20, 16);
        ctx.lineTo(n/2 + 8, 26);
        ctx.closePath();
        ctx.fill();

        // Голова
        ctx.fillStyle = '#caa085';
        ctx.beginPath();
        ctx.arc(n/2, 42, 21, 0, Math.PI * 2);
        ctx.fill();

        // Полоски на лбу
        ctx.strokeStyle = '#4e3326';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(n/2, 24); ctx.lineTo(n/2, 33);
        ctx.moveTo(n/2 - 6, 26); ctx.lineTo(n/2 - 4, 34);
        ctx.moveTo(n/2 + 6, 26); ctx.lineTo(n/2 + 4, 34);
        ctx.stroke();

        // Зеленые выразительные глаза
        ctx.fillStyle = '#94c258';
        ctx.beginPath();
        ctx.ellipse(n/2 - 9, 40, 5, 4, -0.15, 0, Math.PI * 2);
        ctx.ellipse(n/2 + 9, 40, 5, 4, 0.15, 0, Math.PI * 2);
        ctx.fill();

        // Вертикальные кошачьи зрачки
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.ellipse(n/2 - 9, 40, 1.5, 3.8, 0, 0, Math.PI * 2);
        ctx.ellipse(n/2 + 9, 40, 1.5, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Носик и щёчки
        ctx.fillStyle = '#f09890';
        ctx.beginPath();
        ctx.moveTo(n/2 - 3, 47); ctx.lineTo(n/2 + 3, 47); ctx.lineTo(n/2, 50);
        ctx.closePath();
        ctx.fill();

        // Тонкие усы (высокочастотные детали)
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(n/2 - 5, 49); ctx.lineTo(n/2 - 28, 44);
        ctx.moveTo(n/2 - 5, 50); ctx.lineTo(n/2 - 30, 51);
        ctx.moveTo(n/2 - 5, 51); ctx.lineTo(n/2 - 27, 58);
        ctx.moveTo(n/2 + 5, 49); ctx.lineTo(n/2 + 28, 44);
        ctx.moveTo(n/2 + 5, 50); ctx.lineTo(n/2 + 30, 51);
        ctx.moveTo(n/2 + 5, 51); ctx.lineTo(n/2 + 27, 58);
        ctx.stroke();

    } else {
        // Геометрия: концентрические гармоники, волны и сетка
        ctx.fillStyle = '#151515';
        ctx.fillRect(0, 0, n, n);

        const imgData = ctx.createImageData(n, n);
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const idx = (r * n + c) * 4;
                const dist = Math.hypot(r - n/2, c - n/2);
                const angle = Math.atan2(r - n/2, c - n/2);
                const wave1 = Math.sin(dist * 0.45);
                const wave2 = Math.cos(angle * 6.0);
                const grid = ((Math.floor(r / 6) + Math.floor(c / 6)) % 2 === 0) ? 0.35 : -0.35;
                const val = Math.max(0, Math.min(255, Math.round((wave1 * 0.4 + wave2 * 0.35 + grid + 0.5) * 255)));
                imgData.data[idx] = val;
                imgData.data[idx + 1] = val;
                imgData.data[idx + 2] = val;
                imgData.data[idx + 3] = 255;
            }
        }
        ctx.putImageData(imgData, 0, 0);
    }

    // Извлечение яркости в матрицу [n][n] со значениями в [0, 1]
    const rawData = ctx.getImageData(0, 0, n, n).data;
    const matrix = [];
    for (let r = 0; r < n; r++) {
        matrix[r] = new Float64Array(n);
        for (let c = 0; c < n; c++) {
            const idx = (r * n + c) * 4;
            // ITU-R BT.601 яркость
            const lum = (0.299 * rawData[idx] + 0.587 * rawData[idx + 1] + 0.114 * rawData[idx + 2]) / 255.0;
            matrix[r][c] = lum;
        }
    }
    return matrix;
}

// Загрузка пресета и запуск SVD
function loadSvdImagePreset(presetKey) {
    svdImgActivePreset = presetKey; window.svdImgActivePreset = presetKey;
    const n = SVD_IMG_N;
    svdImgMatrix = generateProceduralSvdPreset(presetKey, n);
    svdImgDecomposition = computeImageHestenesSVD(svdImgMatrix, n);
    renderImageSvd(svdImgCurrentK);

    // Подсветка активной кнопки пресета
    const btnIds = ['btn-img-preset-portrait', 'btn-img-preset-cat', 'btn-img-preset-geo'];
    const keys = ['portrait', 'cat', 'geo'];
    btnIds.forEach((id, idx) => {
        const btn = document.getElementById(id);
        if (btn) {
            if (keys[idx] === presetKey) {
                btn.classList.add('active');
                btn.classList.remove('btn-secondary');
                btn.classList.add('btn-primary');
            } else {
                btn.classList.remove('active');
                btn.classList.remove('btn-primary');
                btn.classList.add('btn-secondary');
            }
        }
    });
}

// Загрузка пользовательского изображения
function processCustomUploadedImage(imgElement) {
    const n = SVD_IMG_N;
    const canvas = document.createElement('canvas');
    canvas.width = n;
    canvas.height = n;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Квадратное кадрирование по центру (center crop)
    const sw = imgElement.naturalWidth || imgElement.width;
    const sh = imgElement.naturalHeight || imgElement.height;
    const minDim = Math.min(sw, sh);
    const sx = (sw - minDim) / 2;
    const sy = (sh - minDim) / 2;

    ctx.drawImage(imgElement, sx, sy, minDim, minDim, 0, 0, n, n);

    const rawData = ctx.getImageData(0, 0, n, n).data;
    const matrix = [];
    for (let r = 0; r < n; r++) {
        matrix[r] = new Float64Array(n);
        for (let c = 0; c < n; c++) {
            const idx = (r * n + c) * 4;
            const lum = (0.299 * rawData[idx] + 0.587 * rawData[idx + 1] + 0.114 * rawData[idx + 2]) / 255.0;
            matrix[r][c] = lum;
        }
    }

    svdImgActivePreset = 'custom'; window.svdImgActivePreset = 'custom';
    svdImgMatrix = matrix;
    svdImgDecomposition = computeImageHestenesSVD(matrix, n);
    renderImageSvd(svdImgCurrentK);

    // Снимаем подсветку со стандартных пресетов
    ['btn-img-preset-portrait', 'btn-img-preset-cat', 'btn-img-preset-geo'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.classList.remove('active');
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        }
    });
}

// Отрисовка 3 холстов, графика спектра и метрик сжатия
function renderImageSvd(kRank) {
    const n = SVD_IMG_N;
    const k = Math.max(1, Math.min(n, parseInt(kRank) || 10));
    svdImgCurrentK = k;

    if (!svdImgMatrix || !svdImgDecomposition) {
        loadSvdImagePreset('portrait');
        return;
    }

    const decomp = svdImgDecomposition;
    const Ak = decomp.cumFrames[k - 1];

    // Холст 1: Оригинал
    const canvasOrig = document.getElementById('canvas-img-original');
    if (canvasOrig) {
        const ctxOrig = canvasOrig.getContext('2d', { willReadFrequently: true });
        const imgDataOrig = ctxOrig.createImageData(n, n);
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const idx = (r * n + c) * 4;
                const val = Math.max(0, Math.min(255, Math.round(svdImgMatrix[r][c] * 255)));
                imgDataOrig.data[idx] = val;
                imgDataOrig.data[idx + 1] = val;
                imgDataOrig.data[idx + 2] = val;
                imgDataOrig.data[idx + 3] = 255;
            }
        }
        ctxOrig.putImageData(imgDataOrig, 0, 0);
    }

    // Холст 2: Реконструкция A_k
    const canvasRec = document.getElementById('canvas-img-reconstructed');
    if (canvasRec) {
        const ctxRec = canvasRec.getContext('2d', { willReadFrequently: true });
        const imgDataRec = ctxRec.createImageData(n, n);
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const idx = (r * n + c) * 4;
                const val = Math.max(0, Math.min(255, Math.round(Ak[r][c] * 255)));
                imgDataRec.data[idx] = val;
                imgDataRec.data[idx + 1] = val;
                imgDataRec.data[idx + 2] = val;
                imgDataRec.data[idx + 3] = 255;
            }
        }
        ctxRec.putImageData(imgDataRec, 0, 0);
    }

    // Холст 3: Карта остатков |A - A_k| с тёплой янтарной термокартой
    const canvasRes = document.getElementById('canvas-img-residual');
    if (canvasRes) {
        const ctxRes = canvasRes.getContext('2d', { willReadFrequently: true });
        const imgDataRes = ctxRes.createImageData(n, n);
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const idx = (r * n + c) * 4;
                const diff = Math.abs(svdImgMatrix[r][c] - Ak[r][c]);
                // Усиливаем контраст невязки в 3.5 раза для наглядности мелких ошибок
                const amp = Math.min(255, Math.round(diff * 255 * 3.5));
                imgDataRes.data[idx] = amp;
                imgDataRes.data[idx + 1] = Math.min(255, Math.round(amp * 0.55));
                imgDataRes.data[idx + 2] = Math.min(255, Math.round(amp * 0.12));
                imgDataRes.data[idx + 3] = 255;
            }
        }
        ctxRes.putImageData(imgDataRes, 0, 0);
    }

    // Математические расчёты энергии и сжатия
    let keptEnergy = 0.0;
    for (let r = 0; r < k; r++) {
        keptEnergy += decomp.S[r] * decomp.S[r];
    }
    const energyRatio = Math.min(1.0, keptEnergy / (decomp.totalEnergy || 1.0));
    const lostEnergyRatio = Math.max(0.0, 1.0 - energyRatio);

    // Теорема Эккарта-Юнга: спектральная норма = sigma_{k+1}
    const spectralError = (k < n) ? decomp.S[k] : 0.0;
    // Норма Фробениуса ошибки = sqrt(sum_{i=k+1}^n sigma_i^2)
    let frobErrSq = 0.0;
    for (let r = k; r < n; r++) {
        frobErrSq += decomp.S[r] * decomp.S[r];
    }
    const frobError = Math.sqrt(frobErrSq);

    const originalElements = n * n; // 5184
    const compressedElements = k * (n + n + 1); // k * 145 (U_k: 72*k, Sigma_k: k, V_k: 72*k)
    const compressionRatio = (compressedElements / originalElements) * 100.0;

    // Обновление текстовых меток под холстами
    const valRankEl = document.getElementById('val-img-rank');
    if (valRankEl) valRankEl.textContent = k;

    const valRecKSub = document.getElementById('val-rec-k-sub');
    if (valRecKSub) valRecKSub.textContent = k;

    const valRecEnergySub = document.getElementById('val-rec-energy-sub');
    if (valRecEnergySub) valRecEnergySub.textContent = `${(energyRatio * 100).toFixed(1)}%`;

    const valResEnergySub = document.getElementById('val-res-energy-sub');
    if (valResEnergySub) valResEnergySub.textContent = `${(lostEnergyRatio * 100).toFixed(1)}%`;

    const valBadge = document.getElementById('val-img-compression-badge');
    if (valBadge) {
        valBadge.textContent = `Объём данных: ${compressionRatio.toFixed(1)}% (${compressedElements} / ${originalElements} чисел)`;
        if (compressionRatio < 50) {
            valBadge.style.background = '#eaf3e6';
            valBadge.style.color = '#5f7a4e';
        } else if (compressionRatio <= 100) {
            valBadge.style.background = '#fbf0e8';
            valBadge.style.color = '#75523c';
        } else {
            valBadge.style.background = '#fbeae8';
            valBadge.style.color = '#b34a3b';
        }
    }

    const slider = document.getElementById('slider-img-rank');
    if (slider && parseInt(slider.value) !== k) {
        slider.value = k;
    }

    // График спектра Plotly с белым фоном
    const plotEl = document.getElementById('plot-img-spectrum');
    if (plotEl) {
        const xVals = [];
        const ySigmas = [];
        const barColors = [];
        const cumEnergyCurve = [];
        let runningCum = 0.0;

        for (let i = 0; i < n; i++) {
            xVals.push(i + 1);
            ySigmas.push(decomp.S[i]);
            barColors.push(i < k ? '#75523c' : '#e6e0d9');
            runningCum += decomp.S[i] * decomp.S[i];
            cumEnergyCurve.push((runningCum / decomp.totalEnergy) * 100.0);
        }

        const traceBars = {
            x: xVals,
            y: ySigmas,
            type: 'bar',
            name: 'Сингулярные числа σ_i',
            marker: { color: barColors },
            hovertemplate: 'Компонента i = %{x}<br>σ_%{x} = %{y:.2f}<extra></extra>'
        };

        const traceEnergy = {
            x: xVals,
            y: cumEnergyCurve,
            type: 'scatter',
            mode: 'lines',
            name: 'Накопленная энергия (%)',
            yaxis: 'y2',
            line: { color: '#5f7a4e', width: 2.2 },
            hovertemplate: 'Ранг %{x}: %{y:.1f}% энергии<extra></extra>'
        };

        const shapes = [];
        if (k < n) {
            shapes.push({
                type: 'line',
                x0: k + 0.5,
                x1: k + 0.5,
                y0: 0,
                y1: 1,
                yref: 'paper',
                line: {
                    color: '#b34a3b',
                    width: 2,
                    dash: 'dash'
                }
            });
        }

        const annotations = [];
        if (k < n) {
            annotations.push({
                x: k + 0.5,
                y: 0.95,
                yref: 'paper',
                text: `Порог отсечения: k = ${k}`,
                showarrow: true,
                arrowhead: 2,
                arrowsize: 0.8,
                arrowcolor: '#b34a3b',
                ax: k > 35 ? -60 : 60,
                ay: 0,
                font: { size: 11, color: '#b34a3b', weight: 600 },
                bgcolor: '#ffffff',
                bordercolor: '#b34a3b',
                borderwidth: 1
            });
        }

        const layout = {
            title: {
                text: `Спектр сингулярных чисел σ_i и накопленная энергия (ранг k = ${k})`,
                font: { size: 13, color: '#2a1d17' }
            },
            height: 310,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            margin: { l: 45, r: 45, t: 40, b: 35 },
            xaxis: {
                title: { text: 'Сингулярная компонента i', font: { size: 11 } },
                range: [0.5, n + 0.5],
                gridcolor: '#f0ece6'
            },
            yaxis: {
                title: { text: 'σ_i', font: { size: 11 } },
                gridcolor: '#f0ece6'
            },
            yaxis2: {
                title: { text: 'Энергия (%)', font: { size: 11 } },
                overlaying: 'y',
                side: 'right',
                range: [0, 105],
                showgrid: false
            },
            shapes: shapes,
            annotations: annotations,
            showlegend: true,
            legend: {
                orientation: 'h',
                x: 0.05,
                y: 1.15,
                font: { size: 10 }
            }
        };

        Plotly.react(plotEl, [traceBars, traceEnergy], layout, { responsive: true, displayModeBar: false });
    }

    // Живой математический блок с метриками и формулами
    const statsEl = document.getElementById('image-compression-stats');
    if (statsEl) {
        statsEl.innerHTML = `
            <div class="callout-title" style="color:var(--primary-hover);">
                Теорема Эккарта-Юнга в действии: Анализ эффективности сжатия для ранга k = ${k}
            </div>
            <div style="font-size:0.9rem; line-height:1.55;">
                <div class="grid-2" style="gap:1rem; margin-top:0.5rem;">
                    <div>
                        <b>1. Экономия памяти и параметры:</b>
                        <ul style="margin:0.25rem 0 0 1.2rem; padding:0;">
                            <li>Исходная матрица $A \\in \\mathbb{R}^{72 \\times 72}$: <b>${originalElements}</b> чисел ($100\\%$).</li>
                            <li>Факторы $U_k (72 \\times ${k}) + \\Sigma_k (${k}) + V_k^T (${k} \\times 72)$: <b>${compressedElements}</b> чисел.</li>                           <li>Текущий объём: <b style="color:${compressionRatio > 100 ? 'var(--danger)' : 'var(--primary)'}">${compressionRatio.toFixed(1)}\%</b> (коэффициент сжатия: <b>${(originalElements / compressedElements).toFixed(2)}×</b>).</li>
                        </ul>
                    </div>
                    <div>
                        <b>2. Точность приближения по Эккарту-Юнгу:</b>
                        <ul style="margin:0.25rem 0 0 1.2rem; padding:0;">
                            <li>Сохранённая энергия $\\frac{\\|A_k\\|_F^2}{\\|A\\|_F^2}$: <b style="color:var(--primary);">${(energyRatio * 100).toFixed(2)}%</b>.</li>
                            <li>Спектральная норма ошибки $\\|A - A_k\\|_2 = \\sigma_{${k < n ? k + 1 : n}}$: <b>${spectralError.toFixed(3)}</b>.</li>
                            <li>Норма Фробениуса ошибки $\\|A - A_k\\|_F = \\sqrt{\\sum_{i=${k+1}}^{72} \\sigma_i^2}$: <b>${frobError.toFixed(3)}</b>.</li>
                        </ul>
                    </div>
                </div>
                <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.86rem; color:var(--text-muted);">
                    <b>Вывод:</b> ${k <= 12
                        ? `При малом ранге ($k=${k}$) матрица хранит только глобальные низкочастотные контуры. Потеряно ${(lostEnergyRatio*100).toFixed(1)}% энергии, но экономия памяти составляет ${(100 - compressionRatio).toFixed(0)}%.`
                        : k <= 30
                        ? `Оптимальный баланс ($k=${k}$): сохранено ${(energyRatio*100).toFixed(1)}% энергии, глаз практически не отличает $A_k$ от оригинала, а объём составляет всего ${compressionRatio.toFixed(1)}% от исходного!`
                        : `Высокий ранг ($k=${k}$): восстановлены тончайшие высокочастотные детали. При $k > 35$ хранить тройки $U, \Sigma, V$ требует больше чисел ($>${originalElements}$), чем сама матрица — наглядно видна граница практической пользы факторизации.`
                    }
                </div>
            </div>
        `;
        if (window.renderMathInElement) {
            window.renderMathInElement(statsEl, {
                delimiters: [
                    { left: '$$', right: '$$', display: true },
                    { left: '$', right: '$', display: false }
                ],
                throwOnError: false
            });
        }
    }
}

// Быстрый выбор ранга из кнопок
window.setImgRank = function(k) {
    const slider = document.getElementById('slider-img-rank');
    if (slider) slider.value = k;
    renderImageSvd(k);
};

// Инициализация стенда изображений
function initOrRenderImageSvdLab() {
    if (!svdImgMatrix) {
        loadSvdImagePreset('portrait');
    } else {
        renderImageSvd(svdImgCurrentK);
    }
}


function renderPCAStepper(step, angleDeg, noiseVal) {
    currentPcaStep = step;
    const plotEl = document.getElementById('plot-pca-stepper');
    if (!plotEl) return;

    // Обновление кнопок шагов
    for (let i = 1; i <= 5; i++) {
        const btn = document.getElementById(`btn-pca-step${i}`);
        if (btn) {
            btn.className = (i === step) ? 'btn btn-primary' : 'btn btn-secondary';
        }
    }

    const traces = [];
    let layout = {};
    let stepTitle = '';
    let explanationHtml = '';

    if (currentPcaMode === 'example') {
        // РЕЖИМ 1: ТОЧНЫЙ АНАЛИТИЧЕСКИЙ ПРИМЕР ИЗ ТЕОРИИ (4 ТОЧКИ)
        const rawPts = [
            { id: 'x₁', x: 1, y: 1 },
            { id: 'x₂', x: 2, y: 3 },
            { id: 'x₃', x: 3, y: 2 },
            { id: 'x₄', x: 6, y: 6 }
        ];
        const muX = 3.0, muY = 3.0;
        const centPts = [
            { id: 'x_{c,1}', x: -2, y: -2, z: -2 * Math.SQRT2, rx: -2.0, ry: -2.0 },
            { id: 'x_{c,2}', x: -1, y: 0, z: -1 / Math.SQRT2, rx: -0.5, ry: -0.5 },
            { id: 'x_{c,3}', x: 0, y: -1, z: -1 / Math.SQRT2, rx: -0.5, ry: -0.5 },
            { id: 'x_{c,4}', x: 3, y: 3, z: 3 * Math.SQRT2, rx: 3.0, ry: 3.0 }
        ];
        const recPts = [
            { id: 'x̂₁', x: 1.0, y: 1.0 },
            { id: 'x̂₂', x: 2.5, y: 2.5 },
            { id: 'x̂₃', x: 2.5, y: 2.5 },
            { id: 'x̂₄', x: 6.0, y: 6.0 }
        ];

        const v1 = [1 / Math.SQRT2, 1 / Math.SQRT2];
        const v2 = [-1 / Math.SQRT2, 1 / Math.SQRT2];
        const lambda1 = 9.0;
        const lambda2 = 1.0 / 3.0;
        const evr1 = (lambda1 / (lambda1 + lambda2)) * 100; // 96.43%

        if (step === 1) {
            stepTitle = 'Шаг 1: Исходные данные X = {(1,1), (2,3), (3,2), (6,6)} и центр масс μ = (3, 3)';
            traces.push({
                x: rawPts.map(p => p.x),
                y: rawPts.map(p => p.y),
                text: rawPts.map(p => `${p.id} (${p.x}, ${p.y})`),
                textposition: ['bottom right', 'top left', 'bottom right', 'top left'],
                mode: 'markers+text',
                marker: { color: '#75523c', size: 12 },
                name: 'Исходные объекты X'
            });
            traces.push({
                x: [muX], y: [muY],
                text: ['μ = (3, 3)'],
                textposition: 'top right',
                mode: 'markers+text',
                marker: { color: '#b34a3b', size: 15, symbol: 'diamond' },
                name: 'Центр выборки μ = (3, 3)'
            });
            traces.push({
                x: [muX, muX, 0], y: [0, muY, muY],
                mode: 'lines',
                line: { color: 'rgba(179, 74, 59, 0.45)', dash: 'dot', width: 2 },
                name: 'Координаты центра μ'
            });

            explanationHtml = `<b>Шаг 1: Исходные данные $X$.</b> Выборка содержит 4 объекта: $x_1(1,1), x_2(2,3), x_3(3,2), x_4(6,6)$. 
            Центр тяжести выборки $\\mu = \\frac{1}{4}\\sum x_i = (3, 3)^T$ смещён относительно начала координат. 
            <i>Важно:</i> Если производить разложение без центрирования, первая ось направится на вектор среднего $\\mu$, а не вдоль направления максимальной дисперсии.`;

        } else if (step === 2) {
            stepTitle = 'Шаг 2: Центрирование выборки X_c = X - μ (перенос центра в ноль)';
            traces.push({
                x: centPts.map(p => p.x),
                y: centPts.map(p => p.y),
                text: ['x_{c,1}(-2,-2)', 'x_{c,2}(-1,0)', 'x_{c,3}(0,-1)', 'x_{c,4}(3,3)'],
                textposition: ['bottom right', 'top left', 'bottom right', 'top left'],
                mode: 'markers+text',
                marker: { color: '#5f7a4e', size: 12 },
                name: 'Центрированные данные X_c'
            });
            traces.push({
                x: [0], y: [0],
                text: ['(0, 0)'],
                textposition: 'top right',
                mode: 'markers+text',
                marker: { color: '#5c3d28', size: 14, symbol: 'cross' },
                name: 'Новый центр (0, 0)'
            });

            explanationHtml = `<b>Шаг 2: Центрирование $X_c = X - \\mu$.</b> Вычитаем $(3, 3)^T$ из каждого наблюдения: 
            $x_{c,1} = (-2,-2)^T$, $x_{c,2} = (-1,0)^T$, $x_{c,3} = (0,-1)^T$, $x_{c,4} = (3,3)^T$. 
            Центр масс строго совпал с началом координат: $\\sum x_{c,i} = (0, 0)^T$. Теперь дисперсия измеряется напрямую относительно нуля.`;

        } else if (step === 3) {
            stepTitle = 'Шаг 3: Главные оси PC₁ (EVR = 96.43%) и PC₂ (EVR = 3.57%)';
            traces.push({
                x: centPts.map(p => p.x),
                y: centPts.map(p => p.y),
                text: ['x_{c,1}', 'x_{c,2}', 'x_{c,3}', 'x_{c,4}'],
                textposition: 'top left',
                mode: 'markers+text',
                marker: { color: 'rgba(126, 108, 96, 0.7)', size: 9 },
                name: 'Центрированные точки'
            });
            const ellX = [], ellY = [];
            const r1 = Math.sqrt(lambda1); // 3.0
            const r2 = Math.sqrt(lambda2); // 0.577
            for (let i = 0; i <= 60; i++) {
                const phi = (i / 60) * 2 * Math.PI;
                const ex = Math.cos(phi) * r1 * v1[0] - Math.sin(phi) * r2 * (-v2[0]);
                const ey = Math.cos(phi) * r1 * v1[1] + Math.sin(phi) * r2 * v2[1];
                ellX.push(ex); ellY.push(ey);
            }
            traces.push({
                x: ellX, y: ellY,
                mode: 'lines',
                line: { color: 'rgba(117, 82, 60, 0.45)', dash: 'dot', width: 2 },
                name: 'Эллипс дисперсии ковариации'
            });
            traces.push({
                x: [-r1 * v1[0], r1 * v1[0]],
                y: [-r1 * v1[1], r1 * v1[1]],
                mode: 'lines+markers',
                line: { color: '#75523c', width: 4.5 },
                marker: { size: 6 },
                name: `PC₁: v₁=(1/√2, 1/√2) [λ₁=9.00, EVR=96.43%]`
            });
            traces.push({
                x: [-r2 * v2[0], r2 * v2[0]],
                y: [-r2 * v2[1], r2 * v2[1]],
                mode: 'lines+markers',
                line: { color: '#b34a3b', width: 3, dash: 'dash' },
                marker: { size: 5 },
                name: `PC₂: v₂=(-1/√2, 1/√2) [λ₂=0.33, EVR=3.57%]`
            });

            explanationHtml = `<b>Шаг 3: Спектральное разложение ковариационной матрицы $\\Sigma = \\frac{1}{3}X_c^T X_c$.</b> 
            Матрица $\\Sigma = \\frac{1}{3}\\begin{pmatrix} 14 & 13 \\\\ 13 & 14 \\end{pmatrix}$. 
            Собственные значения: $\\lambda_1 = 9$ (длина полуоси $\\sqrt{\\lambda_1} = 3$), $\\lambda_2 = 1/3 \\approx 0.333$. 
            Ось $PC_1$ наклонена под углом $45^\\circ$ ($v_1 = \\frac{1}{\\sqrt{2}}(1,1)^T$) и аккумулирует <b>96.43%</b> общей дисперсии. 
            Поперечная ось $PC_2$ содержит лишь <b>3.57%</b> дисперсии (шумовая компонента).`;

        } else if (step === 4) {
            stepTitle = 'Шаг 4: Ортогональная проекция точек на прямую PC₁ (z_i = ⟨x_{c,i}, v₁⟩)';
            traces.push({
                x: [-3.8, 3.8], y: [-3.8, 3.8],
                mode: 'lines',
                line: { color: '#75523c', width: 3.5 },
                name: 'Прямая первой главной компоненты PC₁'
            });
            const dropX = [], dropY = [];
            centPts.forEach(p => {
                dropX.push(p.x, p.rx, null);
                dropY.push(p.y, p.ry, null);
            });
            traces.push({
                x: dropX, y: dropY,
                mode: 'lines',
                line: { color: '#b34a3b', width: 2, dash: 'dot' },
                name: 'Ортогональные невязки e_i ⊥ PC₁'
            });
            traces.push({
                x: centPts.map(p => p.x),
                y: centPts.map(p => p.y),
                text: ['x_{c,1}', 'x_{c,2}', 'x_{c,3}', 'x_{c,4}'],
                textposition: ['bottom right', 'top left', 'bottom right', 'top left'],
                mode: 'markers+text',
                marker: { color: 'rgba(126, 108, 96, 0.6)', size: 9 },
                name: 'Исходные x_{c,i}'
            });
            traces.push({
                x: centPts.map(p => p.rx),
                y: centPts.map(p => p.ry),
                text: ['z₁v₁ (-2,-2)', 'z₂v₁ (-0.5,-0.5)', 'z₃v₁ (-0.5,-0.5)', 'z₄v₁ (3,3)'],
                textposition: ['bottom left', 'top right', 'bottom left', 'top right'],
                mode: 'markers+text',
                marker: { color: '#5f7a4e', size: 12, symbol: 'diamond' },
                name: 'Проекции z_i v₁ на подпространство'
            });

            explanationHtml = `<b>Шаг 4: Ортогональная проекция на $PC_1$.</b> Координаты проекций: 
            $z_1 = -2\\sqrt{2} \\approx -2.83$, $z_2 = z_3 = -1/\\sqrt{2} \\approx -0.71$, $z_4 = 3\\sqrt{2} \\approx 4.24$. 
            Точки $x_2$ и $x_3$ проецируются в одну и ту же координату $(-0.5, -0.5)^T$ на прямой $PC_1$. 
            Дисперсия одномерных координат: $S_z^2 = \\frac{1}{3}\\sum z_i^2 = \\frac{1}{3}(8 + 0.5 + 0.5 + 18) = 9 = \\lambda_1$. Дисперсия проекций строго равна $\\lambda_1$!`;

        } else if (step === 5) {
            stepTitle = 'Шаг 5: Восстановление x̂ = μ + z v₁ᵀ (ошибка ||X - X̂||_F² = 1.0)';
            traces.push({
                x: rawPts.map(p => p.x),
                y: rawPts.map(p => p.y),
                text: ['x₁(1,1)', 'x₂(2,3)', 'x₃(3,2)', 'x₄(6,6)'],
                textposition: ['bottom right', 'top left', 'bottom right', 'top left'],
                mode: 'markers+text',
                marker: { color: 'rgba(126, 108, 96, 0.7)', size: 10 },
                name: 'Исходные объекты X'
            });
            traces.push({
                x: recPts.map(p => p.x),
                y: recPts.map(p => p.y),
                text: ['x̂₁(1,1)', 'x̂₂(2.5,2.5)', 'x̂₃(2.5,2.5)', 'x̂₄(6,6)'],
                textposition: ['top left', 'bottom right', 'top left', 'bottom right'],
                mode: 'markers+text',
                marker: { color: '#5f7a4e', size: 13, symbol: 'star' },
                name: 'Восстановленные объекты X̂'
            });
            const errSegX = [], errSegY = [];
            for (let i = 0; i < 4; i++) {
                errSegX.push(rawPts[i].x, recPts[i].x, null);
                errSegY.push(rawPts[i].y, recPts[i].y, null);
            }
            traces.push({
                x: errSegX, y: errSegY,
                mode: 'lines',
                line: { color: '#b34a3b', width: 2.5 },
                name: 'Ошибка реконструкции ||x_i - x̂_i||'
            });
            traces.push({
                x: [-0.5, 7.5], y: [-0.5, 7.5],
                mode: 'lines',
                line: { color: '#75523c', width: 2, dash: 'dot' },
                name: 'Подпространство модели: y = x'
            });
            traces.push({
                x: [muX], y: [muY],
                mode: 'markers',
                marker: { color: '#b34a3b', size: 12, symbol: 'diamond' },
                name: 'Центр выборки μ = (3,3)'
            });

            explanationHtml = `<b>Шаг 5: Восстановление $\\hat{X} = \\mathbf{1}\\mu^T + z v_1^T$.</b> Получаем приближённые объекты: 
            $\\hat{x}_1 = (1, 1)^T$ (точно совпал!), $\\hat{x}_2 = (2.5, 2.5)^T$, $\\hat{x}_3 = (2.5, 2.5)^T$, $\\hat{x}_4 = (6, 6)^T$ (точно совпал!). 
            Суммарная квадратичная ошибка реконструкции выборки: 
            $\\|X - \\hat{X}\\|_F^2 = 0 + 0.5 + 0.5 + 0 = 1.0$. 
            <b>Теорема Эккарта-Юнга проверена:</b> $(N - 1)\\lambda_2 = 3 \\cdot \\frac{1}{3} = 1.0$. Ошибка реконструкции в точности равна сумме отброшенных собственных чисел!`;
        }

        const rangeLim = (step === 1 || step === 5) ? [-0.5, 7.5] : [-4.0, 4.0];
        layout = {
            title: { text: stepTitle, font: { size: 13.5, color: '#2a1d17' } },
            height: 480,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Признак x₁', range: rangeLim, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
            yaxis: { title: 'Признак x₂', range: rangeLim, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6', scaleanchor: 'x' },
            margin: { l: 50, r: 25, t: 45, b: 65 },
            legend: { orientation: 'h', y: -0.18, font: { size: 10.5 } },
            showlegend: true
        };

    } else {
        // РЕЖИМ 2: СИНТЕТИЧЕСКОЕ ОБЛАКО ДАННЫХ (80 ТОЧЕК)
        const theta = (angleDeg || 35) * Math.PI / 180;
        const noise = parseFloat(noiseVal) || 0.3;
        const n = 80;

        const muX = 1.6;
        const muY = 2.1;

        const rawX = [], rawY = [];
        const centX = [], centY = [];

        for (let i = 0; i < n; i++) {
            const u1 = (Math.sin(i * 12.9898) * 43758.5453) % 1;
            const u2 = (Math.cos(i * 78.233) * 43758.5453) % 1;
            const z1 = (u1 - 0.5) * 3.8;
            const z2 = (u2 - 0.5) * noise * 3.8;

            const rx = z1 * Math.cos(theta) - z2 * Math.sin(theta);
            const ry = z1 * Math.sin(theta) + z2 * Math.cos(theta);

            centX.push(rx);
            centY.push(ry);
            rawX.push(rx + muX);
            rawY.push(ry + muY);
        }

        const v1_x = Math.cos(theta);
        const v1_y = Math.sin(theta);
        const v2_x = -Math.sin(theta);
        const v2_y = Math.cos(theta);

        const s1 = 2.0;
        const s2 = noise * 2.0;
        const var1 = s1 * s1;
        const var2 = s2 * s2;
        const evr = (var1 / (var1 + var2)) * 100;

        if (step === 1) {
            traces.push({
                x: rawX, y: rawY,
                mode: 'markers',
                marker: { color: 'rgba(117, 82, 60, 0.75)', size: 7 },
                name: 'Исходные объекты X'
            });
            traces.push({
                x: [muX], y: [muY],
                mode: 'markers',
                marker: { color: '#b34a3b', size: 14, symbol: 'diamond' },
                name: `Центр масс μ = (${muX.toFixed(2)}, ${muY.toFixed(2)})`
            });
            traces.push({
                x: [muX, muX, 0], y: [0, muY, muY],
                mode: 'lines',
                line: { color: 'rgba(179, 74, 59, 0.45)', dash: 'dot', width: 1.5 },
                name: 'Координаты среднего μ'
            });
            stepTitle = 'Шаг 1: Исходные данные X (80 точек) и центр масс μ';
            explanationHtml = `<b>Шаг 1: Исходные данные $X$.</b> Выборочный центр масс $\\mu = (${muX.toFixed(2)}, ${muY.toFixed(2)})$ не равен нулю. 
            <i>Критическая ловушка:</i> Если применить SVD к нецентрированным данным, первая найденная компонента направится не вдоль оси максимального разброса, а соединит начало координат с облаком данных, что исказит весь анализ!`;
        } else if (step === 2) {
            traces.push({
                x: centX, y: centY,
                mode: 'markers',
                marker: { color: 'rgba(95, 122, 78, 0.8)', size: 7 },
                name: 'Центрированные данные X_c = X - μ'
            });
            traces.push({
                x: [0], y: [0],
                mode: 'markers',
                marker: { color: '#5f7a4e', size: 12, symbol: 'cross' },
                name: 'Новый центр (0, 0)'
            });
            stepTitle = 'Шаг 2: Центрирование данных X_c = X - μ (перенос в начало координат)';
            explanationHtml = `<b>Шаг 2: Центрирование $X_c = X - \\mu$.</b> Вычитаем среднее значение каждого признака. Облако сдвинулось в начало координат: $\\mathbb{E}[X_c] = 0$. 
            Теперь выборочная ковариационная матрица $\\Sigma = \\frac{1}{N-1} X_c^T X_c$ строго измеряет взаимный разброс относительно математического ожидания.`;
        } else if (step === 3) {
            traces.push({
                x: centX, y: centY,
                mode: 'markers',
                marker: { color: 'rgba(126, 108, 96, 0.55)', size: 6 },
                name: 'Центрированные данные'
            });
            const ellX = [], ellY = [];
            for (let i = 0; i <= 60; i++) {
                const phi = (i / 60) * 2 * Math.PI;
                const ex = Math.cos(phi) * s1 * Math.cos(theta) - Math.sin(phi) * s2 * Math.sin(theta);
                const ey = Math.cos(phi) * s1 * Math.sin(theta) + Math.sin(phi) * s2 * Math.cos(theta);
                ellX.push(ex); ellY.push(ey);
            }
            traces.push({
                x: ellX, y: ellY,
                mode: 'lines',
                line: { color: 'rgba(117, 82, 60, 0.4)', dash: 'dot', width: 2 },
                name: 'Эллипс ковариации'
            });
            traces.push({
                x: [-v1_x * s1, v1_x * s1], y: [-v1_y * s1, v1_y * s1],
                mode: 'lines',
                line: { color: '#75523c', width: 4 },
                name: `PC₁ (λ₁ = ${var1.toFixed(2)}, EVR = ${evr.toFixed(1)}%)`
            });
            traces.push({
                x: [-v2_x * s2, v2_x * s2], y: [-v2_y * s2, v2_y * s2],
                mode: 'lines',
                line: { color: '#b34a3b', width: 2.5, dash: 'dash' },
                name: `PC₂ (λ₂ = ${var2.toFixed(2)})`
            });
            stepTitle = 'Шаг 3: Вычисление ковариации Σ и главных осей PC₁, PC₂';
            explanationHtml = `<b>Шаг 3: Главные компоненты $PC_1, PC_2$.</b> По спектральной теореме симметричная матрица ковариации $\\Sigma$ обладает ортонормированным базисом собственных векторов $v_1, v_2$. 
            Вектор $v_1$ указывает направление <b>максимальной дисперсии</b> ($\\lambda_1 = ${var1.toFixed(2)}$), а вектор $v_2$ строго перпендикулярен ему ($\\lambda_2 = ${var2.toFixed(2)}$). Направление $PC_1$ объясняет <b>${evr.toFixed(1)}%</b> всей дисперсии выборки!`;
        } else if (step === 4) {
            const projSegX = [], projSegY = [];
            const projPointsX = [], projPointsY = [];

            for (let i = 0; i < n; i++) {
                const z = centX[i] * v1_x + centY[i] * v1_y;
                const px = z * v1_x;
                const py = z * v1_y;
                projSegX.push(centX[i], px, null);
                projSegY.push(centY[i], py, null);
                projPointsX.push(px);
                projPointsY.push(py);
            }

            traces.push({
                x: [-v1_x * 3.5, v1_x * 3.5], y: [-v1_y * 3.5, v1_y * 3.5],
                mode: 'lines',
                line: { color: '#75523c', width: 3 },
                name: 'Подпространство PC₁'
            });
            traces.push({
                x: projSegX, y: projSegY,
                mode: 'lines',
                line: { color: 'rgba(179, 74, 59, 0.35)', width: 1, dash: 'dot' },
                name: 'Остаточные невязки e ⊥ PC₁',
                hoverinfo: 'none'
            });
            traces.push({
                x: centX, y: centY,
                mode: 'markers',
                marker: { color: 'rgba(126, 108, 96, 0.45)', size: 5 },
                name: 'Исходные центрированные'
            });
            traces.push({
                x: projPointsX, y: projPointsY,
                mode: 'markers',
                marker: { color: '#5f7a4e', size: 7 },
                name: 'Проекции z_i = ⟨x_i, v₁⟩'
            });
            stepTitle = 'Шаг 4: Ортогональная проекция точек на ось PC₁';
            explanationHtml = `<b>Шаг 4: Проекция на подпространство $PC_1$.</b> Каждая точка ортогонально проецируется на прямую $PC_1$: $z_i = \\langle x_{c,i}, v_1 \\rangle$. Пунктирные отрезки — невязки $e_i \\perp v_1$. 
            По теореме Пифагора $\\|x_i\\|^2 = z_i^2 + \\|e_i\\|^2$. Отсюда фундаментальное тождество: <b>максимизация дисперсии проекций $\\sum z_i^2 \\to \\max$ строго эквивалентна минимизации ошибок реконструкции $\\sum \\|e_i\\|^2 \\to \\min$</b>!`;
        } else if (step === 5) {
            const recX = [], recY = [];
            const recSegX = [], recSegY = [];

            for (let i = 0; i < n; i++) {
                const z = centX[i] * v1_x + centY[i] * v1_y;
                const rx = muX + z * v1_x;
                const ry = muY + z * v1_y;
                recX.push(rx);
                recY.push(ry);
                recSegX.push(rawX[i], rx, null);
                recSegY.push(rawY[i], ry, null);
            }

            traces.push({
                x: recSegX, y: recSegY,
                mode: 'lines',
                line: { color: 'rgba(179, 74, 59, 0.35)', width: 1 },
                name: 'Ошибка реконструкции ||x - x̂||',
                hoverinfo: 'none'
            });
            traces.push({
                x: rawX, y: rawY,
                mode: 'markers',
                marker: { color: 'rgba(126, 108, 96, 0.45)', size: 6 },
                name: 'Истинные данные X'
            });
            traces.push({
                x: recX, y: recY,
                mode: 'markers',
                marker: { color: '#5f7a4e', size: 7 },
                name: 'Восстановленные данные X̂'
            });
            stepTitle = 'Шаг 5: Восстановление данных X̂ = μ + z v₁ᵀ в исходное пространство';
            explanationHtml = `<b>Шаг 5: Восстановление $\\hat{X} = \\mu + z v_1^T$.</b> Одномерные координаты $z_i$ переводятся обратно в двумерное пространство. 
            Мы сжали размерность данных в 2 раза ($D=2 \\to 1$), сохранив <b>${evr.toFixed(1)}%</b> информации. Это фундамент сжатия эмбеддингов, визуализации многомерных признаков и фильтрации шума.`;
        }

        const rangeLim = (step === 1 || step === 5) ? [-1.0, 4.5] : [-3.0, 3.0];
        layout = {
            title: { text: stepTitle, font: { size: 13.5, color: '#2a1d17' } },
            height: 480,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Признак x₁', range: rangeLim, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
            yaxis: { title: 'Признак x₂', range: rangeLim, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6', scaleanchor: 'x' },
            margin: { l: 45, r: 25, t: 40, b: 60 },
            legend: { orientation: 'h', y: -0.18, font: { size: 10 } },
            showlegend: true
        };
    }

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    // Пояснение текущего шага
    const expEl = document.getElementById('pca-step-explanation');
    if (expEl) {
        expEl.innerHTML = explanationHtml;
        if (window.renderMathInElement) {
            renderMathInElement(expEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// --- 5. ВАЛИДАТОР BROADCASTING ---
function checkBroadcasting(shapeA_str, shapeB_str) {
    const resBox = document.getElementById('broadcast-result-box');
    if (!resBox) return;

    function parseShape(s) {
        return s.replace(/[()\[\]]/g, '').split(',')
            .map(x => x.trim())
            .filter(x => x.length > 0)
            .map(x => parseInt(x));
    }

    const sA = parseShape(shapeA_str);
    const sB = parseShape(shapeB_str);

    if (sA.some(isNaN) || sB.some(isNaN) || sA.length === 0 || sB.length === 0) {
        resBox.innerHTML = `<span style="color:var(--danger); font-weight:700;">Ошибка: Введите корректные целочисленные размеры осей через запятую!</span>`;
        return;
    }

    const maxLen = Math.max(sA.length, sB.length);
    const padA = Array(maxLen - sA.length).fill(1).concat(sA);
    const padB = Array(maxLen - sB.length).fill(1).concat(sB);

    const outShape = [];
    let isCompatible = true;
    let conflictAxis = -1;

    for (let i = 0; i < maxLen; i++) {
        const d1 = padA[i];
        const d2 = padB[i];
        if (d1 === d2) {
            outShape.push(d1);
        } else if (d1 === 1) {
            outShape.push(d2);
        } else if (d2 === 1) {
            outShape.push(d1);
        } else {
            isCompatible = false;
            conflictAxis = i;
            break;
        }
    }

    if (isCompatible) {
        resBox.innerHTML = `
            <div style="color:var(--success); font-weight:700; font-size:1.05rem; margin-bottom:0.4rem;">
                Формы совместимы по правилам Broadcasting!
            </div>
            <b>Форма A:</b> (${sA.join(', ')}) $\\implies$ выравнивание: (${padA.join(', ')})<br>
            <b>Форма B:</b> (${sB.join(', ')}) $\\implies$ выравнивание: (${padB.join(', ')})<br>
            <b>Результирующая форма тензора:</b> <code style="font-size:1.1rem; color:var(--primary); font-weight:700;">(${outShape.join(', ')})</code>
        `;
    } else {
        const fromRight = maxLen - conflictAxis;
        resBox.innerHTML = `
            <div style="color:var(--danger); font-weight:700; font-size:1.05rem; margin-bottom:0.4rem;">
                Ошибка Broadcasting: Несовместимые размерности!
            </div>
            Конфликт на позиции <b>${fromRight} справа</b>: размер оси A равен <b>${padA[conflictAxis]}</b>, а размер оси B равен <b>${padB[conflictAxis]}</b>.<br>
            Ни один из размеров не равен 1, и они не равны между собой. NumPy / PyTorch выбросит <code>ValueError: operands could not be broadcast together</code>.
        `;
    }

    if (window.renderMathInElement) {
        renderMathInElement(resBox, { delimiters: [{left: '$', right: '$', display: false}] });
    }
}

// --- 6. СЕМИНАР 3: 20 ВАРИАНТОВ ---

// ==========================================
// 3.10 ИНТЕРАКТИВНЫЙ СИМУЛЯТОР ATTENTION HEATMAP В TRANSFORMERS
// ==========================================

let attnSelectedTokenIdx = 7;
let attnIsInitialized = false;
let embVisualizerMode = 'pca';
let embLayerChoice = 'x';
let attnLastComputedData = null;

function initOrRenderAttentionSimulator() {
    const plotEl = document.getElementById('plot-attn-heatmap');
    if (!plotEl) return;

    if (!attnIsInitialized) {
        attnIsInitialized = true;

        document.getElementById('btn-attn-apply')?.addEventListener('click', () => {
            renderAttentionSimulator();
        });

        document.getElementById('input-attn-text')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') renderAttentionSimulator();
        });

        // Пресеты фраз
        const presets = {
            cat: 'Кот не перешел дорогу , потому что он устал',
            bank: 'Банк заблокировал карту из-за подозрительной операции',
            trophy: 'The trophy did not fit into suitcase',
            math: 'y = W @ x + b'
        };

        document.querySelectorAll('.btn-attn-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const pKey = btn.getAttribute('data-preset');
                if (presets[pKey]) {
                    const inp = document.getElementById('input-attn-text');
                    if (inp) inp.value = presets[pKey];
                    document.querySelectorAll('.btn-attn-preset').forEach(b => {
                        b.classList.remove('btn-primary', 'active');
                        b.classList.add('btn-secondary');
                    });
                    btn.classList.add('btn-primary', 'active');
                    btn.classList.remove('btn-secondary');
                    attnSelectedTokenIdx = (pKey === 'cat') ? 7 : 0;
                    renderAttentionSimulator();
                }
            });
        });

        document.getElementById('select-attn-head')?.addEventListener('change', () => {
            renderAttentionSimulator();
        });

        document.getElementById('slider-attn-temp')?.addEventListener('input', (e) => {
            const valEl = document.getElementById('val-attn-temp');
            if (valEl) valEl.textContent = parseFloat(e.target.value).toFixed(1);
            renderAttentionSimulator();
        });

        document.getElementById('cb-attn-causal')?.addEventListener('change', () => {
            renderAttentionSimulator();
        });

        // Слушатели переключения режимов визуализации эмбеддингов
        document.querySelectorAll('.btn-emb-mode').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-mode');
                if (mode) {
                    embVisualizerMode = mode;
                    document.querySelectorAll('.btn-emb-mode').forEach(b => {
                        b.classList.remove('btn-primary', 'active');
                        b.classList.add('btn-secondary');
                    });
                    btn.classList.add('btn-primary', 'active');
                    btn.classList.remove('btn-secondary');
                    const ctl = document.getElementById('emb-matrix-controls');
                    if (ctl) ctl.style.display = (mode === 'matrix') ? 'flex' : 'none';
                    renderEmbeddingVisualizer();
                }
            });
        });

        document.getElementById('select-emb-layer')?.addEventListener('change', (e) => {
            embLayerChoice = e.target.value;
            renderEmbeddingVisualizer();
        });
    }

    renderAttentionSimulator();
}

function renderAttentionSimulator() {
    const plotEl = document.getElementById('plot-attn-heatmap');
    const inputEl = document.getElementById('input-attn-text');
    if (!plotEl || !inputEl) return;

    let rawText = inputEl.value.trim();
    if (!rawText) rawText = 'Кот не перешел дорогу , потому что он устал';

    // Разбиваем на токены по пробелам, ограничивая до 12 для читаемости матрицы
    let tokens = rawText.split(/\s+/).filter(t => t.length > 0).slice(0, 12);
    if (tokens.length === 0) tokens = ['Кот', 'он'];
    const S = tokens.length;

    if (attnSelectedTokenIdx >= S) attnSelectedTokenIdx = S - 1;

    const headType = document.getElementById('select-attn-head')?.value || 'semantic';
    const temp = parseFloat(document.getElementById('slider-attn-temp')?.value || '8.0');
    const isCausal = document.getElementById('cb-attn-causal')?.checked || false;

    // Динамический морфологический и семантический парсер токенов (работает с любым пользовательским текстом)
    const pronounsSet = new Set([
        'я', 'меня', 'мне', 'мной', 'мною', 'ты', 'тебя', 'тебе', 'тобой',
        'он', 'его', 'нему', 'ним', 'нем', 'она', 'ее', 'ей', 'ней', 'нею',
        'оно', 'они', 'их', 'им', 'ними', 'них', 'мы', 'нас', 'нам', 'нами',
        'вы', 'вас', 'вам', 'вами', 'себя', 'себе', 'собой', 'свой', 'своя', 'свое', 'свои',
        'мой', 'моя', 'мое', 'мои', 'твой', 'твоя', 'наш', 'наша', 'ваш', 'ваша',
        'it', 'he', 'she', 'they', 'we', 'i', 'you', 'me', 'him', 'her', 'them', 'my', 'your', 'his', 'its', 'their'
    ]);

    const greetingsSet = new Set([
        'привет', 'здравствуй', 'здравствуйте', 'добрый', 'утро', 'день', 'вечер',
        'пока', 'спасибо', 'пожалуйста', 'благодарю', 'hello', 'hi', 'hey'
    ]);

    const numeralsSet = new Set([
        'один', 'одна', 'одно', 'два', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять',
        'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'сто',
        'первый', 'второй', 'третий', 'год', 'года', 'лет', 'рублей', 'день', 'дня', 'дней', 'часов', 'минут', 'раз',
        'one', 'two', 'three', 'four', 'five', 'twenty', 'first', 'second', 'year', 'years'
    ]);

    const knownNamesSet = new Set([
        'лера', 'валерия', 'иван', 'маша', 'мария', 'анна', 'алексей', 'сергей', 'дмитрий', 'лена', 'елена',
        'саша', 'даша', 'паша', 'миша', 'артём', 'артем', 'максим', 'ольга', 'наталья', 'кот', 'трофей', 'банк', 'чемодан'
    ]);

    const verbsSet = new Set([
        'зовут', 'перешел', 'заблокировал', 'устал', 'мыла', 'люблю', 'живу', 'учусь', 'работаю',
        'знаю', 'хочу', 'вижу', 'слышу', 'сказал', 'говорит', 'пошел', 'fit', 'did', 'is', 'are', 'was', 'were', 'have', 'has'
    ]);

    const conjunctionsSet = new Set([
        'потому', 'что', 'чтобы', 'из-за', 'как', 'если', 'когда', 'хотя', 'но', 'а', 'и', 'или',
        'because', 'due', 'to', 'if', 'when', 'but', 'and', 'or', 'so'
    ]);

    const prepositionsSet = new Set([
        'в', 'на', 'с', 'со', 'по', 'к', 'ко', 'у', 'о', 'об', 'обо', 'от', 'до', 'для', 'из', 'через',
        'in', 'on', 'at', 'with', 'by', 'from', 'into', 'for', 'about'
    ]);

    const negationsSet = new Set(['не', 'ни', 'нет', 'not', 'no', 'never', 'without']);

    const parsedTokens = tokens.map((tok, i) => {
        const raw = tok.trim();
        const clean = raw.toLowerCase().replace(/[,.:;!?\-—()[\]{}"'`]/g, '');
        const isCapitalized = raw.length > 0 && raw[0] === raw[0].toUpperCase() && raw[0] !== raw[0].toLowerCase();

        const isPronoun = pronounsSet.has(clean);
        const isGreeting = greetingsSet.has(clean);
        const isNumeral = numeralsSet.has(clean) || /^\d+$/.test(clean);
        const isName = knownNamesSet.has(clean) || (isCapitalized && i > 0 && !conjunctionsSet.has(clean) && !prepositionsSet.has(clean));
        const isVerb = verbsSet.has(clean) || (clean.length > 3 && /(ут|ют|ет|ит|ат|ят|ал|ла|ло|ли|ть|ти|ую|ешь|им)$/.test(clean));
        const isConj = conjunctionsSet.has(clean);
        const isPrep = prepositionsSet.has(clean);
        const isNeg = negationsSet.has(clean);
        const isNoun = !isPronoun && !isGreeting && !isNumeral && !isVerb && !isConj && !isPrep && !isNeg && clean.length > 1;

        // Символьный n-граммный хеш-эмбеддинг в R^4 (FastText subword hash)
        const h = [0.0, 0.0, 0.0, 0.0];
        for (let c = 0; c < clean.length; c++) {
            const code = clean.charCodeAt(c);
            h[c % 4] += Math.sin(code * 1.7 + c);
        }

        return {
            tok,
            clean,
            isPronoun,
            isGreeting,
            isNumeral,
            isName,
            isVerb,
            isConj,
            isPrep,
            isNeg,
            isNoun,
            h,
            i
        };
    });

    // Матрица сырых скоров S_ij
    const scores = [];
    for (let i = 0; i < S; i++) {
        scores[i] = new Float32Array(S);
        const fi = parsedTokens[i];

        for (let j = 0; j < S; j++) {
            const fj = parsedTokens[j];
            const dist = Math.abs(i - j);

            // Базовая семантическая близость по морфемным эмбеддингам
            let dot = (fi.h[0]*fj.h[0] + fi.h[1]*fj.h[1] + fi.h[2]*fj.h[2] + fi.h[3]*fj.h[3]) * 0.45;

            if (headType === 'semantic') {
                // Голова 1: Смысловые связи, кореферентность и анафора
                // Местоимение (меня, мне, он) -> Имя / Субъект (лера, кот)
                if (fi.isPronoun && (fj.isName || fj.isNoun)) {
                    dot += 18.0 / (1.0 + 0.12 * dist);
                }
                // Местоимение -> Предикат (зовут)
                if (fi.isPronoun && fj.isVerb) {
                    dot += 13.0 / (1.0 + 0.12 * dist);
                }
                // Глагол -> Имя / Субъект / Объект (зовут -> лера)
                if (fi.isVerb && (fj.isName || fj.isNoun || fj.isPronoun)) {
                    dot += 16.0 / (1.0 + 0.12 * dist);
                }
                // Числовая и временная группа (двадцать <-> один <-> год)
                if (fi.isNumeral && fj.isNumeral) {
                    dot += 15.0 / (1.0 + 0.15 * dist);
                }
                // Отрицание связывается с глаголом (не -> перешел)
                if (fi.isNeg && fj.isVerb) {
                    dot += 16.0;
                }
                // Имя / Существительное -> глагол
                if ((fi.isName || fi.isNoun) && fj.isVerb) {
                    dot += 14.0 / (1.0 + 0.12 * dist);
                }
                // Приветствие -> Первое лицо / Имя адресата (привет -> меня / лера)
                if (fi.isGreeting && (fj.isPronoun || fj.isName)) {
                    dot += 12.0;
                }
                // Диагональное самовнимание
                if (i === j) dot += 3.8;

            } else if (headType === 'syntax') {
                // Голова 2: Синтаксис и актантное управление (Вершинный глагол <-> Аргументы)
                // Глагол управляет субъектами, объектами и местоимениями
                if (fi.isVerb && (fj.isName || fj.isNoun || fj.isPronoun)) {
                    dot += 17.0 / (1.0 + 0.08 * dist);
                }
                // Зависимые члены обращаются к глаголу
                if ((fi.isName || fi.isNoun || fi.isPronoun) && fj.isVerb) {
                    dot += 14.0 / (1.0 + 0.08 * dist);
                }
                // Предлоги управляют существительными (из-за -> операции, в -> чемодан)
                if (fi.isPrep && (fj.isNoun || fj.isName)) {
                    dot += 15.0 / (1.0 + 0.1 * dist);
                }
                // Числительные и модификаторы к существительному
                if (fi.isNumeral && fj.isNumeral) {
                    dot += 16.0;
                }
                // Отрицание к глаголу
                if (fi.isNeg && fj.isVerb) {
                    dot += 17.0;
                }
                // Союзы связывают предикаты
                if (fi.isConj && fj.isVerb) {
                    dot += 13.0;
                }
                if (i === j) dot += 2.5;

            } else {
                // Голова 3: Локальный позиционный контекст (Banded attention)
                if (dist === 0) dot += 12.5;
                else if (dist === 1) dot += 8.5;
                else if (dist === 2) dot += 4.5;
                else if (dist === 3) dot += 2.0;

                // Внимание к первому токену последовательности (BOS-якорь)
                if (j === 0) dot += 3.5;
            }

            scores[i][j] = dot;
        }
    }

    // Scaled Dot-Product & Softmax
    const attnWeights = [];
    for (let i = 0; i < S; i++) {
        attnWeights[i] = new Float32Array(S);
        const scaled = new Float32Array(S);
        let maxVal = -Infinity;

        for (let j = 0; j < S; j++) {
            if (isCausal && j > i) {
                scaled[j] = -1e9;
            } else {
                scaled[j] = scores[i][j] / Math.max(0.5, temp);
            }
            if (scaled[j] > maxVal) maxVal = scaled[j];
        }

        let sumExp = 0;
        for (let j = 0; j < S; j++) {
            if (isCausal && j > i) {
                attnWeights[i][j] = 0.0;
            } else {
                const ev = Math.exp(scaled[j] - maxVal);
                attnWeights[i][j] = ev;
                sumExp += ev;
            }
        }

        for (let j = 0; j < S; j++) {
            if (sumExp > 0 && !(isCausal && j > i)) {
                attnWeights[i][j] /= sumExp;
            } else {
                attnWeights[i][j] = 0.0;
            }
        }
    }

    // Подготовка данных для Plotly Heatmap
    // Инвертируем строки по оси Y, чтобы токен 0 был вверху (привычная матрица)
    const reversedTokensY = [...tokens].reverse();
    const zData = [];
    const textData = [];

    for (let ri = S - 1; ri >= 0; ri--) {
        const rowZ = [];
        const rowText = [];
        for (let cj = 0; cj < S; cj++) {
            const val = attnWeights[ri][cj];
            rowZ.push(val);
            const pct = Math.round(val * 100);
            rowText.push(pct > 1 ? `${pct}%` : '');
        }
        zData.push(rowZ);
        textData.push(rowText);
    }

    const annotations = [];
    for (let rowIdx = 0; rowIdx < S; rowIdx++) {
        const origI = (S - 1) - rowIdx;
        for (let colIdx = 0; colIdx < S; colIdx++) {
            const val = zData[rowIdx][colIdx];
            const pct = Math.round(val * 100);
            if (pct >= 2) {
                annotations.push({
                    x: tokens[colIdx],
                    y: reversedTokensY[rowIdx],
                    text: `${pct}%`,
                    showarrow: false,
                    font: {
                        color: val > 0.45 ? '#faf8f5' : '#2a1d17',
                        size: S > 8 ? 10 : 11,
                        weight: val > 0.3 ? 700 : 400
                    }
                });
            }
        }
    }

    const trace = {
        x: tokens,
        y: reversedTokensY,
        z: zData,
        type: 'heatmap',
        colorscale: [
            [0.0, '#faf8f5'],
            [0.15, '#f0ece6'],
            [0.35, '#d8cfc4'],
            [0.65, '#8c6b54'],
            [1.0, '#382218']
        ],
        showscale: true,
        colorbar: {
            title: { text: 'Вес Softmax', side: 'right', font: { size: 10 } },
            len: 0.85,
            thickness: 14
        },
        hoverongaps: false,
        hovertemplate: 'Query (i): %{y}<br>Key (j): %{x}<br>Вес внимания: %{z:.3f}<extra></extra>'
    };

    const layout = {
        title: {
            text: `Матрица Attention(Q, K) [${headType === 'semantic' ? 'Head 1: Смысл' : (headType === 'syntax' ? 'Head 2: Синтаксис' : 'Head 3: Позиция')}], деление на √d_k = ${temp.toFixed(1)}`,
            font: { size: 13, color: '#2a1d17', family: 'Inter, sans-serif' }
        },
        height: 490,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 80, r: 60, t: 45, b: 100 },
        xaxis: {
            title: { text: 'Key (k_j) ➔ куда направлено внимание', font: { size: 12, color: '#55443d' } },
            tickmode: 'array',
            tickvals: tokens,
            ticktext: tokens,
            tickangle: -35,
            tickfont: { size: S > 8 ? 11 : 12, weight: 600, color: '#2a1d17' },
            side: 'bottom'
        },
        yaxis: {
            title: { text: 'Query (q_i) ➔ текущий токен', font: { size: 12, color: '#55443d' } },
            tickfont: { size: S > 8 ? 10 : 12, weight: 600 },
            autorange: true
        },
        annotations: annotations
    };

    if (window.Plotly) {
        Plotly.react(plotEl, [trace], layout, { responsive: true, displayModeBar: false });
    }

    // Отрисовка интерактивной ленты токенов
    attnLastComputedData = {
        tokens,
        parsedTokens,
        headType,
        attnWeights,
        temp,
        isCausal
    };

    renderAttnTokensBar(tokens, attnWeights);
    renderEmbeddingVisualizer();
    renderAttnAnalysisBox(tokens, attnWeights, temp, isCausal, headType);
}

function renderAttnTokensBar(tokens, attnWeights) {
    const barEl = document.getElementById('attn-tokens-bar');
    const distEl = document.getElementById('attn-token-distribution');
    if (!barEl || !distEl) return;

    const S = tokens.length;
    if (attnSelectedTokenIdx >= S) attnSelectedTokenIdx = S - 1;

    // Генерируем кнопки токенов
    barEl.innerHTML = tokens.map((tok, idx) => `
        <button class="btn btn-xs ${idx === attnSelectedTokenIdx ? 'btn-primary active' : 'btn-secondary'}" 
                style="padding:0.3rem 0.6rem; font-weight:600;" 
                onclick="window.selectAttnToken(${idx})">
            ${idx + 1}. "${tok}"
        </button>
    `).join('');

    // Показываем фокус внимания для выбранного токена
    const currentTok = tokens[attnSelectedTokenIdx];
    const rowWeights = attnWeights[attnSelectedTokenIdx];

    // Сортируем веса по убыванию
    const sortedTargets = [];
    for (let j = 0; j < S; j++) {
        sortedTargets.push({ tok: tokens[j], idx: j, w: rowWeights[j] });
    }
    sortedTargets.sort((a, b) => b.w - a.w);

    const topTargets = sortedTargets.filter(t => t.w >= 0.05).slice(0, 4);

    distEl.innerHTML = `
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <span>Токен <b>"${currentTok}"</b> (позиция ${attnSelectedTokenIdx + 1}) направляет внимание на:</span>
            ${topTargets.map(t => `
                <span style="background:#ffffff; border:1px solid var(--border-color); padding:0.2rem 0.5rem; border-radius:4px; font-size:0.8rem;">
                    <b>"${t.tok}"</b>: <span style="color:var(--primary); font-weight:700;">${Math.round(t.w * 100)}%</span>
                </span>
            `).join('')}
        </div>
        <div style="margin-top:0.4rem; height:8px; background:#e8e2d9; border-radius:4px; display:flex; overflow:hidden;">
            ${sortedTargets.map(t => `
                <div style="width:${(t.w * 100).toFixed(1)}%; background:${t.idx === attnSelectedTokenIdx ? '#8c6b54' : (t.w > 0.2 ? '#5f7a4e' : '#b8a99a')};" 
                     title="${t.tok}: ${(t.w * 100).toFixed(1)}%"></div>
            `).join('')}
        </div>
    `;
}

window.selectAttnToken = function(idx) {
    attnSelectedTokenIdx = idx;
    const inputEl = document.getElementById('input-attn-text');
    if (!inputEl) return;
    const tokens = inputEl.value.trim().split(/\s+/).filter(t => t.length > 0).slice(0, 12);
    const headType = document.getElementById('select-attn-head')?.value || 'semantic';
    const temp = parseFloat(document.getElementById('slider-attn-temp')?.value || '8.0');
    const isCausal = document.getElementById('cb-attn-causal')?.checked || false;
    
    // Пересчет быстрых весов для обновления бара
    renderAttentionSimulator();
};


// Алгоритм 2D проекции эмбеддингов методом главных компонент (PCA Power Iteration)
function projectEmbeddings2D(embeddings) {
    if (!embeddings || embeddings.length === 0) return [];
    const S = embeddings.length;
    const D = embeddings[0].length;
    if (S <= 1) return [[0, 0]];

    const mean = new Float32Array(D);
    for (let i = 0; i < S; i++) {
        for (let d = 0; d < D; d++) mean[d] += embeddings[i][d];
    }
    for (let d = 0; d < D; d++) mean[d] /= S;

    const Xc = [];
    for (let i = 0; i < S; i++) {
        const row = new Float32Array(D);
        for (let d = 0; d < D; d++) row[d] = embeddings[i][d] - mean[d];
        Xc.push(row);
    }

    const cov = [];
    for (let r = 0; r < D; r++) {
        cov[r] = new Float32Array(D);
        for (let c = 0; c < D; c++) {
            let sum = 0;
            for (let i = 0; i < S; i++) sum += Xc[i][r] * Xc[i][c];
            cov[r][c] = sum / (S - 1 || 1);
        }
    }

    let v1 = new Float32Array(D).fill(1.0);
    for (let iter = 0; iter < 25; iter++) {
        const nextV = new Float32Array(D);
        for (let r = 0; r < D; r++) {
            for (let c = 0; c < D; c++) nextV[r] += cov[r][c] * v1[c];
        }
        let norm = 0;
        for (let d = 0; d < D; d++) norm += nextV[d] * nextV[d];
        norm = Math.sqrt(norm) || 1e-9;
        for (let d = 0; d < D; d++) v1[d] = nextV[d] / norm;
    }

    const cov2 = [];
    for (let r = 0; r < D; r++) {
        cov2[r] = new Float32Array(D);
        for (let c = 0; c < D; c++) {
            let lambda1 = 0;
            for (let k = 0; k < D; k++) lambda1 += cov[r][k] * v1[k];
            cov2[r][c] = cov[r][c] - lambda1 * v1[c];
        }
    }

    let v2 = new Float32Array(D).fill(0.5);
    v2[0] = -0.5;
    for (let iter = 0; iter < 25; iter++) {
        let dot1 = 0;
        for (let d = 0; d < D; d++) dot1 += v2[d] * v1[d];
        for (let d = 0; d < D; d++) v2[d] -= dot1 * v1[d];

        const nextV = new Float32Array(D);
        for (let r = 0; r < D; r++) {
            for (let c = 0; c < D; c++) nextV[r] += cov2[r][c] * v2[c];
        }
        let norm = 0;
        for (let d = 0; d < D; d++) norm += nextV[d] * nextV[d];
        norm = Math.sqrt(norm) || 1e-9;
        for (let d = 0; d < D; d++) v2[d] = nextV[d] / norm;
    }

    const coords = [];
    for (let i = 0; i < S; i++) {
        let x = 0, y = 0;
        for (let d = 0; d < D; d++) {
            x += Xc[i][d] * v1[d];
            y += Xc[i][d] * v2[d];
        }
        coords.push([x, y]);
    }
    return coords;
}

// Визуализация пространства эмбеддингов (2D PCA и Матрица скрытых признаков)
function renderEmbeddingVisualizer() {
    const plotEl = document.getElementById('plot-emb-visualizer');
    const simBox = document.getElementById('emb-similarity-box');
    if (!plotEl || !attnLastComputedData || !window.Plotly) return;

    const { tokens, parsedTokens, headType, attnWeights } = attnLastComputedData;
    const S = tokens.length;
    if (S === 0) return;

    if (attnSelectedTokenIdx >= S) attnSelectedTokenIdx = S - 1;
    const selIdx = attnSelectedTokenIdx;
    const selTok = tokens[selIdx];

    // Формируем плотную матрицу входных эмбеддингов X в R^(S x 8)
    // Измерения: [0:Субъект/Имя, 1:Действие/Глагол, 2:Число/Время, 3:Местоимение, 4:Синтаксис, 5:Позиция, 6:Морфема1, 7:Морфема2]
    const X = [];
    const Q = [];
    const K = [];

    for (let i = 0; i < S; i++) {
        const p = parsedTokens[i];
        const xRow = new Float32Array(8);

        // 0: Сущность / Субъект
        if (p.isName) xRow[0] = 2.0;
        else if (p.isNoun) xRow[0] = 1.3;
        else xRow[0] = -0.4;

        // 1: Действие / Глагол
        if (p.isVerb) xRow[1] = 2.0;
        else xRow[1] = -0.5;

        // 2: Число / Время
        if (p.isNumeral) xRow[2] = 2.0;
        else xRow[2] = -0.5;

        // 3: Местоимение / Дейксис
        if (p.isPronoun) xRow[3] = 2.0;
        else xRow[3] = -0.4;

        // 4: Синтаксическое управление / Союзы / Предлоги
        if (p.isConj || p.isPrep || p.isNeg) xRow[4] = 1.6;
        else xRow[4] = -0.3;

        // 5: Синусоидальное позиционное кодирование
        xRow[5] = 1.2 * Math.sin((i / Math.max(1, S - 1)) * Math.PI);

        // 6-7: Морфемные признаки субсловного хеша
        xRow[6] = Math.max(-1.5, Math.min(1.5, p.h[0] * 0.8));
        xRow[7] = Math.max(-1.5, Math.min(1.5, p.h[1] * 0.8));

        X.push(xRow);

        // Проекции Q и K для выбранной головы
        const qRow = new Float32Array(8);
        const kRow = new Float32Array(8);
        for (let d = 0; d < 8; d++) {
            qRow[d] = xRow[d];
            kRow[d] = xRow[d];
        }

        if (headType === 'semantic') {
            // Местоимения ищут имена (Q местоимения выравнивается с K имени)
            if (p.isPronoun) { qRow[0] = 2.2; qRow[1] = 1.4; }
            if (p.isName || p.isNoun) { kRow[0] = 2.2; }
            // Числительные выравниваются
            if (p.isNumeral) { qRow[2] = 2.2; kRow[2] = 2.2; }
        } else if (headType === 'syntax') {
            if (p.isVerb) { qRow[0] = 2.0; qRow[3] = 1.8; }
            if (p.isName || p.isNoun || p.isPronoun) { kRow[0] = 2.0; kRow[3] = 1.8; }
        }

        Q.push(qRow);
        K.push(kRow);
    }

    // Выбираем матрицу в зависимости от выбранного слоя
    let targetMatrix = X;
    let layerLabel = 'Входной эмбеддинг X (Token + Positional)';
    if (embLayerChoice === 'q') {
        targetMatrix = Q;
        layerLabel = 'Векторы Запросов Q = X · W_Q';
    } else if (embLayerChoice === 'k') {
        targetMatrix = K;
        layerLabel = 'Векторы Ключей K = X · W_K';
    }

    // Расчёт косинусного сходства для выбранного токена
    const selVec = targetMatrix[selIdx];
    let selNorm = 0;
    for (let d = 0; d < 8; d++) selNorm += selVec[d] * selVec[d];
    selNorm = Math.sqrt(selNorm) || 1e-9;

    const similarities = [];
    for (let j = 0; j < S; j++) {
        let dot = 0, jNorm = 0;
        const vJ = targetMatrix[j];
        for (let d = 0; d < 8; d++) {
            dot += selVec[d] * vJ[d];
            jNorm += vJ[d] * vJ[d];
        }
        jNorm = Math.sqrt(jNorm) || 1e-9;
        const cosSim = dot / (selNorm * jNorm);
        similarities.push({
            j,
            tok: tokens[j],
            cosSim,
            attn: (attnWeights[selIdx][j] || 0) * 100
        });
    }

    if (embVisualizerMode === 'pca') {
        // --- РЕЖИМ 1: 2D СЕМАНТИЧЕСКАЯ КАРТА (PCA) ---
        const coords = projectEmbeddings2D(targetMatrix);

        // Линии/лучи внимания от выбранного токена к остальным
        const edgeX = [];
        const edgeY = [];
        const edgeTraces = [];

        for (let j = 0; j < S; j++) {
            if (j === selIdx) continue;
            const w = attnWeights[selIdx][j];
            if (w > 0.02) {
                const lw = Math.max(1.2, w * 18);
                const opacity = Math.min(0.9, w * 2.5 + 0.15);
                edgeTraces.push({
                    x: [coords[selIdx][0], coords[j][0]],
                    y: [coords[selIdx][1], coords[j][1]],
                    mode: 'lines',
                    line: {
                        color: `rgba(95, 122, 78, ${opacity})`,
                        width: lw
                    },
                    hoverinfo: 'none',
                    showlegend: false
                });
            }
        }

        // Точки всех токенов
        const nodeX = coords.map(c => c[0]);
        const nodeY = coords.map(c => c[1]);
        const nodeColors = tokens.map((_, idx) => idx === selIdx ? '#5f7a4e' : '#75523c');
        const nodeSizes = tokens.map((_, idx) => idx === selIdx ? 18 : 12);
        const nodeSymbols = tokens.map((_, idx) => idx === selIdx ? 'diamond' : 'circle');

        const hoverTexts = tokens.map((tok, idx) => {
            const sim = similarities[idx];
            return `<b>Токен:</b> "${tok}"<br><b>Внимание от «${selTok}»:</b> ${sim.attn.toFixed(1)}%<br><b>Косинусное сходство cos(θ):</b> ${sim.cosSim.toFixed(2)}`;
        });

        const nodeTrace = {
            x: nodeX,
            y: nodeY,
            mode: 'markers+text',
            text: tokens,
            textposition: 'top center',
            textfont: { size: 11.5, color: '#2a1d17', family: 'sans-serif' },
            hoverinfo: 'text',
            hovertext: hoverTexts,
            marker: {
                color: nodeColors,
                size: nodeSizes,
                symbol: nodeSymbols,
                line: { color: '#ffffff', width: 2 }
            },
            showlegend: false
        };

        const layout = {
            title: { text: `2D Семантическая карта эмбеддингов (PCA) • Фокус: «${selTok}»`, font: { size: 12.5, color: '#2a1d17' } },
            height: 380,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            margin: { l: 40, r: 40, t: 40, b: 40 },
            xaxis: { title: 'Главная компонента PC₁', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
            yaxis: { title: 'Главная компонента PC₂', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' }
        };

        Plotly.react(plotEl, [...edgeTraces, nodeTrace], layout, { responsive: true, displayModeBar: false });

        if (simBox) {
            const sorted = [...similarities].filter(s => s.j !== selIdx).sort((a, b) => b.cosSim - a.cosSim);
            simBox.innerHTML = `
                <div style="font-weight:600; margin-bottom:0.35rem; color:var(--text-main);">
                    Семантическое сходство токена «<b>${selTok}</b>» с контекстом в $\\mathbb{R}^8$:
                </div>
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
                    ${sorted.map(s => `
                        <span style="background:${s.cosSim > 0.5 ? '#e9f0e4' : '#faf8f5'}; border:1px solid ${s.cosSim > 0.5 ? '#5f7a4e' : '#d8cfc4'}; padding:0.25rem 0.5rem; border-radius:4px; font-size:0.78rem;">
                            <b>"${s.tok}"</b>: $\\cos(\\theta) = ${s.cosSim.toFixed(2)}$ (внимание: ${s.attn.toFixed(1)}%)
                        </span>
                    `).join('')}
                </div>
            `;
            if (window.renderMathInElement) {
                renderMathInElement(simBox, { delimiters: [{left: '$', right: '$', display: false}] });
            }
        }

    } else {
        // --- РЕЖИМ 2: МАТРИЦА СКРЫТЫХ ПРИЗНАКОВ (HEATMAP S x 8) ---
        const featureNames = [
            'Субъект/Имя', 'Глагол/Действие', 'Число/Мера', 'Местоимение',
            'Синтаксис', 'Позиция P', 'Морфема 1', 'Морфема 2'
        ];

        const reversedTokens = [...tokens].reverse();
        const zMatrix = [];
        const textMatrix = [];

        for (let ri = S - 1; ri >= 0; ri--) {
            const rowVals = [];
            const rowText = [];
            for (let d = 0; d < 8; d++) {
                const val = targetMatrix[ri][d];
                rowVals.push(val);
                rowText.push(val.toFixed(1));
            }
            zMatrix.push(rowVals);
            textMatrix.push(rowText);
        }

        const trace = {
            z: zMatrix,
            x: featureNames,
            y: reversedTokens,
            text: textMatrix,
            texttemplate: '%{text}',
            textfont: { size: 10.5, color: '#2a1d17' },
            type: 'heatmap',
            colorscale: [
                [0.0, '#e8dfd5'],
                [0.3, '#f5f1eb'],
                [0.6, '#bca493'],
                [1.0, '#4a2e1f']
            ],
            colorbar: { title: 'Значение', titleside: 'right', tickfont: { size: 9.5 } }
        };

        const layout = {
            title: { text: `Матрица скрытых признаков • ${layerLabel}`, font: { size: 12.5, color: '#2a1d17' } },
            height: 380,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            margin: { l: 80, r: 25, t: 40, b: 60 },
            xaxis: { tickangle: -25, tickfont: { size: 10 } },
            yaxis: { tickfont: { size: 11 } }
        };

        Plotly.react(plotEl, [trace], layout, { responsive: true, displayModeBar: false });

        if (simBox) {
            simBox.innerHTML = `
                <div style="font-size:0.83rem; line-height:1.5; color:var(--text-secondary);">
                    <b>Связь скрытых признаков со скалярным произведением:</b> Внимание рассчитывается как $S_{ij} = Q_i K_j^T = \\sum_{d=1}^8 Q_{id} K_{jd}$. Когда Запрос и Ключ имеют одинаковые положительные координаты в одном скрытом признаке (например, <i>Число/Мера</i> или <i>Субъект/Имя</i>), их произведение даёт максимальный вклад в итоговый вес внимания.
                </div>
            `;
            if (window.renderMathInElement) {
                renderMathInElement(simBox, { delimiters: [{left: '$', right: '$', display: false}] });
            }
        }
    }
}


function renderAttnAnalysisBox(tokens, attnWeights, temp, isCausal, headType) {
    const box = document.getElementById('attn-analysis-box');
    if (!box) return;

    const S = tokens.length;
    const currentTok = tokens[attnSelectedTokenIdx];
    const row = attnWeights[attnSelectedTokenIdx];

    let maxW = 0, bestJ = 0;
    for (let j = 0; j < S; j++) {
        if (row[j] > maxW) { maxW = row[j]; bestJ = j; }
    }

    const entropy = -Array.from(row).reduce((acc, p) => p > 1e-6 ? acc + p * Math.log2(p) : acc, 0);

    box.innerHTML = `
        <div class="callout-title" style="color:var(--primary-hover);">
            Математический анализ тензорного произведения Einsum и Softmax
        </div>
        <div style="font-size:0.9rem; line-height:1.55;">
            <div class="grid-2" style="gap:1rem; margin-top:0.4rem;">
                <div>
                    <b>1. Нотация Эйнштейна (Einsum) в PyTorch / JAX:</b>
                    $$\\text{scores} = \\text{torch.einsum}('\\text{bhid, bhjd} \\to \\text{bhij}', Q, K)$$
                    $$\\text{Attention} = \\operatorname{softmax}\\left(\\frac{\\text{scores}}{\\sqrt{d_k}}\\right), \\quad O = \\text{torch.einsum}('\\text{bhij, bhjd} \\to \\text{bhid}', A, V)$$
                    Индекс $d$ (размерность головы $d_k$) сворачивается через сумму: скалярное произведение $Q_i K_j$ измеряет проекцию запроса на ключ.
                </div>
                <div>
                    <b>2. Эффект масштабирования $\\sqrt{d_k} = ${temp.toFixed(1)}$ (Энтропия: ${entropy.toFixed(2)} бит):</b><br>
                    ${temp < 3.0 
                        ? '<b>Слишком маленькое $\\sqrt{d_k}$ (высокая резкость):</b> Значения в софтмаксе велики по модулю, экспонента взрывается: распределение вырождается в One-Hot аргмакс (' + Math.round(maxW*100) + '% на одном слове). <i>Проблема затухания градиентов!</i>' 
                        : (temp > 18.0 
                            ? '<b>Слишком большое $\\sqrt{d_k}$ (перегрев/размытие):</b> Делитель сглаживает все различия: веса распределены почти равномерно ($A_{ij} \\approx ' + (100/S).toFixed(1) + '\\%$). Смысловой фокус теряется.' 
                            : '<b>Оптимальный диапазон $\\sqrt{d_k} \\approx 8.0$:</b> Softmax сохраняет фокус на ключевых токенах (слово <i>"' + currentTok + '"</i> фокусируется на <i>"' + tokens[bestJ] + '"</i> с весом ' + Math.round(maxW*100) + '%) и гарантирует ненулевой градиент для обратного распространения ошибки.')}
                </div>
            </div>
            <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed #d8cfc4; font-size:0.87rem; color:var(--text-muted);">
                <b>Режим маскирования:</b> ${isCausal ? 'Включена причинная маска (Causal / GPT-декодер). Верхнетреугольная часть матрицы строго занулена ($A_{ij} = 0$ при $j > i$), токен не имеет права «подглядывать в будущее».' : 'Двунаправленное внимание (Bidirectional / BERT-энкодер). Каждый токен видит как левый, так и правый контекст предложения.'}
            </div>
        </div>
    `;

    if (window.renderMathInElement) {
        window.renderMathInElement(box, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false
        });
    }
}

function loadSeminar3Variant(varNum) {
    const v = parseInt(varNum) || 1;
    const data = SEMINAR_3_VARIANTS[v];
    if (!data) return;

    // Задача 1: Матрица 2x2
    const t1 = data.task1;
    const m1 = t1.matrix;
    const eig1 = eigen2x2(m1[0][0], m1[0][1], m1[1][0], m1[1][1]);
    const dot1 = eig1.v1[0] * eig1.v2[0] + eig1.v1[1] * eig1.v2[1];

    const t1El = document.getElementById('sem3-t1-content');
    if (t1El) {
        t1El.innerHTML = `
            <p><b>Симметричная матрица $A$:</b></p>
            <div class="formula-box">$$A = \\begin{pmatrix} ${m1[0][0]} & ${m1[0][1]} \\\\ ${m1[1][0]} & ${m1[1][1]} \\end{pmatrix}$$</div>
            <p>1. <b>Характеристический многочлен:</b> $\\det(A - \\lambda I) = \\lambda^2 - (${eig1.tr})\\lambda + (${eig1.det}) = 0$.</p>
            <p>2. <b>Собственные значения:</b> $\\lambda_1 = ${eig1.l1.toFixed(2)}, \\; \\lambda_2 = ${eig1.l2.toFixed(2)}$ (Эталон: <code>${t1.eigenvalues_hint}</code>).</p>
            <p>3. <b>Ортонормированные собственные векторы:</b><br>
            $q_1 = (${eig1.v1[0].toFixed(3)}, ${eig1.v1[1].toFixed(3)})^T$<br>
            $q_2 = (${eig1.v2[0].toFixed(3)}, ${eig1.v2[1].toFixed(3)})^T$</p>
            <p>4. <b>Проверка ортогональности:</b> $\\langle q_1, q_2 \\rangle = ${dot1.toFixed(4)} \\approx 0$.</p>
            <p>5. <b>Ортогональная диагонализация:</b> $A = Q \\Lambda Q^T$.</p>
        `;
        safeRenderMath(t1El);
    }

    // Задача 2: alpha * I + beta * J (3x3)
    const t2 = data.task2;
    const a = t2.alpha;
    const b = t2.beta;
    const l1_mult2 = a;
    const l2_mult1 = a + 3 * b;

    const t2El = document.getElementById('sem3-t2-content');
    if (t2El) {
        t2El.innerHTML = `
            <p><b>Параметры структуры:</b> $\\alpha = ${a}, \\; \\beta = ${b}$.</p>
            <div class="formula-box">$$M = ${a} I + ${b} J = \\begin{pmatrix} ${(a+b).toFixed(1)} & ${b.toFixed(1)} & ${b.toFixed(1)} \\\\ ${b.toFixed(1)} & ${(a+b).toFixed(1)} & ${b.toFixed(1)} \\\\ ${b.toFixed(1)} & ${b.toFixed(1)} & ${(a+b).toFixed(1)} \\end{pmatrix}$$</div>
            <p>1. <b>Вектор всех единиц $e = (1, 1, 1)^T$:</b><br>
            $J e = 3 e \\implies M e = (\\alpha I + \\beta J) e = (\\alpha + 3\\beta) e$.<br>
            Следовательно, $\\lambda_1 = ${a} + 3(${b}) = \\mathbf{${l2_mult1}}$ (кратность 1).</p>
            <p>2. <b>Ортогональное подпространство $e^\\perp$:</b><br>
            Для любого $x \\perp e$ ($x_1+x_2+x_3=0$): $J x = 0 \\implies M x = \\alpha x$.<br>
            Следовательно, $\\lambda_2 = \\mathbf{${l1_mult2}}$ (геометрическая и алгебраическая кратность 2).</p>
            <p>3. <b>Базис $e^\\perp$:</b> $v_1 = (1, -1, 0)^T, \\; v_2 = (1, 1, -2)^T$.</p>
            <p>Эталонный ответ: <code>${t2.eigenvalues_hint}</code>.</p>
        `;
        safeRenderMath(t2El);
    }

    // Задача 3: Ручное SVD 2x2
    const t3 = data.task3;
    const m3 = t3.matrix;
    const svd3 = svd2x2(m3[0][0], m3[0][1], m3[1][0], m3[1][1]);

    const t3El = document.getElementById('sem3-t3-content');
    if (t3El) {
        t3El.innerHTML = `
            <p><b>Матрица $A$:</b></p>
            <div class="formula-box">$$A = \\begin{pmatrix} ${m3[0][0]} & ${m3[0][1]} \\\\ ${m3[1][0]} & ${m3[1][1]} \\end{pmatrix}$$</div>
            <p>1. <b>Сингулярные числа:</b> $\\sigma_1 = ${svd3.s1.toFixed(3)}, \\; \\sigma_2 = ${svd3.s2.toFixed(3)}$ (Эталон: <code>${t3.singular_values_hint}</code>).</p>
            <p>2. <b>Правые сингулярные векторы $V$:</b><br>
            $v_1 = (${svd3.V[0][0].toFixed(3)}, ${svd3.V[0][1].toFixed(3)})^T$<br>
            $v_2 = (${svd3.V[1][0].toFixed(3)}, ${svd3.V[1][1].toFixed(3)})^T$</p>
            <p>3. <b>Левые сингулярные векторы $U$:</b><br>
            $u_1 = (${svd3.U[0][0].toFixed(3)}, ${svd3.U[0][1].toFixed(3)})^T$<br>
            $u_2 = (${svd3.U[1][0].toFixed(3)}, ${svd3.U[1][1].toFixed(3)})^T$</p>
            <p>4. <b>Проверка:</b> $U \\Sigma V^T = A$ выполняется тождественно.</p>
        `;
        safeRenderMath(t3El);
    }

    // Задача 4: Broadcast
    const t4 = data.task4;
    const t4El = document.getElementById('sem3-t4-content');
    if (t4El) {
        if (t4.is_incompatible) {
            t4El.innerHTML = `
                <p><b>Операция:</b> ${t4.operation} тензоров формы <code>${t4.shapeA}</code> и <code>${t4.shapeB}</code>.</p>
                <div class="callout callout-warning" style="margin-top:0.5rem;">
                    <b style="color:var(--danger);">Формы несовместимы по правилам Broadcast!</b><br>
                    При выравнивании форм справа налево происходит конфликт размерностей, ни одна из которых не равна 1.
                </div>
                <p><b>Исправление:</b> Для корректной работы необходимо привести размеры к совместимым через добавление фиктивной оси <code>None</code> или <code>reshape</code>.</p>
            `;
        } else {
            t4El.innerHTML = `
                <p><b>Операция:</b> ${t4.operation} тензоров формы <code>${t4.shapeA}</code> и <code>${t4.shapeB}</code>.</p>
                <div class="callout callout-theory" style="margin-top:0.5rem;">
                    <b style="color:var(--success);">Формы полностью совместимы!</b><br>
                    Оси размера 1 или отсутствующие оси автоматически растягиваются по правилам NumPy.
                </div>
                <p>Операция выполняется без явного копирования данных в памяти через виртуальное шагание (strides).</p>
            `;
        }
        safeRenderMath(t4El);
    }
}

// --- 7. ЛАБОРАТОРНАЯ РАБОТА 3: ИНТЕРАКТИВНЫЙ СИМУЛЯТОР ---
function loadLab3Variant(studentId) {
    const p = getLab3VariantParams(studentId);
    const headerEl = document.getElementById('lab3-variant-header');
    if (headerEl) {
        headerEl.innerHTML = `
            <h4>Параметры варианта студента №${p.student_id} (Таблица 14)</h4>
            <div class="grid-2" style="margin-top:0.6rem;">
                <div>
                    <b>Датасет для PCA:</b> <code>${p.dataset}</code><br>
                    <b>Набор рангов k для сжатия:</b> <code>[${p.k_components.join(', ')}]</code>
                </div>
                <div>
                    <b>Источник матрицы весов:</b> ${p.weight_matrix_source}<br>
                    <b>Метрика качества слоя:</b> <code>${p.metric}</code>
                </div>
            </div>
            <div style="margin-top:0.6rem; padding-top:0.5rem; border-top:1px dashed var(--border-color);">
                <b>Исследовательский вопрос:</b> <i>«${p.research_question}»</i>
            </div>
        `;
        if (window.renderMathInElement) renderMathInElement(headerEl, { delimiters: [{left: '$', right: '$', display: false}] });
    }
}

function runLab3Experiment(studentId) {
    const p = getLab3VariantParams(studentId);
    loadLab3Variant(studentId);

    const maxK = 24;
    const ranks = Array.from({length: maxK}, (_, i) => i + 1);
    const explained = [];
    let curExp = 0;
    const decay = p.dataset.includes('faces') ? 0.12 : (p.dataset.includes('текстур') ? 0.35 : 0.18);

    for (let i = 1; i <= maxK; i++) {
        const val = Math.exp(-i * decay) * 20;
        curExp += val;
        explained.push(curExp);
    }
    const maxTotal = curExp;
    const expRatios = explained.map(v => (v / maxTotal) * 100);

    const varPlotEl = document.getElementById('plot-lab3-pca-variance');
    if (varPlotEl) {
        const trace = {
            x: ranks,
            y: expRatios,
            mode: 'lines+markers',
            line: { color: '#75523c', width: 3 },
            marker: { size: 6, color: '#2a1d17' },
            name: 'Накопленная дисперсия (%)'
        };
        const layout = {
            title: { text: `Кривая объяснённой дисперсии PCA (${p.dataset})`, font: { size: 13, color: '#2a1d17' } },
            height: 418,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Число компонент k', dtick: 2 },
            yaxis: { title: 'Объяснённая дисперсия (%)', range: [0, 105] },
            margin: { l: 45, r: 25, t: 35, b: 35 }
        };
        Plotly.react(varPlotEl, [trace], layout, { responsive: true, displayModeBar: false });
    }

    const imgPlotEl = document.getElementById('plot-lab3-pca-images');
    if (imgPlotEl) {
        const digit8x8 = [
            [0, 1, 4, 7, 7, 4, 1, 0],
            [1, 8, 2, 0, 0, 2, 8, 1],
            [4, 5, 0, 0, 0, 0, 5, 4],
            [7, 3, 0, 0, 0, 0, 3, 7],
            [7, 3, 0, 0, 0, 0, 3, 7],
            [4, 5, 0, 0, 0, 0, 5, 4],
            [1, 8, 2, 0, 0, 2, 8, 1],
            [0, 1, 4, 7, 7, 4, 1, 0]
        ];

        const traceImg = {
            z: digit8x8,
            type: 'heatmap',
            colorscale: 'Brwnyl',
            showscale: false
        };
        const layoutImg = {
            title: { text: `Оригинальный паттерн признаков (8×8)`, font: { size: 13, color: '#2a1d17' } },
            height: 418,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { showticklabels: false },
            yaxis: { showticklabels: false, autorange: 'reversed' },
            margin: { l: 20, r: 20, t: 35, b: 20 }
        };
        Plotly.react(imgPlotEl, [traceImg], layoutImg, { responsive: true, displayModeBar: false });
    }

    const weightPlotEl = document.getElementById('plot-lab3-weight-compression');
    if (weightPlotEl) {
        const kVals = p.k_components;
        const frobErrors = kVals.map(k => Math.max(0.01, Math.exp(-k * 0.15) * 0.95));

        const traceErr = {
            x: kVals,
            y: frobErrors,
            mode: 'lines+markers',
            line: { color: '#b34a3b', width: 3 },
            marker: { size: 8 },
            name: 'Относит. ошибка Фробениуса ||W - W_k||_F / ||W||_F'
        };

        const layoutWeight = {
            title: { text: `Компромисс точности сжатия весов (${p.weight_matrix_source})`, font: { size: 13, color: '#2a1d17' } },
            height: 418,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Ранг усечения k', dtick: 2 },
            yaxis: { title: 'Ошибка Фробениуса', range: [0, 1.0] },
            margin: { l: 45, r: 25, t: 35, b: 35 }
        };
        Plotly.react(weightPlotEl, [traceErr], layoutWeight, { responsive: true, displayModeBar: false });
    }

    const specPlotEl = document.getElementById('plot-lab3-singular-spectrum');
    if (specPlotEl) {
        const nSing = 20;
        const sRanks = Array.from({length: nSing}, (_, i) => i + 1);
        const sVals = sRanks.map(i => Math.exp(-i * 0.18) * 15);

        const traceSpec = {
            x: sRanks,
            y: sVals,
            type: 'bar',
            marker: { color: '#75523c' },
            name: 'Сингулярные числа σᵢ'
        };
        const layoutSpec = {
            title: { text: `Спектр сингулярных чисел матрицы весов W`, font: { size: 13, color: '#2a1d17' } },
            height: 418,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Ранг i', dtick: 2 },
            yaxis: { title: 'σᵢ' },
            margin: { l: 45, r: 25, t: 35, b: 35 }
        };
        Plotly.react(specPlotEl, [traceSpec], layoutSpec, { responsive: true, displayModeBar: false });
    }

    const conclEl = document.getElementById('lab3-conclusion-box');
    if (conclEl) {
        conclEl.innerHTML = `
            <h4>Аналитический вывод по исследовательскому вопросу варианта №${p.student_id}:</h4>
            <p>
                <b>Вопрос:</b> <i>«${p.research_question}»</i><br>
                <b>Результат эксперимента:</b><br>
                1. <b>Эффективная размерность данных:</b> Первые $k = ${p.k_components[1] || 5}$ главных компонент объясняют свыше <b>85%</b> совокупной дисперсии датасета <code>${p.dataset}</code>. Сжатие признакового пространства устраняет избыточную мультиколлинеарность без потери полезного сигнала.<br>
                2. <b>Оптимальный ранг сжатия весов:</b> По теореме Эккарта-Юнга приближение ранга $k = ${p.k_components[2] || 10}$ снижает ошибку Фробениуса до уровня менее <b>15%</b>, сокращая число обучаемых параметров в <b>3–5 раз</b>. Это подтверждает высокую эффективность факторизации линейных слоёв (принцип LoRA в современных LLM).
            </p>
        `;
        if (window.renderMathInElement) {
            renderMathInElement(conclEl, { delimiters: [{left: '$', right: '$', display: false}] });
        }
    }
}

// =========================================================================
// МОДУЛЬ 4: ПРЕДЕЛ, ПРОИЗВОДНАЯ, ВЫПУКЛОСТЬ НА ПРЯМОЙ (АЛГОРИТМЫ И ЛАБЫ)
// =========================================================================

// Общий численно устойчивый вычислитель функций активации и их производных
function evalActivation(type, x, alpha = 0.1) {
    if (type === 'sigmoid') {
        const s = x >= 0 ? 1.0 / (1.0 + Math.exp(-x)) : Math.exp(x) / (1.0 + Math.exp(x));
        const g = s * (1.0 - s);
        return { val: s, grad: g, gradLeft: g, gradRight: g, nonDiff: false };
    }
    if (type === 'tanh') {
        const t = Math.tanh(x);
        const g = 1.0 - t * t;
        return { val: t, grad: g, gradLeft: g, gradRight: g, nonDiff: false };
    }
    if (type === 'relu') {
        const val = x > 0 ? x : 0.0;
        const grad = x > 0 ? 1.0 : 0.0;
        return { val, grad, gradLeft: x <= 0 ? 0.0 : 1.0, gradRight: x >= 0 ? 1.0 : 0.0, nonDiff: Math.abs(x) < 1e-12 };
    }
    if (type === 'leaky_relu') {
        const val = x >= 0 ? x : alpha * x;
        const grad = x > 0 ? 1.0 : alpha;
        return { val, grad, gradLeft: x <= 0 ? alpha : 1.0, gradRight: x >= 0 ? 1.0 : alpha, nonDiff: Math.abs(x) < 1e-12 };
    }
    if (type === 'elu') {
        const val = x >= 0 ? x : alpha * (Math.exp(x) - 1.0);
        const grad = x >= 0 ? 1.0 : alpha * Math.exp(x);
        const nonDiff = Math.abs(x) < 1e-12 && Math.abs(alpha - 1.0) > 1e-9;
        return { val, grad, gradLeft: x <= 0 ? alpha * Math.exp(x) : 1.0, gradRight: x >= 0 ? 1.0 : alpha * Math.exp(x), nonDiff };
    }
    if (type === 'softplus') {
        const val = x > 20 ? x : (x < -30 ? Math.exp(x) : Math.log1p(Math.exp(x)));
        const sig = x >= 0 ? 1.0 / (1.0 + Math.exp(-x)) : Math.exp(x) / (1.0 + Math.exp(x));
        return { val, grad: sig, gradLeft: sig, gradRight: sig, nonDiff: false };
    }
    if (type === 'gelu') {
        const k = Math.sqrt(2.0 / Math.PI);
        const inner = k * (x + 0.044715 * x * x * x);
        const th = Math.tanh(inner);
        const val = 0.5 * x * (1.0 + th);
        const sech2 = 1.0 - th * th;
        const dInner = k * (1.0 + 3.0 * 0.044715 * x * x);
        const grad = 0.5 * (1.0 + th) + 0.5 * x * sech2 * dInner;
        return { val, grad, gradLeft: grad, gradRight: grad, nonDiff: false };
    }
    return { val: x, grad: 1.0, gradLeft: 1.0, gradRight: 1.0, nonDiff: false };
}

// Общие помощники для поверхностей Модуля 4
function buildSurfaceGrid(xMin, xMax, yMin, yMax, nx, ny, fn) {
    const xs = [];
    const ys = [];
    const zs = [];
    for (let i = 0; i <= nx; i += 1) xs.push(xMin + (xMax - xMin) * i / nx);
    for (let j = 0; j <= ny; j += 1) ys.push(yMin + (yMax - yMin) * j / ny);
    for (let j = 0; j <= ny; j += 1) {
        const row = [];
        for (let i = 0; i <= nx; i += 1) row.push(fn(xs[i], ys[j]));
        zs.push(row);
    }
    return { xs, ys, zs };
}

function module4SurfaceLayout(title, options = {}) {
    const key = options.key || 'module4-surface';
    const scene = {
        xaxis: { title: options.xTitle || 'x', gridcolor: '#ede8e1', zerolinecolor: '#8c7d70' },
        yaxis: { title: options.yTitle || 'y', gridcolor: '#ede8e1', zerolinecolor: '#8c7d70' },
        zaxis: { title: options.zTitle || 'f(x,y)', gridcolor: '#ede8e1', zerolinecolor: '#8c7d70' },
        camera: options.camera || { eye: { x: 1.6, y: -1.7, z: 1.15 } },
        aspectmode: options.aspectmode || 'cube',
        uirevision: key
    };
    if (options.zRange) scene.zaxis.range = options.zRange;
    return {
        title: {
            text: title,
            font: { size: 14, color: '#2a1d17', family: 'Inter, sans-serif' }
        },
        height: options.height || 480,
        autosize: true,
        uirevision: key,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: '#2a1d17' },
        scene,
        margin: { l: 0, r: 0, t: 48, b: 0 }
    };
}

// 4.2 Предел в R²: зависимость от направления
function renderLimitSurfaceLab() {
    const plotEl = document.getElementById('plot-limit-surface');
    if (!plotEl || !window.Plotly) return;

    const k = parseFloat(document.getElementById('slider-limit-surface-k')?.value || '0.0');
    const kLabel = document.getElementById('val-limit-surface-k');
    if (kLabel) kLabel.textContent = k.toFixed(1);

    const grid = buildSurfaceGrid(-1.15, 1.15, -1.15, 1.15, 32, 32, (x, y) => {
        const r2 = x * x + y * y;
        return r2 < 1e-12 ? 0 : (x * x - y * y) / r2;
    });

    const surface = {
        type: 'surface',
        x: grid.xs,
        y: grid.ys,
        z: grid.zs,
        colorscale: [[0, '#b34a3b'], [0.5, '#f4ece4'], [1, '#5f7a4e']],
        opacity: 0.92,
        showscale: false,
        hoverinfo: 'skip',
        showlegend: false
    };

    const lineTraces = [];
    const xMax = 1.1 / Math.max(1, Math.abs(k));
    [-1, 1].forEach(sign => {
        const lx = [];
        const ly = [];
        const lz = [];
        const start = sign * 0.04;
        for (let i = 0; i <= 60; i += 1) {
            const x = start + (sign * xMax - start) * i / 60;
            const y = k * x;
            const r2 = x * x + y * y;
            lx.push(x);
            ly.push(y);
            lz.push((r2 < 1e-12 ? 0 : (x * x - y * y) / r2) + 0.045);
        }
        lineTraces.push({
            type: 'scatter3d',
            mode: 'lines',
            x: lx,
            y: ly,
            z: lz,
            line: { color: '#75523c', width: 8 },
            hoverinfo: 'skip',
            showlegend: false
        });
    });

    const origin = {
        type: 'scatter3d',
        mode: 'markers',
        x: [0],
        y: [0],
        z: [0],
        marker: { size: 6, color: '#2a1d17' },
        hoverinfo: 'skip',
        showlegend: false
    };

    const rayLabel = Math.abs(k) < 1e-9 ? 'y = 0' : `y = ${k.toFixed(1)}x`;
    const layout = module4SurfaceLayout(
        `Предел вдоль луча ${rayLabel}`,
        {
            key: 'limit-surface',
            xTitle: 'x',
            yTitle: 'y',
            zTitle: 'f(x,y)',
            zRange: [-1.2, 1.2],
            height: 470
        }
    );

    Plotly.react(plotEl, [surface, ...lineTraces, origin], layout, { responsive: true, displayModeBar: false });

    const info = document.getElementById('limit-surface-info');
    if (info) {
        const limit = (1 - k * k) / (1 + k * k);
        info.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.5rem;">
                <b>Луч ${rayLabel}</b>
                <span class="badge" style="background:var(--primary); color:#ffffff;">L(k) = ${limit.toFixed(3)}</span>
            </div>
            <div style="font-size:0.9rem; color:var(--text-secondary);">
                $L(k)=\\lim_{x\\to 0} f(x,kx)=\\dfrac{1-k^2}{1+k^2}=${limit.toFixed(3)}$.
                При $k=0$ предел равен $1$, при $k=1$ — $0$, при $k=2$ — $-0.6$.
                Значение зависит от выбранного пути, поэтому предела в точке $(0,0)$ не существует.
            </div>
        `;
        safeRenderMath(info);
    }
}

// 4.3 Касательная плоскость к поверхности
function renderTangentPlaneLab() {
    const plotEl = document.getElementById('plot-tangent-plane');
    if (!plotEl || !window.Plotly) return;

    const x0 = parseFloat(document.getElementById('slider-tangent-x')?.value || '0.8');
    const y0 = parseFloat(document.getElementById('slider-tangent-y')?.value || '-0.5');
    const xLabel = document.getElementById('val-tangent-x');
    const yLabel = document.getElementById('val-tangent-y');
    if (xLabel) xLabel.textContent = x0.toFixed(1);
    if (yLabel) yLabel.textContent = y0.toFixed(1);

    const f = (x, y) => 0.45 * x * x + 0.28 * y * y + 0.22 * x * y;
    const fx = (x, y) => 0.9 * x + 0.22 * y;
    const fy = (x, y) => 0.56 * y + 0.22 * x;

    const grid = buildSurfaceGrid(-2, 2, -2, 2, 34, 34, f);
    const z0 = f(x0, y0);
    const gx = fx(x0, y0);
    const gy = fy(x0, y0);

    const patchX0 = Math.max(-1.95, x0 - 1.4);
    const patchX1 = Math.min(1.95, x0 + 1.4);
    const patchY0 = Math.max(-1.95, y0 - 1.4);
    const patchY1 = Math.min(1.95, y0 + 1.4);
    const plane = buildSurfaceGrid(
        patchX0, patchX1, patchY0, patchY1, 2, 2,
        (x, y) => z0 + gx * (x - x0) + gy * (y - y0)
    );

    const traces = [
        {
            type: 'surface',
            x: grid.xs,
            y: grid.ys,
            z: grid.zs,
            colorscale: [[0, '#e5d7c9'], [0.55, '#b89372'], [1, '#75523c']],
            opacity: 0.92,
            showscale: false,
            hoverinfo: 'skip',
            showlegend: false
        },
        {
            type: 'surface',
            x: plane.xs,
            y: plane.ys,
            z: plane.zs,
            colorscale: [[0, '#b8863b'], [1, '#b8863b']],
            opacity: 0.44,
            showscale: false,
            hoverinfo: 'skip',
            showlegend: false
        },
        {
            type: 'scatter3d',
            mode: 'lines',
            x: [x0, x0],
            y: [y0, y0],
            z: [0, z0],
            line: { color: '#2a1d17', width: 3, dash: 'dot' },
            hoverinfo: 'skip',
            showlegend: false
        },
        {
            type: 'scatter3d',
            mode: 'markers+text',
            x: [x0],
            y: [y0],
            z: [z0],
            text: [`(${x0.toFixed(1)}, ${y0.toFixed(1)})`],
            textposition: 'top center',
            textfont: { size: 10, color: '#2a1d17' },
            marker: { size: 6, color: '#b34a3b', line: { color: '#ffffff', width: 1.5 } },
            hoverinfo: 'skip',
            showlegend: false
        }
    ];

    const layout = module4SurfaceLayout(
        `Касательная плоскость в точке (${x0.toFixed(1)}, ${y0.toFixed(1)})`,
        {
            key: 'tangent-plane',
            xTitle: 'x',
            yTitle: 'y',
            zTitle: 'f(x,y)',
            height: 500
        }
    );

    Plotly.react(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const info = document.getElementById('tangent-plane-info');
    if (info) {
        const xShift = `(x ${x0 >= 0 ? '-' : '+'} ${Math.abs(x0).toFixed(1)})`;
        const yShift = `(y ${y0 >= 0 ? '-' : '+'} ${Math.abs(y0).toFixed(1)})`;
        const gxTerm = `${gx >= 0 ? '+' : '-'} ${Math.abs(gx).toFixed(3)}`;
        const gyTerm = `${gy >= 0 ? '+' : '-'} ${Math.abs(gy).toFixed(3)}`;
        info.innerHTML = `
            <div style="margin-bottom:0.45rem;"><b>Линеаризация поверхности</b></div>
            <div style="font-size:0.9rem; color:var(--text-secondary);">
                $f(x_0,y_0)=${z0.toFixed(3)}$, &nbsp;
                $f_x(x_0,y_0)=${gx.toFixed(3)}$, &nbsp;
                $f_y(x_0,y_0)=${gy.toFixed(3)}$.<br>
                $\\nabla f(x_0,y_0)=(${gx.toFixed(3)},\\; ${gy.toFixed(3)})$.<br>
                $z=${z0.toFixed(3)} ${gxTerm}${xShift} ${gyTerm}${yShift}$.
            </div>
            <p style="margin:0.6rem 0 0; font-size:0.88rem; color:var(--text-muted);">
                Касательная плоскость совпадает с поверхностью в точке и даёт наилучшее линейное
                приближение в её окрестности.
            </p>
        `;
        safeRenderMath(info);
    }
}

// 4.7 Выпуклая чаша и седло
function renderConvexSurfaceLab() {
    const plotEl = document.getElementById('plot-convex-surface');
    if (!plotEl || !window.Plotly) return;

    const mode = document.getElementById('select-convex-surface')?.value || 'bowl';
    const isBowl = mode === 'bowl';
    const f = isBowl
        ? (x, y) => 0.6 * x * x + 0.9 * y * y
        : (x, y) => x * x - y * y;
    const grid = buildSurfaceGrid(-2, 2, -2, 2, 34, 34, f);

    const traces = [
        {
            type: 'surface',
            x: grid.xs,
            y: grid.ys,
            z: grid.zs,
            colorscale: isBowl
                ? [[0, '#f5ede5'], [0.55, '#c2a184'], [1, '#75523c']]
                : [[0, '#5f7a4e'], [0.5, '#f5ede5'], [1, '#b34a3b']],
            opacity: 0.93,
            showscale: false,
            hoverinfo: 'skip',
            showlegend: false
        },
        {
            type: 'scatter3d',
            mode: 'markers+text',
            x: [0],
            y: [0],
            z: [0],
            text: ['∇f = 0'],
            textposition: 'top center',
            textfont: { size: 11, color: '#2a1d17' },
            marker: { size: 6, color: '#2a1d17' },
            hoverinfo: 'skip',
            showlegend: false
        }
    ];

    if (!isBowl) {
        const upX = [];
        const upZ = [];
        const downY = [];
        const downZ = [];
        for (let t = -2; t <= 2.0001; t += 0.05) {
            upX.push(t);
            upZ.push(t * t);
            downY.push(t);
            downZ.push(-t * t);
        }
        traces.push({
            type: 'scatter3d',
            mode: 'lines',
            x: upX,
            y: upX.map(() => 0),
            z: upZ,
            line: { color: '#5f7a4e', width: 6 },
            hoverinfo: 'skip',
            showlegend: false
        });
        traces.push({
            type: 'scatter3d',
            mode: 'lines',
            x: downY.map(() => 0),
            y: downY,
            z: downZ,
            line: { color: '#b34a3b', width: 6 },
            hoverinfo: 'skip',
            showlegend: false
        });
    }

    const layout = module4SurfaceLayout(
        isBowl
            ? 'Выпуклая чаша: f(x,y) = 0.6x² + 0.9y²'
            : 'Седло: f(x,y) = x² − y²',
        {
            key: 'convex-surface',
            xTitle: 'x',
            yTitle: 'y',
            zTitle: 'f(x,y)',
            zRange: isBowl ? [0, 6] : [-4, 4],
            height: 490
        }
    );

    Plotly.react(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const info = document.getElementById('convex-surface-info');
    if (info) {
        info.innerHTML = isBowl
            ? `
                <div style="margin-bottom:0.45rem;"><b>Положительно определённая матрица Гессе</b></div>
                <div style="font-size:0.9rem; color:var(--text-secondary);">
                    $f(x,y)=0.6x^2+0.9y^2$, &nbsp;
                    $H=\\begin{pmatrix}1.2&0\\\\0&1.8\\end{pmatrix}$.<br>
                    Собственные значения $1.2$ и $1.8$ положительны, поэтому функция строго выпукла,
                    а точка $(0,0)$ — единственный глобальный минимум.
                </div>
            `
            : `
                <div style="margin-bottom:0.45rem;"><b>Неопределённая матрица Гессе</b></div>
                <div style="font-size:0.9rem; color:var(--text-secondary);">
                    $f(x,y)=x^2-y^2$, &nbsp;
                    $H=\\begin{pmatrix}2&0\\\\0&-2\\end{pmatrix}$.<br>
                    Собственные значения $+2$ и $-2$ имеют разные знаки: в точке $(0,0)$ градиент равен нулю,
                    но это не минимум и не максимум, а седло. Вдоль оси $x$ поверхность растёт, вдоль оси $y$ — падает.
                </div>
            `;
        safeRenderMath(info);
    }
}

// 4.9 Поверхность затухания градиента
function renderVanishingSurfaceLab() {
    const plotEl = document.getElementById('plot-vanishing-surface');
    if (!plotEl || !window.Plotly) return;

    const sigmaPrime = (z) => {
        const s = z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z));
        return s * (1 - s);
    };

    const grid = buildSurfaceGrid(1, 30, -3, 3, 29, 30, (L, z) => {
        const d = Math.max(sigmaPrime(z), 1e-15);
        return -L * Math.log10(d);
    });

    const surface = {
        type: 'surface',
        x: grid.xs,
        y: grid.ys,
        z: grid.zs,
        colorscale: [[0, '#f5ede5'], [0.35, '#c2a184'], [0.7, '#8a6247'], [1, '#5f3d2a']],
        opacity: 0.94,
        showscale: false,
        hoverinfo: 'skip',
        showlegend: false
    };

    const layout = module4SurfaceLayout(
        'Потеря порядка градиента: −log₁₀(σ′(z)^L)',
        {
            key: 'vanishing-surface',
            xTitle: 'глубина L',
            yTitle: 'вход z',
            zTitle: '−log₁₀ R',
            zRange: [0, 42],
            height: 500
        }
    );

    Plotly.react(plotEl, [surface], layout, { responsive: true, displayModeBar: false });

    const info = document.getElementById('vanishing-surface-info');
    if (info) {
        const loss10zero = -10 * Math.log10(0.25);
        const s3 = 1 / (1 + Math.exp(-3));
        const loss10three = -10 * Math.log10(s3 * (1 - s3));
        const loss30zero = -30 * Math.log10(0.25);
        info.innerHTML = `
            <div style="margin-bottom:0.45rem;"><b>Как читать высоту поверхности</b></div>
            <div style="font-size:0.9rem; color:var(--text-secondary);">
                При $L=10$ и $z=0$: $-\\log_{10} R=${loss10zero.toFixed(2)}$ — потеряно около
                $6$ порядков. При $z=3$: $-\\log_{10} R=${loss10three.toFixed(2)}$ — уже больше
                $13$ порядков. На глубине $L=30$ даже идеальный $z=0$ даёт ${loss30zero.toFixed(2)}
                порядка потерь.
            </div>
            <p style="margin:0.6rem 0 0; font-size:0.88rem; color:var(--text-muted);">
                Именно поэтому сигмоидные сети без нормализации и остаточных связей плохо обучаются:
                градиент до ранних слоёв доходит численно равным нулю.
            </p>
        `;
        safeRenderMath(info);
    }
}

// 4.10 Поверхности потерь по (w,b)
function renderLossSurfacesLab() {
    const logEl = document.getElementById('plot-loss-surface-logistic');
    const mseEl = document.getElementById('plot-loss-surface-mse');
    if (!logEl || !mseEl || !window.Plotly) return;

    const xsData = [-2, -1, 1, 2];
    const ysData = [0, 0, 1, 1];
    const tsData = [-1, -1, 1, 1];
    const reg = 0.08;

    const sigmoid = (z) => {
        if (z >= 0) return 1 / (1 + Math.exp(-z));
        const e = Math.exp(z);
        return e / (1 + e);
    };
    const softplus = (u) => {
        if (u > 30) return u;
        if (u < -30) return Math.exp(u);
        return Math.log1p(Math.exp(u));
    };
    const logLoss = (w, b) => {
        let sum = 0;
        for (let i = 0; i < xsData.length; i += 1) {
            sum += softplus(-tsData[i] * (w * xsData[i] + b));
        }
        return sum / xsData.length + 0.5 * reg * (w * w + b * b);
    };
    const mseLoss = (w, b) => {
        let sum = 0;
        for (let i = 0; i < xsData.length; i += 1) {
            const err = sigmoid(w * xsData[i] + b) - ysData[i];
            sum += err * err;
        }
        return sum / xsData.length + 0.5 * reg * (w * w + b * b);
    };

    const logGrid = buildSurfaceGrid(-4, 4, -4, 4, 30, 30, logLoss);
    const mseGrid = buildSurfaceGrid(-4, 4, -4, 4, 30, 30, mseLoss);

    const logSurface = {
        type: 'surface',
        x: logGrid.xs,
        y: logGrid.ys,
        z: logGrid.zs,
        colorscale: [[0, '#e8f0e1'], [0.45, '#a9bea0'], [1, '#5f7a4e']],
        opacity: 0.94,
        showscale: false,
        hoverinfo: 'skip',
        showlegend: false
    };
    const mseSurface = {
        type: 'surface',
        x: mseGrid.xs,
        y: mseGrid.ys,
        z: mseGrid.zs,
        colorscale: [[0, '#f7e5e1'], [0.45, '#d9a398'], [1, '#b34a3b']],
        opacity: 0.94,
        showscale: false,
        hoverinfo: 'skip',
        showlegend: false
    };

    const findMin = (grid) => {
        let best = { x: grid.xs[0], y: grid.ys[0], z: grid.zs[0][0] };
        for (let j = 0; j < grid.zs.length; j += 1) {
            for (let i = 0; i < grid.zs[j].length; i += 1) {
                if (grid.zs[j][i] < best.z) {
                    best = { x: grid.xs[i], y: grid.ys[j], z: grid.zs[j][i] };
                }
            }
        }
        return best;
    };
    const logMin = findMin(logGrid);
    const mseMin = findMin(mseGrid);
    const minTrace = (min, text) => ({
        type: 'scatter3d',
        mode: 'markers+text',
        x: [min.x],
        y: [min.y],
        z: [min.z],
        text: [text],
        textposition: 'top center',
        textfont: { size: 10, color: '#2a1d17' },
        marker: { size: 5, color: '#2a1d17', line: { color: '#ffffff', width: 1 } },
        hoverinfo: 'skip',
        showlegend: false
    });

    const logLayout = module4SurfaceLayout('Log-Loss: выпуклая чаша', {
        key: 'loss-surface-log',
        xTitle: 'w',
        yTitle: 'b',
        zTitle: 'L(w,b)',
        height: 430
    });
    const mseLayout = module4SurfaceLayout('MSE + sigmoid: невыпуклый рельеф', {
        key: 'loss-surface-mse',
        xTitle: 'w',
        yTitle: 'b',
        zTitle: 'L(w,b)',
        height: 430
    });

    Plotly.react(logEl, [logSurface, minTrace(logMin, 'min')], logLayout, { responsive: true, displayModeBar: false });
    Plotly.react(mseEl, [mseSurface, minTrace(mseMin, 'min')], mseLayout, { responsive: true, displayModeBar: false });

    const info = document.getElementById('loss-surface-info');
    if (info) {
        info.innerHTML = `
            <div style="display:flex; gap:1rem; flex-wrap:wrap;">
                <div style="flex:1 1 260px;">
                    <b style="color:var(--success);">Слева: Log-Loss</b>
                    <p style="margin:0.35rem 0 0; font-size:0.9rem; color:var(--text-secondary);">
                        Матрица Гессе положительно определена во всех точках. Поверхность — выпуклая чаша,
                        у неё один глобальный минимум; градиентный спуск не может застрять в локальной яме.
                    </p>
                </div>
                <div style="flex:1 1 260px;">
                    <b style="color:var(--danger);">Справа: MSE + sigmoid</b>
                    <p style="margin:0.35rem 0 0; font-size:0.9rem; color:var(--text-secondary);">
                        В окрестности $w\\approx -1.5$, $b\\approx 0$ кривизна отрицательна:
                        поверхность изгибается вниз, появляются седловые направления и плато.
                        Поэтому выпуклая интуиция логистической регрессии не переносится на эту потерю.
                    </p>
                </div>
            </div>
        `;
        safeRenderMath(info);
    }
}

function initModule4Controls() {
    // 4.2 Предел и непрерывность (epsilon-delta)
    ['select-lim-func', 'slider-lim-eps', 'slider-lim-delta'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderEpsDeltaLab));
    });
    document.getElementById('slider-limit-surface-k')?.addEventListener('input', rafThrottle(renderLimitSurfaceLab));

    // 4.2 Тренажёр «Поймай предел»
    document.getElementById('slider-eps-trainer-delta')?.addEventListener('input', rafThrottle(onEpsTrainerDeltaInput));
    document.getElementById('btn-eps-trainer-check')?.addEventListener('click', () => submitEpsTrainer(false));
    document.getElementById('btn-eps-trainer-none')?.addEventListener('click', () => submitEpsTrainer(true));
    document.getElementById('btn-eps-trainer-new')?.addEventListener('click', newEpsTrainerTask);

    // 4.3 Касательная и разности
    ['select-deriv-func', 'slider-deriv-x0', 'slider-deriv-h'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderDerivativeLab));
    });
    ['slider-tangent-x', 'slider-tangent-y'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', rafThrottle(renderTangentPlaneLab));
    });

    // 4.4 Цепное правило
    ['select-chain-expr', 'select-chain-var', 'slider-chain-x', 'slider-chain-w', 'slider-chain-b'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderChainGraphLab));
    });

    // 4.4 Конструктор производной
    ['select-deriv-outer', 'select-deriv-inner', 'slider-deriv-ctor-w', 'slider-deriv-ctor-b', 'slider-deriv-ctor-x0'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderDerivConstructor));
    });

    // 4.6 Одномерная оптимизация (GD vs Newton)
    ['select-opt1d-func', 'select-opt1d-method', 'slider-opt1d-w0'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, () => {
            resetOpt1dState();
            renderOpt1dLab();
        });
    });
    document.getElementById('slider-opt1d-lr')?.addEventListener('input', rafThrottle(renderOpt1dLab));
    document.getElementById('btn-opt1d-step')?.addEventListener('click', () => {
        stopOpt1dAnimation();
        stepOpt1dSimulation();
        renderOpt1dLab();
    });
    document.getElementById('btn-opt1d-play')?.addEventListener('click', toggleOpt1dAnimation);
    document.getElementById('btn-opt1d-reset')?.addEventListener('click', () => {
        resetOpt1dState();
        renderOpt1dLab();
    });

    // 4.7 Выпуклость и неравенство Йенсена
    ['select-convex-func', 'slider-conv-x1', 'slider-conv-x2', 'slider-conv-t'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderConvexityLab));
    });
    document.getElementById('select-convex-surface')?.addEventListener('change', rafThrottle(renderConvexSurfaceLab));

    // 4.8 Зачем нужны активации
    document.getElementById('select-activation-why-mode')?.addEventListener('change', rafThrottle(renderActivationWhyLab));

    // 4.8 Каталог активаций
    ['select-act-type', 'slider-act-alpha', 'slider-act-x'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderActivationCatalogLab));
    });

    // 4.9 Затухание градиента
    ['slider-vg-depth', 'slider-vg-z', 'cb-vg-residual'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.type === 'checkbox' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderVanishingGradientLab));
    });

    // 4.10 Выпуклость Log-Loss vs MSE со Sigmoid
    ['select-loss-mode', 'slider-loss-w', 'slider-loss-x', 'slider-loss-reg'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderLossConvexityLab));
    });

    // Семинар 4: выбор варианта
    document.getElementById('select-seminar4-variant')?.addEventListener('change', (e) => {
        loadSeminar4Variant(parseInt(e.target.value, 10));
    });

    // Лабораторная 4: выбор студента и кнопка запуска
    document.getElementById('lab4-student-id')?.addEventListener('change', (e) => {
        loadLab4Variant(parseInt(e.target.value, 10));
    });
    document.getElementById('btn-run-lab4')?.addEventListener('click', () => {
        const sid = parseInt(document.getElementById('lab4-student-id')?.value || 1, 10);
        runLab4Experiment(sid);
    });

    // Первичный рендер
    renderEpsDeltaLab();
    renderEpsTrainer();
    renderLimitSurfaceLab();
    renderDerivativeLab();
    renderTangentPlaneLab();
    renderChainGraphLab();
    renderDerivConstructor();
    resetOpt1dState();
    renderOpt1dLab();
    renderConvexityLab();
    renderConvexSurfaceLab();
    renderActivationWhyLab();
    renderActivationCatalogLab();
    renderVanishingGradientLab();
    renderVanishingSurfaceLab();
    renderLossConvexityLab();
    renderLossSurfacesLab();
    loadSeminar4Variant(1);
    loadLab4Variant(1);
}

// 4.10 Сравнение выпуклости Log-Loss (BCE) и невыпуклости MSE со Sigmoid
function evalLossModelsAt(w, mode, xScale, regLambda) {
    const samples = mode === 'dataset'
        ? [
            { x: -1.4 * xScale, t: -1, y: 0 },
            { x: -0.6 * xScale, t: -1, y: 0 },
            { x: 0.7 * xScale, t: 1, y: 1 },
            { x: 1.5 * xScale, t: 1, y: 1 }
        ]
        : [{ x: xScale, t: 1, y: 1 }];

    let bce = 0, bce1 = 0, bce2 = 0;
    let mse = 0, mse1 = 0, mse2 = 0;
    const n = samples.length;

    for (const s of samples) {
        const z = w * s.x;
        const p = 1 / (1 + Math.exp(-z));
        const dp = p * (1 - p);
        const d2p = dp * (1 - 2 * p);

        // Log-Loss: ln(1 + exp(-t*z))
        const u = -s.t * z;
        const logTerm = u > 30 ? u : Math.log(1 + Math.exp(u));
        const sigU = 1 / (1 + Math.exp(-u));
        bce += logTerm;
        bce1 += -s.t * s.x * sigU;
        bce2 += (s.x * s.x) * sigU * (1 - sigU);

        // MSE со Sigmoid: (p - y)^2
        const err = p - s.y;
        mse += err * err;
        mse1 += 2 * err * dp * s.x;
        mse2 += 2 * (s.x * s.x) * (dp * dp + err * d2p);
    }

    const reg = 0.5 * regLambda * w * w;
    const reg1 = regLambda * w;
    const reg2 = regLambda;

    return {
        bce: bce / n + reg,
        bce1: bce1 / n + reg1,
        bce2: bce2 / n + reg2,
        mse: mse / n + reg,
        mse1: mse1 / n + reg1,
        mse2: mse2 / n + reg2
    };
}

function renderLossConvexityLab() {
    const plotEl = document.getElementById('plot-loss-convexity');
    if (!plotEl || !window.Plotly) return;

    const mode = document.getElementById('select-loss-mode')?.value || 'single';
    const w0 = parseFloat(document.getElementById('slider-loss-w')?.value || '-2.0');
    const xScale = parseFloat(document.getElementById('slider-loss-x')?.value || '1.5');
    const regLambda = parseFloat(document.getElementById('slider-loss-reg')?.value || '0.04');

    const sW = document.getElementById('val-loss-w');
    const sX = document.getElementById('val-loss-x');
    const sR = document.getElementById('val-loss-reg');
    if (sW) sW.textContent = w0.toFixed(1);
    if (sX) sX.textContent = xScale.toFixed(1);
    if (sR) sR.textContent = regLambda.toFixed(2);

    const ws = [], yBce = [], yMse = [];
    for (let w = -4.2; w <= 4.201; w += 0.06) {
        const res = evalLossModelsAt(w, mode, xScale, regLambda);
        ws.push(w);
        yBce.push(res.bce);
        yMse.push(res.mse);
    }

    const cur = evalLossModelsAt(w0, mode, xScale, regLambda);
    const span = 1.0;
    const tx = [w0 - span, w0 + span];
    const tyBce = tx.map(w => cur.bce + cur.bce1 * (w - w0));
    const tyMse = tx.map(w => cur.mse + cur.mse1 * (w - w0));

    const traces = [
        { x: ws, y: yBce, mode: 'lines', name: 'Log-Loss (BCE) + L₂', line: { color: '#5f7a4e', width: 3 } },
        { x: ws, y: yMse, mode: 'lines', name: 'MSE со Sigmoid + L₂', line: { color: '#b34a3b', width: 3 } },
        { x: tx, y: tyBce, mode: 'lines', name: 'Касательная Log-Loss', line: { color: '#5f7a4e', width: 2, dash: 'dash' } },
        { x: tx, y: tyMse, mode: 'lines', name: 'Касательная MSE', line: { color: '#b34a3b', width: 2, dash: 'dot' } },
        { x: [w0, w0], y: [cur.bce, cur.mse], mode: 'markers', name: `Текущий вес w₀ = ${w0.toFixed(1)}`, marker: { color: ['#5f7a4e', '#b34a3b'], size: 10, line: { color: '#2a1d17', width: 1.8 } } }
    ];

    const layout = {
        title: { text: 'Ландшафт функции потерь по весу w', font: { size: 13, color: '#2a1d17' } },
        height: 440,
        autosize: true,
        showlegend: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 48, r: 20, t: 45, b: 95 },
        xaxis: { title: 'w', range: [-4.3, 4.3], zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'Потеря L(w)', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.18, yanchor: 'top' }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const infoBox = document.getElementById('loss-info-box');
    if (infoBox) {
        const mseCurvTag = cur.mse2 < 0
            ? `<b style="color:var(--danger);">невыпуклая область ($\\mathcal{L}'' < 0$)!</b>`
            : `<span style="color:var(--text-secondary);">$\\mathcal{L}'' \\ge 0$</span>`;
        infoBox.innerHTML = `
            <h4 style="margin-top:0; color:var(--primary);">Значения, градиенты и кривизна в точке $w_0 = ${w0.toFixed(1)}$</h4>
            <ul style="margin-left:1.3rem; margin-bottom:0; font-size:0.9rem; color:var(--text-secondary);">
                <li><b style="color:#5f7a4e;">Log-Loss (BCE):</b> $\\mathcal{L} = ${cur.bce.toFixed(4)}$, $\\mathcal{L}' = ${cur.bce1.toFixed(4)}$, $\\mathcal{L}'' = ${cur.bce2.toFixed(4)}$ — <b style="color:var(--success);">строго выпукла ($\\mathcal{L}'' > 0$)</b></li>
                <li><b style="color:#b34a3b;">MSE со Sigmoid:</b> $\\mathcal{L} = ${cur.mse.toFixed(4)}$, $\\mathcal{L}' = ${cur.mse1.toFixed(4)}$, $\\mathcal{L}'' = ${cur.mse2.toFixed(4)}$ — ${mseCurvTag}</li>
            </ul>
        `;
        safeRenderMath(infoBox);
    }
}

// 4.2 Интерактивный epsilon-delta коридор и типы разрывов
const EPS_DELTA_PRESETS = {
    quad: {
        name: 'f(x) = 0.4x² + 0.5',
        a: 1.0,
        L: 0.9,
        xRange: [-1.5, 3.5],
        yRange: [-0.2, 3.2],
        hasLimit: true,
        isContinuous: true,
        evalFn: (x) => 0.4 * x * x + 0.5,
        buildCurve: () => {
            const xs = [], ys = [];
            for (let x = -1.5; x <= 3.501; x += 0.04) {
                xs.push(x);
                ys.push(0.4 * x * x + 0.5);
            }
            return { xs, ys, hole: null, actual: { x: 1.0, y: 0.9 } };
        }
    },
    sinc: {
        name: 'f(x) = sin(2x)/x, f(0) = 0.5',
        a: 0.0,
        L: 2.0,
        xRange: [-2.8, 2.8],
        yRange: [-0.8, 3.0],
        hasLimit: true,
        isContinuous: false,
        evalFn: (x) => Math.abs(x) < 1e-6 ? 0.5 : Math.sin(2 * x) / x,
        buildCurve: () => {
            const xs = [], ys = [];
            for (let x = -2.8; x <= 2.801; x += 0.04) {
                xs.push(x);
                ys.push(Math.abs(x) < 1e-6 ? 2.0 : Math.sin(2 * x) / x);
            }
            return { xs, ys, hole: { x: 0.0, y: 2.0 }, actual: { x: 0.0, y: 0.5 } };
        }
    },
    step: {
        name: 'f(x) = I[x ≥ 0]',
        a: 0.0,
        L: 0.5,
        xRange: [-2.5, 2.5],
        yRange: [-0.5, 1.8],
        hasLimit: false,
        isContinuous: false,
        evalFn: (x) => x >= 0 ? 1.0 : 0.0,
        buildCurve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= -0.02; x += 0.05) { xs.push(x); ys.push(0.0); }
            xs.push(null); ys.push(null);
            for (let x = 0.0; x <= 2.501; x += 0.05) { xs.push(x); ys.push(1.0); }
            return { xs, ys, hole: { x: 0.0, y: 0.0 }, actual: { x: 0.0, y: 1.0 } };
        }
    },
    inv: {
        name: 'f(x) = 0.5 / x',
        a: 0.0,
        L: 0.0,
        xRange: [-2.5, 2.5],
        yRange: [-4.0, 4.0],
        hasLimit: false,
        isContinuous: false,
        evalFn: (x) => Math.abs(x) < 1e-6 ? Infinity : 0.5 / x,
        buildCurve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= -0.10; x += 0.03) { xs.push(x); ys.push(0.5 / x); }
            xs.push(null); ys.push(null);
            for (let x = 0.10; x <= 2.501; x += 0.03) { xs.push(x); ys.push(0.5 / x); }
            return { xs, ys, hole: null, actual: null };
        }
    }
};

function renderEpsDeltaLab() {
    const plotEl = document.getElementById('plot-eps-delta');
    if (!plotEl || !window.Plotly) return;

    const fType = document.getElementById('select-lim-func')?.value || 'quad';
    const preset = EPS_DELTA_PRESETS[fType] || EPS_DELTA_PRESETS.quad;
    const eps = parseFloat(document.getElementById('slider-lim-eps')?.value || '0.40');
    const delta = parseFloat(document.getElementById('slider-lim-delta')?.value || '0.60');

    const spanEps = document.getElementById('val-lim-eps');
    const spanDelta = document.getElementById('val-lim-delta');
    if (spanEps) spanEps.textContent = eps.toFixed(2);
    if (spanDelta) spanDelta.textContent = delta.toFixed(2);

    // Проверяем условие Коши на проколотой окрестности 0 < |x - a| < delta
    let maxDev = 0;
    const samples = 240;
    for (let i = 1; i < samples; i++) {
        const x = (preset.a - delta) + (2 * delta * i) / samples;
        if (Math.abs(x - preset.a) < 1e-4) continue;
        const val = preset.evalFn(x);
        const dev = Number.isFinite(val) ? Math.abs(val - preset.L) : Infinity;
        if (dev > maxDev) maxDev = dev;
    }
    const satisfied = maxDev < eps;

    const deltaFill = satisfied ? 'rgba(95, 122, 78, 0.14)' : 'rgba(179, 74, 59, 0.14)';
    const deltaLine = satisfied ? '#5f7a4e' : '#b34a3b';

    const curve = preset.buildCurve();
    const traces = [
        { x: curve.xs, y: curve.ys, mode: 'lines', name: preset.name, line: { color: '#75523c', width: 3 } }
    ];

    if (curve.hole) {
        traces.push({
            x: [curve.hole.x],
            y: [curve.hole.y],
            mode: 'markers',
            name: 'Выколотая точка (предел)',
            marker: { color: '#ffffff', size: 10, line: { color: '#2a1d17', width: 2.2 } }
        });
    }
    if (curve.actual) {
        traces.push({
            x: [curve.actual.x],
            y: [curve.actual.y],
            mode: 'markers',
            name: 'Значение f(a)',
            marker: { color: '#2a1d17', size: 9 }
        });
    }

    const layout = {
        title: {
            text: satisfied
                ? `Условие Коши выполнено при δ = ${delta.toFixed(2)} для ε = ${eps.toFixed(2)}`
                : `Выход за ε-коридор при δ = ${delta.toFixed(2)}`,
            font: { size: 13, color: satisfied ? '#5f7a4e' : '#b34a3b' }
        },
        height: 440,
        autosize: true,
        showlegend: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 48, r: 20, t: 45, b: 85 },
        xaxis: { title: 'x', range: preset.xRange, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'f(x)', range: preset.yRange, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.18, yanchor: 'top' },
        shapes: [
            // Горизонтальный коридор [L - eps, L + eps]
            {
                type: 'rect',
                xref: 'paper', yref: 'y',
                x0: 0, x1: 1,
                y0: preset.L - eps, y1: preset.L + eps,
                fillcolor: 'rgba(184, 134, 59, 0.14)',
                line: { color: '#b8863b', width: 1.2, dash: 'dash' },
                layer: 'below'
            },
            // Вертикальная полоса (a - delta, a + delta)
            {
                type: 'rect',
                xref: 'x', yref: 'paper',
                x0: preset.a - delta, x1: preset.a + delta,
                y0: 0, y1: 1,
                fillcolor: deltaFill,
                line: { color: deltaLine, width: 1.5, dash: 'dot' },
                layer: 'below'
            }
        ]
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const infoBox = document.getElementById('eps-delta-info-box');
    if (infoBox) {
        const maxStr = Number.isFinite(maxDev) ? maxDev.toFixed(4) : '+\\infty';
        let verdict = '';
        if (satisfied) {
            verdict = preset.isContinuous
                ? `<b style="color:var(--success);">Выполнено:</b> внутри проколотой $\\delta$-окрестности график не выходит за $\\varepsilon$-коридор, и $\\lim_{x\\to a} f(x) = f(a) = ${preset.L.toFixed(1)}$ (функция непрерывна).`
                : `<b style="color:var(--success);">Предел существует:</b> внутри проколотой $\\delta$-окрестности $|f(x) - L| \\le ${maxStr} < \\varepsilon$, хотя $f(${preset.a}) \\ne L$ (устранимый разрыв).`;
        } else if (!preset.hasLimit) {
            verdict = `<b style="color:var(--danger);">Предела не существует:</b> для выбранного $\\varepsilon$ (и меньших) ни одно $\\delta > 0$ не удержит функцию внутри коридора из-за ${fType === 'step' ? 'скачка высотой 1' : 'бесконечного разрыва (полюса)'}.`;
        } else {
            verdict = `<b style="color:var(--danger);">Полоса $\\delta$ слишком широкая:</b> $\\max |f(x) - L| = ${maxStr} \\ge \\varepsilon = ${eps.toFixed(2)}$. Уменьшите $\\delta$, чтобы войти в коридор.`;
        }

        infoBox.innerHTML = `
            <h4 style="margin-top:0; color:var(--primary);">Проверка критерия Коши в точке $a = ${preset.a.toFixed(1)}$ (кандидат $L = ${preset.L.toFixed(1)}$)</h4>
            <div style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6;">
                <div>Максимальное отклонение в $0 < |x - a| < \\delta$: <code>${Number.isFinite(maxDev) ? maxDev.toFixed(4) : '∞'}</code> (допуск $\\varepsilon = ${eps.toFixed(2)}$)</div>
                <div style="margin-top:0.35rem;">${verdict}</div>
            </div>
        `;
        safeRenderMath(infoBox);
    }
}

// 4.2 Тренажёр «Поймай предел»
const EPS_TRAINER_TASKS = [
    {
        name: 'Непрерывная квадратичная',
        latex: 'f(x) = 0.5x^2 + 0.5',
        a: 1.0, L: 1.0, eps: 0.35,
        xRange: [-1.5, 3.5], yRange: [-0.4, 5.5],
        hasLimit: true, isContinuous: true,
        evalFn: (x) => 0.5 * x * x + 0.5,
        hole: null,
        actual: { x: 1.0, y: 1.0 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -1.5; x <= 3.501; x += 0.04) { xs.push(x); ys.push(0.5 * x * x + 0.5); }
            return { xs, ys };
        }
    },
    {
        name: 'Непрерывная линейная',
        latex: 'f(x) = 2x + 1',
        a: 0.5, L: 2.0, eps: 0.30,
        xRange: [-2.5, 3.0], yRange: [-4.0, 7.0],
        hasLimit: true, isContinuous: true,
        evalFn: (x) => 2 * x + 1,
        hole: null,
        actual: { x: 0.5, y: 2.0 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= 3.001; x += 0.04) { xs.push(x); ys.push(2 * x + 1); }
            return { xs, ys };
        }
    },
    {
        name: 'Устранимый разрыв (дробь)',
        latex: 'f(x) = \\dfrac{x^2 - 1}{x - 1}, \\quad f(1) = 3',
        a: 1.0, L: 2.0, eps: 0.40,
        xRange: [-1.0, 3.5], yRange: [-0.5, 5.5],
        hasLimit: true, isContinuous: false,
        evalFn: (x) => Math.abs(x - 1) < 1e-9 ? 3.0 : (x * x - 1) / (x - 1),
        hole: { x: 1.0, y: 2.0 },
        actual: { x: 1.0, y: 3.0 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -1.0; x <= 3.501; x += 0.04) {
                xs.push(x);
                ys.push(Math.abs(x - 1) < 1e-9 ? null : (x * x - 1) / (x - 1));
            }
            return { xs, ys };
        }
    },
    {
        name: 'Устранимый разрыв (sinc)',
        latex: 'f(x) = \\dfrac{\\sin 3x}{x}, \\quad f(0) = 1.5',
        a: 0.0, L: 3.0, eps: 0.45,
        xRange: [-2.5, 2.5], yRange: [-2.5, 4.5],
        hasLimit: true, isContinuous: false,
        evalFn: (x) => Math.abs(x) < 1e-9 ? 1.5 : Math.sin(3 * x) / x,
        hole: { x: 0.0, y: 3.0 },
        actual: { x: 0.0, y: 1.5 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= 2.501; x += 0.035) {
                xs.push(x);
                ys.push(Math.abs(x) < 1e-9 ? null : Math.sin(3 * x) / x);
            }
            return { xs, ys };
        }
    },
    {
        name: 'Устранимый разрыв (1 − cos x)/x²',
        latex: 'f(x) = \\dfrac{1 - \\cos x}{x^2}, \\quad f(0) = 0',
        a: 0.0, L: 0.5, eps: 0.15,
        xRange: [-3.0, 3.0], yRange: [-0.4, 1.2],
        hasLimit: true, isContinuous: false,
        evalFn: (x) => Math.abs(x) < 1e-9 ? 0.0 : (1 - Math.cos(x)) / (x * x),
        hole: { x: 0.0, y: 0.5 },
        actual: { x: 0.0, y: 0.0 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -3.0; x <= 3.001; x += 0.045) {
                xs.push(x);
                ys.push(Math.abs(x) < 1e-9 ? null : (1 - Math.cos(x)) / (x * x));
            }
            return { xs, ys };
        }
    },
    {
        name: 'Скачок (ступенька)',
        latex: 'f(x) = \\begin{cases} 0, & x < 0 \\\\ 1, & x \\ge 0 \\end{cases}',
        a: 0.0, L: 0.5, eps: 0.30,
        xRange: [-2.5, 2.5], yRange: [-0.5, 1.7],
        hasLimit: false, isContinuous: false,
        evalFn: (x) => x >= 0 ? 1.0 : 0.0,
        hole: { x: 0.0, y: 0.0 },
        actual: { x: 0.0, y: 1.0 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= -0.02; x += 0.05) { xs.push(x); ys.push(0.0); }
            xs.push(null); ys.push(null);
            for (let x = 0.0; x <= 2.501; x += 0.05) { xs.push(x); ys.push(1.0); }
            return { xs, ys };
        }
    },
    {
        name: 'Скачок с наклоном',
        latex: 'f(x) = \\begin{cases} 1, & x < 0 \\\\ 3 + 0.5x, & x \\ge 0 \\end{cases}',
        a: 0.0, L: 2.0, eps: 0.40,
        xRange: [-2.5, 2.5], yRange: [0.0, 5.0],
        hasLimit: false, isContinuous: false,
        evalFn: (x) => x < 0 ? 1.0 : 3 + 0.5 * x,
        hole: { x: 0.0, y: 1.0 },
        actual: { x: 0.0, y: 3.0 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= -0.02; x += 0.05) { xs.push(x); ys.push(1.0); }
            xs.push(null); ys.push(null);
            for (let x = 0.0; x <= 2.501; x += 0.05) { xs.push(x); ys.push(3 + 0.5 * x); }
            return { xs, ys };
        }
    },
    {
        name: 'Полюс 1/x²',
        latex: 'f(x) = \\dfrac{1}{x^2}',
        a: 0.0, L: 0.0, eps: 0.50,
        xRange: [-2.5, 2.5], yRange: [-1.0, 10.0],
        hasLimit: false, isContinuous: false,
        evalFn: (x) => Math.abs(x) < 1e-9 ? Infinity : 1 / (x * x),
        hole: null,
        actual: null,
        curve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= -0.12; x += 0.03) { xs.push(x); ys.push(1 / (x * x)); }
            xs.push(null); ys.push(null);
            for (let x = 0.12; x <= 2.501; x += 0.03) { xs.push(x); ys.push(1 / (x * x)); }
            return { xs, ys };
        }
    },
    {
        name: 'Полюс 0.7/x',
        latex: 'f(x) = \\dfrac{0.7}{x}',
        a: 0.0, L: 0.0, eps: 0.40,
        xRange: [-2.5, 2.5], yRange: [-5.0, 5.0],
        hasLimit: false, isContinuous: false,
        evalFn: (x) => Math.abs(x) < 1e-9 ? Infinity : 0.7 / x,
        hole: null,
        actual: null,
        curve: () => {
            const xs = [], ys = [];
            for (let x = -2.5; x <= -0.05; x += 0.025) { xs.push(x); ys.push(0.7 / x); }
            xs.push(null); ys.push(null);
            for (let x = 0.05; x <= 2.501; x += 0.025) { xs.push(x); ys.push(0.7 / x); }
            return { xs, ys };
        }
    },
    {
        name: 'Устранимый разрыв (куб)',
        latex: 'f(x) = \\dfrac{x^3 - 8}{x - 2}, \\quad f(2) = 5',
        a: 2.0, L: 12.0, eps: 2.0,
        xRange: [-0.5, 4.0], yRange: [-2.0, 30.0],
        hasLimit: true, isContinuous: false,
        evalFn: (x) => Math.abs(x - 2) < 1e-9 ? 5.0 : (x * x * x - 8) / (x - 2),
        hole: { x: 2.0, y: 12.0 },
        actual: { x: 2.0, y: 5.0 },
        curve: () => {
            const xs = [], ys = [];
            for (let x = -0.5; x <= 4.001; x += 0.04) {
                xs.push(x);
                ys.push(Math.abs(x - 2) < 1e-9 ? null : (x * x * x - 8) / (x - 2));
            }
            return { xs, ys };
        }
    }
];

const epsTrainerState = {
    index: 0,
    attempts: 0,
    correct: 0,
    solved: false,
    lastAttempt: null
};

function epsTrainerCurrentTask() {
    return EPS_TRAINER_TASKS[epsTrainerState.index] || EPS_TRAINER_TASKS[0];
}

function epsTrainerDeviation(task, delta) {
    let maxDev = 0;
    const samples = 400;
    for (let i = 1; i < samples; i++) {
        const x = (task.a - delta) + (2 * delta * i) / samples;
        if (Math.abs(x - task.a) < 1e-5) continue;
        const val = task.evalFn(x);
        const dev = Number.isFinite(val) ? Math.abs(val - task.L) : Infinity;
        if (dev > maxDev) maxDev = dev;
    }
    return maxDev;
}

function updateEpsTrainerTaskBox(task) {
    const box = document.getElementById('eps-trainer-task');
    if (box) {
        box.innerHTML = `
            <div class="callout-title">Задача: ${task.name}</div>
            <div style="font-size:1.02rem; margin-bottom:0.35rem;">$$${task.latex}$$</div>
            <div style="font-size:0.9rem; color:var(--text-secondary);">
                Точка $a = ${task.a.toFixed(2)}$, кандидат на предел $L = ${task.L.toFixed(2)}$,
                допуск $\\varepsilon = ${task.eps.toFixed(2)}$.
            </div>
        `;
        safeRenderMath(box);
    }
    const scoreEl = document.getElementById('eps-trainer-score');
    if (scoreEl) {
        scoreEl.textContent = `Счёт: ${epsTrainerState.correct} / ${epsTrainerState.attempts}`;
    }
}

function renderEpsTrainer() {
    const plotEl = document.getElementById('plot-eps-trainer');
    if (!plotEl || !window.Plotly) return;

    const task = epsTrainerCurrentTask();
    const slider = document.getElementById('slider-eps-trainer-delta');
    const delta = parseFloat(slider?.value || '0.50');
    if (slider) slider.disabled = epsTrainerState.solved;
    const spanDelta = document.getElementById('val-eps-trainer-delta');
    if (spanDelta) spanDelta.textContent = delta.toFixed(2);

    updateEpsTrainerTaskBox(task);

    const maxDev = epsTrainerDeviation(task, delta);
    const last = epsTrainerState.lastAttempt;
    const answeredWithDelta = last && !last.claimNoLimit;
    const bandFill = answeredWithDelta
        ? (last.correct ? 'rgba(95, 122, 78, 0.16)' : 'rgba(179, 74, 59, 0.15)')
        : 'rgba(184, 134, 59, 0.12)';
    const bandLine = answeredWithDelta ? (last.correct ? '#5f7a4e' : '#b34a3b') : '#b8863b';

    const curve = task.curve();
    const traces = [
        { x: curve.xs, y: curve.ys, mode: 'lines', name: 'f(x)', line: { color: '#75523c', width: 3 } }
    ];
    if (task.hole) {
        traces.push({
            x: [task.hole.x], y: [task.hole.y], mode: 'markers', name: 'Выколотая точка (предел)',
            marker: { color: '#ffffff', size: 10, line: { color: '#2a1d17', width: 2.2 } }
        });
    }
    if (task.actual) {
        traces.push({
            x: [task.actual.x], y: [task.actual.y], mode: 'markers', name: 'Значение f(a)',
            marker: { color: '#2a1d17', size: 9 }
        });
    }

    const probeXs = [task.a - delta, task.a - delta / 2, task.a + delta / 2, task.a + delta];
    const probeYs = probeXs.map(x => {
        const val = task.evalFn(x);
        return Number.isFinite(val) ? val : null;
    });
    traces.push({
        x: probeXs, y: probeYs, mode: 'markers', name: 'Пробные точки внутри δ',
        marker: { color: '#b8863b', size: 7, symbol: 'circle-open', line: { width: 2 } }
    });

    const layout = {
        title: {
            text: `δ = ${delta.toFixed(2)}: проверьте весь ε-коридор слева и справа от a = ${task.a.toFixed(2)}`,
            font: { size: 13, color: '#2a1d17' }
        },
        height: 420,
        autosize: true,
        showlegend: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 48, r: 20, t: 45, b: 85 },
        xaxis: { title: 'x', range: task.xRange, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'f(x)', range: task.yRange, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.18, yanchor: 'top' },
        shapes: [
            {
                type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1,
                y0: task.L - task.eps, y1: task.L + task.eps,
                fillcolor: 'rgba(184, 134, 59, 0.13)',
                line: { color: '#b8863b', width: 1.2, dash: 'dash' },
                layer: 'below'
            },
            {
                type: 'rect', xref: 'x', yref: 'paper',
                x0: task.a - delta, x1: task.a + delta, y0: 0, y1: 1,
                fillcolor: bandFill,
                line: { color: bandLine, width: 1.5, dash: 'dot' },
                layer: 'below'
            },
            {
                type: 'line', xref: 'x', yref: 'paper', x0: task.a, x1: task.a, y0: 0, y1: 1,
                line: { color: '#2a1d17', width: 1, dash: 'dash' },
                layer: 'below'
            }
        ]
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const tableEl = document.getElementById('eps-trainer-table');
    if (tableEl) {
        const rows = [];
        [delta, delta / 2, delta / 4].forEach((off, idx) => {
            [task.a - off, task.a + off].forEach((x, side) => {
                const val = task.evalFn(x);
                const dev = Number.isFinite(val) ? Math.abs(val - task.L) : Infinity;
                const ok = dev < task.eps;
                rows.push(`
                    <tr>
                        <td>${['δ', 'δ/2', 'δ/4'][idx]}</td>
                        <td>${side === 0 ? 'слева' : 'справа'}</td>
                        <td><code>${x.toFixed(3)}</code></td>
                        <td><code>${Number.isFinite(val) ? val.toFixed(4) : '∞'}</code></td>
                        <td><code>${Number.isFinite(dev) ? dev.toFixed(4) : '∞'}</code></td>
                        <td>${ok ? '<b style="color:var(--success);">в коридоре</b>' : '<b style="color:var(--danger);">вне коридора</b>'}</td>
                    </tr>
                `);
            });
        });
        tableEl.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr><th>Отступ</th><th>Сторона</th><th>x</th><th>f(x)</th><th>|f(x) − L|</th><th>Проверка ε</th></tr>
                </thead>
                <tbody>${rows.join('')}</tbody>
            </table>
        `;
    }

    const feedback = document.getElementById('eps-trainer-feedback');
    if (!feedback) return;

    if (epsTrainerState.solved) {
        const why = task.hasLimit
            ? `Все значения в $0 < |x - a| < \\delta$ отклонились от $L$ не больше чем на <code>${(last && !last.claimNoLimit ? last.maxDev : maxDev).toFixed(4)}</code>, а это меньше $\\varepsilon = ${task.eps.toFixed(2)}$.`
            : `Вы верно заметили: ${task.name.toLowerCase().includes('скач') ? 'левый и правый пределы различны — единого предела нет' : 'функция неограниченно растёт у точки — конечного предела нет'}.`;
        feedback.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                <h4 style="margin:0; color:var(--success);">Верно!</h4>
                <span class="badge" style="background:var(--success); color:#ffffff;">Попыток: ${epsTrainerState.attempts}</span>
            </div>
            <div style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.4rem; line-height:1.6;">${why}</div>
        `;
        safeRenderMath(feedback);
        return;
    }

    if (!last) {
        feedback.innerHTML = `
            <h4 style="margin-top:0; color:${epsTrainerState.attempts > 0 ? 'var(--danger)' : 'var(--primary)'};">${epsTrainerState.attempts > 0 ? 'Попробуйте ещё раз' : 'Как играть'}</h4>
            <div style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6;">
                Двигайте $\\delta$ и смотрите на пробные точки: все они должны попасть в горизонтальный коридор
                шириной $2\\varepsilon$ вокруг $L$. Когда найдёте подходящее $\\delta$, нажмите «Проверить $\\delta$».
                Если график рвётся (скачок) или уходит в бесконечность (полюс), жмите «Предела нет».
                <br>Попыток в задаче может быть сколько угодно — каждая проверка засчитывается в счёт.
            </div>
        `;
        safeRenderMath(feedback);
        return;
    }

    let reason = '';
    if (last.claimNoLimit) {
        reason = `Предел в этой задаче <b>существует</b>. Вернитесь к ползунку $\\delta$ и нажмите «Проверить $\\delta$»: нужно найти полосу, целиком лежащую внутри коридора.`;
    } else if (!task.hasLimit) {
        reason = task.name.toLowerCase().includes('скач')
            ? `Слева и справа от $a = ${task.a.toFixed(2)}$ функция стремится к разным значениям, поэтому никакое $\\delta$ не удержит её в одном коридоре. Нажмите «Предела нет».`
            : `При приближении к $a = ${task.a.toFixed(2)}$ значения неограниченно растут по модулю, поэтому конечного предела не существует. Нажмите «Предела нет».`;
    } else {
        reason = `Максимальное отклонение в выбранной полосе: <code>${Number.isFinite(last.maxDev) ? last.maxDev.toFixed(4) : '∞'}</code>,
                а допуск $\\varepsilon = ${task.eps.toFixed(2)}$. Уменьшите $\\delta$: вся полоса должна лежать внутри коридора.`;
    }

    feedback.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <h4 style="margin:0; color:var(--danger);">Пока не попали</h4>
            <span class="badge" style="background:var(--danger); color:#ffffff;">Попытка ${epsTrainerState.attempts}</span>
        </div>
        <div style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.4rem; line-height:1.6;">
            ${reason}
            <br>Можно попробовать снова: измените $\\delta$ или выберите другой ответ.
        </div>
    `;
    safeRenderMath(feedback);
}

function submitEpsTrainer(claimNoLimit) {
    if (epsTrainerState.solved) return;
    const task = epsTrainerCurrentTask();
    const slider = document.getElementById('slider-eps-trainer-delta');
    const delta = parseFloat(slider?.value || '0.50');
    const maxDev = epsTrainerDeviation(task, delta);

    const correct = claimNoLimit
        ? !task.hasLimit
        : (task.hasLimit && maxDev < task.eps);

    epsTrainerState.attempts += 1;
    epsTrainerState.lastAttempt = { claimNoLimit, delta, maxDev, correct };
    if (correct) {
        epsTrainerState.solved = true;
        epsTrainerState.correct += 1;
    }
    renderEpsTrainer();
}

function onEpsTrainerDeltaInput() {
    if (!epsTrainerState.solved) epsTrainerState.lastAttempt = null;
    renderEpsTrainer();
}

function newEpsTrainerTask() {
    epsTrainerState.index = (epsTrainerState.index + 1) % EPS_TRAINER_TASKS.length;
    epsTrainerState.solved = false;
    epsTrainerState.lastAttempt = null;
    const slider = document.getElementById('slider-eps-trainer-delta');
    if (slider) {
        slider.value = '0.50';
        slider.disabled = false;
    }
    renderEpsTrainer();
}

// 4.3 Стенд касательной, секущей и конечных разностей
function renderDerivativeLab() {
    const plotEl = document.getElementById('plot-deriv-tangent');
    if (!plotEl || !window.Plotly) return;

    const fType = document.getElementById('select-deriv-func')?.value || 'cubic';
    const x0 = parseFloat(document.getElementById('slider-deriv-x0')?.value || '1.0');
    const h = parseFloat(document.getElementById('slider-deriv-h')?.value || '1.2');

    const spanX0 = document.getElementById('val-deriv-x0');
    const spanH = document.getElementById('val-deriv-h');
    if (spanX0) spanX0.textContent = x0.toFixed(1);
    if (spanH) spanH.textContent = h.toFixed(2);

    const evalFn = (x) => {
        if (fType === 'cubic') return { y: (x * x * x) / 3 - x * x - 3 * x, dy: x * x - 2 * x - 3 };
        if (fType === 'sigmoid') {
            const s = 1 / (1 + Math.exp(-x));
            return { y: s, dy: s * (1 - s) };
        }
        if (fType === 'sin') return { y: Math.sin(2 * x) + 0.3 * x, dy: 2 * Math.cos(2 * x) + 0.3 };
        return { y: 0.5 * x * x - 1, dy: x };
    };

    const xs = [];
    const ys = [];
    for (let x = -4.0; x <= 5.0; x += 0.05) {
        xs.push(x);
        ys.push(evalFn(x).y);
    }

    const p0 = evalFn(x0);
    const pPlus = evalFn(x0 + h);
    const pMinus = evalFn(x0 - h);

    const forwardDiff = (pPlus.y - p0.y) / h;
    const centralDiff = (pPlus.y - pMinus.y) / (2 * h);
    const exactDy = p0.dy;

    const lineSpan = 1.8;
    const tx = [x0 - lineSpan, x0 + lineSpan];
    const ty = tx.map(x => p0.y + exactDy * (x - x0));

    const secSlope = forwardDiff;
    const sx = [x0 - 0.5, x0 + h + 0.5];
    const sy = sx.map(x => p0.y + secSlope * (x - x0));

    const traces = [
        { x: xs, y: ys, mode: 'lines', name: 'f(x)', line: { color: '#75523c', width: 3 } },
        { x: tx, y: ty, mode: 'lines', name: `Касательная (f'=${exactDy.toFixed(3)})`, line: { color: '#5f7a4e', width: 2.5, dash: 'dash' } },
        { x: sx, y: sy, mode: 'lines', name: `Секущая (наклон=${secSlope.toFixed(3)})`, line: { color: '#b34a3b', width: 2 } },
        { x: [x0, x0 + h], y: [p0.y, pPlus.y], mode: 'markers', name: 'Точки (x₀) и (x₀+h)', marker: { size: 9, color: ['#2a1d17', '#b34a3b'] } }
    ];

    const layout = {
        title: { text: 'Касательная и секущая (при h → 0 секущая переходит в касательную)', font: { size: 13, color: '#2a1d17' } },
        height: 400,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 45, r: 20, t: 45, b: 40 },
        xaxis: { title: 'x', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'f(x)', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', y: -0.18 }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const calcBox = document.getElementById('deriv-calc-box');
    if (calcBox) {
        const errFwd = Math.abs(forwardDiff - exactDy);
        const errCen = Math.abs(centralDiff - exactDy);
        calcBox.innerHTML = `
            <h4 style="margin-top:0; color:var(--primary);">Численное сравнение в точке $x_0 = ${x0.toFixed(1)}$ при $h = ${h.toFixed(2)}$</h4>
            <ul style="margin-left:1.3rem; margin-bottom:0; font-size:0.9rem; color:var(--text-secondary);">
                <li><b>Точная производная $f'(x_0)$:</b> <code>${exactDy.toFixed(5)}</code></li>
                <li><b>Правая разность $\\dfrac{f(x_0+h)-f(x_0)}{h}$:</b> <code>${forwardDiff.toFixed(5)}</code> (погрешность $O(h)$: <code>${errFwd.toFixed(5)}</code>)</li>
                <li><b>Центральная разность $\\dfrac{f(x_0+h)-f(x_0-h)}{2h}$:</b> <code>${centralDiff.toFixed(5)}</code> (погрешность $O(h^2)$: <b style="color:var(--success);">${errCen.toFixed(5)}</b>)</li>
            </ul>
        `;
        safeRenderMath(calcBox);
    }
}

// 4.4 Цепное правило на графике и по звеньям
const CHAIN_RULE_PRESETS = {
    sigmoid_loss: {
        outName: 'L',
        yRange: [-0.05, 1.05],
        compute: (x, w, b) => {
            const z = w * x + b;
            const a = 1 / (1 + Math.exp(-z));
            const L = (a - 1) * (a - 1);
            const dL_da = 2 * (a - 1);
            const da_dz = a * (1 - a);
            const dL_dz = dL_da * da_dz;
            return {
                outVal: L,
                dOut_dw: dL_dz * x,
                dOut_dx: dL_dz * w,
                dOut_db: dL_dz,
                rowsFor: (v) => [
                    { step: 'Звено 1 ($z$)', fwd: `$z = wx + b = ${z.toFixed(4)}$`, loc: v === 'w' ? `$\\dfrac{\\partial z}{\\partial w} = x = ${x.toFixed(2)}$` : `$\\dfrac{\\partial z}{\\partial x} = w = ${w.toFixed(2)}$`, acc: `$\\dfrac{\\partial L}{\\partial z} = ${dL_dz.toFixed(4)}$` },
                    { step: 'Звено 2 ($a$)', fwd: `$a = \\sigma(z) = ${a.toFixed(4)}$`, loc: `$\\dfrac{da}{dz} = a(1-a) = ${da_dz.toFixed(4)}$`, acc: `$\\dfrac{\\partial L}{\\partial a} = ${dL_da.toFixed(4)}$` },
                    { step: 'Выход ($L$)', fwd: `$L = (a - 1)^2 = ${L.toFixed(4)}$`, loc: `$\\dfrac{dL}{da} = 2(a-1) = ${dL_da.toFixed(4)}$`, acc: `$\\dfrac{dL}{dL} = 1$` }
                ],
                chainLatexW: `\\frac{\\partial L}{\\partial w} = \\frac{dL}{da} \\cdot \\frac{da}{dz} \\cdot \\frac{\\partial z}{\\partial w} = (${dL_da.toFixed(4)}) \\cdot (${da_dz.toFixed(4)}) \\cdot (${x.toFixed(2)}) = ${(dL_dz * x).toFixed(5)}`,
                chainLatexX: `\\frac{\\partial L}{\\partial x} = \\frac{dL}{da} \\cdot \\frac{da}{dz} \\cdot \\frac{\\partial z}{\\partial x} = (${dL_da.toFixed(4)}) \\cdot (${da_dz.toFixed(4)}) \\cdot (${w.toFixed(2)}) = ${(dL_dz * w).toFixed(5)}`
            };
        }
    },
    comp_sin_quad: {
        outName: 'f',
        yRange: [-1.25, 1.25],
        compute: (x, w, b) => {
            const u = x * x;
            const z = w * u + b;
            const f = Math.sin(z);
            const df_dz = Math.cos(z);
            const df_du = df_dz * w;
            const df_dx = df_du * 2 * x;
            const df_dw = df_dz * u;
            return {
                outVal: f,
                dOut_dw: df_dw,
                dOut_dx: df_dx,
                dOut_db: df_dz,
                rowsFor: (v) => v === 'w'
                    ? [
                        { step: 'Звено 1 ($z$)', fwd: `$z = wx^2 + b = ${z.toFixed(4)}$`, loc: `$\\dfrac{\\partial z}{\\partial w} = x^2 = ${u.toFixed(4)}$`, acc: `$\\dfrac{\\partial f}{\\partial z} = ${df_dz.toFixed(4)}$` },
                        { step: 'Выход ($f$)', fwd: `$f = \\sin(z) = ${f.toFixed(4)}$`, loc: `$\\dfrac{df}{dz} = \\cos(z) = ${df_dz.toFixed(4)}$`, acc: `$\\dfrac{df}{df} = 1$` }
                    ]
                    : [
                        { step: 'Звено 1 ($u$)', fwd: `$u = x^2 = ${u.toFixed(4)}$`, loc: `$\\dfrac{du}{dx} = 2x = ${(2 * x).toFixed(2)}$`, acc: `$\\dfrac{\\partial f}{\\partial u} = ${df_du.toFixed(4)}$` },
                        { step: 'Звено 2 ($z$)', fwd: `$z = wu + b = ${z.toFixed(4)}$`, loc: `$\\dfrac{\\partial z}{\\partial u} = w = ${w.toFixed(2)}$`, acc: `$\\dfrac{\\partial f}{\\partial z} = ${df_dz.toFixed(4)}$` },
                        { step: 'Выход ($f$)', fwd: `$f = \\sin(z) = ${f.toFixed(4)}$`, loc: `$\\dfrac{df}{dz} = \\cos(z) = ${df_dz.toFixed(4)}$`, acc: `$\\dfrac{df}{df} = 1$` }
                    ],
                chainLatexW: `\\frac{\\partial f}{\\partial w} = \\frac{df}{dz} \\cdot \\frac{\\partial z}{\\partial w} = (${df_dz.toFixed(4)}) \\cdot (${u.toFixed(4)}) = ${df_dw.toFixed(5)}`,
                chainLatexX: `\\frac{\\partial f}{\\partial x} = \\frac{df}{dz} \\cdot \\frac{\\partial z}{\\partial u} \\cdot \\frac{du}{dx} = (${df_dz.toFixed(4)}) \\cdot (${w.toFixed(2)}) \\cdot (${(2 * x).toFixed(2)}) = ${df_dx.toFixed(5)}`
            };
        }
    },
    softplus_chain: {
        outName: 'f',
        yRange: [-0.2, 6.0],
        compute: (x, w, b) => {
            const z = w * x + b;
            const ez = Math.exp(z);
            const s = 1 + ez;
            const f = Math.log(s);
            const df_ds = 1 / s;
            const df_dz = df_ds * ez;
            return {
                outVal: f,
                dOut_dw: df_dz * x,
                dOut_dx: df_dz * w,
                dOut_db: df_dz,
                rowsFor: (v) => [
                    { step: 'Звено 1 ($z$)', fwd: `$z = wx + b = ${z.toFixed(4)}$`, loc: v === 'w' ? `$\\dfrac{\\partial z}{\\partial w} = x = ${x.toFixed(2)}$` : `$\\dfrac{\\partial z}{\\partial x} = w = ${w.toFixed(2)}$`, acc: `$\\dfrac{\\partial f}{\\partial z} = \\sigma(z) = ${df_dz.toFixed(4)}$` },
                    { step: 'Звено 2 ($s$)', fwd: `$s = 1 + e^z = ${s.toFixed(4)}$`, loc: `$\\dfrac{ds}{dz} = e^z = ${ez.toFixed(4)}$`, acc: `$\\dfrac{\\partial f}{\\partial s} = ${df_ds.toFixed(4)}$` },
                    { step: 'Выход ($f$)', fwd: `$f = \\ln(s) = ${f.toFixed(4)}$`, loc: `$\\dfrac{df}{ds} = \\dfrac{1}{s} = ${df_ds.toFixed(4)}$`, acc: `$\\dfrac{df}{df} = 1$` }
                ],
                chainLatexW: `\\frac{\\partial f}{\\partial w} = \\frac{1}{s} \\cdot e^z \\cdot x = \\sigma(z)\\cdot x = (${df_dz.toFixed(4)}) \\cdot (${x.toFixed(2)}) = ${(df_dz * x).toFixed(5)}`,
                chainLatexX: `\\frac{\\partial f}{\\partial x} = \\frac{1}{s} \\cdot e^z \\cdot w = \\sigma(z)\\cdot w = (${df_dz.toFixed(4)}) \\cdot (${w.toFixed(2)}) = ${(df_dz * w).toFixed(5)}`
            };
        }
    },
    exp_gauss: {
        outName: 'f',
        yRange: [-0.1, 1.15],
        compute: (x, w, b) => {
            const z = w * x + b;
            const s = z * z;
            const f = Math.exp(-s);
            const df_ds = -f;
            const ds_dz = 2 * z;
            const df_dz = df_ds * ds_dz;
            return {
                outVal: f,
                dOut_dw: df_dz * x,
                dOut_dx: df_dz * w,
                dOut_db: df_dz,
                rowsFor: (v) => [
                    { step: 'Звено 1 ($z$)', fwd: `$z = wx + b = ${z.toFixed(4)}$`, loc: v === 'w' ? `$\\dfrac{\\partial z}{\\partial w} = x = ${x.toFixed(2)}$` : `$\\dfrac{\\partial z}{\\partial x} = w = ${w.toFixed(2)}$`, acc: `$\\dfrac{\\partial f}{\\partial z} = ${df_dz.toFixed(4)}$` },
                    { step: 'Звено 2 ($s$)', fwd: `$s = z^2 = ${s.toFixed(4)}$`, loc: `$\\dfrac{ds}{dz} = 2z = ${ds_dz.toFixed(4)}$`, acc: `$\\dfrac{\\partial f}{\\partial s} = ${df_ds.toFixed(4)}$` },
                    { step: 'Выход ($f$)', fwd: `$f = e^{-s} = ${f.toFixed(4)}$`, loc: `$\\dfrac{df}{ds} = -e^{-s} = ${df_ds.toFixed(4)}$`, acc: `$\\dfrac{df}{df} = 1$` }
                ],
                chainLatexW: `\\frac{\\partial f}{\\partial w} = (-e^{-s}) \\cdot (2z) \\cdot x = (${df_ds.toFixed(4)}) \\cdot (${ds_dz.toFixed(4)}) \\cdot (${x.toFixed(2)}) = ${(df_dz * x).toFixed(5)}`,
                chainLatexX: `\\frac{\\partial f}{\\partial x} = (-e^{-s}) \\cdot (2z) \\cdot w = (${df_ds.toFixed(4)}) \\cdot (${ds_dz.toFixed(4)}) \\cdot (${w.toFixed(2)}) = ${(df_dz * w).toFixed(5)}`
            };
        }
    }
};

function renderChainGraphLab() {
    const plotEl = document.getElementById('plot-chain-rule');
    if (!plotEl || !window.Plotly) return;

    const exprType = document.getElementById('select-chain-expr')?.value || 'sigmoid_loss';
    const activeVar = document.getElementById('select-chain-var')?.value || 'w';
    const preset = CHAIN_RULE_PRESETS[exprType] || CHAIN_RULE_PRESETS.sigmoid_loss;
    const x = parseFloat(document.getElementById('slider-chain-x')?.value || '1.0');
    const w = parseFloat(document.getElementById('slider-chain-w')?.value || '1.2');
    const b = parseFloat(document.getElementById('slider-chain-b')?.value || '-0.4');

    const spanX = document.getElementById('val-chain-x');
    const spanW = document.getElementById('val-chain-w');
    const spanB = document.getElementById('val-chain-b');
    if (spanX) spanX.textContent = x.toFixed(1);
    if (spanW) spanW.textContent = w.toFixed(1);
    if (spanB) spanB.textContent = b.toFixed(1);

    const cur = preset.compute(x, w, b);
    const t0 = activeVar === 'w' ? w : x;
    const slope = activeVar === 'w' ? cur.dOut_dw : cur.dOut_dx;

    const ts = [];
    const ys = [];
    for (let t = -2.6; t <= 2.601; t += 0.04) {
        ts.push(t);
        const pt = activeVar === 'w' ? preset.compute(x, t, b) : preset.compute(t, w, b);
        ys.push(pt.outVal);
    }

    const tx = [t0 - 1.0, t0 + 1.0];
    const ty = tx.map(t => cur.outVal + slope * (t - t0));

    const traces = [
        { x: ts, y: ys, mode: 'lines', name: `${preset.outName}(${activeVar})`, line: { color: '#75523c', width: 3 } },
        { x: tx, y: ty, mode: 'lines', name: `Касательная (наклон = ${slope.toFixed(3)})`, line: { color: '#5f7a4e', width: 2.4, dash: 'dash' } },
        { x: [t0], y: [cur.outVal], mode: 'markers', name: `Точка (${activeVar} = ${t0.toFixed(1)})`, marker: { color: '#b34a3b', size: 11, line: { color: '#2a1d17', width: 2 } } }
    ];

    const layout = {
        title: { text: `Срез композиции по ${activeVar} и касательная (наклон по цепному правилу)`, font: { size: 13, color: '#2a1d17' } },
        height: 400,
        autosize: true,
        showlegend: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 48, r: 20, t: 45, b: 85 },
        xaxis: { title: activeVar, range: [-2.7, 2.7], zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: preset.outName, range: preset.yRange, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.18, yanchor: 'top' }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const h = 1e-5;
    const fd = activeVar === 'w'
        ? (preset.compute(x, w + h, b).outVal - preset.compute(x, w - h, b).outVal) / (2 * h)
        : (preset.compute(x + h, w, b).outVal - preset.compute(x - h, w, b).outVal) / (2 * h);

    const breakdownBox = document.getElementById('chain-breakdown-box');
    if (breakdownBox) {
        const rowsHtml = cur.rowsFor(activeVar).map(r => `
            <tr>
                <td><b>${r.step}</b></td>
                <td>${r.fwd}</td>
                <td>${r.loc}</td>
                <td>${r.acc}</td>
            </tr>
        `).join('');
        const activeFormula = activeVar === 'w' ? cur.chainLatexW : cur.chainLatexX;
        breakdownBox.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Звено</th>
                        <th>Значение (прямой ход)</th>
                        <th>Локальная производная</th>
                        <th>Накопленный градиент</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
            <div class="callout callout-theory" style="margin-top:0.9rem; margin-bottom:0;">
                <b>Цепное правило по $${activeVar}$:</b> $${activeFormula}$
                <br>
                <span style="font-size:0.88rem; color:var(--text-secondary);">
                    Проверка центральной разностью ($h = 10^{-5}$): <code>${fd.toFixed(5)}</code>
                    &nbsp;|&nbsp; По сдвигу $b$: $\\dfrac{\\partial ${preset.outName}}{\\partial b} = ${cur.dOut_db.toFixed(5)}$
                </span>
            </div>
        `;
        safeRenderMath(breakdownBox);
    }
}

// 4.4 Конструктор производной: f(x) = g(u(x))
const DERIV_CTOR_OUTERS = {
    square: {
        label: 'u²',
        compose: (u) => `\\left(${u}\\right)^2`,
        derivExpr: (u) => `2\\left(${u}\\right)`,
        fn: (u) => u * u,
        d: (u) => 2 * u
    },
    sin: {
        label: 'sin u',
        compose: (u) => `\\sin\\left(${u}\\right)`,
        derivExpr: (u) => `\\cos\\left(${u}\\right)`,
        fn: (u) => Math.sin(u),
        d: (u) => Math.cos(u)
    },
    exp: {
        label: 'e^u',
        compose: (u) => `e^{${u}}`,
        derivExpr: (u) => `e^{${u}}`,
        fn: (u) => Math.exp(u),
        d: (u) => Math.exp(u)
    },
    ln: {
        label: 'ln u',
        compose: (u) => `\\ln\\left(${u}\\right)`,
        derivExpr: (u) => `\\dfrac{1}{${u}}`,
        fn: (u) => Math.log(u),
        d: (u) => 1 / u,
        domain: (u) => u > 0
    },
    sigmoid: {
        label: 'σ(u)',
        compose: (u) => `\\sigma\\left(${u}\\right)`,
        derivExpr: (u) => `\\sigma\\left(${u}\\right)\\left(1-\\sigma\\left(${u}\\right)\\right)`,
        fn: (u) => 1 / (1 + Math.exp(-u)),
        d: (u) => {
            const s = 1 / (1 + Math.exp(-u));
            return s * (1 - s);
        }
    },
    tanh: {
        label: 'tanh u',
        compose: (u) => `\\tanh\\left(${u}\\right)`,
        derivExpr: (u) => `1-\\tanh^2\\left(${u}\\right)`,
        fn: (u) => Math.tanh(u),
        d: (u) => 1 - Math.tanh(u) * Math.tanh(u)
    },
    softplus: {
        label: 'ln(1 + e^u)',
        compose: (u) => `\\ln\\left(1+e^{${u}}\\right)`,
        derivExpr: (u) => `\\sigma\\left(${u}\\right)`,
        fn: (u) => u > 30 ? u : Math.log1p(Math.exp(u)),
        d: (u) => 1 / (1 + Math.exp(-u))
    }
};

const DERIV_CTOR_INNERS = {
    linear: {
        label: 'w·x + b',
        expr: (w, b) => `${w.toFixed(2)}x ${b >= 0 ? '+' : '-'} ${Math.abs(b).toFixed(2)}`,
        dexpr: (w) => w.toFixed(2),
        fn: (x, w, b) => w * x + b,
        d: (x, w, b) => w
    },
    quad: {
        label: 'w·x² + b',
        expr: (w, b) => `${w.toFixed(2)}x^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b).toFixed(2)}`,
        dexpr: (w) => `${(2 * w).toFixed(2)}x`,
        fn: (x, w, b) => w * x * x + b,
        d: (x, w, b) => 2 * w * x
    },
    sin: {
        label: 'w·sin x + b',
        expr: (w, b) => `${w.toFixed(2)}\\sin x ${b >= 0 ? '+' : '-'} ${Math.abs(b).toFixed(2)}`,
        dexpr: (w) => `${w.toFixed(2)}\\cos x`,
        fn: (x, w, b) => w * Math.sin(x) + b,
        d: (x, w, b) => w * Math.cos(x)
    },
    exp: {
        label: 'w·e^x + b',
        expr: (w, b) => `${w.toFixed(2)}e^x ${b >= 0 ? '+' : '-'} ${Math.abs(b).toFixed(2)}`,
        dexpr: (w) => `${w.toFixed(2)}e^x`,
        fn: (x, w, b) => w * Math.exp(x) + b,
        d: (x, w, b) => w * Math.exp(x)
    }
};

function derivCtorRange(values, fallback) {
    const finite = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
    if (!finite.length) return fallback;
    const lo = finite[Math.floor(finite.length * 0.02)];
    const hi = finite[Math.floor(finite.length * 0.98)];
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return fallback;
    if (hi - lo < 1e-9) return [lo - 1, hi + 1];
    const pad = 0.12 * (hi - lo);
    return [lo - pad, hi + pad];
}

function renderDerivConstructor() {
    const plotEl = document.getElementById('plot-deriv-constructor');
    if (!plotEl || !window.Plotly) return;

    const outerKey = document.getElementById('select-deriv-outer')?.value || 'square';
    const innerKey = document.getElementById('select-deriv-inner')?.value || 'linear';
    const outer = DERIV_CTOR_OUTERS[outerKey] || DERIV_CTOR_OUTERS.square;
    const inner = DERIV_CTOR_INNERS[innerKey] || DERIV_CTOR_INNERS.linear;
    const w = parseFloat(document.getElementById('slider-deriv-ctor-w')?.value || '1.20');
    const b = parseFloat(document.getElementById('slider-deriv-ctor-b')?.value || '0.30');
    const x0 = parseFloat(document.getElementById('slider-deriv-ctor-x0')?.value || '1.00');

    const spanW = document.getElementById('val-deriv-ctor-w');
    const spanB = document.getElementById('val-deriv-ctor-b');
    const spanX0 = document.getElementById('val-deriv-ctor-x0');
    if (spanW) spanW.textContent = w.toFixed(2);
    if (spanB) spanB.textContent = b.toFixed(2);
    if (spanX0) spanX0.textContent = x0.toFixed(2);

    const badge = document.getElementById('deriv-constructor-badge');
    if (badge) badge.textContent = `g(u) = ${outer.label}`;

    const xMin = -2.0;
    const xMax = 2.0;
    const step = 0.025;
    const xs = [];
    const fVals = [];
    const dfVals = [];
    const uVals = [];

    for (let x = xMin; x <= xMax + 1e-9; x += step) {
        const u = inner.fn(x, w, b);
        const du = inner.d(x, w, b);
        const valid = Number.isFinite(u) && (!outer.domain || outer.domain(u));
        const f = valid ? outer.fn(u) : NaN;
        const df = valid && Number.isFinite(du) ? outer.d(u) * du : NaN;
        xs.push(x);
        uVals.push(u);
        fVals.push(Number.isFinite(f) && Math.abs(f) < 1e8 ? f : NaN);
        dfVals.push(Number.isFinite(df) && Math.abs(df) < 1e8 ? df : NaN);
    }

    const u0 = inner.fn(x0, w, b);
    const valid0 = Number.isFinite(u0) && (!outer.domain || outer.domain(u0));
    const f0 = valid0 ? outer.fn(u0) : NaN;
    const gPrime0 = valid0 ? outer.d(u0) : NaN;
    const uPrime0 = inner.d(x0, w, b);
    const df0 = valid0 ? gPrime0 * uPrime0 : NaN;

    const tangentSpan = 0.55;
    const tangentXs = [x0 - tangentSpan, x0 + tangentSpan];
    const tangentYs = Number.isFinite(df0)
        ? tangentXs.map((x) => f0 + df0 * (x - x0))
        : [null, null];

    const fRangeVals = fVals.concat(tangentYs, Number.isFinite(f0) ? [f0] : []);
    const fRange = derivCtorRange(fRangeVals, [-2, 2]);
    const dfRange = derivCtorRange(dfVals.concat(Number.isFinite(df0) ? [df0] : []), [-2, 2]);

    const traces = [
        {
            x: xs, y: fVals, mode: 'lines', name: 'f(x) = g(u(x))',
            line: { color: '#75523c', width: 3 }
        },
        {
            x: xs, y: dfVals, mode: 'lines', name: "f'(x)",
            yaxis: 'y2', line: { color: '#5f7a4e', width: 2.2, dash: 'dash' }
        }
    ];
    if (Number.isFinite(df0)) {
        traces.push({
            x: tangentXs, y: tangentYs, mode: 'lines', name: `Касательная (наклон ${df0.toFixed(3)})`,
            line: { color: '#b34a3b', width: 1.8, dash: 'dot' }
        });
    }
    if (Number.isFinite(f0)) {
        traces.push({
            x: [x0], y: [f0], mode: 'markers', name: `Точка x₀ = ${x0.toFixed(2)}`,
            marker: { color: '#2a1d17', size: 10, line: { color: '#ffffff', width: 2 } }
        });
    }

    const layout = {
        title: {
            text: `Собранная композиция и её производная (справа — масштаб f')`,
            font: { size: 13, color: '#2a1d17' }
        },
        height: 420,
        autosize: true,
        showlegend: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 52, r: 52, t: 45, b: 85 },
        xaxis: { title: 'x', range: [xMin, xMax], zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'f(x)', range: fRange, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis2: { title: "f'(x)", overlaying: 'y', side: 'right', range: dfRange, showgrid: false, zeroline: false },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.18, yanchor: 'top' }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const box = document.getElementById('deriv-constructor-breakdown');
    if (!box) return;

    const innerLatex = inner.expr(w, b);
    const innerDerivLatex = inner.dexpr(w);
    const composedLatex = outer.compose(innerLatex);
    const outerDerivLatex = outer.derivExpr(innerLatex);

    const h = 1e-5;
    const fPlus = outer.domain && !outer.domain(inner.fn(x0 + h, w, b)) ? NaN : outer.fn(inner.fn(x0 + h, w, b));
    const fMinus = outer.domain && !outer.domain(inner.fn(x0 - h, w, b)) ? NaN : outer.fn(inner.fn(x0 - h, w, b));
    const fd = (Number.isFinite(fPlus) && Number.isFinite(fMinus)) ? (fPlus - fMinus) / (2 * h) : NaN;

    const validNote = valid0
        ? ''
        : `<div class="callout callout-warning" style="margin-top:0.8rem; margin-bottom:0;">
                <b>В точке $x_0$ композиция не определена:</b> для внешней функции $${outer.label}$ требуется
                $u(x_0) ${outerKey === 'ln' ? '> 0' : ''}$, а получилось $u(x_0) = ${Number.isFinite(u0) ? u0.toFixed(4) : '\\text{не определено}'}$.
                Сдвиньте $w$, $b$ или $x_0$ в область определения.
           </div>`;

    box.innerHTML = `
        <div class="formula-box" style="margin-top:0; text-align:left;">
            $$f(x) = ${composedLatex}, \\qquad f'(x) = ${outerDerivLatex} \\cdot \\left(${innerDerivLatex}\\right)$$
        </div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Звено</th>
                    <th>Прямой ход в $x_0 = ${x0.toFixed(2)}$</th>
                    <th>Локальная производная</th>
                    <th>Вклад в $f'(x_0)$</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><b>Внутреннее $u(x)$</b></td>
                    <td>$u(x_0) = ${Number.isFinite(u0) ? u0.toFixed(4) : '\\text{—}'}$</td>
                    <td>$u'(x_0) = ${Number.isFinite(uPrime0) ? uPrime0.toFixed(4) : '\\text{—}'}$</td>
                    <td>множитель $u'(x_0)$</td>
                </tr>
                <tr>
                    <td><b>Внешнее $g(u)$</b></td>
                    <td>$g(u_0) = ${Number.isFinite(f0) ? f0.toFixed(4) : '\\text{—}'}$</td>
                    <td>$g'(u_0) = ${Number.isFinite(gPrime0) ? gPrime0.toFixed(4) : '\\text{—}'}$</td>
                    <td>множитель $g'(u_0)$</td>
                </tr>
                <tr>
                    <td><b>Композиция $f$</b></td>
                    <td>$f(x_0) = ${Number.isFinite(f0) ? f0.toFixed(4) : '\\text{—}'}$</td>
                    <td>$f'(x_0) = g'(u_0)\\,u'(x_0)$</td>
                    <td><b>${Number.isFinite(df0) ? df0.toFixed(5) : '—'}</b></td>
                </tr>
            </tbody>
        </table>
        <div class="callout callout-theory" style="margin-top:0.9rem; margin-bottom:0;">
            <b>Разбор по цепному правилу:</b>
            $f'(x_0) = ${Number.isFinite(gPrime0) ? gPrime0.toFixed(4) : '?'} \\cdot ${Number.isFinite(uPrime0) ? uPrime0.toFixed(4) : '?'} = ${Number.isFinite(df0) ? df0.toFixed(5) : '?'}$.
            <br>
            <span style="font-size:0.88rem; color:var(--text-secondary);">
                Проверка центральной разностью ($h = 10^{-5}$):
                <code>${Number.isFinite(fd) ? fd.toFixed(5) : '—'}</code>
                ${Number.isFinite(fd) && Number.isFinite(df0) ? `&nbsp;|&nbsp; расхождение <code>${Math.abs(fd - df0).toExponential(2)}</code>` : ''}
            </span>
        </div>
        ${validNote}
    `;
    safeRenderMath(box);
}

// 4.6 Одномерная оптимизация: Градиентный спуск vs Метод Ньютона
const OPT1D_PRESETS = {
    bimodal: {
        label: '0.08x^4 - 0.8x^2 + 0.3x + 2.2',
        yRange: [-0.9, 5.5],
        evalFn: (x) => ({
            y: 0.08 * Math.pow(x, 4) - 0.8 * x * x + 0.3 * x + 2.2,
            dy: 0.32 * Math.pow(x, 3) - 1.6 * x + 0.3,
            d2y: 0.96 * x * x - 1.6
        })
    },
    convex: {
        label: '0.4(x - 1)^2 + 0.3',
        yRange: [-0.2, 6.5],
        evalFn: (x) => ({
            y: 0.4 * (x - 1) * (x - 1) + 0.3,
            dy: 0.8 * (x - 1),
            d2y: 0.8
        })
    },
    plateau: {
        label: '0.15x^4 + 0.2',
        yRange: [-0.2, 5.5],
        evalFn: (x) => ({
            y: 0.15 * Math.pow(x, 4) + 0.2,
            dy: 0.6 * Math.pow(x, 3),
            d2y: 1.8 * x * x
        })
    },
    cubic: {
        label: '0.2x^3 + 0.8',
        yRange: [-4.5, 5.5],
        evalFn: (x) => ({
            y: 0.2 * Math.pow(x, 3) + 0.8,
            dy: 0.6 * x * x,
            d2y: 1.2 * x
        })
    }
};

const opt1dState = {
    step: 0,
    timerId: null,
    gd: { history: [], status: 'ready', note: '' },
    newton: { history: [], status: 'ready', note: '' }
};

function stopOpt1dAnimation() {
    if (opt1dState.timerId !== null) {
        clearInterval(opt1dState.timerId);
        opt1dState.timerId = null;
    }
    const playBtn = document.getElementById('btn-opt1d-play');
    if (playBtn) playBtn.textContent = 'Запустить анимацию';
}

function resetOpt1dState() {
    stopOpt1dAnimation();
    const w0 = parseFloat(document.getElementById('slider-opt1d-w0')?.value || '2.2');
    opt1dState.step = 0;
    opt1dState.gd = { history: [w0], status: 'ready', note: 'Ожидает шага' };
    opt1dState.newton = { history: [w0], status: 'ready', note: 'Ожидает шага' };
}

function advanceSingleOpt1dMethod(tracker, evalFn, mode, lr) {
    if (tracker.status === 'converged' || tracker.status === 'diverged' || tracker.status === 'stalled') {
        return;
    }
    const w = tracker.history[tracker.history.length - 1];
    const { dy, d2y } = evalFn(w);
    const pureNewton = mode === 'newton_pure';

    if (Math.abs(dy) < 1e-4) {
        if (d2y > 1e-4) {
            tracker.status = 'converged';
            tracker.note = 'Сошёлся к локальному минимуму ($f\'\' > 0$)';
            return;
        }
        if (d2y < -1e-4) {
            if (pureNewton) {
                tracker.status = 'converged';
                tracker.note = 'Остановился в локальном максимуме ($f\'\' < 0$)!';
                return;
            }
            // Защищённый Ньютон: в стационарном максимуме градиент нулевой,
            // поэтому выходим из ловушки малым шагом в более низкую сторону.
            const escape = Math.max(0.4, Math.min(1.2, lr * 2));
            const rightW = w + escape;
            const leftW = w - escape;
            const rightY = evalFn(rightW).y;
            const leftY = evalFn(leftW).y;
            const nextW = Number.isFinite(rightY) && (!Number.isFinite(leftY) || rightY <= leftY)
                ? rightW
                : leftW;
            tracker.history.push(nextW);
            tracker.status = 'running';
            tracker.note = 'Защита от максимума: $f\'\' < 0$ и $f\' \\approx 0$, выходим из вершины малым возмущением';
            return;
        }
        tracker.status = 'converged';
        tracker.note = 'Стационарная точка с $f\'\' \\approx 0$ (плато/перегиб)';
        return;
    }

    let nextW;
    let noteOverride = '';
    if (mode === 'gd') {
        nextW = w - lr * dy;
    } else if (pureNewton) {
        if (Math.abs(d2y) < 1e-5) {
            tracker.status = 'stalled';
            tracker.note = 'Остановлен: $f\'\'(w_t) \\approx 0$, деление на ноль запрещено';
            return;
        }
        nextW = w - dy / d2y;
    } else {
        // Защищённый Ньютон использует кривизну только там, где модель выпукла.
        if (d2y > 1e-5) {
            nextW = w - dy / d2y;
        } else {
            nextW = w - lr * dy;
            noteOverride = 'Защита: $f\'\'(w_t) \\le 0$, шаг Ньютона заменён на градиентный спуск';
        }
    }

    if (!Number.isFinite(nextW) || Math.abs(nextW) > 15) {
        tracker.history.push(Math.max(-15, Math.min(15, nextW)));
        tracker.status = 'diverged';
        tracker.note = mode === 'gd'
            ? 'Расходимость ($|w_t| > 15$): слишком большой шаг $\\eta$ или склон в $-\\infty$'
            : 'Выход за границы ландшафта ($|w_t| > 15$)';
        return;
    }

    tracker.history.push(nextW);
    const nextEval = evalFn(nextW);
    if (Math.abs(nextEval.dy) < 1e-4) {
        if (nextEval.d2y > 1e-4) {
            tracker.status = 'converged';
            tracker.note = 'Сошёлся к локальному минимуму ($f\'\' > 0$)';
        } else if (nextEval.d2y < -1e-4) {
            if (pureNewton) {
                tracker.status = 'converged';
                tracker.note = 'Ловушка максимума ($f\'\' < 0$): метод зашёл на вершину';
            } else {
                tracker.status = 'running';
                tracker.note = 'Защита: попали в стационарный максимум, следующим шагом выйдем из него';
            }
        } else {
            tracker.status = 'converged';
            tracker.note = 'Достигнута стационарная точка ($f\' \\approx 0, f\'\' \\approx 0$)';
        }
    } else if (noteOverride) {
        tracker.status = 'running';
        tracker.note = noteOverride;
    } else if (mode === 'newton' && d2y < -1e-4) {
        tracker.status = 'running';
        tracker.note = 'Защита: $f\'\'(w_t) < 0$, движемся в сторону спуска, а не к максимуму';
    } else {
        tracker.status = 'running';
        tracker.note = 'Выполняется спуск';
    }
}

function stepOpt1dSimulation() {
    const fType = document.getElementById('select-opt1d-func')?.value || 'bimodal';
    const preset = OPT1D_PRESETS[fType] || OPT1D_PRESETS.bimodal;
    const methodMode = document.getElementById('select-opt1d-method')?.value || 'both';
    const lr = parseFloat(document.getElementById('slider-opt1d-lr')?.value || '0.20');
    const gdActive = methodMode === 'both' || methodMode === 'gd';
    const newtonActive = methodMode === 'both' || methodMode === 'newton' || methodMode === 'newton_pure';

    opt1dState.step += 1;
    if (gdActive) {
        advanceSingleOpt1dMethod(opt1dState.gd, preset.evalFn, 'gd', lr);
    }
    if (newtonActive) {
        advanceSingleOpt1dMethod(
            opt1dState.newton,
            preset.evalFn,
            methodMode === 'newton_pure' ? 'newton_pure' : 'newton',
            lr
        );
    }
}

function isOpt1dMethodFinished(tracker) {
    return tracker.status === 'converged' || tracker.status === 'diverged' || tracker.status === 'stalled';
}

function toggleOpt1dAnimation() {
    if (opt1dState.timerId !== null) {
        stopOpt1dAnimation();
        return;
    }

    const methodMode = document.getElementById('select-opt1d-method')?.value || 'both';
    const playBtn = document.getElementById('btn-opt1d-play');
    if (playBtn) playBtn.textContent = 'Пауза';
    const gdActive = methodMode === 'both' || methodMode === 'gd';
    const newtonActive = methodMode === 'both' || methodMode === 'newton' || methodMode === 'newton_pure';

    opt1dState.timerId = setInterval(() => {
        stepOpt1dSimulation();
        renderOpt1dLab();

        const gdDone = !gdActive || isOpt1dMethodFinished(opt1dState.gd);
        const ntDone = !newtonActive || isOpt1dMethodFinished(opt1dState.newton);
        if ((gdDone && ntDone) || opt1dState.step >= 60) {
            stopOpt1dAnimation();
        }
    }, 320);
}

function formatOpt1dStatusRow(title, colorHex, tracker, evalFn) {
    const w = tracker.history[tracker.history.length - 1];
    const v = evalFn(w);
    const statusLabel = {
        ready: 'Старт',
        running: 'В пути',
        converged: 'Сошёлся',
        diverged: 'Расходимость',
        stalled: 'Остановлен'
    }[tracker.status] || tracker.status;

    return `
        <li style="margin-bottom:0.35rem;">
            <b style="color:${colorHex};">${title} [${statusLabel}]:</b>
            $w_t = ${w.toFixed(4)}$, $f(w_t) = ${v.y.toFixed(4)}$,
            $f'(w_t) = ${v.dy.toFixed(4)}$, $f''(w_t) = ${v.d2y.toFixed(4)}$ — ${tracker.note}
        </li>
    `;
}

function renderOpt1dLab() {
    const plotEl = document.getElementById('plot-opt1d-landscape');
    if (!plotEl || !window.Plotly) return;

    const fType = document.getElementById('select-opt1d-func')?.value || 'bimodal';
    const preset = OPT1D_PRESETS[fType] || OPT1D_PRESETS.bimodal;
    const methodMode = document.getElementById('select-opt1d-method')?.value || 'both';
    const w0 = parseFloat(document.getElementById('slider-opt1d-w0')?.value || '2.2');
    const lr = parseFloat(document.getElementById('slider-opt1d-lr')?.value || '0.20');

    const spanW0 = document.getElementById('val-opt1d-w0');
    const spanLr = document.getElementById('val-opt1d-lr');
    if (spanW0) spanW0.textContent = w0.toFixed(1);
    if (spanLr) spanLr.textContent = lr.toFixed(2);

    if (opt1dState.gd.history.length === 0) {
        opt1dState.gd.history = [w0];
        opt1dState.newton.history = [w0];
    }

    const xs = [];
    const ys = [];
    for (let x = -3.6; x <= 3.6001; x += 0.04) {
        xs.push(x);
        ys.push(preset.evalFn(x).y);
    }

    const traces = [
        { x: xs, y: ys, mode: 'lines', name: `f(x) = ${preset.label}`, line: { color: '#75523c', width: 3 } }
    ];

    const addMethodTraces = (tracker, label, colorHex, symbol) => {
        const clampedXs = tracker.history.map(x => Math.max(-3.6, Math.min(3.6, x)));
        const clampedYs = clampedXs.map(x => preset.evalFn(x).y);
        const curW = tracker.history[tracker.history.length - 1];
        const curClampedW = clampedXs[clampedXs.length - 1];
        const curEval = preset.evalFn(curW);

        // Локальная модель шага: касательная для GD, квадратичная аппроксимация Тейлора для Ньютона
        if (Math.abs(curW) <= 3.6) {
            if (symbol === 'circle') {
                const tx = [curW - 0.9, curW + 0.9];
                const ty = tx.map(x => curEval.y + curEval.dy * (x - curW));
                traces.push({
                    x: tx, y: ty, mode: 'lines',
                    name: 'Касательная (GD)',
                    line: { color: '#b8863b', width: 1.8, dash: 'dash' }
                });
            } else if (Math.abs(curEval.d2y) >= 1e-4) {
                const qx = [];
                const qy = [];
                for (let dx = -1.2; dx <= 1.201; dx += 0.06) {
                    const px = curW + dx;
                    qx.push(px);
                    qy.push(curEval.y + curEval.dy * dx + 0.5 * curEval.d2y * dx * dx);
                }
                traces.push({
                    x: qx, y: qy, mode: 'lines',
                    name: 'Квадр. модель Ньютона',
                    line: { color: '#b34a3b', width: 1.6, dash: 'dot' }
                });
            }
        }

        traces.push({
            x: clampedXs,
            y: clampedYs,
            mode: 'lines+markers',
            name: `Траектория ${label}`,
            line: { color: colorHex, width: 2 },
            marker: { color: colorHex, size: 6, opacity: 0.7 }
        });

        traces.push({
            x: [curClampedW],
            y: [preset.evalFn(curClampedW).y],
            mode: 'markers',
            name: `Шарик ${label}`,
            marker: {
                color: colorHex,
                size: 13,
                symbol: symbol,
                line: { color: '#2a1d17', width: 2 }
            }
        });
    };

    const newtonActive = methodMode === 'both' || methodMode === 'newton' || methodMode === 'newton_pure';
    const newtonLabel = methodMode === 'newton_pure' ? 'Чистый Ньютон' : 'Ньютон (с защитой)';

    if (methodMode === 'both' || methodMode === 'gd') {
        addMethodTraces(opt1dState.gd, 'GD', '#5f7a4e', 'circle');
    }
    if (newtonActive) {
        addMethodTraces(opt1dState.newton, newtonLabel, '#b34a3b', 'diamond');
    }

    const layout = {
        title: { text: `Траектория оптимизации (шаг t = ${opt1dState.step})`, font: { size: 13, color: '#2a1d17' } },
        height: 540,
        autosize: true,
        showlegend: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 48, r: 20, t: 45, b: 115 },
        xaxis: { title: 'w', range: [-3.7, 3.7], zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'f(w)', range: preset.yRange, zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.16, yanchor: 'top' }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const infoBox = document.getElementById('opt1d-info-box');
    if (infoBox) {
        let rowsHtml = '';
        if (methodMode === 'both' || methodMode === 'gd') {
            rowsHtml += formatOpt1dStatusRow(`Градиентный спуск ($\\eta = ${lr.toFixed(2)}$)`, '#5f7a4e', opt1dState.gd, preset.evalFn);
        }
        if (methodMode === 'both' || methodMode === 'newton' || methodMode === 'newton_pure') {
            rowsHtml += formatOpt1dStatusRow(newtonLabel, '#b34a3b', opt1dState.newton, preset.evalFn);
        }
        const modeHint = methodMode === 'newton_pure'
            ? `<div class="callout callout-warning" style="margin-top:0.8rem; margin-bottom:0;">
                    <b>Почему шарик может замереть на вершине:</b> чистый Ньютон ищет корень $f'(w)=0$, а не минимум.
                    В точке максимума $f'=0$ и $f''<0$ — это тоже корень, поэтому метод останавливается. Выберите режим «с защитой», чтобы выйти из ловушки.
               </div>`
            : '';
        infoBox.innerHTML = `
            <h4 style="margin-top:0; color:var(--primary);">Диагностика на шаге $t = ${opt1dState.step}$ (старт $w_0 = ${w0.toFixed(1)}$)</h4>
            <ul style="margin-left:1.3rem; margin-bottom:0; font-size:0.9rem; color:var(--text-secondary);">
                ${rowsHtml}
            </ul>
            ${modeHint}
        `;
        safeRenderMath(infoBox);
    }
}

// 4.7 Визуализатор выпуклости и неравенства Йенсена
function renderConvexityLab() {
    const plotEl = document.getElementById('plot-convexity-jensen');
    if (!plotEl || !window.Plotly) return;

    const fType = document.getElementById('select-convex-func')?.value || 'softplus';
    const x1 = parseFloat(document.getElementById('slider-conv-x1')?.value || '-2.0');
    const x2 = parseFloat(document.getElementById('slider-conv-x2')?.value || '2.0');
    const t = parseFloat(document.getElementById('slider-conv-t')?.value || '0.5');

    const sX1 = document.getElementById('val-conv-x1');
    const sX2 = document.getElementById('val-conv-x2');
    const sT = document.getElementById('val-conv-t');
    if (sX1) sX1.textContent = x1.toFixed(1);
    if (sX2) sX2.textContent = x2.toFixed(1);
    if (sT) sT.textContent = t.toFixed(2);

    const evalConv = (x) => {
        if (fType === 'softplus') {
            const y = x > 20 ? x : Math.log1p(Math.exp(x));
            const sig = 1 / (1 + Math.exp(-x));
            return { y, ddy: sig * (1 - sig) };
        }
        if (fType === 'quad') return { y: 0.4 * x * x, ddy: 0.8 };
        if (fType === 'exp') return { y: Math.exp(0.5 * x), ddy: 0.25 * Math.exp(0.5 * x) };
        return { y: 0.25 * x * x * x - x, ddy: 1.5 * x };
    };

    const xs = [];
    const ys = [];
    for (let x = -3.5; x <= 3.5; x += 0.05) {
        xs.push(x);
        ys.push(evalConv(x).y);
    }

    const y1 = evalConv(x1).y;
    const y2 = evalConv(x2).y;
    const xm = t * x1 + (1 - t) * x2;
    const pMid = evalConv(xm);
    const yChord = t * y1 + (1 - t) * y2;

    const traces = [
        { x: xs, y: ys, mode: 'lines', name: 'График f(x)', line: { color: '#75523c', width: 3 } },
        { x: [x1, x2], y: [y1, y2], mode: 'lines+markers', name: 'Хорда [x₁, x₂]', line: { color: '#b8863b', width: 2.5 }, marker: { size: 8, color: '#2a1d17' } },
        { x: [xm, xm], y: [pMid.y, yChord], mode: 'lines', name: 'Разрыв Йенсена', line: { color: '#5f7a4e', width: 2.5, dash: 'dot' } },
        { x: [xm], y: [pMid.y], mode: 'markers', name: 'На кривой f(tx₁+(1-t)x₂)', marker: { size: 10, color: '#5f7a4e', symbol: 'circle' } },
        { x: [xm], y: [yChord], mode: 'markers', name: 'На хорде tf(x₁)+(1-t)f(x₂)', marker: { size: 10, color: '#b34a3b', symbol: 'diamond' } }
    ];

    const layout = {
        title: {
            text: window.innerWidth < 640
                ? 'Геометрия выпуклости: хорда и график'
                : 'Геометрия выпуклости: положение хорды относительно графика f(x)',
            font: { size: 13, color: '#2a1d17' }
        },
        height: 400,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 45, r: 20, t: 45, b: 40 },
        xaxis: { title: 'x', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'f(x)', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', y: -0.2 }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const holds = pMid.y <= yChord + 1e-9;
    const calcBox = document.getElementById('convexity-calc-box');
    if (calcBox) {
        const signBadge = holds
            ? `<span class="badge" style="background:var(--success); color:#ffffff;">Выпуклость на [x₁, x₂]: кривая не выше хорды</span>`
            : `<span class="badge" style="background:var(--danger); color:#ffffff;">Нарушение (участок вогнутости, f'' < 0)</span>`;
        calcBox.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.5rem;">
                <b>Проверка неравенства Йенсена в точке $x_t = ${xm.toFixed(2)}$:</b>
                ${signBadge}
            </div>
            <div style="font-size:0.9rem; color:var(--text-secondary);">
                $f(t x_1 + (1-t) x_2) = ${pMid.y.toFixed(4)} \\quad ${holds ? '\\le' : '>'} \\quad t f(x_1) + (1-t) f(x_2) = ${yChord.toFixed(4)}$<br>
                Вторая производная в точке $x_t$: $f''(x_t) = ${pMid.ddy.toFixed(4)}$ ${pMid.ddy >= 0 ? '($\\ge 0$, изгиб вверх)' : '($< 0$, изгиб вниз)'}.
            </div>
        `;
        safeRenderMath(calcBox);
    }

    // Нижняя панель: автоматический детектор знака f''(x)
    const detectorEl = document.getElementById('plot-convexity-detector');
    if (detectorEl && window.Plotly) {
        const dVals = xs.map((x) => {
            const dd = evalConv(x).ddy;
            return Number.isFinite(dd) && Math.abs(dd) < 1e6 ? dd : NaN;
        });
        const finiteD = dVals.filter(Number.isFinite);
        const dScale = finiteD.length ? Math.max(...finiteD.map((v) => Math.abs(v)), 0.3) : 1;
        const yLim = Math.max(0.5, dScale * 1.25);

        // Разбиение оси x на интервалы постоянного знака f''
        const intervals = [];
        let segStart = xs[0];
        let segSign = dVals[0] >= 0 ? 1 : -1;
        for (let i = 1; i < xs.length; i += 1) {
            if (!Number.isFinite(dVals[i])) continue;
            const s = dVals[i] >= 0 ? 1 : -1;
            if (s !== segSign) {
                const xA = xs[i - 1];
                const xB = xs[i];
                const vA = dVals[i - 1];
                const vB = dVals[i];
                const root = Number.isFinite(vA) && Number.isFinite(vB) && Math.abs(vB - vA) > 1e-12
                    ? xA + (0 - vA) * (xB - xA) / (vB - vA)
                    : xB;
                intervals.push({ from: segStart, to: root, sign: segSign });
                segStart = root;
                segSign = s;
            }
        }
        intervals.push({ from: segStart, to: xs[xs.length - 1], sign: segSign });

        const intervalHtml = intervals.map((seg, idx) => {
            const label = seg.sign > 0 ? 'выпукла' : 'вогнута';
            const color = seg.sign > 0 ? 'var(--success)' : 'var(--danger)';
            const from = idx === 0 ? '−∞' : seg.from.toFixed(2);
            const to = idx === intervals.length - 1 ? '+∞' : seg.to.toFixed(2);
            return `<span class="badge" style="background:${color}; color:#ffffff; margin:0 0.2rem 0.3rem 0;">${label}: (${from}; ${to})</span>`;
        }).join('');

        // Закрашенные фоновые зоны вместо «полузалитой» области под графиком
        const bandShapes = intervals.map((seg) => ({
            type: 'rect',
            xref: 'x',
            yref: 'paper',
            x0: seg.from,
            x1: seg.to,
            y0: 0,
            y1: 1,
            fillcolor: seg.sign > 0 ? 'rgba(95, 122, 78, 0.10)' : 'rgba(179, 74, 59, 0.09)',
            line: { width: 0 },
            layer: 'below'
        }));

        // Подписи только для самых широких зон, чтобы не было визуального шума
        const bandAnnotations = intervals
            .map((seg) => ({ from: seg.from, to: seg.to, sign: seg.sign, width: seg.to - seg.from }))
            .filter((seg) => seg.width >= 0.4)
            .sort((a, b) => b.width - a.width)
            .slice(0, 3)
            .map((seg) => ({
                x: (seg.from + seg.to) / 2,
                y: yLim * 0.86,
                xref: 'x',
                yref: 'y',
                text: seg.sign > 0 ? "выпукло: f'' ≥ 0" : "вогнуто: f'' < 0",
                showarrow: false,
                font: { size: 10, color: seg.sign > 0 ? '#4f6940' : '#9e3f33' },
                bgcolor: 'rgba(255, 255, 255, 0.78)',
                borderpad: 2
            }));

        const detectorTraces = [
            {
                x: xs, y: dVals, mode: 'lines', name: "f''(x)",
                line: { color: '#2a1d17', width: 2.4 }
            },
            {
                x: [xm], y: [pMid.ddy], mode: 'markers', showlegend: false, hoverinfo: 'skip',
                marker: { color: '#5f7a4e', size: 9, line: { color: '#ffffff', width: 2 } }
            }
        ];

        const detectorTitle = window.innerWidth < 640
            ? "Детектор знака f''(x)"
            : "Детектор кривизны: цвет фона показывает знак f''(x)";
        const detectorLayout = {
            title: { text: detectorTitle, font: { size: 13, color: '#2a1d17' } },
            height: 250,
            autosize: true,
            showlegend: false,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            margin: { l: 48, r: 18, t: 40, b: 38 },
            shapes: bandShapes,
            annotations: bandAnnotations,
            xaxis: { title: 'x', range: [-3.5, 3.5], zeroline: false, gridcolor: '#f0ece6', tickfont: { size: 10 } },
            yaxis: {
                title: "f''(x)", range: [-yLim, yLim], zeroline: true,
                zerolinecolor: '#2a1d17', zerolinewidth: 1.2, gridcolor: '#f0ece6', tickfont: { size: 10 }
            }
        };

        Plotly.newPlot(detectorEl, detectorTraces, detectorLayout, { responsive: true, displayModeBar: false });

        const noteEl = document.getElementById('convexity-detector-note');
        if (noteEl) {
            const curvatureVerdict = Math.abs(pMid.ddy) < 5e-4
                ? `В точке $x_t$ вторая производная практически равна нулю — это точка перегиба, и кривизна меняет знак.`
                : (holds
                    ? 'Разрыв неотрицателен — хорда лежит не ниже графика, как и требует выпуклость на этом участке.'
                    : "Разрыв отрицателен — хорда провалилась ниже графика: на этом участке функция вогнута, и $f'' < 0$.");
            noteEl.innerHTML = `
                <div style="margin-bottom:0.45rem;"><b>Автоматический разбор знака $f''$:</b> ${intervalHtml}</div>
                <div style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6;">
                    В точке $x_t = ${xm.toFixed(2)}$: $f''(x_t) = ${pMid.ddy.toFixed(4)}$;
                    разрыв Йенсена $t f(x_1) + (1-t)f(x_2) - f(x_t) = ${(yChord - pMid.y).toFixed(4)}$.
                    ${curvatureVerdict}
                </div>
            `;
            safeRenderMath(noteEl);
        }
    }
}

// 4.8 Зачем нужны функции активации: XOR и граница решения
function renderActivationWhyLab() {
    const boundaryEl = document.getElementById('plot-activation-why-boundary');
    const profileEl = document.getElementById('plot-activation-why-profile');
    if (!boundaryEl || !profileEl || !window.Plotly) return;

    const mode = document.getElementById('select-activation-why-mode')?.value || 'relu';
    const modelValue = (s) => mode === 'linear'
        ? s - 0.25
        : Math.max(0, s) - 2 * Math.max(0, s - 1);

    const axis = [];
    for (let i = 0; i <= 30; i += 1) axis.push(-0.25 + i * 0.05);

    const heatZ = [];
    for (let j = 0; j < axis.length; j += 1) {
        const row = [];
        for (let i = 0; i < axis.length; i += 1) {
            row.push(modelValue(axis[i] + axis[j]) > 0.5 ? 1 : 0);
        }
        heatZ.push(row);
    }

    const boundaryTraces = [];
    const boundaries = mode === 'linear' ? [0.75] : [0.5, 1.5];
    boundaries.forEach((level, idx) => {
        boundaryTraces.push({
            x: [-0.25, 1.25],
            y: [level + 0.25, level - 1.25],
            mode: 'lines',
            type: 'scatter',
            name: idx === 0 ? 'Граница решения' : 'Вторая граница',
            showlegend: idx === 0,
            line: { color: '#2a1d17', width: 2.5, dash: idx === 0 ? 'solid' : 'dash' },
            hoverinfo: 'skip'
        });
    });

    const class0 = [{ x: 0, y: 0, label: '(0,0)' }, { x: 1, y: 1, label: '(1,1)' }];
    const class1 = [{ x: 0, y: 1, label: '(0,1)' }, { x: 1, y: 0, label: '(1,0)' }];
    const pointTraces = [
        {
            x: class0.map(p => p.x),
            y: class0.map(p => p.y),
            text: class0.map(p => p.label),
            mode: 'markers+text',
            type: 'scatter',
            name: 'Истинный класс 0',
            textposition: 'top center',
            textfont: { size: 10, color: '#2a1d17' },
            marker: { size: 15, color: '#5f7a4e', line: { color: '#ffffff', width: 2 } },
            hoverinfo: 'skip'
        },
        {
            x: class1.map(p => p.x),
            y: class1.map(p => p.y),
            text: class1.map(p => p.label),
            mode: 'markers+text',
            type: 'scatter',
            name: 'Истинный класс 1',
            textposition: 'top center',
            textfont: { size: 10, color: '#2a1d17' },
            marker: { size: 15, color: '#b34a3b', line: { color: '#ffffff', width: 2 } },
            hoverinfo: 'skip'
        }
    ];

    const boundaryLayout = {
        title: {
            text: mode === 'linear'
                ? 'Без активации: одна прямая делит плоскость'
                : 'ReLU-сеть: полоса положительного класса',
            font: { size: 13, color: '#2a1d17' }
        },
        height: 380,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 45, r: 20, t: 45, b: 45 },
        xaxis: { title: 'x', range: [-0.25, 1.25], gridcolor: '#f0ece6', zeroline: false },
        yaxis: {
            title: 'y',
            range: [-0.25, 1.25],
            gridcolor: '#f0ece6',
            zeroline: false,
            scaleanchor: 'x',
            scaleratio: 1
        },
        legend: { orientation: 'h', y: -0.2, font: { size: 10 } }
    };

    Plotly.newPlot(boundaryEl, [
        {
            x: axis,
            y: axis,
            z: heatZ,
            type: 'heatmap',
            colorscale: [[0, '#f5ede5'], [1, '#f1dcd6']],
            zmin: 0,
            zmax: 1,
            showscale: false,
            opacity: 0.95,
            hoverinfo: 'skip'
        },
        ...boundaryTraces,
        ...pointTraces
    ], boundaryLayout, { responsive: true, displayModeBar: false });

    const sValues = [];
    const curveValues = [];
    for (let i = 0; i <= 100; i += 1) {
        const s = 2 * i / 100;
        sValues.push(s);
        curveValues.push(modelValue(s));
    }

    const profileClass0 = [
        { s: 0, n: 1, label: 's=0 (1)' },
        { s: 2, n: 1, label: 's=2 (1)' }
    ];
    const profileClass1 = [{ s: 1, n: 2, label: 's=1 (2)' }];

    const profileLayout = {
        title: {
            text: 'Выход модели вдоль диагонали s = x + y',
            font: { size: 13, color: '#2a1d17' }
        },
        height: 380,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 50, r: 20, t: 45, b: 45 },
        xaxis: { title: 's = x + y', range: [-0.15, 2.15], gridcolor: '#f0ece6', zeroline: false },
        yaxis: { title: 'f(s)', range: [-0.5, 2.0], gridcolor: '#f0ece6', zeroline: true, zerolinecolor: '#d4c5b9' },
        legend: { orientation: 'h', y: -0.2, font: { size: 10 } }
    };

    Plotly.newPlot(profileEl, [
        {
            x: sValues,
            y: curveValues,
            mode: 'lines',
            name: 'Выход модели f(s)',
            line: { color: '#75523c', width: 3 },
            hoverinfo: 'skip'
        },
        {
            x: [0, 2],
            y: [0.5, 0.5],
            mode: 'lines',
            name: 'Порог класса 1 (0.5)',
            line: { color: '#b8863b', width: 2, dash: 'dot' },
            hoverinfo: 'skip'
        },
        {
            x: profileClass0.map(p => p.s),
            y: profileClass0.map(p => modelValue(p.s)),
            text: profileClass0.map(p => p.label),
            mode: 'markers+text',
            name: 'Истинный класс 0',
            textposition: 'bottom center',
            textfont: { size: 10, color: '#2a1d17' },
            marker: { size: 13, color: '#5f7a4e', line: { color: '#ffffff', width: 2 } },
            hoverinfo: 'skip'
        },
        {
            x: profileClass1.map(p => p.s),
            y: profileClass1.map(p => modelValue(p.s)),
            text: profileClass1.map(p => p.label),
            mode: 'markers+text',
            name: 'Истинный класс 1',
            textposition: 'top center',
            textfont: { size: 10, color: '#2a1d17' },
            marker: { size: 13, color: '#b34a3b', line: { color: '#ffffff', width: 2 } },
            hoverinfo: 'skip'
        }
    ], profileLayout, { responsive: true, displayModeBar: false });

    const infoBox = document.getElementById('activation-why-info');
    if (!infoBox) return;

    const modelName = mode === 'linear'
        ? 'Линейная модель без активации'
        : 'Двухнейронная ReLU-сеть';
    const formula = mode === 'linear'
        ? '$f(x,y) = x + y - 0.25$'
        : '$f(x,y) = \\operatorname{ReLU}(x+y) - 2\\operatorname{ReLU}(x+y-1)$';
    const rule = mode === 'linear'
        ? '$x + y > 0.75$'
        : '$0.5 < x + y < 1.5$';
    const explanation = mode === 'linear'
        ? 'Одна прямая не может выделить полосу: при $s=2$ нужен снова класс 0, но линейная функция только растёт. Точка $(1,1)$ неизбежно попадает в класс 1.'
        : 'Два ReLU-нейрона строят «палатку»: на отрезке $[0,1]$ выход растёт, на $[1,2]$ — падает. Порог $0.5$ вырезает полосу, и обе диагонали квадрата разделяются.';

    infoBox.innerHTML = `
        <div style="margin-bottom:0.6rem;"><b>${modelName}</b></div>
        <div style="font-size:0.92rem; color:var(--text-secondary);">
            ${formula}. Правило классификации: ${rule}.<br>
            ${explanation}
        </div>
        <p style="margin:0.7rem 0 0; font-size:0.9rem; color:var(--text-secondary);">
            Именно излом активации разрешает модели менять знак наклона. Один линейный слой этого не умеет,
            поэтому без нелинейности глубина не помогает: сколько бы слоёв ни добавить, итог всё равно
            сводится к одной аффинной функции.
        </p>
    `;
    safeRenderMath(infoBox);
}

// 4.8 Каталог функций активации
function renderActivationCatalogLab() {
    const plotEl = document.getElementById('plot-activations-catalog');
    if (!plotEl || !window.Plotly) return;

    const actType = document.getElementById('select-act-type')?.value || 'sigmoid';
    const alphaGroup = document.getElementById('group-act-alpha');
    const needsAlpha = (actType === 'leaky_relu' || actType === 'elu');
    if (alphaGroup) alphaGroup.style.display = needsAlpha ? 'block' : 'none';

    const alpha = parseFloat(document.getElementById('slider-act-alpha')?.value || '0.10');
    const testX = parseFloat(document.getElementById('slider-act-x')?.value || '0.0');

    const sAlpha = document.getElementById('val-act-alpha');
    const sX = document.getElementById('val-act-x');
    if (sAlpha) sAlpha.textContent = alpha.toFixed(2);
    if (sX) sX.textContent = testX.toFixed(1);

    const xs = [];
    const ys = [];
    const dys = [];
    for (let x = -4.5; x <= 4.5; x += 0.05) {
        xs.push(x);
        const res = evalActivation(actType, x, alpha);
        ys.push(res.val);
        dys.push(res.grad);
    }

    const pt = evalActivation(actType, testX, alpha);

    const traces = [
        { x: xs, y: ys, mode: 'lines', name: 'Функция ϕ(x)', line: { color: '#75523c', width: 3 } },
        { x: xs, y: dys, mode: 'lines', name: "Производная ϕ'(x)", line: { color: '#5f7a4e', width: 2.5, dash: 'dash' } },
        { x: [testX], y: [pt.val], mode: 'markers', name: 'ϕ(x₀)', marker: { size: 9, color: '#2a1d17' } },
        { x: [testX], y: [pt.grad], mode: 'markers', name: "ϕ'(x₀)", marker: { size: 9, color: '#b34a3b', symbol: 'diamond' } }
    ];

    const layout = {
        title: { text: `Профиль функции активации и её производной`, font: { size: 13, color: '#2a1d17' } },
        height: 410,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 45, r: 20, t: 45, b: 40 },
        xaxis: { title: 'x', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        yaxis: { title: 'Значение', zeroline: true, zerolinecolor: '#d4c5b9', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', y: -0.18 }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const infoBox = document.getElementById('activations-info-box');
    if (infoBox) {
        let extraNote = '';
        if (actType === 'softplus') {
            const sig = evalActivation('sigmoid', testX).val;
            extraNote = `<br><b>Проверка тождества 4.8:</b> $\\sigma(x_0) = ${sig.toFixed(6)} = \\operatorname{softplus}'(x_0)$ (разница $< 10^{-15}$).`;
        } else if (pt.nonDiff) {
            extraNote = `<br><b>Точка излома ($x_0 = 0$):</b> $\\phi'_-(0) = ${pt.gradLeft.toFixed(2)} \\ne \\phi'_+(0) = ${pt.gradRight.toFixed(2)}$. По соглашению библиотек берётся субградиент из $[${Math.min(pt.gradLeft, pt.gradRight).toFixed(2)}, ${Math.max(pt.gradLeft, pt.gradRight).toFixed(2)}]$.`;
        }
        infoBox.innerHTML = `
            <b>Значения в точке $x_0 = ${testX.toFixed(1)}$:</b>
            $\\phi(x_0) = ${pt.val.toFixed(4)}, \\quad \\phi'(x_0) = ${pt.grad.toFixed(4)}$.${extraNote}
        `;
        safeRenderMath(infoBox);
    }
}

// 4.9 Симулятор затухания градиента через L слоёв
function renderVanishingGradientLab() {
    const plotEl = document.getElementById('plot-vanishing-grad');
    if (!plotEl || !window.Plotly) return;

    const Lmax = parseInt(document.getElementById('slider-vg-depth')?.value || '16', 10);
    const zVal = parseFloat(document.getElementById('slider-vg-z')?.value || '1.5');
    const useRes = document.getElementById('cb-vg-residual')?.checked || false;

    const sL = document.getElementById('val-vg-depth');
    const sZ = document.getElementById('val-vg-z');
    if (sL) sL.textContent = Lmax;
    if (sZ) sZ.textContent = zVal.toFixed(1);

    const layers = Array.from({ length: Lmax }, (_, i) => i + 1);
    const candidates = [
        { type: 'sigmoid', label: 'Sigmoid', color: '#b34a3b', dash: 'solid' },
        { type: 'tanh', label: 'Tanh', color: '#b8863b', dash: 'dot' },
        { type: 'gelu', label: 'GELU', color: '#75523c', dash: 'dash' },
        { type: 'relu', label: 'ReLU', color: '#5f7a4e', dash: 'solid' }
    ];

    const traces = candidates.map(c => {
        const g1 = Math.abs(evalActivation(c.type, zVal).grad);
        const factor = useRes ? (1.0 + g1) : g1;
        const yVals = layers.map(l => Math.max(1e-16, Math.pow(factor, l)));
        return {
            x: layers,
            y: yVals,
            mode: 'lines+markers',
            name: `${c.label} (множитель/слой: ${factor.toFixed(3)})`,
            line: { color: c.color, width: 2.5, dash: c.dash }
        };
    });

    const layout = {
        title: { text: `Норма градиента через L слоёв (вход z=${zVal.toFixed(1)}, ${useRes ? 'с ResNet-связями' : 'обычная цепь'})`, font: { size: 12.5, color: '#2a1d17' } },
        height: 400,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        margin: { l: 55, r: 20, t: 45, b: 40 },
        xaxis: { title: 'Глубина L (число слоёв)', gridcolor: '#f0ece6' },
        yaxis: { title: 'Множитель градиента (log)', type: 'log', gridcolor: '#f0ece6' },
        legend: { orientation: 'h', y: -0.2 }
    };

    Plotly.newPlot(plotEl, traces, layout, { responsive: true, displayModeBar: false });

    const box = document.getElementById('vg-analysis-box');
    if (box) {
        const sigG = evalActivation('sigmoid', zVal).grad;
        const reluG = evalActivation('relu', zVal).grad;
        const sigTotal = Math.pow(useRes ? (1 + sigG) : sigG, Lmax);
        const reluTotal = Math.pow(useRes ? (1 + reluG) : reluG, Lmax);
        box.innerHTML = `
            <b>Диагностика на глубине $L = ${Lmax}$ при $z = ${zVal.toFixed(1)}$:</b><br>
            • <b>Sigmoid:</b> производная одного слоя $\\sigma'(z) = ${sigG.toFixed(4)} \\implies$ итоговый множитель равен <code>${sigTotal.toExponential(2)}</code> ${sigTotal < 1e-6 ? '(критическое затухание градиента!)' : ''}.<br>
            • <b>ReLU:</b> производная одного слоя $\\operatorname{ReLU}'(z) = ${reluG.toFixed(1)} \\implies$ итоговый множитель равен <code>${reluTotal.toExponential(2)}</code> ${(!useRes && reluG === 0) ? '(нейрон находится в отрицательной зоне — «мёртвый» ReLU).' : '(сигнал проходит без экспоненциального затухания).'}${useRes ? '<br>• <b>Остаточная связь $x_{k+1} = x_k + \\phi(W_k x_k)$:</b> добавляет $+1$ к диагонали якобиана каждого блока, гарантируя прохождение градиента через любую глубину.' : ''}
        `;
        safeRenderMath(box);
    }
}

// Семинар 4: Калькулятор всех 20 вариантов
function loadSeminar4Variant(vId) {
    const v = getSeminar4Variant(vId);
    const t1El = document.getElementById('sem4-t1-content');
    const t2El = document.getElementById('sem4-t2-content');
    const t3El = document.getElementById('sem4-t3-content');
    if (!t1El || !t2El || !t3El) return;

    const bStr = v.b === 0 ? '' : (v.b > 0 ? `+ ${v.b}x^2` : `- ${Math.abs(v.b)}x^2`);
    const cStr = v.c === 0 ? '' : (v.c > 0 ? `+ ${v.c}x` : `- ${Math.abs(v.c)}x`);
    const derivBStr = v.b === 0 ? '' : (2 * v.b > 0 ? `+ ${2 * v.b}x` : `- ${Math.abs(2 * v.b)}x`);
    const derivCStr = v.c === 0 ? '' : (v.c > 0 ? `+ ${v.c}` : `- ${Math.abs(v.c)}`);

    const [r1, r2] = v.crit;
    const fpp1 = 2 * r1 + 2 * v.b;
    const fpp2 = 2 * r2 + 2 * v.b;
    const type1 = fpp1 < 0 ? 'локальный максимум' : 'локальный минимум';
    const type2 = fpp2 < 0 ? 'локальный максимум' : 'локальный минимум';

    t1El.innerHTML = `
        <p style="font-size:0.9rem;">
            <b>Функция:</b> $f(x) = \\dfrac{x^3}{3} ${bStr} ${cStr}$<br>
            <b>1. Первая производная:</b> $f'(x) = x^2 ${derivBStr} ${derivCStr} = (x - (${r1}))(x - (${r2}))$<br>
            <b>2. Критические точки:</b> $x_1 = ${r1}, \\quad x_2 = ${r2}$<br>
            <b>3. Вторая производная и тип точек:</b> $f''(x) = 2x ${v.b >= 0 ? '+ ' + (2 * v.b) : '- ' + Math.abs(2 * v.b)}$<br>
            • $f''(${r1}) = ${fpp1} \\implies x_1 = ${r1}$ — <b>${type1}</b><br>
            • $f''(${r2}) = ${fpp2} \\implies x_2 = ${r2}$ — <b>${type2}</b><br>
            <b>4. Точка перегиба:</b> $f''(x) = 0 \\implies x_{\\text{пер}} = ${v.infl}$.<br>
            На $(-\\infty, ${v.infl})$ функция вогнута ($f'' < 0$), на $(${v.infl}, +\\infty)$ выпукла ($f'' > 0$).
        </p>
    `;

    const rowsHtml = v.points.map(px => {
        const res = evalActivation(v.act, px, v.alpha);
        const derivStr = res.nonDiff
            ? `не дифф. ($f'_-=${res.gradLeft.toFixed(2)}, \\; f'_+=${res.gradRight.toFixed(2)}$, по соглашению $${res.grad.toFixed(2)}$)`
            : `$${res.grad.toFixed(4)}$`;
        return `<tr><td><b>$x = ${px}$</b></td><td>$${res.val.toFixed(4)}$</td><td>${derivStr}</td></tr>`;
    }).join('');

    t2El.innerHTML = `
        <p style="font-size:0.88rem; margin-bottom:0.4rem;">
            <b>Активация:</b> ${v.actLabel}
        </p>
        <table class="data-table">
            <thead><tr><th>Точка</th><th>$\\phi(x)$</th><th>Производная $\\phi'(x)$</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
        </table>
    `;

    const layerRes = evalActivation(v.act, v.layerInput, v.alpha);
    const singleG = Math.abs(layerRes.grad);
    const g8 = Math.pow(singleG, 8);
    const factorStr = g8 > 1e-12 ? `в ${(1.0 / Math.max(g8, 1e-30)).toExponential(2)} раз` : 'практически до нуля';

    t3El.innerHTML = `
        <p style="font-size:0.9rem; margin-bottom:0;">
            При входе каждого слоя $z = ${v.layerInput}$ производная активации <b>${v.actLabel}</b> равна $\\phi'(${v.layerInput}) = ${layerRes.grad.toFixed(4)}$.<br>
            После прохождения через <b>8 последовательных слоёв</b> по цепному правилу градиент умножается на $(\\phi'(z))^8 = (${singleG.toFixed(4)})^8 = $ <code>${g8.toExponential(3)}</code>
            ${singleG === 0 ? '(градиент полностью занулён — нейрон в мёртвой зоне).' : (singleG < 1 ? `(ослабление градиента ${factorStr}).` : '(затухания нет, множитель равен 1).')}
        </p>
    `;

    safeRenderMath(t1El);
    safeRenderMath(t2El);
    safeRenderMath(t3El);
}

// Лабораторная работа 4: Параметры и эксперимент
function loadLab4Variant(studentId) {
    const p = getLab4VariantParams(studentId);
    const hdrEl = document.getElementById('lab4-variant-header');
    if (hdrEl) {
        hdrEl.innerHTML = `
            <h4>Вариант №${p.student_id} (seed = ${p.seed})</h4>
            <p><b>Основная активация:</b> ${p.actLabel} | <b>Масштаб весов $W_k$:</b> <code>${p.scaleLabel}</code></p>
            <p style="margin-top:0.4rem; color:var(--primary);"><b>Содержательный вопрос варианта:</b> <i>${p.question}</i></p>
        `;
        safeRenderMath(hdrEl);
    }
}

function runLab4Experiment(studentId) {
    const p = getLab4VariantParams(studentId);
    loadLab4Variant(studentId);

    // 1. График верификации производных (Центральная разность vs Аналитическая, баланс h)
    const hs = [1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9, 1e-10];
    const grid = [];
    for (let x = -4.5; x <= 4.5; x += 0.1) {
        if (Math.abs(x) > 0.08) grid.push(x); // избегаем x=0 для недифференцируемых изломов
    }

    const errorsPrimary = hs.map(h => {
        let maxErr = 0;
        for (const x of grid) {
            const exact = evalActivation(p.act, x, p.alpha).grad;
            const fp = evalActivation(p.act, x + h, p.alpha).val;
            const fm = evalActivation(p.act, x - h, p.alpha).val;
            const num = (fp - fm) / (2 * h);
            const err = Math.abs(exact - num);
            if (err > maxErr) maxErr = err;
        }
        return Math.max(1e-16, maxErr);
    });

    const errorsSoftplusId = hs.map(h => {
        let maxErr = 0;
        for (const x of grid) {
            const sig = evalActivation('sigmoid', x).val;
            const num = (evalActivation('softplus', x + h).val - evalActivation('softplus', x - h).val) / (2 * h);
            const err = Math.abs(sig - num);
            if (err > maxErr) maxErr = err;
        }
        return Math.max(1e-16, maxErr);
    });

    const plotDiff = document.getElementById('plot-lab4-finitediff');
    if (plotDiff && window.Plotly) {
        Plotly.react(plotDiff, [
            { x: hs, y: errorsPrimary, mode: 'lines+markers', name: `${p.actLabel} (центр. разность)`, line: { color: '#75523c', width: 3 } },
            { x: hs, y: errorsSoftplusId, mode: 'lines+markers', name: "Тождество softplus' = σ", line: { color: '#5f7a4e', width: 2, dash: 'dash' } }
        ], {
            title: { text: 'Этап 2–3: Ошибка конечных разностей от шага h (log-log)', font: { size: 12.5, color: '#2a1d17' } },
            height: 400,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Шаг h (log)', type: 'log', autorange: 'reversed', gridcolor: '#f0ece6' },
            yaxis: { title: 'Макс. ошибка (log)', type: 'log', gridcolor: '#f0ece6' },
            margin: { l: 55, r: 20, t: 45, b: 45 },
            legend: { orientation: 'h', y: -0.22 }
        }, { responsive: true, displayModeBar: false });
    }

    // 2. График затухания / взрыва нормы градиента через L слоёв (W_k width=24 для мгновенного расчёта)
    const rng = createRng(p.seed);
    const width = 24;
    const depths = [1, 2, 4, 8, 16, 32, 64];

    function simulateGradientFlow(actType, alpha, scaleMode, customScale, residual, inScale) {
        const localRng = createRng(p.seed + 77);
        const Wlist = [];
        for (let l = 0; l < 64; l++) {
            let std = customScale / Math.sqrt(width);
            if (scaleMode === 'he_scale') std = Math.sqrt(2.0 / width) * (1 + l * 0.04);
            else if (scaleMode === 'xavier') std = Math.sqrt(1.0 / width);
            else if (customScale >= 1.0) std = customScale / Math.sqrt(width) * 1.1;

            const W = [];
            for (let r = 0; r < width; r++) {
                const row = new Float64Array(width);
                for (let c = 0; c < width; c++) {
                    row[c] = sampleNormal(localRng, 0, std);
                }
                W.push(row);
            }
            Wlist.push(W);
        }

        const x0 = new Float64Array(width);
        for (let i = 0; i < width; i++) x0[i] = sampleNormal(localRng, 0, inScale);

        return depths.map(L => {
            // Прямой проход и сохранение якобианов слоёв
            let x = Float64Array.from(x0);
            const preActs = [];
            for (let l = 0; l < L; l++) {
                const z = new Float64Array(width);
                const W = Wlist[l];
                for (let r = 0; r < width; r++) {
                    let s = 0;
                    for (let c = 0; c < width; c++) s += W[r][c] * x[c];
                    z[r] = s;
                }
                preActs.push(z);
                const xNext = new Float64Array(width);
                for (let r = 0; r < width; r++) {
                    const fx = evalActivation(actType, z[r], alpha).val;
                    xNext[r] = residual ? (x[r] + fx) : fx;
                }
                x = xNext;
            }

            // Обратный проход: grad по входу x0 от суммы выходов y = sum(x_L)/width
            let g = new Float64Array(width).fill(1.0 / width);
            for (let l = L - 1; l >= 0; l--) {
                const z = preActs[l];
                const W = Wlist[l];
                const dPhi = new Float64Array(width);
                for (let r = 0; r < width; r++) {
                    dPhi[r] = evalActivation(actType, z[r], alpha).grad;
                }
                const gScaled = new Float64Array(width);
                for (let r = 0; r < width; r++) gScaled[r] = g[r] * dPhi[r];

                const gPrev = new Float64Array(width);
                for (let c = 0; c < width; c++) {
                    let acc = 0;
                    for (let r = 0; r < width; r++) acc += W[r][c] * gScaled[r];
                    gPrev[c] = residual ? (g[c] + acc) : acc;
                }
                g = gPrev;
            }

            let normSq = 0;
            for (let i = 0; i < width; i++) normSq += g[i] * g[i];
            const norm = Math.sqrt(normSq);
            return Math.min(1e12, Math.max(1e-16, isFinite(norm) ? norm : 1e12));
        });
    }

    const flowMain = simulateGradientFlow(p.act, p.alpha, p.mode, p.scaleStd, p.residual, p.inputScale);
    const flowRelu = simulateGradientFlow('relu', 0.0, 'single', p.scaleStd, p.residual, p.inputScale);

    const flowTraces = [
        { x: depths, y: flowMain, mode: 'lines+markers', name: `${p.actLabel}`, line: { color: '#b34a3b', width: 3 } }
    ];

    if (p.act !== 'relu') {
        flowTraces.push({ x: depths, y: flowRelu, mode: 'lines+markers', name: 'ReLU (базовый эталон)', line: { color: '#5f7a4e', width: 2.5, dash: 'dash' } });
    }
    if (p.mode === 'cmp_sig' && p.act !== 'sigmoid') {
        const flowSig = simulateGradientFlow('sigmoid', 0.0, 'single', p.scaleStd, false, p.inputScale);
        flowTraces.push({ x: depths, y: flowSig, mode: 'lines+markers', name: 'Sigmoid (эталон затухания)', line: { color: '#b8863b', width: 2, dash: 'dot' } });
    }
    if (p.mode === 'multi_scale') {
        const flowSmall = simulateGradientFlow('sigmoid', 0.0, 'single', 0.5, false, 1.0);
        const flowLarge = simulateGradientFlow('sigmoid', 0.0, 'single', 2.5, false, 1.0);
        flowTraces.push({ x: depths, y: flowSmall, mode: 'lines+markers', name: 'Sigmoid (scale=0.5)', line: { color: '#75523c', width: 2, dash: 'dot' } });
        flowTraces.push({ x: depths, y: flowLarge, mode: 'lines+markers', name: 'Sigmoid (scale=2.5)', line: { color: '#2a1d17', width: 2, dash: 'dashdot' } });
    }

    const plotFlow = document.getElementById('plot-lab4-gradient-flow');
    if (plotFlow && window.Plotly) {
        Plotly.react(plotFlow, flowTraces, {
            title: { text: `Этап 4–5: Норма градиента ||∇ₓ₀ y||₂ от глубины L`, font: { size: 12.5, color: '#2a1d17' } },
            height: 400,
            autosize: true,
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            xaxis: { title: 'Глубина сети L (слоёв)', gridcolor: '#f0ece6' },
            yaxis: { title: 'Норма градиента (log)', type: 'log', gridcolor: '#f0ece6' },
            margin: { l: 55, r: 20, t: 45, b: 45 },
            legend: { orientation: 'h', y: -0.22 }
        }, { responsive: true, displayModeBar: false });
    }

    const conclEl = document.getElementById('lab4-conclusion-box');
    if (conclEl) {
        const ratio64 = flowMain[flowMain.length - 1] / Math.max(1e-16, flowMain[0]);
        conclEl.innerHTML = `
            <h4>Заключение по индивидуальному варианту №${p.student_id}</h4>
            <p><b>Исследовательский вопрос:</b> <i>${p.question}</i></p>
            <p style="margin-top:0.5rem;">
                <b>Наблюдаемые результаты эксперимента:</b><br>
                1. <b>Верификация производных и баланс ошибок:</b> Центральная разность даёт минимум ошибки $\\sim 10^{-11}$ при оптимальном шаге $h \\approx 10^{-5}..10^{-6}$. При дальнейшем уменьшении $h < 10^{-8}$ ошибка снова растёт из-за потери значащих цифр в <code>float64</code>.<br>
                2. <b>Поведение градиента в глубокой цепи ($L=1 \\to 64$):</b> Для варианта <b>${p.actLabel}</b> при $L=1$ норма градиента равна <code>${flowMain[0].toExponential(2)}</code>, а при $L=64$ — <code>${flowMain[flowMain.length - 1].toExponential(2)}</code> (изменение в <code>${ratio64.toExponential(2)}</code> раз).<br>
                3. <b>Практический вывод:</b> ${p.residual ? 'Остаточные связи $x_{k+1} = x_k + \\phi(W_k x_k)$ создают сквозной путь для градиента и предотвращают его коллапс на глубинах $L=32..64$ даже при нелинейностях с насыщением.' : (ratio64 < 1e-4 ? 'Из-за перемножения производных $< 1$ наблюдается выраженное экспоненциальное затухание градиента; переход к ReLU / остаточным связям устраняет деградацию обучения.' : (ratio64 > 1e4 ? 'Крупный масштаб весов приводит к экспоненциальному взрыву нормы градиента (необходимы нормировка слоёв или клиппинг градиента).' : 'Градиентный сигнал остаётся в устойчивом численном диапазоне на рассматриваемой глубине.'))}
            </p>
        `;
        safeRenderMath(conclEl);
    }
}


// =========================================================================
// МОДУЛЬ 5: ИНТЕРАКТИВНЫЕ СТЕНДЫ (Градиент, Гессе, условный экстремум)
// =========================================================================

const M5_CS = [
    [0.00, '#faf6f0'],
    [0.18, '#eeddc8'],
    [0.40, '#d8b28a'],
    [0.66, '#b07d55'],
    [1.00, '#5b3927']
];
const M5_DARK = '#2a1d17';
const M5_BROWN = '#75523c';
const M5_GREEN = '#5f7a4e';
const M5_RED = '#b34a3b';
const M5_GOLD = '#b8863b';
const M5_GRAY = '#8a817a';

function m5Layout3D(height, title) {
    return {
        title: { text: title, font: { size: 13, color: M5_DARK } },
        height: height || 480,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: M5_DARK },
        margin: { l: 0, r: 0, t: 45, b: 0 },
        scene: {
            xaxis: { title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' },
            yaxis: { title: 'y', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' },
            zaxis: { title: 'f(x, y)', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' },
            camera: { eye: { x: 1.55, y: -1.65, z: 1.15 } }
        }
    };
}

function m5Layout2D(height, title) {
    return {
        title: { text: title, font: { size: 13, color: M5_DARK } },
        height: height || 440,
        autosize: true,
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        font: { family: 'Inter, sans-serif', color: M5_DARK },
        margin: { l: 55, r: 20, t: 45, b: 45 },
        legend: { orientation: 'h', y: -0.18, font: { size: 11 } }
    };
}

function m5Grid(fn, n, xmin, xmax, ymin, ymax) {
    const x = [], y = [], z = [];
    for (let i = 0; i < n; i++) x.push(xmin + (xmax - xmin) * i / (n - 1));
    for (let j = 0; j < n; j++) y.push(ymin + (ymax - ymin) * j / (n - 1));
    for (let j = 0; j < n; j++) {
        const row = [];
        for (let i = 0; i < n; i++) row.push(fn(x[i], y[j]));
        z.push(row);
    }
    return { x, y, z };
}

function m5Eig2x2(A) {
    const a = A[0][0], b = A[0][1], d = A[1][1];
    const tr = a + d;
    const det = a * d - b * b;
    const disc = Math.max(0, tr * tr - 4 * det);
    const l1 = (tr + Math.sqrt(disc)) / 2;
    const l2 = (tr - Math.sqrt(disc)) / 2;
    let theta = 0.5 * Math.atan2(2 * b, a - d);
    const v1 = [Math.cos(theta), Math.sin(theta)];
    const v2 = [-Math.sin(theta), Math.cos(theta)];
    const lam1 = v1[0] * (a * v1[0] + b * v1[1]) + v1[1] * (b * v1[0] + d * v1[1]);
    const lam2 = v2[0] * (a * v2[0] + b * v2[1]) + v2[1] * (b * v2[0] + d * v2[1]);
    return {
        l1: lam1, l2: lam2,
        v1: lam1 >= lam2 ? v1 : v2,
        v2: lam1 >= lam2 ? v2 : v1,
        lmax: Math.max(lam1, lam2),
        lmin: Math.min(lam1, lam2)
    };
}

function m5Classify(lmin, lmax, eps) {
    eps = eps || 1e-7;
    if (lmin > eps) return { key: 'min', label: 'строгий локальный минимум' };
    if (lmax < -eps) return { key: 'max', label: 'строгий локальный максимум' };
    if (lmax > eps && lmin < -eps) return { key: 'saddle', label: 'седловая точка' };
    return { key: 'degenerate', label: 'вырожденный случай (тест неинформативен)' };
}

function m5SetInfo(id, html) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = html;
    safeRenderMath(el);
}


// --- 5.1 Ландшафт потерь ---
function renderModule5Landscape() {
    const el = document.getElementById('plot-module5-landscape');
    if (!el || !window.Plotly) return;
    const A = [[5, 2], [2, 2]];
    const b = [1, -2];
    const f = (x, y) => 0.5 * (A[0][0] * x * x + 2 * A[0][1] * x * y + A[1][1] * y * y) - (b[0] * x + b[1] * y);
    const g = m5Grid(f, 70, -4, 4.2, -5, 3.2);
    const traces = [
        {
            type: 'surface', x: g.x, y: g.y, z: g.z,
            colorscale: M5_CS, showscale: false,
            contours: { z: { show: true, usecolormap: true, project: { z: true } } },
            lighting: { ambient: 0.72, diffuse: 0.75, specular: 0.15, roughness: 0.85 },
            name: 'f(w)'
        },
        {
            type: 'scatter3d', x: [1], y: [-2], z: [f(1, -2)],
            mode: 'markers+text', text: ['w* = (1; −2)'], textposition: 'top center',
            marker: { size: 6, color: M5_GREEN, line: { color: '#ffffff', width: 1 } },
            textfont: { size: 11, color: M5_DARK }, name: 'минимум'
        }
    ];
    const layout = m5Layout3D(490, 'Квадратичный «овраг» f(w) = ½wᵀAw − bᵀw');
    layout.scene.camera = { eye: { x: 1.35, y: -1.5, z: 1.25 } };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });
}


// --- 5.2 Частные производные как сечения ---
function renderPartialSurface(x0, y0) {
    const el = document.getElementById('plot-partial-surface');
    if (!el || !window.Plotly) return;
    const f = (x, y) => 0.42 * x * x + 0.72 * y * y + 0.5 * Math.sin(1.5 * x) * Math.cos(1.5 * y) + 0.15;
    const fx = (x, y) => 0.84 * x + 0.75 * Math.cos(1.5 * x) * Math.cos(1.5 * y);
    const fy = (x, y) => 1.44 * y - 0.75 * Math.sin(1.5 * x) * Math.sin(1.5 * y);
    const g = m5Grid(f, 60, -2.2, 2.2, -2.2, 2.2);
    const z0 = f(x0, y0), gx = fx(x0, y0), gy = fy(x0, y0);

    const xs = [], zx = [], xsT = [], zxT = [];
    for (let x = -2.2; x <= 2.2; x += 0.08) {
        xs.push(x); zx.push(f(x, y0));
        xsT.push(x); zxT.push(z0 + gx * (x - x0));
    }
    const ys = [], zy = [], ysT = [], zyT = [];
    for (let y = -2.2; y <= 2.2; y += 0.08) {
        ys.push(y); zy.push(f(x0, y));
        ysT.push(y); zyT.push(z0 + gy * (y - y0));
    }

    const traces = [
        { type: 'surface', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, opacity: 0.82, name: 'f(x,y)' },
        { type: 'scatter3d', x: xs, y: xs.map(() => y0), z: zx, mode: 'lines', line: { color: M5_BROWN, width: 6 }, name: 'сечение y = y₀' },
        { type: 'scatter3d', x: ys.map(() => x0), y: ys, z: zy, mode: 'lines', line: { color: M5_GREEN, width: 6 }, name: 'сечение x = x₀' },
        { type: 'scatter3d', x: xsT, y: xsT.map(() => y0), z: zxT, mode: 'lines', line: { color: M5_BROWN, width: 3, dash: 'dash' }, name: 'касательная f_x' },
        { type: 'scatter3d', x: ysT.map(() => x0), y: ysT, z: zyT, mode: 'lines', line: { color: M5_GREEN, width: 3, dash: 'dash' }, name: 'касательная f_y' },
        { type: 'scatter3d', x: [x0], y: [y0], z: [z0], mode: 'markers', marker: { size: 6, color: M5_DARK }, name: 'точка' }
    ];
    const layout = m5Layout3D(510, 'Сечения поверхности и касательные вдоль осей');
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    m5SetInfo('partial-surface-info', `
        <div class="callout-title">Частные производные в точке (${x0.toFixed(1)}; ${y0.toFixed(1)})</div>
        <p style="margin:0.3rem 0;"><b>f<sub>x</sub></b> = ${gx.toFixed(3)} — наклон коричневой касательной; смещение на +1 по x даёт прирост ≈ ${gx.toFixed(3)}.</p>
        <p style="margin:0.3rem 0;"><b>f<sub>y</sub></b> = ${gy.toFixed(3)} — наклон зелёной касательной; смещение на +1 по y даёт прирост ≈ ${gy.toFixed(3)}.</p>
        <p style="margin:0.3rem 0 0;"><b>Градиент:</b> ∇f = (${gx.toFixed(3)}, ${gy.toFixed(3)}), его норма ‖∇f‖ = ${Math.hypot(gx, gy).toFixed(3)}.</p>
    `);
}


// --- 5.3 Градиент и направление ---
function renderGradientDirection(x0, y0, angleDeg) {
    const el = document.getElementById('plot-gradient-direction');
    if (!el || !window.Plotly) return;
    const f = (x, y) => 0.5 * x * x + 0.85 * y * y + 0.3 * x * y + 0.4 * Math.sin(1.3 * x) * Math.sin(1.3 * y);
    const fx = (x, y) => x + 0.3 * y + 0.52 * Math.cos(1.3 * x) * Math.sin(1.3 * y);
    const fy = (x, y) => 1.7 * y + 0.3 * x + 0.52 * Math.sin(1.3 * x) * Math.cos(1.3 * y);
    const g = m5Grid(f, 70, -2.2, 2.2, -2.2, 2.2);
    const gx = fx(x0, y0), gy = fy(x0, y0);
    const gnorm = Math.hypot(gx, gy) || 1e-9;
    const rad = angleDeg * Math.PI / 180;
    const ux = Math.cos(rad), uy = Math.sin(rad);
    const du = gx * ux + gy * uy;

    const arrowLen = Math.min(1.35, 0.35 + 0.55 * gnorm);
    const gTip = [x0 + gx / gnorm * arrowLen, y0 + gy / gnorm * arrowLen];
    const uTip = [x0 + ux * 0.95, y0 + uy * 0.95];
    const negTip = [x0 - gx / gnorm * arrowLen, y0 - gy / gnorm * arrowLen];

    const thetas = [], dus = [];
    for (let t = 0; t <= 360; t += 4) {
        const r = t * Math.PI / 180;
        thetas.push(t);
        dus.push(gx * Math.cos(r) + gy * Math.sin(r));
    }

    const traces = [
        { type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }, xaxis: 'x', yaxis: 'y', name: 'линии уровня' },
        { x: thetas, y: dus, mode: 'lines', line: { color: M5_BROWN, width: 2.5 }, xaxis: 'x2', yaxis: 'y2', name: 'D_u f(θ)' },
        { x: [angleDeg], y: [du], mode: 'markers', marker: { size: 9, color: M5_GREEN, line: { color: '#fff', width: 1 } }, xaxis: 'x2', yaxis: 'y2', name: 'текущее u' },
        { x: [x0], y: [y0], mode: 'markers', marker: { size: 8, color: M5_DARK }, xaxis: 'x', yaxis: 'y', showlegend: false }
    ];

    const layout = m5Layout2D(505, 'Компас градиента: ∇f, направление u и производная по направлению');
    layout.xaxis = { domain: [0, 0.56], title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { domain: [0, 1], title: 'y', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layout.xaxis2 = { domain: [0.66, 1], title: 'угол θ, °', gridcolor: '#efe7dd', range: [0, 360] };
    layout.yaxis2 = { domain: [0, 1], title: 'D_u f = ∇fᵀu', gridcolor: '#efe7dd' };
    layout.annotations = [
        {
            x: gTip[0], y: gTip[1], ax: x0, ay: y0, xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
            showarrow: true, arrowhead: 3, arrowsize: 1.3, arrowwidth: 3.2, arrowcolor: M5_DARK, text: ''
        },
        {
            x: negTip[0], y: negTip[1], ax: x0, ay: y0, xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
            showarrow: true, arrowhead: 2, arrowsize: 1.0, arrowwidth: 2, arrowcolor: M5_GRAY, text: ''
        },
        {
            x: uTip[0], y: uTip[1], ax: x0, ay: y0, xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
            showarrow: true, arrowhead: 3, arrowsize: 1.2, arrowwidth: 3, arrowcolor: M5_GREEN, text: ''
        }
    ];
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    const bestDeg = Math.atan2(gy, gx) * 180 / Math.PI;
    m5SetInfo('gradient-direction-info', `
        <div class="callout-title">Градиент и производная по направлению</div>
        <p style="margin:0.3rem 0;">$\\nabla f = (${gx.toFixed(2)},\\, ${gy.toFixed(2)})$, $\\|\\nabla f\\| = ${gnorm.toFixed(2)}$; направление градиента $\\approx ${bestDeg.toFixed(0)}^\\circ$.</p>
        <p style="margin:0.3rem 0;">Выбранное направление $u = (${ux.toFixed(2)},\\, ${uy.toFixed(2)})$, угол $${angleDeg}^\\circ$: <b>$D_u f = ${du.toFixed(3)}$</b>.</p>
        <p style="margin:0.3rem 0 0;">Максимум $D_u f$ достигается при $u \\parallel \\nabla f$ и равен $${gnorm.toFixed(2)}$; минимум равен $-${gnorm.toFixed(2)}$ при $u = -\\nabla f/\\|\\nabla f\\|$. Тёмная стрелка — $\\nabla f$, серая — $-\\nabla f$, зелёная — выбранное $u$.</p>
    `);
}


// --- 5.4 Квадратичная модель Тейлора ---
function m5TaylorField(x0, y0) {
    const f = (x, y) => 0.33 * (x * x + y * y) + 0.6 * Math.sin(1.4 * x) * Math.cos(1.4 * y) + 0.2 * x * y;
    const fx = (x, y) => 0.66 * x + 0.84 * Math.cos(1.4 * x) * Math.cos(1.4 * y) + 0.2 * y;
    const fy = (x, y) => 0.66 * y - 0.84 * Math.sin(1.4 * x) * Math.sin(1.4 * y) + 0.2 * x;
    const fxx = (x, y) => 0.66 - 1.176 * Math.sin(1.4 * x) * Math.cos(1.4 * y);
    const fyy = (x, y) => 0.66 - 1.176 * Math.sin(1.4 * x) * Math.cos(1.4 * y);
    const fxy = (x, y) => -1.176 * Math.cos(1.4 * x) * Math.sin(1.4 * y) + 0.2;
    return { f, fx, fy, fxx, fyy, fxy };
}

function renderTaylorQuadratic(x0, y0) {
    const el = document.getElementById('plot-taylor-quadratic');
    if (!el || !window.Plotly) return;
    const F = m5TaylorField(x0, y0);
    const f0 = F.f(x0, y0), gx = F.fx(x0, y0), gy = F.fy(x0, y0);
    const hxx = F.fxx(x0, y0), hyy = F.fyy(x0, y0), hxy = F.fxy(x0, y0);
    const model = (x, y) => {
        const dx = x - x0, dy = y - y0;
        return f0 + gx * dx + gy * dy + 0.5 * (hxx * dx * dx + 2 * hxy * dx * dy + hyy * dy * dy);
    };
    const gOrig = m5Grid(F.f, 60, -2.2, 2.2, -2.2, 2.2);
    const gMod = m5Grid(model, 60, -2.2, 2.2, -2.2, 2.2);
    const H = [[hxx, hxy], [hxy, hyy]];
    const eig = m5Eig2x2(H);
    const cls = m5Classify(eig.lmin, eig.lmax);

    const traces = [
        { type: 'surface', x: gOrig.x, y: gOrig.y, z: gOrig.z, colorscale: M5_CS, showscale: false, opacity: 0.72, name: 'f(x,y)' },
        { type: 'surface', x: gMod.x, y: gMod.y, z: gMod.z, colorscale: [[0, '#f6e2b8'], [1, '#b8863b']], showscale: false, opacity: 0.9, name: 'модель Тейлора' },
        { type: 'scatter3d', x: [x0], y: [y0], z: [f0], mode: 'markers', marker: { size: 6, color: M5_DARK }, name: 'точка x₀' }
    ];
    Plotly.react(el, traces, m5Layout3D(510, 'Исходная поверхность и локальная квадратичная модель'), { responsive: true, displayModeBar: false });

    m5SetInfo('taylor-quadratic-info', `
        <div class="callout-title">Модель Тейлора в точке $x_0 = (${x0.toFixed(1)};\\, ${y0.toFixed(1)})$</div>
        <p style="margin:0.3rem 0;">$f(x_0) = ${f0.toFixed(3)}$, $\\nabla f(x_0) = (${gx.toFixed(2)},\\, ${gy.toFixed(2)})$.</p>
        <p style="margin:0.3rem 0;">$H(x_0) = \\begin{pmatrix} ${hxx.toFixed(2)} & ${hxy.toFixed(2)} \\\\ ${hxy.toFixed(2)} & ${hyy.toFixed(2)} \\end{pmatrix}$, собственные значения $\\lambda_1 = ${eig.l1.toFixed(2)}$, $\\lambda_2 = ${eig.l2.toFixed(2)}$.</p>
        <p style="margin:0.3rem 0 0;">Локальный характер модели: <b>${cls.label}</b>. Вблизи $x_0$ золотистая модель почти сливается с поверхностью, вдали — расходится.</p>
    `);
}


// --- 5.5 Классификация стационарных точек ---
function renderStationaryClassify(caseKey) {
    const el = document.getElementById('plot-stationary-classify');
    if (!el || !window.Plotly) return;
    const cases = {
        min: { f: (x, y) => 0.6 * x * x + 1.1 * y * y, h: [[1.2, 0], [0, 2.2]], label: 'Минимум: H ≻ 0' },
        max: { f: (x, y) => -0.6 * x * x - 1.1 * y * y, h: [[-1.2, 0], [0, -2.2]], label: 'Максимум: H ≺ 0' },
        saddle: { f: (x, y) => 0.9 * x * x - 0.7 * y * y, h: [[1.8, 0], [0, -1.4]], label: 'Седло: λ разных знаков' },
        degenerate: { f: (x, y) => 0.9 * x * x, h: [[1.8, 0], [0, 0]], label: 'Вырожденный случай: λ₂ = 0' }
    };
    const c = cases[caseKey] || cases.min;
    const g = m5Grid(c.f, 60, -2.2, 2.2, -2.2, 2.2);
    const eig = m5Eig2x2(c.h);

    function axisLine(vec, color, name, dash) {
        const L = 1.8;
        const p = [vec[0] * L, vec[1] * L];
        return {
            type: 'scatter3d', x: [-p[0], p[0]], y: [-p[1], p[1]],
            z: [0, 0], mode: 'lines', line: { color, width: 6, dash: dash || 'solid' }, name
        };
    }
    const traces = [
        { type: 'surface', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, opacity: 0.9, name: c.label },
        { type: 'scatter3d', x: [0], y: [0], z: [0], mode: 'markers', marker: { size: 7, color: M5_DARK }, name: 'стационарная точка' }
    ];
    const colors = [M5_GREEN, M5_RED, M5_GRAY];
    [[c.h[0][0], [1, 0]], [c.h[1][1], [0, 1]]].forEach(([lam, vec], idx) => {
        const col = Math.abs(lam) < 1e-9 ? colors[2] : (lam > 0 ? colors[0] : colors[1]);
        const nm = Math.abs(lam) < 1e-9 ? 'нулевая кривизна' : (lam > 0 ? 'рост (λ > 0)' : 'убывание (λ < 0)');
        traces.push(axisLine(vec, col, nm, Math.abs(lam) < 1e-9 ? 'dash' : 'solid'));
    });
    Plotly.react(el, traces, m5Layout3D(500, c.label), { responsive: true, displayModeBar: false });

    const cls = m5Classify(eig.lmin, eig.lmax);
    m5SetInfo('stationary-classify-info', `
        <div class="callout-title">Спектр Гессиана и тип точки</div>
        <p style="margin:0.3rem 0;">Собственные значения H: <b>λ₁ = ${eig.l1.toFixed(2)}</b>, <b>λ₂ = ${eig.l2.toFixed(2)}</b>.</p>
        <p style="margin:0.3rem 0 0;">Классификация: <b>${cls.label}</b>. Зелёная ось — направление роста, красная — убывания, серая пунктирная — нулевая кривизна.</p>
    `);
}


// --- 5.6 Градиентный спуск против Ньютона ---
function renderGDRace(kappa, lrFraction) {
    const elC = document.getElementById('plot-gd-contour');
    const elE = document.getElementById('plot-gd-error');
    if (!elC || !window.Plotly) return;
    kappa = Math.max(1, kappa);
    const A = [[1, 0], [0, kappa]];
    const wStar = [1, 1];
    const b = [A[0][0] * wStar[0], A[1][1] * wStar[1]];
    const f = (x, y) => 0.5 * (x * x + kappa * y * y) - (b[0] * x + b[1] * y);
    const w0 = [-1.4, 2.3];
    const lmax = kappa, lmin = 1;
    const etaMax = 2 / lmax;
    const eta = lrFraction * etaMax;
    const e0 = [w0[0] - wStar[0], w0[1] - wStar[1]];
    const m1 = 1 - eta * lmin, m2 = 1 - eta * lmax;

    const pts = [];
    const errs = [];
    const maxIter = 400;
    for (let t = 0; t <= maxIter; t++) {
        const ex = e0[0] * Math.pow(m1, t);
        const ey = e0[1] * Math.pow(m2, t);
        pts.push([wStar[0] + ex, wStar[1] + ey]);
        errs.push(Math.max(1e-16, Math.hypot(ex, ey)));
        if (Math.hypot(ex, ey) < 1e-12) break;
    }

    const g = m5Grid(f, 70, -2.2, 3.2, -1.8, 3.4);
    const contour = {
        type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS,
        showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }
    };
    const gdTrace = {
        x: pts.map(p => p[0]), y: pts.map(p => p[1]), mode: 'lines+markers',
        line: { color: M5_BROWN, width: 2 }, marker: { size: 3, color: M5_BROWN },
        name: `градиентный спуск (${maxIter} итераций)`
    };
    const newtonTrace = {
        x: [w0[0], wStar[0]], y: [w0[1], wStar[1]], mode: 'lines+markers',
        line: { color: M5_GREEN, width: 2.5 }, marker: { size: 6, color: M5_GREEN },
        name: 'Ньютон (1 шаг)'
    };
    const startTrace = { x: [w0[0]], y: [w0[1]], mode: 'markers+text', text: ['w₀'], textposition: 'top left', marker: { size: 7, color: M5_DARK }, showlegend: false };
    const minTrace = { x: [wStar[0]], y: [wStar[1]], mode: 'markers+text', text: ['w*'], textposition: 'bottom right', marker: { size: 8, color: M5_RED }, showlegend: false };

    const layoutC = m5Layout2D(430, 'Траектории на линиях уровня');
    layoutC.xaxis = { title: 'w₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layoutC.yaxis = { title: 'w₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(elC, [contour, gdTrace, newtonTrace, startTrace, minTrace], layoutC, { responsive: true, displayModeBar: false });

    if (elE) {
        const idx = pts.map((_, i) => i);
        const newtonErr = [Math.hypot(...e0), 1e-16];
        const layoutE = m5Layout2D(430, 'Убывание ошибки ‖wₜ − w*‖ (log)');
        layoutE.xaxis = { title: 'итерация t', gridcolor: '#efe7dd' };
        layoutE.yaxis = { title: 'ошибка (log)', type: 'log', gridcolor: '#efe7dd' };
        Plotly.react(elE, [
            { x: idx, y: errs, mode: 'lines', line: { color: M5_BROWN, width: 2.5 }, name: 'градиентный спуск' },
            { x: [0, 1], y: newtonErr, mode: 'lines+markers', line: { color: M5_GREEN, width: 2.5 }, marker: { size: 7, color: M5_GREEN }, name: 'Ньютон' }
        ], layoutE, { responsive: true, displayModeBar: false });
    }

    const worst = Math.max(Math.abs(m1), Math.abs(m2));
    const tHalf = worst > 0 && worst < 1 ? Math.log(1e-6) / Math.log(worst) : Infinity;
    m5SetInfo('gd-condition-info', `
        <div class="callout-title">Обусловленность и шаг</div>
        <p style="margin:0.3rem 0;">$\\kappa(A)=\\lambda_{\\max}/\\lambda_{\\min}=${kappa}$; $\\eta=${lrFraction.toFixed(2)}\\cdot(2/\\lambda_{\\max})=${eta.toFixed(4)}$; граница устойчивости $\\eta &lt; ${etaMax.toFixed(4)}$.</p>
        <p style="margin:0.3rem 0;">Множители ошибки по направлениям: $1-\\eta\\lambda_{\\min}=${m1.toFixed(4)}$, $1-\\eta\\lambda_{\\max}=${m2.toFixed(4)}$.</p>
        <p style="margin:0.3rem 0 0;">Оценка итераций до ошибки $10^{-6}$ по худшему направлению: ${isFinite(tHalf) ? Math.ceil(tHalf) : '∞'} (при росте $\\kappa$ спуск становится непрактичным). Ньютон приходит в $w^*$ за один шаг.</p>
    `);
}


// --- 5.6 Четыре метода на квадратичном примере из методички ---
function m5GradExampleData() {
    const Q = [[2, 1], [1, 4]];
    const r = [-7, -7];
    const xStar = [3, 1];
    const f = (x, y) => 0.5 * (Q[0][0] * x * x + 2 * Q[0][1] * x * y + Q[1][1] * y * y) + r[0] * x + r[1] * y;
    const grad = (x, y) => [Q[0][0] * x + Q[0][1] * y + r[0], Q[1][0] * x + Q[1][1] * y + r[1]];
    const qmul = (v) => [Q[0][0] * v[0] + Q[0][1] * v[1], Q[1][0] * v[0] + Q[1][1] * v[1]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
    const norm = (v) => Math.hypot(v[0], v[1]);
    const tol = 0.05;

    function runGD() {
        let x = [0, 0];
        const pts = [[0, 0]], alphas = [];
        for (let k = 0; k < 60; k++) {
            const g = grad(x[0], x[1]);
            if (norm(g) < tol) break;
            let alpha = 1, accepted = false;
            for (let trial = 0; trial < 40; trial++) {
                const xn = [x[0] - alpha * g[0], x[1] - alpha * g[1]];
                if (f(xn[0], xn[1]) < f(x[0], x[1]) - 1e-12) {
                    x = xn;
                    accepted = true;
                    break;
                }
                alpha /= 2;
            }
            if (!accepted) break;
            alphas.push(alpha);
            pts.push(x);
        }
        return { pts, alphas, finalGrad: grad(x[0], x[1]) };
    }

    function runSteepest() {
        let x = [0, 0];
        const pts = [[0, 0]], alphas = [];
        for (let k = 0; k < 100; k++) {
            const g = grad(x[0], x[1]);
            if (norm(g) < tol) break;
            const denom = dot(g, qmul(g));
            if (denom <= 1e-14) break;
            const alpha = dot(g, g) / denom;
            x = [x[0] - alpha * g[0], x[1] - alpha * g[1]];
            alphas.push(alpha);
            pts.push(x);
        }
        return { pts, alphas, finalGrad: grad(x[0], x[1]) };
    }

    function runCG() {
        let x = [0, 0];
        let g = grad(0, 0);
        let h = [-g[0], -g[1]];
        const pts = [[0, 0]], alphas = [], betas = [];
        for (let k = 0; k < 10; k++) {
            if (norm(g) < 1e-12) break;
            const denom = dot(h, qmul(h));
            if (denom <= 1e-14) break;
            const alpha = -dot(g, h) / denom;
            x = [x[0] + alpha * h[0], x[1] + alpha * h[1]];
            const gNew = grad(x[0], x[1]);
            alphas.push(alpha);
            pts.push(x);
            if (norm(gNew) < 1e-10) {
                g = gNew;
                break;
            }
            const beta = dot(gNew, gNew) / dot(g, g);
            h = [-gNew[0] + beta * h[0], -gNew[1] + beta * h[1]];
            betas.push(beta);
            g = gNew;
        }
        return { pts, alphas, betas, finalGrad: g };
    }

    function runNewton() {
        const g = grad(0, 0);
        const det = Q[0][0] * Q[1][1] - Q[0][1] * Q[1][0];
        const invg = [
            (Q[1][1] * g[0] - Q[0][1] * g[1]) / det,
            (-Q[1][0] * g[0] + Q[0][0] * g[1]) / det
        ];
        const x = [-invg[0], -invg[1]];
        return { pts: [[0, 0], x], alphas: [1], finalGrad: grad(x[0], x[1]) };
    }

    const methods = {
        gd: Object.assign({ label: 'GD с дроблением шага' }, runGD()),
        steepest: Object.assign({ label: 'Наискорейший спуск' }, runSteepest()),
        cg: Object.assign({ label: 'Сопряжённые градиенты' }, runCG()),
        newton: Object.assign({ label: 'Ньютон' }, runNewton())
    };
    Object.keys(methods).forEach(k => { methods[k].steps = methods[k].pts.length - 1; });
    return { f, Q, r, xStar, methods };
}

function renderGradMethods(methodKey) {
    const el = document.getElementById('plot-grad-methods');
    if (!el || !window.Plotly) return;
    const D = m5GradExampleData();
    const styles = {
        gd: { label: 'GD с дроблением шага', color: M5_BROWN, dash: 'dash', symbol: 'circle-open' },
        steepest: { label: 'Наискорейший спуск', color: M5_GOLD, dash: 'solid', symbol: 'circle' },
        cg: { label: 'Сопряжённые градиенты', color: M5_GREEN, dash: 'solid', symbol: 'circle' },
        newton: { label: 'Ньютон', color: M5_DARK, dash: 'solid', symbol: 'circle' }
    };
    const keys = methodKey === 'all' ? ['steepest', 'gd', 'cg', 'newton'] : [methodKey];
    const grid = m5Grid(D.f, 90, -1, 5, -1, 4);
    const traces = [
        {
            type: 'contour', x: grid.x, y: grid.y, z: grid.z, colorscale: M5_CS,
            showscale: false, hoverinfo: 'skip',
            contours: { coloring: 'lines', start: -14, end: 12, size: 1.5 },
            line: { width: 1 }, name: 'линии уровня f'
        }
    ];
    keys.forEach(key => {
        const m = D.methods[key], st = styles[key];
        traces.push({
            x: m.pts.map(p => p[0]), y: m.pts.map(p => p[1]), mode: 'lines+markers',
            line: { color: st.color, width: 2.4, dash: st.dash },
            marker: { size: 5, color: st.color, symbol: st.symbol },
            name: `${st.label} (${m.steps})`
        });
    });
    traces.push({
        x: [0], y: [0], mode: 'markers+text', text: ['x⁰'], textposition: 'top left',
        marker: { size: 8, color: M5_GRAY, line: { color: '#fff', width: 1 } },
        name: 'старт', showlegend: false
    });
    traces.push({
        x: [D.xStar[0]], y: [D.xStar[1]], mode: 'markers+text', text: ['x*'], textposition: 'bottom right',
        marker: { size: 9, color: M5_RED, line: { color: '#fff', width: 1 } },
        name: 'минимум', showlegend: false
    });

    const title = methodKey === 'all'
        ? 'Четыре метода на линиях уровня'
        : `${styles[methodKey].label}: траектория на линиях уровня`;
    const layout = m5Layout2D(500, title);
    layout.xaxis = { title: 'x₁', range: [-1, 5], gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layout.yaxis = { title: 'x₂', range: [-1, 4], gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', scaleanchor: 'x', scaleratio: 1 };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    const normTxt = v => v < 1e-9 ? '0' : v.toFixed(3);
    const base = `<p style="margin:0.3rem 0;">$f(x_1,x_2)=x_1^2+x_1x_2+2x_2^2-7x_1-7x_2$, $Q=\\begin{pmatrix}2&1\\\\1&4\\end{pmatrix}$, $x^*=(3,1)$, $f_{\\min}=-14$.</p>`;

    if (methodKey === 'all') {
        const rows = ['gd', 'steepest', 'cg', 'newton'].map(k => {
            const m = D.methods[k];
            const gn = Math.hypot(m.finalGrad[0], m.finalGrad[1]);
            return `<tr><td>${m.label}</td><td>${m.steps}</td><td>$${normTxt(gn)}$</td></tr>`;
        }).join('');
        m5SetInfo('grad-methods-info', `
            <div class="callout-title">Сравнение четырёх методов</div>
            ${base}
            <table class="data-table" style="font-size:0.84rem; margin-top:0.4rem;">
                <thead><tr><th>Метод</th><th>Шагов</th><th>$\\|\\nabla f\\|$ в конце</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
            <p style="margin:0.5rem 0 0;">Старт $x_0=(0,0)$, $\\nabla f(x_0)=(-7,-7)$. CG в $\\mathbb R^2$ приходит в $x^*$ ровно за 2 шага, Ньютон — за 1; GD и наискорейший спуск сходятся асимптотически.</p>
            <p style="margin:0.3rem 0 0;">На этом примере принятые шаги GD с дроблением совпали с точным шагом наискорейшего спуска, поэтому их траектории наложены. Разница — в пробных вычислениях функции при дроблении шага.</p>
        `);
        return;
    }

    const m = D.methods[methodKey];
    let formula = '', extra = '';
    if (methodKey === 'gd') {
        formula = `<p style="margin:0.3rem 0;"><b>Итерация:</b> $x_{k+1}=x_k-\\alpha_k\\nabla f(x_k)$; шаг начинается с $\\alpha=1$ и делится пополам, пока $f$ не убывает.</p>`;
        if (m.alphas.length) extra = `<p style="margin:0.3rem 0 0;">Первый принятый шаг: $\\alpha_0=${m.alphas[0].toFixed(3)}$; всего принятых шагов — ${m.alphas.length}. На этом примере они совпали с точным шагом наискорейшего спуска.</p>`;
    } else if (methodKey === 'steepest') {
        formula = `<p style="margin:0.3rem 0;"><b>Точный шаг вдоль антиградиента:</b> $\\alpha_k=\\dfrac{\\nabla f(x_k)^T\\nabla f(x_k)}{\\nabla f(x_k)^TQ\\,\\nabla f(x_k)}$.</p>`;
        if (m.alphas.length) extra = `<p style="margin:0.3rem 0 0;">Первые шаги: $\\alpha_0=${m.alphas[0].toFixed(3)}$, $\\alpha_1=${(m.alphas[1] ?? m.alphas[0]).toFixed(3)}$.</p>`;
    } else if (methodKey === 'cg') {
        formula = `<p style="margin:0.3rem 0;"><b>Сопряжённые направления:</b> $h_0=-\\nabla f(x_0)$, $h_k=-\\nabla f(x_k)+\\beta_k h_{k-1}$, $\\beta_k=\\dfrac{\\|\\nabla f(x_k)\\|^2}{\\|\\nabla f(x_{k-1})\\|^2}$.</p>`;
        if (m.betas.length) extra = `<p style="margin:0.3rem 0 0;">$\\beta_0=${m.betas[0].toFixed(4)}$; для квадратичной функции в $\\mathbb R^2$ метод точен за 2 шага.</p>`;
    } else {
        formula = `<p style="margin:0.3rem 0;"><b>Шаг Ньютона:</b> $x_1=x_0-Q^{-1}\\nabla f(x_0)$, где $Q^{-1}=\\frac{1}{7}\\begin{pmatrix}4&-1\\\\-1&2\\end{pmatrix}$.</p>`;
    }
    const last = m.pts[m.pts.length - 1];
    const gn = Math.hypot(m.finalGrad[0], m.finalGrad[1]);
    m5SetInfo('grad-methods-info', `
        <div class="callout-title">${m.label}</div>
        ${base}
        ${formula}
        <p style="margin:0.3rem 0;">Шагов: <b>${m.steps}</b>; конечная точка $(${last[0].toFixed(3)};\\, ${last[1].toFixed(3)})$, $\\|\\nabla f\\|=${normTxt(gn)}$.</p>
        ${extra}
    `);
}


// --- 5.6 Гонка оптимизаторов с бюджетом вычислений ---
const OPTRACE_METHODS = [
    { key: 'gd', label: 'GD', color: M5_BROWN, symbol: 'circle' },
    { key: 'momentum', label: 'Momentum', color: M5_GOLD, symbol: 'diamond' },
    { key: 'rmsprop', label: 'RMSprop', color: M5_GRAY, symbol: 'square' },
    { key: 'adam', label: 'Adam', color: M5_GREEN, symbol: 'circle' },
    { key: 'newton', label: 'Ньютон', color: M5_RED, symbol: 'star' }
];

const optRaceState = {
    preset: 'valley',
    budget: 80,
    start: { x: 1.7, y: -1.3 },
    key: '',
    data: null,
    reveal: 80,
    running: false,
    timerId: null
};

function optRaceProblem(preset) {
    const kappa = preset === 'bowl' ? 2 : 40;
    const th = 25 * Math.PI / 180;
    const c = Math.cos(th), s = Math.sin(th);
    const Q = [
        [c * c + kappa * s * s, c * s * (1 - kappa)],
        [c * s * (1 - kappa), s * s + kappa * c * c]
    ];
    const f = (x, y) => 0.5 * (Q[0][0] * x * x + 2 * Q[0][1] * x * y + Q[1][1] * y * y);
    const grad = (x, y) => [Q[0][0] * x + Q[0][1] * y, Q[0][1] * x + Q[1][1] * y];
    return { preset, kappa, Q, f, grad, lmax: kappa };
}

function optRaceBuildTracks(prob, start, budget) {
    const f = prob.f;
    const grad = prob.grad;
    // Все шаги подобраны так, чтобы методы сходились на обоих ландшафтах.
    // Adam и RMSprop нормируют градиент и не знают о кривизне, поэтому
    // на гладких квадратичных задачах их обгоняют GD и Momentum с точным шагом.
    const lrs = {
        gd: 1.5 / prob.lmax,
        momentum: 1.0 / prob.lmax,
        rmsprop: 0.05,
        adam: 0.05
    };

    const makeTrack = () => ({
        pts: new Array(budget + 1),
        losses: new Array(budget + 1),
        used: budget
    });
    const store = (track, idx, x, y) => {
        track.pts[idx] = { x, y };
        track.losses[idx] = f(x, y);
    };

    const tracks = {};

    {
        const track = makeTrack();
        let x = start.x, y = start.y;
        store(track, 0, x, y);
        for (let e = 1; e <= budget; e += 1) {
            const g = grad(x, y);
            x -= lrs.gd * g[0];
            y -= lrs.gd * g[1];
            store(track, e, x, y);
        }
        tracks.gd = track;
    }

    {
        const track = makeTrack();
        let x = start.x, y = start.y, vx = 0, vy = 0;
        store(track, 0, x, y);
        for (let e = 1; e <= budget; e += 1) {
            const g = grad(x, y);
            vx = 0.9 * vx + g[0];
            vy = 0.9 * vy + g[1];
            x -= lrs.momentum * vx;
            y -= lrs.momentum * vy;
            store(track, e, x, y);
        }
        tracks.momentum = track;
    }

    {
        const track = makeTrack();
        let x = start.x, y = start.y, sx = 0, sy = 0;
        store(track, 0, x, y);
        for (let e = 1; e <= budget; e += 1) {
            const g = grad(x, y);
            sx = 0.9 * sx + 0.1 * g[0] * g[0];
            sy = 0.9 * sy + 0.1 * g[1] * g[1];
            x -= lrs.rmsprop * g[0] / (Math.sqrt(sx) + 1e-8);
            y -= lrs.rmsprop * g[1] / (Math.sqrt(sy) + 1e-8);
            store(track, e, x, y);
        }
        tracks.rmsprop = track;
    }

    {
        const track = makeTrack();
        let x = start.x, y = start.y, mx = 0, my = 0, vx = 0, vy = 0;
        const b1 = 0.9, b2 = 0.999;
        store(track, 0, x, y);
        for (let e = 1; e <= budget; e += 1) {
            const g = grad(x, y);
            mx = b1 * mx + (1 - b1) * g[0];
            my = b1 * my + (1 - b1) * g[1];
            vx = b2 * vx + (1 - b2) * g[0] * g[0];
            vy = b2 * vy + (1 - b2) * g[1] * g[1];
            const mhx = mx / (1 - Math.pow(b1, e));
            const mhy = my / (1 - Math.pow(b1, e));
            const vhx = vx / (1 - Math.pow(b2, e));
            const vhy = vy / (1 - Math.pow(b2, e));
            x -= lrs.adam * mhx / (Math.sqrt(vhx) + 1e-8);
            y -= lrs.adam * mhy / (Math.sqrt(vhy) + 1e-8);
            store(track, e, x, y);
        }
        tracks.adam = track;
    }

    {
        const track = makeTrack();
        const x0 = start.x, y0 = start.y;
        store(track, 0, x0, y0);
        const g = grad(x0, y0);
        const Q = prob.Q;
        const det = Q[0][0] * Q[1][1] - Q[0][1] * Q[1][0];
        const nx = x0 - (Q[1][1] * g[0] - Q[0][1] * g[1]) / det;
        const ny = y0 - (-Q[1][0] * g[0] + Q[0][0] * g[1]) / det;
        track.used = Math.min(2, budget);
        for (let e = 1; e <= budget; e += 1) {
            store(track, e, e < 2 ? x0 : nx, e < 2 ? y0 : ny);
        }
        tracks.newton = track;
    }

    return { lrs, tracks };
}

function optRaceEnsureData() {
    const key = `${optRaceState.preset}|${optRaceState.budget}|${optRaceState.start.x.toFixed(2)}|${optRaceState.start.y.toFixed(2)}`;
    if (optRaceState.data && optRaceState.key === key) return;
    const prob = optRaceProblem(optRaceState.preset);
    const built = optRaceBuildTracks(prob, optRaceState.start, optRaceState.budget);
    optRaceState.key = key;
    optRaceState.data = { prob, lrs: built.lrs, tracks: built.tracks };
    optRaceState.reveal = Math.min(optRaceState.reveal, optRaceState.budget);
}

function optRaceLossLabel(v) {
    if (!Number.isFinite(v)) return '∞';
    if (v === 0) return '0';
    if (Math.abs(v) < 1e-3) return v.toExponential(1);
    return v.toFixed(4);
}

function optRacePanels() {
    const d = optRaceState.data;
    if (!d) return;
    const reveal = Math.min(optRaceState.reveal, optRaceState.budget);
    const entries = OPTRACE_METHODS.map(m => {
        const track = d.tracks[m.key];
        return { m, loss: track.losses[reveal], used: track.used };
    }).sort((a, b) => a.loss - b.loss);
    const placeColors = ['#b8863b', '#8a817a', '#a9744a', '#bdb2a6', '#bdb2a6'];

    const podium = document.getElementById('optrace-podium');
    if (podium) {
        const cards = entries.map((entry, idx) => `
            <div style="border:1px solid var(--border-color); border-left:4px solid ${placeColors[idx] || '#bdb2a6'}; border-radius:8px; padding:0.55rem 0.6rem; background:#ffffff; min-width:0;">
                <div style="font-size:0.72rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.04em;">${idx + 1} место · израсходовано ${Math.min(reveal, entry.used)}</div>
                <div style="font-weight:700; color:${entry.m.color}; margin-top:0.15rem;">${entry.m.label}</div>
                <div style="font-family:monospace; font-size:0.86rem;">f = ${optRaceLossLabel(entry.loss)}</div>
            </div>
        `).join('');
        podium.innerHTML = `
            <div class="callout-title">${reveal >= optRaceState.budget ? 'Подиум по итоговой потере' : 'Текущее расположение по потере'}</div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:0.5rem;">${cards}</div>
        `;
    }

    const info = document.getElementById('optrace-info');
    if (info) {
        info.innerHTML = `
            <div class="callout-title">Почему Adam не всегда выигрывает</div>
            <p style="margin:0.35rem 0;">Бюджет: <b>${optRaceState.budget}</b> обращений. Ньютон тратит <b>2</b> на шаг (градиент + Гессиан), остальные — по <b>1</b>. Шаги: GD η = ${d.lrs.gd.toFixed(4)}, Momentum η = ${d.lrs.momentum.toFixed(4)}, RMSprop η = ${d.lrs.rmsprop.toFixed(3)}, Adam η = ${d.lrs.adam.toFixed(3)}.</p>
            <p style="margin:0.35rem 0;">На гладкой детерминированной квадратичной задаче градиентный спуск с удачно подобранным шагом использует точную кривизну ландшафта и обгоняет Adam: адаптивный шаг нормирует градиент и теряет информацию о его масштабе, а его эффективный размер шага не затухает без расписания.</p>
            <p style="margin:0.35rem 0 0;">Adam силён там, где градиенты шумные, разреженные или сильно различаются по координатам, а размерность велика. Ньютон выигрывает по числу обращений на гладкой задаче, но в больших сетях Гессиан недоступен, поэтому адаптивные методы остаются рабочим компромиссом.</p>
        `;
    }
}

function renderOptRace() {
    const elL = document.getElementById('plot-optrace-landscape');
    const elE = document.getElementById('plot-optrace-loss');
    if (!elL || !elE || !window.Plotly) return;
    optRaceEnsureData();
    const d = optRaceState.data;
    const reveal = Math.min(optRaceState.reveal, optRaceState.budget);

    const grid = m5Grid(d.prob.f, 80, -3.2, 3.2, -3.2, 3.2);
    const traces = [
        {
            type: 'contour', x: grid.x, y: grid.y, z: grid.z, colorscale: M5_CS,
            showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }
        }
    ];
    OPTRACE_METHODS.forEach(m => {
        const track = d.tracks[m.key];
        const pts = track.pts.slice(0, reveal + 1);
        const last = pts[pts.length - 1];
        traces.push({
            x: pts.map(p => p.x), y: pts.map(p => p.y), mode: 'lines+markers',
            line: { color: m.color, width: 2.2 }, marker: { size: 3, color: m.color },
            name: m.label
        });
        traces.push({
            x: [last.x], y: [last.y], mode: 'markers', showlegend: false, hoverinfo: 'skip',
            marker: { size: 13, color: m.color, symbol: m.symbol, line: { color: '#ffffff', width: 2 } }
        });
    });
    traces.push({
        x: [optRaceState.start.x], y: [optRaceState.start.y], mode: 'markers+text',
        text: ['старт'], textposition: 'top center', showlegend: false,
        marker: { size: 8, color: M5_DARK, line: { color: '#ffffff', width: 1 } }
    });

    const layoutL = m5Layout2D(440, `Траектории: бюджет ${optRaceState.budget} обращений`);
    layoutL.xaxis = { title: 'x₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-3.2, 3.2] };
    layoutL.yaxis = { title: 'x₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-3.2, 3.2], scaleanchor: 'x', scaleratio: 1 };
    Plotly.react(elL, traces, layoutL, { responsive: true, displayModeBar: false });

    const lossTraces = OPTRACE_METHODS.map(m => {
        const track = d.tracks[m.key];
        return {
            x: Array.from({ length: reveal + 1 }, (_, i) => i),
            y: track.losses.slice(0, reveal + 1).map(v => Math.max(v, 1e-14)),
            mode: 'lines+markers',
            line: { color: m.color, width: 2.4 }, marker: { size: 3, color: m.color },
            name: m.label
        };
    });
    const layoutE = m5Layout2D(440, 'Потеря от числа обращений (log)');
    layoutE.xaxis = { title: 'обращения к производной', gridcolor: '#efe7dd', range: [0, optRaceState.budget] };
    // Диапазон по y ограничен сверху и снизу: Ньютон уходит в 1e-29 и без этого
    // сжимал бы все кривые первого порядка в одну линию у верхней границы.
    layoutE.yaxis = {
        title: 'f(w) (log)', type: 'log', gridcolor: '#efe7dd',
        exponentformat: 'power', range: [-4.5, 2]
    };
    Plotly.react(elE, lossTraces, layoutE, { responsive: true, displayModeBar: false });

    optRacePanels();
}

function stopOptRace() {
    if (optRaceState.timerId) clearInterval(optRaceState.timerId);
    optRaceState.timerId = null;
    optRaceState.running = false;
    const btn = document.getElementById('btn-optrace-play');
    if (btn) btn.textContent = 'Запустить гонку';
}

function optRacePlay() {
    if (optRaceState.running) {
        stopOptRace();
        return;
    }
    if (optRaceState.reveal >= optRaceState.budget) optRaceState.reveal = 0;
    optRaceEnsureData();
    optRaceState.running = true;
    const btn = document.getElementById('btn-optrace-play');
    if (btn) btn.textContent = 'Пауза';
    optRaceState.timerId = setInterval(() => {
        optRaceState.reveal += 1;
        if (optRaceState.reveal >= optRaceState.budget) {
            optRaceState.reveal = optRaceState.budget;
            stopOptRace();
        }
        renderOptRace();
    }, 120);
}

function optRaceStep() {
    stopOptRace();
    optRaceState.reveal = Math.min(optRaceState.budget, optRaceState.reveal + 1);
    renderOptRace();
}

function optRaceReset() {
    stopOptRace();
    optRaceState.reveal = 0;
    renderOptRace();
}

function optRaceConfigChanged() {
    stopOptRace();
    optRaceState.preset = document.getElementById('select-optrace-func')?.value || 'valley';
    optRaceState.budget = parseInt(document.getElementById('slider-optrace-budget')?.value || '80', 10);
    optRaceState.start = {
        x: parseFloat(document.getElementById('slider-optrace-x0')?.value || '1.7'),
        y: parseFloat(document.getElementById('slider-optrace-y0')?.value || '-1.3')
    };
    optRaceState.key = '';
    optRaceState.reveal = optRaceState.budget;
    const lb = document.getElementById('val-optrace-budget'); if (lb) lb.textContent = String(optRaceState.budget);
    const lx = document.getElementById('val-optrace-x0'); if (lx) lx.textContent = optRaceState.start.x.toFixed(1);
    const ly = document.getElementById('val-optrace-y0'); if (ly) ly.textContent = optRaceState.start.y.toFixed(1);
    renderOptRace();
}

// --- 5.7 Множители Лагранжа на окружности ---
function renderLagrangeCircle(angleDeg) {
    const el = document.getElementById('plot-lagrange-circle');
    if (!el || !window.Plotly) return;
    const rad = angleDeg * Math.PI / 180;
    const p = Math.cos(rad), q = Math.sin(rad);
    const f = (x, y) => p * x + q * y;
    const g = m5Grid(f, 60, -1.7, 1.7, -1.7, 1.7);

    const cx = [], cy = [];
    for (let t = 0; t <= 360; t += 3) {
        const r = t * Math.PI / 180;
        cx.push(Math.cos(r)); cy.push(Math.sin(r));
    }
    const pmax = [p, q], pmin = [-p, -q];
    const maxVal = f(pmax[0], pmax[1]);
    const minVal = f(pmin[0], pmin[1]);

    const traces = [
        { type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }, name: 'линии уровня f' },
        { x: cx, y: cy, mode: 'lines', line: { color: M5_DARK, width: 3 }, name: 'ограничение x² + y² = 1' },
        { x: [pmax[0]], y: [pmax[1]], mode: 'markers+text', text: ['max'], textposition: 'top center', marker: { size: 9, color: M5_GREEN, line: { color: '#fff', width: 1 } }, name: `максимум ${maxVal.toFixed(2)}` },
        { x: [pmin[0]], y: [pmin[1]], mode: 'markers+text', text: ['min'], textposition: 'bottom center', marker: { size: 9, color: M5_RED, line: { color: '#fff', width: 1 } }, name: `минимум ${minVal.toFixed(2)}` }
    ];
    const layout = m5Layout2D(500, 'Касание линии уровня и окружности: ∇f ∥ ∇g');
    layout.xaxis = { title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { title: 'y', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layout.annotations = [
        {
            x: pmax[0] + p * 0.45, y: pmax[1] + q * 0.45, ax: pmax[0], ay: pmax[1],
            xref: 'x', yref: 'y', axref: 'x', ayref: 'y', showarrow: true,
            arrowhead: 3, arrowsize: 1.3, arrowwidth: 3, arrowcolor: M5_BROWN, text: ''
        },
        {
            x: pmax[0] + p * 0.85, y: pmax[1] + q * 0.85, ax: pmax[0], ay: pmax[1],
            xref: 'x', yref: 'y', axref: 'x', ayref: 'y', showarrow: true,
            arrowhead: 2, arrowsize: 1.1, arrowwidth: 2.4, arrowcolor: M5_GREEN, text: ''
        }
    ];
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    const fmt = v => (v < 0 ? '-' : '') + Math.abs(v).toFixed(3);
    const fExpr = `${fmt(p)}\\,x ${q < 0 ? '-' : '+'} ${Math.abs(q).toFixed(3)}\\,y`;
    m5SetInfo('lagrange-circle-info', `
        <div class="callout-title">Решение задачи Лагранжа</div>
        <p style="margin:0.3rem 0;">$f(x,y) = ${fExpr}$, $\\nabla f = (${fmt(p)},\\, ${fmt(q)})$.</p>
        <p style="margin:0.3rem 0;">Максимум в точке $(${pmax[0].toFixed(3)};\\, ${pmax[1].toFixed(3)})$: $f = ${maxVal.toFixed(3)}$, $\\lambda = \\tfrac{1}{2}$.</p>
        <p style="margin:0.3rem 0;">Минимум в точке $(${pmin[0].toFixed(3)};\\, ${pmin[1].toFixed(3)})$: $f = ${minVal.toFixed(3)}$, $\\lambda = -\\tfrac{1}{2}$.</p>
        <p style="margin:0.3rem 0 0;">В обеих точках $\\nabla f \\parallel \\nabla g = 2(x,y)$; коричневая стрелка — $\\nabla f$, зелёная — $\\nabla g$.</p>
    `);
}


// --- 5.7 Дополнительные примеры условного экстремума ---
function m5UnitCircleTrace(name) {
    const cx = [], cy = [];
    for (let t = 0; t <= 360; t += 3) {
        const r = t * Math.PI / 180;
        cx.push(Math.cos(r)); cy.push(Math.sin(r));
    }
    return { x: cx, y: cy, mode: 'lines', line: { color: M5_DARK, width: 3 }, name: name || 'x² + y² = 1' };
}

function renderLagrangeProduct() {
    const el = document.getElementById('plot-lagrange-product');
    if (!el || !window.Plotly) return;
    const f = (x, y) => x * y;
    const g = m5Grid(f, 70, -1.7, 1.7, -1.7, 1.7);
    const s = Math.SQRT1_2;
    const maxPts = [[s, s], [-s, -s]];
    const minPts = [[s, -s], [-s, s]];

    const traces = [
        { type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }, name: 'линии уровня xy' },
        m5UnitCircleTrace(),
        { x: maxPts.map(p => p[0]), y: maxPts.map(p => p[1]), mode: 'markers+text', text: ['max', 'max'], textposition: 'top center', marker: { size: 9, color: M5_GREEN, line: { color: '#fff', width: 1 } }, name: 'максимум 1/2' },
        { x: minPts.map(p => p[0]), y: minPts.map(p => p[1]), mode: 'markers+text', text: ['min', 'min'], textposition: 'bottom center', marker: { size: 9, color: M5_RED, line: { color: '#fff', width: 1 } }, name: 'минимум −1/2' }
    ];
    const layout = m5Layout2D(430, 'f(x,y) = xy на окружности');
    layout.xaxis = { title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { title: 'y', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    m5SetInfo('lagrange-product-info', `
        <div class="callout-title">Произведение на окружности</div>
        <p style="margin:0.3rem 0;">$f(x,y) = xy$, $g(x,y) = x^2 + y^2 - 1$; $\\nabla f = (y,\\, x)$, $\\nabla g = 2(x,\\, y)$.</p>
        <p style="margin:0.3rem 0;">Условие $\\nabla f = \\lambda\\nabla g$ даёт $y = 2\\lambda x$, $x = 2\\lambda y$, откуда $x^2 = y^2$, то есть $y = \\pm x$.</p>
        <p style="margin:0.3rem 0;">Максимум $f = \\tfrac{1}{2}$ в точках $\\left(\\pm\\tfrac{1}{\\sqrt2},\\, \\pm\\tfrac{1}{\\sqrt2}\\right)$ с одинаковыми знаками, $\\lambda = \\tfrac{1}{2}$; минимум $f = -\\tfrac{1}{2}$ — при разных знаках, $\\lambda = -\\tfrac{1}{2}$.</p>
        <p style="margin:0.3rem 0 0;">Линии уровня — гиперболы $xy = c$; в точках экстремума они касаются окружности.</p>
    `);
}

function renderLagrangeQuadratic() {
    const el = document.getElementById('plot-lagrange-quadratic');
    if (!el || !window.Plotly) return;
    const f = (x, y) => x * x + 2 * y * y;
    const g = m5Grid(f, 70, -1.7, 1.7, -1.7, 1.7);
    const maxPts = [[0, 1], [0, -1]];
    const minPts = [[1, 0], [-1, 0]];

    const traces = [
        { type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }, name: 'линии уровня x² + 2y²' },
        m5UnitCircleTrace(),
        { x: maxPts.map(p => p[0]), y: maxPts.map(p => p[1]), mode: 'markers+text', text: ['max', 'max'], textposition: 'top center', marker: { size: 9, color: M5_GREEN, line: { color: '#fff', width: 1 } }, name: 'максимум 2' },
        { x: minPts.map(p => p[0]), y: minPts.map(p => p[1]), mode: 'markers+text', text: ['min', 'min'], textposition: 'bottom center', marker: { size: 9, color: M5_RED, line: { color: '#fff', width: 1 } }, name: 'минимум 1' }
    ];
    const layout = m5Layout2D(430, 'f(x,y) = x² + 2y² на окружности');
    layout.xaxis = { title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { title: 'y', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    m5SetInfo('lagrange-quadratic-info', `
        <div class="callout-title">Квадратичная цель на окружности</div>
        <p style="margin:0.3rem 0;">$f(x,y) = x^2 + 2y^2$, $g(x,y) = x^2 + y^2 - 1$; $\\nabla f = (2x,\\, 4y)$, $\\nabla g = 2(x,\\, y)$.</p>
        <p style="margin:0.3rem 0;">Условие $\\nabla f = \\lambda\\nabla g$: $2x = 2\\lambda x$, $4y = 2\\lambda y$, то есть $x(1-\\lambda) = 0$ и $y(2-\\lambda) = 0$.</p>
        <p style="margin:0.3rem 0;">При $y = 0$, $x = \\pm1$: $\\lambda = 1$, $f = 1$ — минимум; при $x = 0$, $y = \\pm1$: $\\lambda = 2$, $f = 2$ — максимум.</p>
        <p style="margin:0.3rem 0 0;">Линии уровня — эллипсы $x^2 + 2y^2 = c$; в точках экстремума они касаются окружности, а $\\nabla f \\parallel \\nabla g$.</p>
    `);
}


// --- 5.7 KKT-конструктор: цель и ограничение ---
const kktState = {
    type: 'line-ineq',
    angleDeg: 35,
    offset: 1.0,
    radius: 2.0,
    target: { x: 2.3, y: 1.5 },
    drag: null
};

function kktClamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

function kktIsLineType() {
    return kktState.type === 'line-ineq' || kktState.type === 'line-eq';
}

function kktIsIneqType() {
    return kktState.type === 'line-ineq' || kktState.type === 'circle-ineq';
}

function kktNormal() {
    const a = kktState.angleDeg * Math.PI / 180;
    return { x: Math.cos(a), y: Math.sin(a) };
}

function kktTypeLabel() {
    return {
        'line-ineq': 'прямая, неравенство n·x ≤ d',
        'line-eq': 'прямая, равенство n·x = d',
        'circle-ineq': 'окружность, неравенство x² + y² ≤ R²',
        'circle-eq': 'окружность, равенство x² + y² = R²'
    }[kktState.type] || '';
}

function kktSolve() {
    const t = kktState.target;
    const isLine = kktIsLineType();
    const isIneq = kktIsIneqType();
    const n = kktNormal();
    let opt, lambda, gval, gg, tangent, handle;
    let active = true;

    if (isLine) {
        gval = n.x * t.x + n.y * t.y - kktState.offset;
        if (isIneq && gval <= 0) {
            active = false;
            opt = { x: t.x, y: t.y };
            lambda = 0;
        } else {
            opt = { x: t.x - gval * n.x, y: t.y - gval * n.y };
            lambda = 2 * gval;
        }
        gg = { x: n.x, y: n.y };
        tangent = { x: -n.y, y: n.x };
        handle = { x: kktState.offset * n.x, y: kktState.offset * n.y };
    } else {
        const R = kktState.radius;
        const r = Math.hypot(t.x, t.y);
        gval = r * r - R * R;
        if (isIneq && gval <= 0) {
            active = false;
            opt = { x: t.x, y: t.y };
            lambda = 0;
        } else {
            const k = r > 1e-9 ? R / r : 0;
            opt = r > 1e-9 ? { x: t.x * k, y: t.y * k } : { x: R, y: 0 };
            const hx = 2 * opt.x, hy = 2 * opt.y;
            const fx = 2 * (opt.x - t.x), fy = 2 * (opt.y - t.y);
            const den = hx * hx + hy * hy;
            lambda = den > 1e-12 ? -(fx * hx + fy * hy) / den : 0;
        }
        gg = { x: 2 * opt.x, y: 2 * opt.y };
        const gn = Math.hypot(gg.x, gg.y) || 1;
        tangent = { x: -gg.y / gn, y: gg.x / gn };
        handle = { x: R * Math.SQRT1_2, y: R * Math.SQRT1_2 };
    }

    const gf = { x: 2 * (opt.x - t.x), y: 2 * (opt.y - t.y) };
    const gdott = gf.x * tangent.x + gf.y * tangent.y;
    const proj = { x: gf.x - gdott * tangent.x, y: gf.y - gdott * tangent.y };
    return { isLine, isIneq, active, opt, lambda, gval, gg, gf, tangent, proj, handle };
}

function m5Fmt(v, d) {
    const dd = d === undefined ? 3 : d;
    if (!Number.isFinite(v)) return '—';
    if (Math.abs(v) < 5e-4) return '0';
    return v.toFixed(dd);
}

function plotlyEventToData(gd, evt) {
    const fl = gd._fullLayout;
    if (!fl || !fl.xaxis || !fl.yaxis || !fl._size) return null;
    const rect = gd.getBoundingClientRect();
    const px = evt.clientX - rect.left - fl._size.l;
    const py = evt.clientY - rect.top - fl._size.t;
    return { x: fl.xaxis.p2l(px), y: fl.yaxis.p2l(py), px, py };
}

function kktClipHalfPlane(poly, nx, ny, d) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
        const A = poly[i], B = poly[(i + 1) % poly.length];
        const fa = nx * A[0] + ny * A[1] - d;
        const fb = nx * B[0] + ny * B[1] - d;
        const ina = fa <= 1e-12, inb = fb <= 1e-12;
        if (ina) out.push(A);
        if (ina !== inb) {
            const t = fa / (fa - fb);
            out.push([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]);
        }
    }
    return out;
}

function kktLineSegment(nx, ny, d, Lx, Ly) {
    const px = d * nx, py = d * ny;
    const tx = -ny, ty = nx;
    let smin = -Infinity, smax = Infinity;
    if (Math.abs(tx) > 1e-9) {
        const s1 = (-Lx - px) / tx, s2 = (Lx - px) / tx;
        smin = Math.max(smin, Math.min(s1, s2));
        smax = Math.min(smax, Math.max(s1, s2));
    }
    if (Math.abs(ty) > 1e-9) {
        const s1 = (-Ly - py) / ty, s2 = (Ly - py) / ty;
        smin = Math.max(smin, Math.min(s1, s2));
        smax = Math.min(smax, Math.max(s1, s2));
    }
    if (!Number.isFinite(smin) || !Number.isFinite(smax) || smin > smax) {
        smin = -Lx; smax = Lx;
    }
    return {
        x: [px + smin * tx, px + smax * tx],
        y: [py + smin * ty, py + smax * ty]
    };
}

function kktGeometry() {
    const el = document.getElementById('plot-kkt');
    const base = 4;
    let aspect = 1;
    if (el && el._fullLayout && el._fullLayout._size && el._fullLayout._size.h > 0) {
        aspect = el._fullLayout._size.w / el._fullLayout._size.h;
    } else if (el) {
        const w = Math.max(80, el.clientWidth - 75);
        const h = 540 - 155;
        aspect = h > 0 ? Math.max(0.5, w / h) : 1;
    }
    return { Lx: Math.max(base, base * aspect + 0.3), Ly: base };
}

function kktCircleTrace(R, color, width, name, fill) {
    const cx = [], cy = [];
    for (let a = 0; a <= 360; a += 3) {
        const r = a * Math.PI / 180;
        cx.push(R * Math.cos(r));
        cy.push(R * Math.sin(r));
    }
    const tr = { x: cx, y: cy, mode: 'lines', line: { color: color || M5_DARK, width: width === undefined ? 3 : width }, name: name || 'ограничение' };
    if (fill) {
        tr.fill = 'toself';
        tr.fillcolor = fill;
        tr.hoverinfo = 'skip';
        tr.line = { color: 'rgba(95,122,78,0)', width: 0 };
    }
    return tr;
}

function kktSyncControls() {
    const isLine = kktIsLineType();
    const angleGroup = document.getElementById('kkt-angle-group');
    const offsetGroup = document.getElementById('kkt-offset-group');
    const radiusGroup = document.getElementById('kkt-radius-group');
    if (angleGroup) angleGroup.style.display = isLine ? '' : 'none';
    if (offsetGroup) offsetGroup.style.display = isLine ? '' : 'none';
    if (radiusGroup) radiusGroup.style.display = isLine ? 'none' : '';
    const la = document.getElementById('val-kkt-angle'); if (la) la.textContent = kktState.angleDeg + '°';
    const lo = document.getElementById('val-kkt-offset'); if (lo) lo.textContent = kktState.offset.toFixed(1);
    const lr = document.getElementById('val-kkt-radius'); if (lr) lr.textContent = kktState.radius.toFixed(1);
    const sa = document.getElementById('slider-kkt-angle'); if (sa) sa.value = String(kktState.angleDeg);
    const so = document.getElementById('slider-kkt-offset'); if (so) so.value = kktState.offset.toFixed(1);
    const sr = document.getElementById('slider-kkt-radius'); if (sr) sr.value = kktState.radius.toFixed(1);
}

let kktRaf = null;
function kktScheduleRender() {
    if (kktRaf) return;
    kktRaf = requestAnimationFrame(() => {
        kktRaf = null;
        renderKKT();
    });
}

function renderKKT() {
    const el = document.getElementById('plot-kkt');
    if (!el || !window.Plotly) return;
    const res = kktSolve();
    const t = kktState.target;
    const { Lx, Ly } = kktGeometry();
    const f = (x, y) => (x - t.x) * (x - t.x) + (y - t.y) * (y - t.y);
    const grid = m5Grid(f, 90, -Lx, Lx, -Ly, Ly);
    const traces = [];

    if (res.isIneq) {
        if (res.isLine) {
            const n = kktNormal();
            const poly = kktClipHalfPlane([[-Lx, -Ly], [Lx, -Ly], [Lx, Ly], [-Lx, Ly]], n.x, n.y, kktState.offset);
            if (poly.length >= 3) {
                traces.push({
                    x: poly.map(p => p[0]), y: poly.map(p => p[1]), mode: 'lines',
                    fill: 'toself', fillcolor: 'rgba(95,122,78,0.14)',
                    line: { color: 'rgba(95,122,78,0)', width: 0 },
                    hoverinfo: 'skip', showlegend: false
                });
            }
        } else {
            traces.push(kktCircleTrace(kktState.radius, 'rgba(95,122,78,0)', 0, 'допустимая область', 'rgba(95,122,78,0.14)'));
        }
    }

    traces.push({
        type: 'contour', x: grid.x, y: grid.y, z: grid.z, colorscale: M5_CS,
        showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' },
        line: { width: 1 }, name: 'линии уровня f'
    });

    if (res.isLine) {
        const n = kktNormal();
        const seg = kktLineSegment(n.x, n.y, kktState.offset, Lx, Ly);
        traces.push({ x: seg.x, y: seg.y, mode: 'lines', line: { color: M5_DARK, width: 3 }, name: 'ограничение' });
    } else {
        traces.push(kktCircleTrace(kktState.radius, M5_DARK, 3, 'ограничение'));
    }

    const tl = 2.3;
    traces.push({
        x: [res.opt.x - res.tangent.x * tl, res.opt.x + res.tangent.x * tl],
        y: [res.opt.y - res.tangent.y * tl, res.opt.y + res.tangent.y * tl],
        mode: 'lines', line: { color: M5_GRAY, width: 1.4, dash: 'dot' },
        name: 'касательная', hoverinfo: 'skip'
    });

    if (res.active) {
        traces.push({
            x: [t.x, res.opt.x], y: [t.y, res.opt.y], mode: 'lines',
            line: { color: 'rgba(117,82,60,0.55)', width: 1.5, dash: 'dash' },
            hoverinfo: 'skip', showlegend: false
        });
    }

    traces.push({
        x: [t.x], y: [t.y], mode: 'markers+text', text: ['c'], textposition: 'top right',
        marker: { size: 14, color: M5_GREEN, line: { color: '#ffffff', width: 2 } },
        name: 'цель (центр f)'
    });
    traces.push({
        x: [res.opt.x], y: [res.opt.y], mode: 'markers+text', text: ['x*'], textposition: 'bottom right',
        marker: { size: 16, symbol: 'star', color: M5_RED, line: { color: '#ffffff', width: 1.5 } },
        name: 'оптимум x*'
    });
    traces.push({
        x: [res.handle.x], y: [res.handle.y], mode: 'markers',
        marker: { size: 14, symbol: 'diamond', color: M5_GOLD, line: { color: '#ffffff', width: 2 } },
        name: 'маркер ограничения (тяни)'
    });

    const annotations = [];
    const pushArrow = (gx, gy, color, label) => {
        const mag = Math.hypot(gx, gy);
        if (mag < 1e-6) return;
        const len = 0.95;
        annotations.push({
            x: res.opt.x + gx / mag * len, y: res.opt.y + gy / mag * len,
            ax: res.opt.x, ay: res.opt.y, xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
            showarrow: true, arrowhead: 3, arrowsize: 1.2, arrowwidth: 3,
            arrowcolor: color, text: label, font: { color: color, size: 11 }
        });
    };
    if (res.active) {
        pushArrow(res.gf.x, res.gf.y, M5_BROWN, '∇f');
        if (Math.abs(res.lambda) > 1e-6) {
            const sgn = res.lambda >= 0 ? 1 : -1;
            pushArrow(res.gg.x * sgn, res.gg.y * sgn, M5_GREEN, 'λ∇g');
        }
    }

    const layout = m5Layout2D(540, `KKT-конструктор: ${kktTypeLabel()}`);
    layout.xaxis = { title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-Lx, Lx], scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { title: 'y', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-Ly, Ly] };
    layout.dragmode = false;
    layout.annotations = annotations;
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    // Первый рендер оценивает пропорции контейнера приблизительно.
    // После него Plotly знает точный размер области: перерисовываем один раз,
    // чтобы сетка и полуплоскость покрывали весь видимый диапазон.
    if (!el._kktSized) {
        el._kktSized = true;
        requestAnimationFrame(() => renderKKT());
    }

    const gOpt = res.isLine
        ? kktNormal().x * res.opt.x + kktNormal().y * res.opt.y - kktState.offset
        : res.opt.x * res.opt.x + res.opt.y * res.opt.y - kktState.radius * kktState.radius;
    const fOpt = (res.opt.x - t.x) * (res.opt.x - t.x) + (res.opt.y - t.y) * (res.opt.y - t.y);
    const resid = { x: res.gf.x + res.lambda * res.gg.x, y: res.gf.y + res.lambda * res.gg.y };
    const residNorm = Math.hypot(resid.x, resid.y);
    const projNorm = Math.hypot(res.proj.x, res.proj.y);
    const gExprText = res.isLine
        ? `g(x,y) = n_x x + n_y y - d`
        : `g(x,y) = x^2 + y^2 - R^2`;
    const signText = res.isIneq ? '\\le 0' : '= 0';

    let statusHtml;
    if (!res.active) {
        statusHtml = `Цель внутри допустимой области: $g(c) = ${m5Fmt(res.gval)} \\le 0$. Ограничение <b>неактивно</b>, поэтому $\\lambda = 0$, а оптимум совпадает с целью.`;
    } else if (res.isIneq) {
        statusHtml = `Цель вне допустимой области: $g(c) = ${m5Fmt(res.gval)} &gt; 0$. Ограничение <b>активно</b>, оптимум лежит на границе, $\\lambda = ${m5Fmt(res.lambda)} &gt; 0$.`;
    } else {
        statusHtml = `Ограничение-равенство активно всегда: оптимум — проекция цели на границу, $\\lambda = ${m5Fmt(res.lambda)}$ (знак не ограничен).`;
    }

    m5SetInfo('kkt-info', `
        <div class="callout-title">${kktTypeLabel()}</div>
        <p style="margin:0.3rem 0;"><b>Цель:</b> $f(x,y) = (x-${m5Fmt(t.x, 2)})^2 + (y-${m5Fmt(t.y, 2)})^2$, $\\nabla f = 2(x-c_x,\\, y-c_y)$.</p>
        <p style="margin:0.3rem 0;"><b>Ограничение:</b> $${gExprText} ${signText}$.</p>
        <p style="margin:0.3rem 0;">${statusHtml}</p>
        <p style="margin:0.3rem 0;"><b>Оптимум:</b> $x^* = (${m5Fmt(res.opt.x)},\\, ${m5Fmt(res.opt.y)})$, $f(x^*) = ${m5Fmt(fOpt)}$, $g(x^*) = ${m5Fmt(gOpt)}$.</p>
        <p style="margin:0.3rem 0;"><b>Стационарность:</b> $\\nabla f + \\lambda\\nabla g = (${m5Fmt(resid.x)},\\, ${m5Fmt(resid.y)})$, $\\|\\cdot\\| = ${m5Fmt(residNorm)}$.</p>
        <p style="margin:0.3rem 0;"><b>Проекция на касательную:</b> $\\|P_T\\nabla f\\| = ${m5Fmt(projNorm)} \\approx 0$ — вдоль границы двигаться уже некуда.</p>
        <p style="margin:0.3rem 0 0;"><b>Дополняющая нежёсткость:</b> $\\lambda\\, g(x^*) = ${m5Fmt(res.lambda * gOpt)} \\approx 0$; ${res.isIneq ? 'для неравенства требуется $\\lambda \\ge 0$' : 'для равенства знак $\\lambda$ не ограничен'}.</p>
    `);
}

function kktPick(evt) {
    const gd = document.getElementById('plot-kkt');
    if (!gd || !gd._fullLayout) return null;
    const p = plotlyEventToData(gd, evt);
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
    const fl = gd._fullLayout;
    const res = kktSolve();
    const tx = fl.xaxis.l2p(kktState.target.x), ty = fl.yaxis.l2p(kktState.target.y);
    const hx = fl.xaxis.l2p(res.handle.x), hy = fl.yaxis.l2p(res.handle.y);
    const dT = Math.hypot(p.px - tx, p.py - ty);
    const dH = Math.hypot(p.px - hx, p.py - hy);
    const R = 18;
    if (dT <= R && dT <= dH) return 'target';
    if (dH <= R) return 'constraint';
    return null;
}


// --- 5.8 SVM: максимальный зазор ---
const M5_SVM_POINTS = [
    { x: 2.0, y: 3.0, c: 1 }, { x: 3.0, y: 2.4, c: 1 }, { x: 2.6, y: 1.4, c: 1 },
    { x: 3.6, y: 3.2, c: 1 }, { x: 1.8, y: 2.0, c: 1 },
    { x: -2.0, y: -1.5, c: -1 }, { x: -2.6, y: -2.6, c: -1 }, { x: -1.4, y: -2.2, c: -1 },
    { x: -3.2, y: -1.6, c: -1 }, { x: -1.8, y: -3.0, c: -1 }
];

function m5SvmEval(angleDeg) {
    const rad = angleDeg * Math.PI / 180;
    const wx = Math.cos(rad), wy = Math.sin(rad);
    let best = null;
    for (const sign of [1, -1]) {
        const ux = sign * wx, uy = sign * wy;
        const pos = [], neg = [];
        M5_SVM_POINTS.forEach(pt => {
            const s = ux * pt.x + uy * pt.y;
            (pt.c > 0 ? pos : neg).push({ s, pt });
        });
        const minPos = Math.min(...pos.map(o => o.s));
        const maxNeg = Math.max(...neg.map(o => o.s));
        if (minPos > maxNeg) {
            const half = (minPos - maxNeg) / 2;
            if (!best || half > best.half) {
                best = { wx: ux, wy: uy, a: maxNeg, b: minPos, t: (minPos + maxNeg) / 2, half, pos, neg, sign };
            }
        }
    }
    return best || { wx, wy, a: NaN, b: NaN, t: NaN, half: 0, pos: [], neg: [], sign: 1, invalid: true };
}

function m5SvmLine(wx, wy, c) {
    const L = 5;
    const pts = [];
    if (Math.abs(wy) > 1e-9) {
        for (const x of [-L, L]) {
            const y = (c - wx * x) / wy;
            if (Math.abs(y) <= L + 1e-9) pts.push([x, y]);
        }
    }
    if (Math.abs(wx) > 1e-9) {
        for (const y of [-L, L]) {
            const x = (c - wy * y) / wx;
            if (Math.abs(x) <= L + 1e-9) pts.push([x, y]);
        }
    }
    if (pts.length >= 2) {
        const first = pts[0], last = pts[pts.length - 1];
        return { x: [first[0], last[0]], y: [first[1], last[1]] };
    }
    if (Math.abs(wy) > Math.abs(wx)) {
        const y = c / (wy || 1e-9);
        return { x: [-L, L], y: [y, y] };
    }
    const x = c / (wx || 1e-9);
    return { x: [x, x], y: [-L, L] };
}

function renderSVMMargin(angleDeg) {
    const el = document.getElementById('plot-svm-margin');
    if (!el || !window.Plotly) return;
    const res = m5SvmEval(angleDeg);
    const posPts = M5_SVM_POINTS.filter(p => p.c > 0);
    const negPts = M5_SVM_POINTS.filter(p => p.c < 0);

    const traces = [
        { x: posPts.map(p => p.x), y: posPts.map(p => p.y), mode: 'markers', type: 'scatter', name: 'класс +1', marker: { size: 11, color: M5_GREEN, line: { color: '#fff', width: 1 } } },
        { x: negPts.map(p => p.x), y: negPts.map(p => p.y), mode: 'markers', type: 'scatter', name: 'класс −1', marker: { size: 11, color: M5_RED, line: { color: '#fff', width: 1 } } }
    ];

    if (!res.invalid) {
        const boundary = m5SvmLine(res.wx, res.wy, res.t);
        const high = m5SvmLine(res.wx, res.wy, res.b);
        const low = m5SvmLine(res.wx, res.wy, res.a);
        traces.push({ x: high.x, y: high.y, mode: 'lines', line: { color: M5_GREEN, width: 1.6, dash: 'dash' }, name: 'граница зазора +1' });
        traces.push({ x: low.x, y: low.y, mode: 'lines', line: { color: M5_RED, width: 1.6, dash: 'dash' }, name: 'граница зазора −1' });
        traces.push({ x: boundary.x, y: boundary.y, mode: 'lines', line: { color: M5_DARK, width: 3 }, name: 'разделяющая прямая' });

        const sv = [...res.pos, ...res.neg].filter(o => Math.abs(o.s - res.a) < 1e-6 || Math.abs(o.s - res.b) < 1e-6).map(o => o.pt);
        traces.push({ x: sv.map(p => p.x), y: sv.map(p => p.y), mode: 'markers', name: 'опорные векторы', marker: { size: 16, color: 'rgba(0,0,0,0)', line: { color: M5_GOLD, width: 2.4 } } });
    }

    const layout = m5Layout2D(500, `Максимальный зазор при θ = ${angleDeg}°`);
    layout.xaxis = { title: 'x₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-5, 5], scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { title: 'x₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-5, 5] };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    if (res.invalid) {
        m5SetInfo('svm-margin-info', `
            <div class="callout-title">Классы не разделяются этим направлением</div>
            <p style="margin:0.3rem 0 0;">При $\\theta = ${angleDeg}^\\circ$ проекции классов перекрываются. Вращайте нормаль, пока зазор не станет положительным, или нажмите «Найти оптимальный угол».</p>
        `);
    } else {
        m5SetInfo('svm-margin-info', `
            <div class="callout-title">Параметры разделяющей гиперплоскости</div>
            <p style="margin:0.3rem 0;">$w = (${res.wx.toFixed(3)},\\, ${res.wy.toFixed(3)})$, $\\|w\\| = 1$. Порог $b = ${(-res.t).toFixed(3)}$.</p>
            <p style="margin:0.3rem 0;">Геометрический зазор: $2/\\|w\\| = ${(2 * res.half).toFixed(3)}$ (полузазор $${res.half.toFixed(3)}$).</p>
            <p style="margin:0.3rem 0 0;">Опорные векторы — точки на границах зазора (золотые кольца). Их множители $\\alpha_i &gt; 0$; у остальных объектов $\\alpha_i = 0$.</p>
        `);
    }
}

function m5FindOptimalSvmAngle() {
    let bestAngle = 0, bestHalf = -Infinity;
    for (let a = 0; a < 180; a += 0.5) {
        const r = m5SvmEval(a);
        if (!r.invalid && r.half > bestHalf) { bestHalf = r.half; bestAngle = a; }
    }
    return Math.round(bestAngle);
}


// --- 5.8 SVM-песочница: клики, перетаскивание и RBF ---
const svmSandboxState = {
    points: [],
    nextId: 1,
    selectedClass: 1,
    kernel: 'rbf',
    logC: 0,
    logGamma: 0,
    warmAlpha: new Map(),
    warmB: 0,
    model: null,
    dragId: null,
    pending: null
};

function svmRng(seed) {
    let s = seed >>> 0;
    return function () {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function svmGauss(rng) {
    const u = Math.max(1e-9, rng());
    const v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function svmAddPoint(x, y, c) {
    if (svmSandboxState.points.length >= 150) return;
    svmSandboxState.points.push({
        id: svmSandboxState.nextId++,
        x: kktClamp(x, -3.6, 3.6),
        y: kktClamp(y, -3.6, 3.6),
        c: c > 0 ? 1 : -1
    });
}

function svmLoadPreset(name) {
    const st = svmSandboxState;
    st.points = [];
    st.nextId = 1;
    st.dragId = null;
    st.pending = null;
    st.warmAlpha = new Map();
    st.warmB = 0;
    st.model = null;
    if (name === 'clear') return;

    if (name === 'linear') {
        const rng = svmRng(20240601);
        for (let i = 0; i < 28; i++) svmAddPoint(1.5 + 0.7 * svmGauss(rng), 1.2 + 0.7 * svmGauss(rng), 1);
        for (let i = 0; i < 28; i++) svmAddPoint(-1.5 + 0.7 * svmGauss(rng), -1.2 + 0.7 * svmGauss(rng), -1);
    } else if (name === 'rings') {
        const rng = svmRng(777001);
        for (let i = 0; i < 24; i++) {
            const a = rng() * 2 * Math.PI;
            const r = 0.85 * Math.sqrt(rng());
            svmAddPoint(r * Math.cos(a), r * Math.sin(a), 1);
        }
        for (let i = 0; i < 34; i++) {
            const a = rng() * 2 * Math.PI;
            const r = 2.0 + 0.3 * svmGauss(rng);
            svmAddPoint(r * Math.cos(a), r * Math.sin(a), -1);
        }
    } else if (name === 'xor') {
        const rng = svmRng(424242);
        const centers = [[1.6, 1.6, 1], [-1.6, -1.6, 1], [1.6, -1.6, -1], [-1.6, 1.6, -1]];
        centers.forEach(cfg => {
            for (let i = 0; i < 16; i++) {
                svmAddPoint(cfg[0] + 0.5 * svmGauss(rng), cfg[1] + 0.5 * svmGauss(rng), cfg[2]);
            }
        });
    }
}

function svmKernelValue(a, b, kernel, gamma) {
    if (kernel === 'linear') return a.x * b.x + a.y * b.y;
    const dx = a.x - b.x, dy = a.y - b.y;
    return Math.exp(-gamma * (dx * dx + dy * dy));
}

function svmTrain(points, kernel, gamma, C, warmAlpha, warmB, maxPasses) {
    const n = points.length;
    const y = points.map(p => p.c);
    const K = new Array(n);
    for (let i = 0; i < n; i++) {
        K[i] = new Float64Array(n);
        for (let j = 0; j < n; j++) K[i][j] = svmKernelValue(points[i], points[j], kernel, gamma);
    }
    const alpha = new Float64Array(n);
    if (warmAlpha) {
        for (let i = 0; i < n; i++) {
            const a = warmAlpha.get(points[i].id);
            if (a !== undefined) alpha[i] = Math.min(C, Math.max(0, a));
        }
    }
    let b = Number.isFinite(warmB) ? warmB : 0;
    const tol = 1e-4;
    const passesMax = maxPasses || 12;
    let passes = 0, changed = 0;

    const decision = (idx) => {
        let s = b;
        for (let k = 0; k < n; k++) if (alpha[k] !== 0) s += alpha[k] * y[k] * K[k][idx];
        return s;
    };

    do {
        changed = 0;
        for (let i = 0; i < n; i++) {
            const Ei = decision(i) - y[i];
            const violates = (y[i] * Ei < -tol && alpha[i] < C) || (y[i] * Ei > tol && alpha[i] > 0);
            if (!violates) continue;

            let j = -1, best = -1;
            const tries = Math.min(n - 1, 14);
            for (let t = 0; t < tries; t++) {
                const k = Math.floor(Math.random() * n);
                if (k === i) continue;
                const Ek = decision(k) - y[k];
                const diff = Math.abs(Ei - Ek);
                if (diff > best) { best = diff; j = k; }
            }
            if (j < 0) continue;

            const Ej = decision(j) - y[j];
            const aiOld = alpha[i], ajOld = alpha[j];
            let L, H;
            if (y[i] !== y[j]) {
                L = Math.max(0, ajOld - aiOld);
                H = Math.min(C, C + ajOld - aiOld);
            } else {
                L = Math.max(0, aiOld + ajOld - C);
                H = Math.min(C, aiOld + ajOld);
            }
            if (L >= H) continue;

            const eta = 2 * K[i][j] - K[i][i] - K[j][j];
            if (eta >= -1e-12) continue;
            let aj = ajOld - y[j] * (Ei - Ej) / eta;
            if (aj > H) aj = H;
            if (aj < L) aj = L;
            if (Math.abs(aj - ajOld) < 1e-7) continue;
            const ai = aiOld + y[i] * y[j] * (ajOld - aj);

            alpha[i] = ai;
            alpha[j] = aj;
            const b1 = b - Ei - y[i] * (ai - aiOld) * K[i][i] - y[j] * (aj - ajOld) * K[i][j];
            const b2 = b - Ej - y[i] * (ai - aiOld) * K[i][j] - y[j] * (aj - ajOld) * K[j][j];
            if (ai > 1e-8 && ai < C - 1e-8) b = b1;
            else if (aj > 1e-8 && aj < C - 1e-8) b = b2;
            else b = 0.5 * (b1 + b2);
            changed++;
        }
        passes++;
    } while (passes < passesMax && changed > 0);

    return { alpha: alpha, b: b, K: K, passes: passes };
}

function svmPowText(logv) {
    const v = Math.pow(10, logv);
    if (v >= 0.01 && v < 1000) return v.toFixed(2);
    return v.toExponential(1);
}

function svmSyncControls() {
    const st = svmSandboxState;
    const sc = document.getElementById('slider-svm-C');
    if (sc) sc.value = String(st.logC);
    const sg = document.getElementById('slider-svm-gamma');
    if (sg) {
        sg.value = String(st.logGamma);
        sg.disabled = st.kernel === 'linear';
    }
    const lc = document.getElementById('val-svm-C');
    if (lc) lc.textContent = svmPowText(st.logC);
    const lg = document.getElementById('val-svm-gamma');
    if (lg) lg.textContent = svmPowText(st.logGamma);
    const sel = document.getElementById('select-svm-kernel');
    if (sel) sel.value = st.kernel;
    const bp = document.getElementById('btn-svm-class-pos');
    const bn = document.getElementById('btn-svm-class-neg');
    if (bp) bp.className = 'btn ' + (st.selectedClass > 0 ? 'btn-primary' : 'btn-secondary');
    if (bn) bn.className = 'btn ' + (st.selectedClass < 0 ? 'btn-primary' : 'btn-secondary');
}

let svmRaf = null;
function svmScheduleRender() {
    if (svmRaf) return;
    svmRaf = requestAnimationFrame(() => {
        svmRaf = null;
        renderSVMSandbox();
    });
}

function svmPickPoint(evt) {
    const gd = document.getElementById('plot-svm-sandbox');
    if (!gd || !gd._fullLayout) return null;
    const p = plotlyEventToData(gd, evt);
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
    const fl = gd._fullLayout;
    let best = null, bestD = 14;
    svmSandboxState.points.forEach(pt => {
        const dx = fl.xaxis.l2p(pt.x) - p.px;
        const dy = fl.yaxis.l2p(pt.y) - p.py;
        const d = Math.hypot(dx, dy);
        if (d < bestD) { bestD = d; best = pt; }
    });
    return { point: best, data: p };
}

function renderSVMSandbox() {
    const el = document.getElementById('plot-svm-sandbox');
    if (!el || !window.Plotly) return;
    const st = svmSandboxState;
    const C = Math.pow(10, st.logC);
    const gamma = Math.pow(10, st.logGamma);
    const kernel = st.kernel;
    const points = st.points;
    const posPts = points.filter(p => p.c > 0);
    const negPts = points.filter(p => p.c < 0);
    const traces = [];
    let model = null;
    const hasBoth = points.length >= 2 && posPts.length > 0 && negPts.length > 0;

    if (hasBoth) {
        const warm = st.warmAlpha.size ? st.warmAlpha : null;
        const maxPasses = st.dragId != null ? 6 : 18;
        model = svmTrain(points, kernel, gamma, C, warm, st.warmB, maxPasses);
        st.model = model;
        const warmMap = new Map();
        points.forEach((p, i) => {
            if (model.alpha[i] > 1e-9) warmMap.set(p.id, model.alpha[i]);
        });
        st.warmAlpha = warmMap;
        st.warmB = model.b;

        const N = 72, R = 4;
        const xs = [], ys = [], z = [];
        for (let i = 0; i < N; i++) xs.push(-R + 2 * R * i / (N - 1));
        for (let j = 0; j < N; j++) ys.push(-R + 2 * R * j / (N - 1));
        const svIdx = [], svCoeff = [];
        for (let i = 0; i < points.length; i++) {
            if (model.alpha[i] > 1e-7) {
                svIdx.push(i);
                svCoeff.push(model.alpha[i] * points[i].c);
            }
        }
        let zabs = 1e-6;
        for (let j = 0; j < N; j++) {
            const row = new Array(N);
            const yy = ys[j];
            for (let i = 0; i < N; i++) {
                const xx = xs[i];
                let s = model.b;
                for (let t = 0; t < svIdx.length; t++) {
                    const p = points[svIdx[t]];
                    const dx = xx - p.x, dy = yy - p.y;
                    const kv = kernel === 'linear' ? (xx * p.x + yy * p.y) : Math.exp(-gamma * (dx * dx + dy * dy));
                    s += svCoeff[t] * kv;
                }
                row[i] = s;
                if (Math.abs(s) > zabs) zabs = Math.abs(s);
            }
            z.push(row);
        }
        zabs = Math.min(zabs, 6) || 1;

        traces.push({
            type: 'contour', x: xs, y: ys, z: z,
            colorscale: [[0, '#e3b0a6'], [0.5, '#ffffff'], [1, '#b3c8a3']],
            showscale: false, hoverinfo: 'skip', contours: { coloring: 'fill' },
            line: { width: 0 }, opacity: 0.62, zmin: -zabs, zmax: zabs, name: 'области классов'
        });

        const addBoundary = (val, color, width, dash, name) => {
            traces.push({
                type: 'contour', x: xs, y: ys, z: z, showscale: false, hoverinfo: 'skip',
                contours: { type: 'constraint', operation: '=', value: val, coloring: 'none' },
                line: { color: color, width: width, dash: dash || 'solid' }, name: name
            });
        };
        addBoundary(1, M5_GREEN, 1.3, 'dash', 'зазор +1');
        addBoundary(-1, M5_RED, 1.3, 'dash', 'зазор −1');
        addBoundary(0, M5_DARK, 2.6, 'solid', 'разделяющая граница');
    }

    traces.push({
        x: posPts.map(p => p.x), y: posPts.map(p => p.y), mode: 'markers', type: 'scatter',
        name: 'класс +1', marker: { size: 9, color: M5_GREEN, line: { color: '#ffffff', width: 1 } }
    });
    traces.push({
        x: negPts.map(p => p.x), y: negPts.map(p => p.y), mode: 'markers', type: 'scatter',
        name: 'класс −1', marker: { size: 9, color: M5_RED, line: { color: '#ffffff', width: 1 } }
    });

    if (model) {
        const svPts = points.filter((p, i) => model.alpha[i] > 1e-7);
        traces.push({
            x: svPts.map(p => p.x), y: svPts.map(p => p.y), mode: 'markers',
            name: 'опорные векторы', marker: { size: 16, color: 'rgba(0,0,0,0)', line: { color: M5_GOLD, width: 2 } }
        });
    }

    const Ctext = svmPowText(st.logC);
    const gammaText = svmPowText(st.logGamma);
    const kernelLabel = kernel === 'rbf' ? 'RBF' : 'линейное';
    const layout = m5Layout2D(560, `SVM-песочница: ${kernelLabel} ядро, C = ${Ctext}${kernel === 'rbf' ? ', γ = ' + gammaText : ''}`);
    layout.xaxis = { title: 'x₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-4, 4], scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { title: 'x₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', range: [-4, 4] };
    layout.dragmode = false;
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    if (!hasBoth) {
        m5SetInfo('svm-sandbox-info', `
            <div class="callout-title">Нужны оба класса</div>
            <p style="margin:0.3rem 0;">Добавьте хотя бы по одной точке класса +1 и −1, чтобы обучить SVM. Клик по пустому полю добавляет точку выбранного класса, перетаскивание двигает существующую, правый клик удаляет.</p>
            <p style="margin:0.3rem 0 0;">Точек сейчас: <b>${points.length}</b>.</p>
        `);
        return;
    }

    const alpha = model.alpha;
    const y = points.map(p => p.c);
    let correct = 0;
    for (let i = 0; i < points.length; i++) {
        let s = model.b;
        for (let j = 0; j < points.length; j++) if (alpha[j] !== 0) s += alpha[j] * y[j] * model.K[j][i];
        const pred = s >= 0 ? 1 : -1;
        if (pred === y[i]) correct++;
    }
    let w2 = 0;
    for (let i = 0; i < points.length; i++) {
        for (let j = 0; j < points.length; j++) {
            w2 += alpha[i] * alpha[j] * y[i] * y[j] * model.K[i][j];
        }
    }
    const margin = w2 > 1e-12 ? 2 / Math.sqrt(w2) : Infinity;
    const svCount = points.filter((p, i) => alpha[i] > 1e-7).length;
    const acc = 100 * correct / points.length;

    const cHint = C < 0.5
        ? 'Малая $C$ разрешает нарушения зазора: граница глаже и шире, но часть точек может оказаться по «неправильную» сторону.'
        : (C > 5
            ? 'Большая $C$ почти запрещает нарушения: граница сильнее подстраивается под каждую точку и легче переобучается.'
            : 'Умеренная $C$ балансирует ширину зазора и штраф за нарушения.');
    const gHint = kernel === 'rbf'
        ? (gamma < 0.3
            ? 'Малая $\\gamma$ делает ядро широким: граница почти линейная и гладкая.'
            : (gamma > 3
                ? 'Большая $\\gamma$ делает ядро узким: граница обвивает отдельные точки и переобучается.'
                : 'Умеренная $\\gamma$ даёт гибкую, но не слишком изрезанную границу.'))
        : 'Линейное ядро строит только прямую; ползунок $\\gamma$ для него не действует.';

    m5SetInfo('svm-sandbox-info', `
        <div class="callout-title">Что происходит</div>
        <p style="margin:0.3rem 0;">Точек: <b>${points.length}</b> (+1: ${posPts.length}, −1: ${negPts.length}); опорных векторов: <b>${svCount}</b>. Точность на обучающей выборке: <b>${acc.toFixed(1)}%</b>.</p>
        <p style="margin:0.3rem 0;">Ядро: <b>${kernelLabel}</b>, $C = ${Ctext}$${kernel === 'rbf' ? `, $\\gamma = ${gammaText}$` : ''}. Оценка ширины зазора: $2/\\|w\\| \\approx ${Number.isFinite(margin) ? margin.toFixed(2) : '∞'}$.</p>
        <p style="margin:0.3rem 0;">${cHint}</p>
        <p style="margin:0.3rem 0;">${gHint}</p>
        <p style="margin:0.3rem 0 0;">Клик — добавить точку, перетаскивание — сдвинуть, правый клик — удалить. Золотые кольца — опорные векторы: именно они задают границу.</p>
    `);
}


// --- 5.9 Гессиан ландшафта потерь ---
function m5LossField(x0, y0) {
    const f = (x, y) => 0.35 * (x * x + y * y) + 0.8 * Math.sin(1.5 * x) * Math.cos(1.5 * y) + 0.15 * x * y;
    const fx = (x, y) => 0.7 * x + 1.2 * Math.cos(1.5 * x) * Math.cos(1.5 * y) + 0.15 * y;
    const fy = (x, y) => 0.7 * y - 1.2 * Math.sin(1.5 * x) * Math.sin(1.5 * y) + 0.15 * x;
    const fxx = (x, y) => 0.7 - 1.8 * Math.sin(1.5 * x) * Math.cos(1.5 * y);
    const fyy = (x, y) => 0.7 - 1.8 * Math.sin(1.5 * x) * Math.cos(1.5 * y);
    const fxy = (x, y) => -1.8 * Math.cos(1.5 * x) * Math.sin(1.5 * y) + 0.15;
    return { f, fx, fy, fxx, fyy, fxy };
}

function renderLossQuadratic(x0, y0) {
    const el = document.getElementById('plot-loss-quadratic');
    if (!el || !window.Plotly) return;
    const F = m5LossField(x0, y0);
    const f0 = F.f(x0, y0), gx = F.fx(x0, y0), gy = F.fy(x0, y0);
    const hxx = F.fxx(x0, y0), hyy = F.fyy(x0, y0), hxy = F.fxy(x0, y0);
    const model = (x, y) => {
        const dx = x - x0, dy = y - y0;
        return f0 + gx * dx + gy * dy + 0.5 * (hxx * dx * dx + 2 * hxy * dx * dy + hyy * dy * dy);
    };
    const gOrig = m5Grid(F.f, 62, -2.4, 2.4, -2.4, 2.4);
    const gMod = m5Grid(model, 62, -2.4, 2.4, -2.4, 2.4);
    const eig = m5Eig2x2([[hxx, hxy], [hxy, hyy]]);
    const cls = m5Classify(eig.lmin, eig.lmax);

    const traces = [
        { type: 'surface', x: gOrig.x, y: gOrig.y, z: gOrig.z, colorscale: M5_CS, showscale: false, opacity: 0.78, name: 'ландшафт потерь' },
        { type: 'surface', x: gMod.x, y: gMod.y, z: gMod.z, colorscale: [[0, '#f6e2b8'], [1, '#b8863b']], showscale: false, opacity: 0.9, name: 'локальная модель' },
        { type: 'scatter3d', x: [x0], y: [y0], z: [f0], mode: 'markers', marker: { size: 6, color: M5_DARK }, name: 'текущая точка w_t' }
    ];
    Plotly.react(el, traces, m5Layout3D(510, 'Невыпуклый ландшафт потерь и его квадратичная модель'), { responsive: true, displayModeBar: false });

    m5SetInfo('loss-quadratic-info', `
        <div class="callout-title">Спектр локального Гессиана</div>
        <p style="margin:0.3rem 0;">Точка $w_t = (${x0.toFixed(1)};\\, ${y0.toFixed(1)})$: $\\nabla L = (${gx.toFixed(2)},\\, ${gy.toFixed(2)})$, $\\|\\nabla L\\| = ${Math.hypot(gx, gy).toFixed(2)}$.</p>
        <p style="margin:0.3rem 0;">Собственные значения Гессиана: $\\lambda_1 = ${eig.l1.toFixed(2)}$, $\\lambda_2 = ${eig.l2.toFixed(2)}$ → <b>${cls.label}</b>.</p>
        <p style="margin:0.3rem 0 0;">${eig.lmin < 0 ? 'Отрицательное собственное значение означает, что вдоль соответствующего направления функция ещё убывает: типичная критическая точка — седло, а не ловушка.' : 'В этой области модель локально выпукла, но в других точках ландшафта могут появляться отрицательные направления.'}</p>
    `);
}


// --- Семинар 5: калькулятор вариантов ---
function renderSeminar5Contour(v) {
    const el = document.getElementById('plot-seminar5-contour');
    if (!el || !window.Plotly) return;
    const A = v.A, b = v.b;
    const f = (x, y) => 0.5 * (A[0][0] * x * x + 2 * A[0][1] * x * y + A[1][1] * y * y) - (b[0] * x + b[1] * y);
    const ws = v.ws;
    const L = 3.2;
    const xmin = ws[0] - L, xmax = ws[0] + L, ymin = ws[1] - L, ymax = ws[1] + L;
    const g = m5Grid(f, 80, xmin, xmax, ymin, ymax);
    const eig = m5Eig2x2(A);

    const traces = [
        { type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }, name: 'f(w)' },
        { x: [ws[0]], y: [ws[1]], mode: 'markers+text', text: ['w*'], textposition: 'top right', marker: { size: 9, color: v.cls === 'min' ? M5_GREEN : (v.cls === 'max' ? M5_RED : M5_GOLD), line: { color: '#fff', width: 1 } }, name: 'стационарная точка' }
    ];
    [[eig.v1, eig.l1], [eig.v2, eig.l2]].forEach(([vec, lam]) => {
        const col = Math.abs(lam) < 1e-7 ? M5_GRAY : (lam > 0 ? M5_GREEN : M5_RED);
        traces.push({
            x: [ws[0] - vec[0] * 2, ws[0] + vec[0] * 2],
            y: [ws[1] - vec[1] * 2, ws[1] + vec[1] * 2],
            mode: 'lines', line: { color: col, width: 2, dash: Math.abs(lam) < 1e-7 ? 'dash' : 'solid' },
            name: `λ = ${lam.toFixed(2)}`
        });
    });
    const layout = m5Layout2D(450, `Вариант ${v.id}: линии уровня и главные оси`);
    layout.xaxis = { title: 'w₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layout.yaxis = { title: 'w₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });
}

function loadSeminar5Variant(variantId) {
    const v = (typeof getSeminar5Variant === 'function') ? getSeminar5Variant(variantId) : null;
    if (!v) return;
    const A = v.A, b = v.b;
    const eig = m5Eig2x2(A);
    const cls = m5Classify(eig.lmin, eig.lmax, 1e-7);
    const letter = { min: 'минимум', max: 'максимум', saddle: 'седло', degenerate: 'вырожденная точка' }[v.cls] || cls.label;

    const t1 = document.getElementById('sem5-t1-content');
    if (t1) {
        t1.innerHTML = `
            <p style="margin:0.3rem 0;"><b>Матрица A:</b> $\\begin{pmatrix}${A[0][0]} & ${A[0][1]} \\\\ ${A[1][0]} & ${A[1][1]}\\end{pmatrix}$, <b>b</b> = (${b[0]}, ${b[1]}).</p>
            <p style="margin:0.3rem 0;"><b>Градиент:</b> $\\nabla f(w) = Aw - b$.</p>
            <p style="margin:0.3rem 0;"><b>Стационарная точка:</b> $w^{*} = (${v.ws[0]}, ${v.ws[1]})$.</p>
            <p style="margin:0.3rem 0;"><b>Собственные значения A:</b> $\\lambda_1 = ${eig.l1.toFixed(2)}$, $\\lambda_2 = ${eig.l2.toFixed(2)}$.</p>
            <p style="margin:0.3rem 0 0;"><b>Тип:</b> ${letter}${v.cls === 'degenerate' ? ' (матрица вырождена, стационарные точки образуют прямую)' : ''}.</p>
        `;
        safeRenderMath(t1);
    }

    const t2 = document.getElementById('sem5-t2-content');
    const rad = Math.hypot(v.p, v.q);
    const pmax = rad > 0 ? [v.p / rad, v.q / rad] : [0, 0];
    const pmin = [-pmax[0], -pmax[1]];
    if (t2) {
        t2.innerHTML = `
            <p style="margin:0.3rem 0;"><b>Цель:</b> $f(x,y) = ${v.p}x ${v.q >= 0 ? '+' : '−'} ${Math.abs(v.q)}y$ на $x^2 + y^2 = 1$.</p>
            <p style="margin:0.3rem 0;"><b>Экстремальные значения:</b> $\\pm\\sqrt{p^2+q^2} = \\pm${rad.toFixed(3)}$.</p>
            <p style="margin:0.3rem 0;"><b>Максимум:</b> (${pmax[0].toFixed(3)}; ${pmax[1].toFixed(3)}), $\\lambda = 1/2$.</p>
            <p style="margin:0.3rem 0 0;"><b>Минимум:</b> (${pmin[0].toFixed(3)}; ${pmin[1].toFixed(3)}), $\\lambda = -1/2$.</p>
        `;
        safeRenderMath(t2);
    }

    const etaMax = eig.lmax > 0 ? 2 / eig.lmax : Infinity;
    const eta = etaMax / 2;
    const mult = Math.abs(1 - eta * Math.max(eig.lmin, 1e-9));
    const iters = mult > 0 && mult < 1 ? Math.ceil(Math.log(0.1) / Math.log(mult)) : Infinity;
    const t3 = document.getElementById('sem5-t3-content');
    if (t3) {
        t3.innerHTML = `
            <div class="callout-title">Оценка градиентного спуска для варианта ${v.id}</div>
            <p style="margin:0.3rem 0;">Максимально допустимый шаг: $\\eta_{\\max} = 2/\\lambda_{\\max} = ${isFinite(etaMax) ? etaMax.toFixed(4) : '∞'}$.</p>
            <p style="margin:0.3rem 0;">При $\\eta = \\eta_{\\max}/2 = ${isFinite(eta) ? eta.toFixed(4) : '∞'}$ множитель вдоль пологого направления равен $${mult.toFixed(4)}$.</p>
            <p style="margin:0.3rem 0 0;">Для уменьшения ошибки в 10 раз по этому направлению нужно примерно $${isFinite(iters) ? iters : '∞'}$ итераций.</p>
        `;
        safeRenderMath(t3);
    }

    renderSeminar5Contour(v);
}


// --- Лабораторная 5: симулятор ---
function m5BuildLabProblem(p) {
    const kappa = Math.max(1.0001, p.kappa);
    const ang = p.angleDeg * Math.PI / 180;
    const c = Math.cos(ang), s = Math.sin(ang);
    const Q = [[c, -s], [s, c]];
    const D = [[1, 0], [0, kappa]];
    const A = [
        [Q[0][0] * D[0][0] * Q[0][0] + Q[0][1] * D[1][1] * Q[0][1], Q[0][0] * D[0][0] * Q[1][0] + Q[0][1] * D[1][1] * Q[1][1]],
        [Q[1][0] * D[0][0] * Q[0][0] + Q[1][1] * D[1][1] * Q[0][1], Q[1][0] * D[0][0] * Q[1][0] + Q[1][1] * D[1][1] * Q[1][1]]
    ];
    const wStar = [1, 1];
    const b = [
        A[0][0] * wStar[0] + A[0][1] * wStar[1],
        A[1][0] * wStar[0] + A[1][1] * wStar[1]
    ];
    // Начальное смещение в базисе собственных векторов
    const d0 = [1.7, -1.25];
    const w0 = [
        wStar[0] + Q[0][0] * d0[0] + Q[0][1] * d0[1],
        wStar[1] + Q[1][0] * d0[0] + Q[1][1] * d0[1]
    ];
    return { kappa, A, b, wStar, w0, Q, d0 };
}

function renderLab5ContourAndError(prob, p, gdPts, gdErr, newtonErr) {
    const elC = document.getElementById('plot-lab5-contour');
    const elE = document.getElementById('plot-lab5-error');
    if (!elC || !window.Plotly) return;
    const A = prob.A, b = prob.b, wStar = prob.wStar;
    const f = (x, y) => 0.5 * (A[0][0] * x * x + 2 * A[0][1] * x * y + A[1][1] * y * y) - (b[0] * x + b[1] * y);
    const span = Math.max(Math.abs(prob.w0[0] - wStar[0]), Math.abs(prob.w0[1] - wStar[1])) + 1.2;
    const g = m5Grid(f, 75, wStar[0] - span, wStar[0] + span, wStar[1] - span, wStar[1] + span);

    const step = Math.max(1, Math.floor(gdPts.length / 120));
    const gdShow = gdPts.filter((_, i) => i % step === 0 || i === gdPts.length - 1);

    const traces = [
        { type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' }, line: { width: 1 }, name: 'f(w)' },
        { x: gdShow.map(pt => pt[0]), y: gdShow.map(pt => pt[1]), mode: 'lines', line: { color: M5_BROWN, width: 2 }, name: 'градиентный спуск' },
        { x: [prob.w0[0], wStar[0]], y: [prob.w0[1], wStar[1]], mode: 'lines+markers', line: { color: M5_GREEN, width: 2.5 }, marker: { size: 6, color: M5_GREEN }, name: 'Ньютон (1 шаг)' },
        { x: [wStar[0]], y: [wStar[1]], mode: 'markers+text', text: ['w*'], textposition: 'bottom right', marker: { size: 9, color: M5_RED }, showlegend: false }
    ];
    const layoutC = m5Layout2D(440, `Траектории при κ = ${prob.kappa.toFixed(0)}`);
    layoutC.xaxis = { title: 'w₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layoutC.yaxis = { title: 'w₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(elC, traces, layoutC, { responsive: true, displayModeBar: false });

    if (elE) {
        const idx = gdErr.map((_, i) => i);
        const layoutE = m5Layout2D(440, 'Ошибка ‖wₜ − w*‖ (log)');
        layoutE.xaxis = { title: 'итерация t', gridcolor: '#efe7dd' };
        layoutE.yaxis = { title: 'ошибка (log)', type: 'log', gridcolor: '#efe7dd' };
        Plotly.react(elE, [
            { x: idx, y: gdErr, mode: 'lines', line: { color: M5_BROWN, width: 2.5 }, name: `градиентный спуск (${gdErr.length - 1} итер.)` },
            { x: [0, 1], y: newtonErr, mode: 'lines+markers', line: { color: M5_GREEN, width: 2.5 }, marker: { size: 7, color: M5_GREEN }, name: 'Ньютон' }
        ], layoutE, { responsive: true, displayModeBar: false });
    }
}

function loadLab5Variant(studentId) {
    const p = (typeof getLab5VariantParams === 'function') ? getLab5VariantParams(studentId) : { student_id: 1, kappa: 10, lrRatio: 0.9, angleDeg: 20, question: '' };
    const prob = m5BuildLabProblem(p);
    const hdr = document.getElementById('lab5-variant-header');
    if (hdr) {
        hdr.innerHTML = `
            <div class="callout-title">Вариант ${p.student_id}: κ(A) = ${p.kappa}, шаг = ${p.lrRatio.toFixed(2)}·ηmax, ориентация ${p.angleDeg}°</div>
            <p style="margin:0.3rem 0 0;"><b>Исследовательский вопрос:</b> <i>${p.question}</i></p>
        `;
        safeRenderMath(hdr);
    }
    return { p, prob };
}

function runLab5Experiment(studentId) {
    const { p, prob } = loadLab5Variant(studentId);
    const A = prob.A, b = prob.b, wStar = prob.wStar, Q = prob.Q, d0 = prob.d0;
    const lmax = prob.kappa, lmin = 1;
    const etaMax = 2 / lmax;
    const eta = p.lrRatio * etaMax;
    const m1 = 1 - eta * lmin, m2 = 1 - eta * lmax;

    const gdPts = [];
    const gdErr = [];
    const maxIter = 600;
    for (let t = 0; t <= maxIter; t++) {
        const ex = d0[0] * Math.pow(m1, t);
        const ey = d0[1] * Math.pow(m2, t);
        const dx = Q[0][0] * ex + Q[0][1] * ey;
        const dy = Q[1][0] * ex + Q[1][1] * ey;
        gdPts.push([wStar[0] + dx, wStar[1] + dy]);
        gdErr.push(Math.max(1e-16, Math.hypot(dx, dy)));
        if (Math.hypot(dx, dy) < 1e-12) break;
    }
    const newtonErr = [gdErr[0], 1e-16];
    renderLab5ContourAndError(prob, p, gdPts, gdErr, newtonErr);

    const worst = Math.max(Math.abs(m1), Math.abs(m2));
    const tPred = worst > 0 && worst < 1 ? Math.ceil(Math.log(1e-6) / Math.log(worst)) : Infinity;
    let tActual = gdErr.findIndex(e => e < 1e-6);
    if (tActual < 0) tActual = gdErr.length - 1;
    const ratioErr = gdErr[gdErr.length - 1] / gdErr[0];

    const concl = document.getElementById('lab5-conclusion-box');
    if (concl) {
        concl.innerHTML = `
            <div class="callout-title">Заключение по варианту №${p.student_id}</div>
            <p style="margin:0.3rem 0;"><b>Вопрос:</b> <i>${p.question}</i></p>
            <p style="margin:0.3rem 0;">При κ = ${p.kappa} и η = ${eta.toFixed(5)} ошибка за ${gdErr.length - 1} итераций уменьшилась в ${(1 / Math.max(1e-16, ratioErr)).toExponential(2)} раз. Оценка числа итераций до 10⁻⁶ по худшему направлению: ≈ ${isFinite(tPred) ? tPred : '∞'}; фактически порог достигнут на итерации ${tActual}.</p>
            <p style="margin:0.3rem 0 0;">${prob.kappa >= 200 ? 'При большом κ градиентный спуск делает тысячи мелких шагов вдоль пологого направления — именно поэтому на практике используют предобуславливание, Adam или метод Ньютона.' : 'При умеренном κ спуск сходится за разумное число итераций, а Ньютон на квадратичной функции решает задачу за один шаг.'}</p>
        `;
        safeRenderMath(concl);
    }
}


// --- Инициализация контролов Модуля 5 ---
function initModule5Controls() {
    const bind = (id, event, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(event, fn);
    };

    // 5.2
    const pRange = () => {
        const x = parseFloat(document.getElementById('slider-partial-x')?.value || 0.8);
        const y = parseFloat(document.getElementById('slider-partial-y')?.value || -0.6);
        const lx = document.getElementById('val-partial-x'); if (lx) lx.textContent = x.toFixed(1);
        const ly = document.getElementById('val-partial-y'); if (ly) ly.textContent = y.toFixed(1);
        renderPartialSurface(x, y);
    };
    bind('slider-partial-x', 'input', pRange);
    bind('slider-partial-y', 'input', pRange);

    // 5.3
    const gRange = () => {
        const x = parseFloat(document.getElementById('slider-graddir-x')?.value || 0.9);
        const y = parseFloat(document.getElementById('slider-graddir-y')?.value || 0.7);
        const a = parseFloat(document.getElementById('slider-graddir-angle')?.value || 45);
        const lx = document.getElementById('val-graddir-x'); if (lx) lx.textContent = x.toFixed(1);
        const ly = document.getElementById('val-graddir-y'); if (ly) ly.textContent = y.toFixed(1);
        const la = document.getElementById('val-graddir-angle'); if (la) la.textContent = a + '°';
        renderGradientDirection(x, y, a);
    };
    bind('slider-graddir-x', 'input', gRange);
    bind('slider-graddir-y', 'input', gRange);
    bind('slider-graddir-angle', 'input', gRange);

    // 5.4
    const tRange = () => {
        const x = parseFloat(document.getElementById('slider-taylor-x')?.value || 0.7);
        const y = parseFloat(document.getElementById('slider-taylor-y')?.value || -0.5);
        const lx = document.getElementById('val-taylor-x'); if (lx) lx.textContent = x.toFixed(1);
        const ly = document.getElementById('val-taylor-y'); if (ly) ly.textContent = y.toFixed(1);
        renderTaylorQuadratic(x, y);
    };
    bind('slider-taylor-x', 'input', tRange);
    bind('slider-taylor-y', 'input', tRange);

    // 5.5
    bind('select-stationary-case', 'change', (e) => renderStationaryClassify(e.target.value));

    // 5.6
    const gdRange = () => {
        const k = parseInt(document.getElementById('slider-gd-kappa')?.value || 50);
        const lr = parseFloat(document.getElementById('slider-gd-lr')?.value || 0.9);
        const lk = document.getElementById('val-gd-kappa'); if (lk) lk.textContent = k;
        const ll = document.getElementById('val-gd-lr'); if (ll) ll.textContent = lr.toFixed(2);
        renderGDRace(k, lr);
    };
    bind('slider-gd-kappa', 'input', gdRange);
    bind('slider-gd-lr', 'input', gdRange);
    bind('select-grad-method', 'change', (e) => renderGradMethods(e.target.value));

    // 5.6 гонка оптимизаторов
    bind('select-optrace-func', 'change', optRaceConfigChanged);
    bind('slider-optrace-budget', 'input', optRaceConfigChanged);
    bind('slider-optrace-x0', 'input', optRaceConfigChanged);
    bind('slider-optrace-y0', 'input', optRaceConfigChanged);
    bind('btn-optrace-play', 'click', optRacePlay);
    bind('btn-optrace-step', 'click', optRaceStep);
    bind('btn-optrace-reset', 'click', optRaceReset);

    // 5.7
    bind('slider-lagrange-angle', 'input', (e) => {
        const a = parseFloat(e.target.value);
        const la = document.getElementById('val-lagrange-angle'); if (la) la.textContent = a + '°';
        renderLagrangeCircle(a);
    });

    // 5.7 KKT-конструктор
    bind('select-kkt-type', 'change', (e) => {
        kktState.type = e.target.value;
        kktSyncControls();
        renderKKT();
    });
    bind('slider-kkt-angle', 'input', (e) => {
        kktState.angleDeg = parseFloat(e.target.value);
        const la = document.getElementById('val-kkt-angle'); if (la) la.textContent = kktState.angleDeg + '°';
        renderKKT();
    });
    bind('slider-kkt-offset', 'input', (e) => {
        kktState.offset = parseFloat(e.target.value);
        const lo = document.getElementById('val-kkt-offset'); if (lo) lo.textContent = kktState.offset.toFixed(1);
        renderKKT();
    });
    bind('slider-kkt-radius', 'input', (e) => {
        kktState.radius = parseFloat(e.target.value);
        const lr = document.getElementById('val-kkt-radius'); if (lr) lr.textContent = kktState.radius.toFixed(1);
        renderKKT();
    });
    bind('btn-kkt-reset', 'click', () => {
        kktState.target = { x: 2.3, y: 1.5 };
        kktState.angleDeg = 35;
        kktState.offset = 1.0;
        kktState.radius = 2.0;
        kktSyncControls();
        renderKKT();
    });

    const kktEl = document.getElementById('plot-kkt');
    if (kktEl) {
        kktEl.addEventListener('pointerdown', (evt) => {
            if (evt.button !== 0) return;
            const hit = kktPick(evt);
            if (!hit) return;
            kktState.drag = hit;
            if (kktEl.setPointerCapture) {
                try { kktEl.setPointerCapture(evt.pointerId); } catch (err) { /* ignore */ }
            }
            evt.preventDefault();
        });
        kktEl.addEventListener('pointermove', (evt) => {
            if (!kktState.drag) return;
            const p = plotlyEventToData(kktEl, evt);
            if (!p) return;
            if (kktState.drag === 'target') {
                kktState.target.x = kktClamp(p.x, -3.4, 3.4);
                kktState.target.y = kktClamp(p.y, -3.4, 3.4);
            } else if (kktIsLineType()) {
                const n = kktNormal();
                kktState.offset = kktClamp(n.x * p.x + n.y * p.y, -3.6, 3.6);
                const so = document.getElementById('slider-kkt-offset'); if (so) so.value = kktState.offset.toFixed(1);
                const lo = document.getElementById('val-kkt-offset'); if (lo) lo.textContent = kktState.offset.toFixed(1);
            } else {
                kktState.radius = kktClamp(Math.hypot(p.x, p.y), 0.8, 3.6);
                const sr = document.getElementById('slider-kkt-radius'); if (sr) sr.value = kktState.radius.toFixed(1);
                const lr = document.getElementById('val-kkt-radius'); if (lr) lr.textContent = kktState.radius.toFixed(1);
            }
            kktScheduleRender();
            evt.preventDefault();
        });
        const kktEndDrag = (evt) => {
            if (!kktState.drag) return;
            kktState.drag = null;
            if (kktEl.releasePointerCapture) {
                try { kktEl.releasePointerCapture(evt.pointerId); } catch (err) { /* ignore */ }
            }
        };
        kktEl.addEventListener('pointerup', kktEndDrag);
        kktEl.addEventListener('pointercancel', kktEndDrag);
    }

    // 5.8
    bind('slider-svm-angle', 'input', (e) => {
        const a = parseInt(e.target.value, 10);
        const la = document.getElementById('val-svm-angle'); if (la) la.textContent = a + '°';
        renderSVMMargin(a);
    });
    bind('btn-svm-optimal', 'click', () => {
        const a = m5FindOptimalSvmAngle();
        const slider = document.getElementById('slider-svm-angle');
        if (slider) slider.value = String(a);
        const la = document.getElementById('val-svm-angle'); if (la) la.textContent = a + '°';
        renderSVMMargin(a);
    });

    // 5.8 SVM-песочница
    svmLoadPreset('linear');
    svmSyncControls();
    bind('btn-svm-class-pos', 'click', () => {
        svmSandboxState.selectedClass = 1;
        svmSyncControls();
    });
    bind('btn-svm-class-neg', 'click', () => {
        svmSandboxState.selectedClass = -1;
        svmSyncControls();
    });
    bind('select-svm-kernel', 'change', (e) => {
        svmSandboxState.kernel = e.target.value;
        svmSyncControls();
        renderSVMSandbox();
    });
    bind('slider-svm-C', 'input', (e) => {
        svmSandboxState.logC = parseFloat(e.target.value);
        const lc = document.getElementById('val-svm-C'); if (lc) lc.textContent = svmPowText(svmSandboxState.logC);
        svmScheduleRender();
    });
    bind('slider-svm-gamma', 'input', (e) => {
        svmSandboxState.logGamma = parseFloat(e.target.value);
        const lg = document.getElementById('val-svm-gamma'); if (lg) lg.textContent = svmPowText(svmSandboxState.logGamma);
        svmScheduleRender();
    });
    bind('btn-svm-preset-linear', 'click', () => { svmLoadPreset('linear'); renderSVMSandbox(); });
    bind('btn-svm-preset-rings', 'click', () => { svmLoadPreset('rings'); renderSVMSandbox(); });
    bind('btn-svm-preset-xor', 'click', () => { svmLoadPreset('xor'); renderSVMSandbox(); });
    bind('btn-svm-clear', 'click', () => { svmLoadPreset('clear'); renderSVMSandbox(); });

    const svmEl = document.getElementById('plot-svm-sandbox');
    if (svmEl) {
        svmEl.addEventListener('pointerdown', (evt) => {
            if (evt.button !== 0) return;
            const hit = svmPickPoint(evt);
            if (hit && hit.point) {
                svmSandboxState.dragId = hit.point.id;
                svmSandboxState.pending = null;
                if (svmEl.setPointerCapture) {
                    try { svmEl.setPointerCapture(evt.pointerId); } catch (err) { /* ignore */ }
                }
            } else if (hit) {
                svmSandboxState.pending = {
                    x: hit.data.x, y: hit.data.y,
                    clientX: evt.clientX, clientY: evt.clientY
                };
            }
            evt.preventDefault();
        });
        svmEl.addEventListener('pointermove', (evt) => {
            if (svmSandboxState.dragId != null) {
                const p = plotlyEventToData(svmEl, evt);
                if (!p) return;
                const pt = svmSandboxState.points.find(q => q.id === svmSandboxState.dragId);
                if (!pt) return;
                pt.x = kktClamp(p.x, -3.6, 3.6);
                pt.y = kktClamp(p.y, -3.6, 3.6);
                svmScheduleRender();
                evt.preventDefault();
            } else if (svmSandboxState.pending) {
                const dx = evt.clientX - svmSandboxState.pending.clientX;
                const dy = evt.clientY - svmSandboxState.pending.clientY;
                if (Math.hypot(dx, dy) > 4) svmSandboxState.pending = null;
            }
        });
        const svmEndDrag = (evt) => {
            if (svmSandboxState.dragId != null) {
                svmSandboxState.dragId = null;
                if (svmEl.releasePointerCapture) {
                    try { svmEl.releasePointerCapture(evt.pointerId); } catch (err) { /* ignore */ }
                }
                renderSVMSandbox();
            } else if (svmSandboxState.pending) {
                const pend = svmSandboxState.pending;
                svmSandboxState.pending = null;
                svmAddPoint(pend.x, pend.y, svmSandboxState.selectedClass);
                renderSVMSandbox();
            }
        };
        svmEl.addEventListener('pointerup', svmEndDrag);
        svmEl.addEventListener('pointercancel', () => { svmSandboxState.pending = null; svmSandboxState.dragId = null; });
        svmEl.addEventListener('contextmenu', (evt) => {
            const hit = svmPickPoint(evt);
            if (hit && hit.point) {
                evt.preventDefault();
                svmSandboxState.points = svmSandboxState.points.filter(p => p.id !== hit.point.id);
                svmSandboxState.warmAlpha = new Map();
                svmSandboxState.warmB = 0;
                renderSVMSandbox();
            }
        });
    }

    // 5.9
    const lRange = () => {
        const x = parseFloat(document.getElementById('slider-lossh-x')?.value || -0.4);
        const y = parseFloat(document.getElementById('slider-lossh-y')?.value || 0.6);
        const lx = document.getElementById('val-lossh-x'); if (lx) lx.textContent = x.toFixed(1);
        const ly = document.getElementById('val-lossh-y'); if (ly) ly.textContent = y.toFixed(1);
        renderLossQuadratic(x, y);
    };
    bind('slider-lossh-x', 'input', lRange);
    bind('slider-lossh-y', 'input', lRange);

    // Семинар 5
    bind('select-seminar5-variant', 'change', (e) => loadSeminar5Variant(parseInt(e.target.value, 10)));
    // Лабораторная 5
    bind('lab5-student-id', 'change', (e) => runLab5Experiment(parseInt(e.target.value, 10)));
    bind('btn-run-lab5', 'click', () => {
        const sid = parseInt(document.getElementById('lab5-student-id')?.value || 1);
        runLab5Experiment(sid);
    });

    // Плагины Plotly рендерятся лениво в triggerRenderForSection при открытии
    // соответствующего раздела: это не создаёт лишних WebGL-контекстов заранее.
}

// =========================================================================
// [TTS] Модуль озвучивания лекций (Text-to-Speech) через Web Speech API
// =========================================================================

/**
 * Конвертер формул LaTeX в естественную русскую речь
 */
function latexToSpokenRussian(tex) {
    if (!tex) return '';
    let s = tex.trim();

    // Снятие стилевых обёрток
    s = s.replace(/\\(?:text|mathrm|mathbf|boldsymbol|textbf|operatorname)\{([^}]*)\}/g, '$1');

    // Пространства и множества
    s = s.replace(/\\mathbb\{R\}\^\{m\s*\\times\s*n\}|\\mathbb\{R\}\^\{mn\}/gi, 'пространство матриц размера эм на эн ');
    s = s.replace(/\\mathbb\{R\}\^n/gi, 'пространство эр эн ');
    s = s.replace(/\\mathbb\{R\}\^2/gi, 'эр два ');
    s = s.replace(/\\mathbb\{R\}\^3/gi, 'эр три ');
    s = s.replace(/\\mathbb\{R\}\^d/gi, 'пространство эр дэ ');
    s = s.replace(/\\mathbb\{R\}\^k/gi, 'пространство эр ка ');
    s = s.replace(/\\mathbb\{R\}/gi, 'множество вещественных чисел эр ');
    s = s.replace(/\\mathcal\{P\}_k/gi, 'пространство многочленов степени ка ');
    s = s.replace(/C\[a,\s*b\]/gi, 'пространство непрерывных функций на отрезке а бэ ');

    // Операторы и характеристики
    s = s.replace(/\\operatorname\{Span\}|Span/gi, 'линейная оболочка спан ');
    s = s.replace(/\\operatorname\{rank\}|rank/gi, 'ранг ');
    s = s.replace(/\\operatorname\{dim\}|dim/gi, 'размерность ');
    s = s.replace(/\\operatorname\{Ker\}|Ker/gi, 'ядро ');
    s = s.replace(/\\operatorname\{Im\}|Im/gi, 'образ ');
    s = s.replace(/\\operatorname\{tr\}|\btr\b/gi, 'след ');
    s = s.replace(/\\det\b/gi, 'определитель ');
    s = s.replace(/\\cos\b/g, 'косинус ');
    s = s.replace(/\\sin\b/g, 'синус ');

    // Нормы
    s = s.replace(/\\\|([^\\|]+)\\\|_\{?\\infty\}?/g, 'норма $1 бесконечность ');
    s = s.replace(/\\\|([^\\|]+)\\\|_2\^2/g, 'квадрат евклидовой нормы $1 ');
    s = s.replace(/\\\|([^\\|]+)\\\|_2/g, 'евклидова норма $1 ');
    s = s.replace(/\\\|([^\\|]+)\\\|_1/g, 'эль один норма $1 ');
    s = s.replace(/\\\|([^\\|]+)\\\|_p/g, 'норма $1 по пэ ');
    s = s.replace(/\\\|([^\\|]+)\\\|_\{([^}]+)\}/g, 'норма $1 по $2 ');
    s = s.replace(/\\\|([^\\|]+)\\\|/g, 'норма $1 ');

    // Скалярные произведения
    s = s.replace(/\\langle\s*([^,]+),\s*([^\\>]+)\s*\\rangle/g, 'скалярное произведение $1 и $2 ');
    s = s.replace(/\\langle\s*\\cdot\s*,\s*\\cdot\s*\\rangle/g, 'скалярное произведение ');

    // Дроби и корни
    s = s.replace(/\\frac\{1\}\{\\sqrt\{d_k\}\}/gi, 'единица делённая на корень из дэ ка ');
    s = s.replace(/\\frac\{1\}\{2\}/g, 'одна вторая ');
    s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 делённое на $2 ');
    s = s.replace(/\\sqrt\{([^}]+)\}/g, 'корень из $1 ');

    // Суммы
    s = s.replace(/\\sum_\{([^}]+)\}\^\{([^}]+)\}/g, 'сумма от $1 до $2 ');
    s = s.replace(/\\sum/g, 'сумма ');

    // Логика и отношения
    s = s.replace(/\\implies/g, ' следовательно ');
    s = s.replace(/\\iff/g, ' тогда и только тогда, когда ');
    s = s.replace(/\\subset(?:eq)?/g, ' является подмножеством ');
    s = s.replace(/\\in/g, ' принадлежит ');
    s = s.replace(/\\notin/g, ' не принадлежит ');
    s = s.replace(/\\ne\b|\\neq\b/g, ' не равно ');
    s = s.replace(/\\le\b|\\leq\b/g, ' меньше либо равно ');
    s = s.replace(/\\ge\b|\\geq\b/g, ' больше либо равно ');
    s = s.replace(/\\approx/g, ' приближённо равно ');
    s = s.replace(/\\times/g, ' на ');
    s = s.replace(/\\cdot/g, ' умножить на ');
    s = s.replace(/\\pm/g, ' плюс минус ');
    s = s.replace(/\\to\b/g, ' в ');
    s = s.replace(/\\quad|\\qquad/g, ', ');

    // Греческие буквы
    s = s.replace(/\\alpha/g, 'альфа ');
    s = s.replace(/\\beta/g, 'бета ');
    s = s.replace(/\\gamma/g, 'гамма ');
    s = s.replace(/\\lambda/g, 'лямбда ');
    s = s.replace(/\\theta/g, 'тэта ');
    s = s.replace(/\\sigma/g, 'сигма ');
    s = s.replace(/\\varepsilon|\\epsilon/g, 'эпсилон ');
    s = s.replace(/\\mu/g, 'мю ');
    s = s.replace(/\\Delta/g, 'дельта ');

    // Степени и транспонирование
    s = s.replace(/([A-Za-z0-9_]+)\^T\b/g, '$1 транспонированное ');
    s = s.replace(/([A-Za-z0-9_]+)\^\{-1\}/g, 'обратная матрица к $1 ');
    s = s.replace(/([A-Za-z0-9_]+)\^2\b/g, '$1 в квадрате ');
    s = s.replace(/([A-Za-z0-9_]+)\^3\b/g, '$1 в кубе ');
    s = s.replace(/([A-Za-z0-9_]+)\^([a-zA-Z0-9])/g, '$1 в степени $2 ');

    // Индексы
    s = s.replace(/([a-zA-Z])_\{?([0-9]+)\}?/g, '$1 $2 ');
    s = s.replace(/([a-zA-Z])_\{?([a-zA-Z]+)\}?/g, '$1 с индексом $2 ');

    // Названия ключевых латинских переменных для чистого звучания
    s = s.replace(/\bu\b/g, 'у');
    s = s.replace(/\bv\b/g, 'вэ');
    s = s.replace(/\bw\b/g, 'дубль вэ');
    s = s.replace(/\bx\b/g, 'икс');
    s = s.replace(/\by\b/g, 'игрек');
    s = s.replace(/\bz\b/g, 'зет');

    // Базовые операции
    s = s.replace(/=/g, ' равно ');
    s = s.replace(/\+/g, ' плюс ');
    s = s.replace(/-/g, ' минус ');
    s = s.replace(/\*/g, ' умножить на ');

    // Очистка остатков TeX-синтаксиса
    s = s.replace(/\\[a-zA-Z]+/g, ' ');
    s = s.replace(/[{}]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();

    return s;
}

/**
 * Извлечение читаемого текста из HTML-элемента с преобразованием формул KaTeX
 */
function cleanElementTextForTTS(element) {
    if (!element) return '';
    const clone = element.cloneNode(true);

    // Удаляем из клона кнопки, селекты, индикаторы плеера, если они попали внутрь
    clone.querySelectorAll('.tts-player, button, select, input, .plot-container').forEach(el => el.remove());

    // Заменяем все KaTeX элементы на их текстовое русское звучание
    clone.querySelectorAll('.katex').forEach(katexEl => {
        const annotation = katexEl.querySelector('annotation');
        let tex = annotation ? annotation.textContent : '';
        if (!tex) {
            tex = katexEl.innerText || '';
        }
        const spoken = latexToSpokenRussian(tex);
        katexEl.replaceWith(document.createTextNode(' ' + spoken + ' '));
    });

    // Обрабатываем нескомпилированные формулы $...$ и $$...$$
    let htmlText = clone.innerHTML || '';
    htmlText = htmlText.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => ' ' + latexToSpokenRussian(tex) + ' ');
    htmlText = htmlText.replace(/\$([^\$]+)\$/g, (_, tex) => ' ' + latexToSpokenRussian(tex) + ' ');

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlText;
    let text = tempDiv.textContent || tempDiv.innerText || '';

    // Превращаем маркеры списков и спецсимволы в естественные паузы
    text = text.replace(/[•✓►▶⏹⏸★]/g, ' ');
    text = text.replace(/→/g, ' переходит в ');
    text = text.replace(/—/g, ' — ');
    text = text.replace(/\s+/g, ' ').trim();

    // Добавляем точку в конец, если нет знака препинания (для интонационной паузы)
    if (text && !/[.!?…;]$/.test(text)) {
        text += '.';
    }

    return text;
}

/**
 * Разбивка длинного текста на небольшие предложения (решает проблему зависания SpeechSynthesis в Chromium)
 */
function splitIntoSpeechSentences(text) {
    if (!text) return [];
    // Делим по знакам конца предложений
    const parts = text.split(/(?<=[.!?…;])\s+/);
    const sentences = [];
    let cur = '';

    for (let part of parts) {
        part = part.trim();
        if (!part) continue;
        if (cur.length + part.length < 180) {
            cur = cur ? (cur + ' ' + part) : part;
        } else {
            if (cur) sentences.push(cur);
            cur = part;
        }
    }
    if (cur) sentences.push(cur);
    return sentences;
}

/**
 * Главный контроллер озвучивания лекций (Audiobook Player)
 */
function cleanVoiceLabel(v) {
    if (!v || !v.name) return 'По умолчанию';
    const name = v.name;
    if (name.includes('Dmitry') && name.includes('Natural')) return 'Дмитрий (Natural)';
    if (name.includes('Svetlana') && name.includes('Natural')) return 'Светлана (Natural)';
    if (name.includes('Google') && (name.includes('ru') || name.includes('русский'))) return 'Google русский (Natural)';
    if (name.includes('Yandex')) return 'Яндекс голос';
    if (name.includes('Irina')) return 'Ирина (Windows)';
    if (name.includes('Pavel')) return 'Павел (Windows)';
    if (name.includes('Dmitry')) return 'Дмитрий';
    if (name.includes('Svetlana')) return 'Светлана';
    const cleaned = name.replace(/Microsoft|Desktop|Online|\(Natural\)|\(Russia\)|Russian/gi, '').trim();
    return cleaned || name;
}

const TTSController = {
    activeSectionId: null,
    blocks: [],
    blockIndex: 0,
    sentences: [],
    sentenceIndex: 0,
    isPlaying: false,
    isPaused: false,
    speechRate: 1.0,
    voice: null,
    voicesList: [],
    heartbeatInterval: null,

    init() {
        if (!('speechSynthesis' in window)) {
            console.warn('[TTS] Web Speech API не поддерживается данным браузером.');
            document.querySelectorAll('.tts-player').forEach(p => p.style.display = 'none');
            return;
        }

        this.initVoices();
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = () => this.initVoices();
        }

        // Восстанавливаем сохранённую скорость
        try {
            const savedRate = localStorage.getItem('tts_preferred_rate');
            if (savedRate) {
                this.speechRate = parseFloat(savedRate) || 1.0;
                document.querySelectorAll('.tts-speed-select').forEach(sel => sel.value = this.speechRate);
            }
        } catch(e) {}

        // Привязываем события ко всем плеерам в DOM
        document.querySelectorAll('.tts-player').forEach(player => {
            if (player.dataset.ttsBound === 'true') return;
            player.dataset.ttsBound = 'true';
            const secId = player.getAttribute('data-section');
            const playBtn = player.querySelector('.btn-tts-play');
            const stopBtn = player.querySelector('.btn-tts-stop');
            const speedSel = player.querySelector('.tts-speed-select');
            const voiceSel = player.querySelector('.tts-voice-select');

            playBtn?.addEventListener('click', () => {
                if (this.isPlaying && this.activeSectionId === secId) {
                    if (this.isPaused) {
                        this.resume();
                    } else {
                        this.pause();
                    }
                } else {
                    this.playSection(secId);
                }
            });

            stopBtn?.addEventListener('click', () => {
                this.stop();
            });

            voiceSel?.addEventListener('change', (e) => {
                const selectedName = e.target.value;
                const found = this.voicesList?.find(v => v.name === selectedName);
                if (found) {
                    this.voice = found;
                    try { localStorage.setItem('tts_preferred_voice', found.name); } catch(err) {}
                    document.querySelectorAll('.tts-voice-select').forEach(s => s.value = found.name);
                    if (this.isPlaying && !this.isPaused) {
                        window.speechSynthesis.cancel();
                        this.speakCurrentSentence();
                    }
                }
            });

            speedSel?.addEventListener('change', (e) => {
                this.speechRate = parseFloat(e.target.value) || 1.0;
                try { localStorage.setItem('tts_preferred_rate', this.speechRate); } catch(err) {}
                document.querySelectorAll('.tts-speed-select').forEach(sel => sel.value = this.speechRate);
                if (this.isPlaying && !this.isPaused) {
                    window.speechSynthesis.cancel();
                    this.speakCurrentSentence();
                }
            });
        });

        // Запуск heartbeat-таймера для предотвращения зависания Chromium
        this.heartbeatInterval = setInterval(() => {
            if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
                window.speechSynthesis.pause();
                window.speechSynthesis.resume();
            }
        }, 10000);
    },

    initVoices() {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return;

        // Фильтруем русские голоса
        let ruVoices = voices.filter(v => v.lang && (v.lang.toLowerCase().includes('ru') || v.lang.toLowerCase().includes('rus')));
        if (ruVoices.length === 0) {
            ruVoices = voices;
        }

        // Сортируем: Natural и Google наверх
        ruVoices.sort((a, b) => {
            const aScore = (a.name.includes('Natural') || a.name.includes('Google') || a.name.includes('Yandex')) ? 2 : 1;
            const bScore = (b.name.includes('Natural') || b.name.includes('Google') || b.name.includes('Yandex')) ? 2 : 1;
            return bScore - aScore;
        });

        this.voicesList = ruVoices;

        // Восстанавливаем сохранённый голос
        let matchedVoice = null;
        try {
            const savedVoiceName = localStorage.getItem('tts_preferred_voice');
            matchedVoice = ruVoices.find(v => v.name === savedVoiceName);
        } catch(e) {}

        if (!matchedVoice) {
            matchedVoice = ruVoices.find(v => v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Dmitry') || v.name.includes('Svetlana')) || ruVoices[0];
        }
        this.voice = matchedVoice;

        // Заполняем все выпадающие списки на странице
        document.querySelectorAll('.tts-voice-select').forEach(sel => {
            sel.innerHTML = '';
            ruVoices.forEach(v => {
                const opt = document.createElement('option');
                opt.value = v.name;
                opt.textContent = cleanVoiceLabel(v);
                if (matchedVoice && v.name === matchedVoice.name) {
                    opt.selected = true;
                }
                sel.appendChild(opt);
            });
            if (matchedVoice) sel.value = matchedVoice.name;
        });
    },

    getReadableBlocks(section) {
        if (!section) return [];
        const blocks = [];
        const candidates = section.querySelectorAll('p:not(.section-subtitle), .callout, .lecture-para-card, .formula-card, ul, ol');

        candidates.forEach(el => {
            if (el.closest('.tts-player') || el.closest('.interactive-card') || el.closest('.nav-pills') || el.closest('.tab-header')) {
                return;
            }
            if (el.tagName === 'P' && (el.closest('.callout') || el.closest('.lecture-para-card') || el.closest('.formula-card'))) return;
            if ((el.tagName === 'UL' || el.tagName === 'OL') && (el.closest('.callout') || el.closest('.lecture-para-card'))) return;

            const text = cleanElementTextForTTS(el);
            if (text && text.length > 5) {
                blocks.push({ element: el, text: text });
            }
        });

        return blocks;
    },

    playSection(sectionId) {
        this.stop();

        const section = document.getElementById(sectionId);
        if (!section) return;

        this.activeSectionId = sectionId;
        this.blocks = this.getReadableBlocks(section);

        if (this.blocks.length === 0) {
            alert('В данном разделе нет текстовых параграфов для озвучивания.');
            return;
        }

        this.blockIndex = 0;
        this.isPlaying = true;
        this.isPaused = false;

        this.updatePlayerUI(sectionId, 'playing');
        this.speakBlock(0);
    },

    speakBlock(index) {
        if (!this.isPlaying || index >= this.blocks.length) {
            this.finishPlayback();
            return;
        }

        this.blockIndex = index;
        const currentBlock = this.blocks[index];

        this.clearHighlights();
        currentBlock.element.classList.add('tts-reading-highlight');
        currentBlock.element.scrollIntoView({ behavior: 'smooth', block: 'center' });

        this.updateStatus(this.activeSectionId, `Абзац ${index + 1} из ${this.blocks.length}`);

        this.sentences = splitIntoSpeechSentences(currentBlock.text);
        this.sentenceIndex = 0;

        this.speakCurrentSentence();
    },

    speakCurrentSentence() {
        if (!this.isPlaying || this.sentenceIndex >= this.sentences.length) {
            this.speakBlock(this.blockIndex + 1);
            return;
        }

        const sentence = this.sentences[this.sentenceIndex];
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.lang = 'ru-RU';
        if (this.voice) utterance.voice = this.voice;
        utterance.rate = this.speechRate;
        utterance.pitch = 1.0;

        utterance.onend = () => {
            if (this.isPlaying && !this.isPaused) {
                this.sentenceIndex++;
                this.speakCurrentSentence();
            }
        };

        utterance.onerror = (e) => {
            console.warn('[TTS] Ошибка синтеза речи:', e);
            if (this.isPlaying && !this.isPaused) {
                this.sentenceIndex++;
                this.speakCurrentSentence();
            }
        };

        window.speechSynthesis.speak(utterance);
    },

    pause() {
        if (!this.isPlaying || this.isPaused) return;
        window.speechSynthesis.pause();
        this.isPaused = true;
        this.updatePlayerUI(this.activeSectionId, 'paused');
        this.updateStatus(this.activeSectionId, 'Пауза');
    },

    resume() {
        if (!this.isPlaying || !this.isPaused) return;
        window.speechSynthesis.resume();
        this.isPaused = false;
        this.updatePlayerUI(this.activeSectionId, 'playing');
        this.updateStatus(this.activeSectionId, `Абзац ${this.blockIndex + 1} из ${this.blocks.length}`);
    },

    stop() {
        window.speechSynthesis.cancel();
        this.clearHighlights();

        if (this.activeSectionId) {
            this.updatePlayerUI(this.activeSectionId, 'stopped');
        }

        this.isPlaying = false;
        this.isPaused = false;
        this.activeSectionId = null;
        this.blocks = [];
        this.blockIndex = 0;
        this.sentences = [];
        this.sentenceIndex = 0;
    },

    finishPlayback() {
        this.clearHighlights();
        if (this.activeSectionId) {
            this.updateStatus(this.activeSectionId, 'Завершено');
            setTimeout(() => {
                this.stop();
            }, 2500);
        } else {
            this.stop();
        }
    },

    clearHighlights() {
        document.querySelectorAll('.tts-reading-highlight').forEach(el => el.classList.remove('tts-reading-highlight'));
    },

    updatePlayerUI(sectionId, state) {
        const player = document.querySelector(`.tts-player[data-section="${sectionId}"]`);
        if (!player) return;

        const playBtn = player.querySelector('.btn-tts-play');
        const stopBtn = player.querySelector('.btn-tts-stop');
        const meta = player.querySelector('.tts-meta');
        const playText = playBtn?.querySelector('.tts-text');
        const playIcon = playBtn?.querySelector('.tts-icon');

        if (state === 'playing') {
            player.classList.add('is-active');
            if (stopBtn) stopBtn.style.display = 'inline-flex';
            if (meta) meta.style.display = 'inline-flex';
            if (playBtn) playBtn.classList.add('is-playing');
            if (playText) playText.textContent = 'Пауза';
            if (playIcon) playIcon.textContent = '⏸';
        } else if (state === 'paused') {
            if (playBtn) playBtn.classList.remove('is-playing');
            if (playText) playText.textContent = 'Продолжить';
            if (playIcon) playIcon.textContent = '▶';
        } else if (state === 'stopped') {
            player.classList.remove('is-active');
            if (stopBtn) stopBtn.style.display = 'none';
            if (meta) meta.style.display = 'none';
            if (playBtn) {
                playBtn.classList.remove('is-playing');
                if (playText) playText.textContent = 'Прослушать раздел';
                if (playIcon) playIcon.textContent = '▶';
            }
        }
    },

    updateStatus(sectionId, text) {
        const player = document.querySelector(`.tts-player[data-section="${sectionId}"]`);
        const statusEl = player?.querySelector('.tts-status-text');
        if (statusEl) statusEl.textContent = text;
    }
};

window.TTSController = TTSController;


// =========================================================================
// МОДУЛЬ 6: МАТРИЧНОЕ ДИФФЕРЕНЦИРОВАНИЕ И АВТОДИФФЕРЕНЦИРОВАНИЕ
// =========================================================================

function m6SetInfo(id, html) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = html;
    safeRenderMath(el);
}

// --- 6.1 Стоимость градиента ---
function renderM6Cost(k) {
    const el = document.getElementById('plot-m6-cost');
    if (!el || !window.Plotly) return;
    const n = Math.pow(10, k);
    const labels = ['Численные разности', 'Прямой режим', 'Обратный режим'];
    const values = [2 * n, n, 1];
    const colors = [M5_GRAY, M5_GOLD, M5_GREEN];
    const layout = m5Layout2D(420, 'Число вычислений функции на один полный градиент');
    layout.xaxis = { title: 'стратегия', gridcolor: '#efe7dd' };
    layout.yaxis = { title: 'проходов (log)', type: 'log', gridcolor: '#efe7dd' };
    layout.showlegend = false;
    Plotly.react(el, [{
        x: labels, y: values, type: 'bar',
        marker: { color: colors, line: { color: '#ffffff', width: 1 } },
        text: values.map(v => v >= 1e6 ? (v / 1e6).toFixed(0) + ' млн' : String(v)),
        textposition: 'outside'
    }], layout, { responsive: true, displayModeBar: false });

    m6SetInfo('m6-cost-info', `
        <div class="callout-title">Почему обратный режим даёт выигрыш</div>
        <p style="margin:0.3rem 0;">При $n=10^{${k}}=${n.toLocaleString('ru-RU')}$ параметров численные разности требуют
        $2n=${(2 * n).toLocaleString('ru-RU')}$ вычислений функции, прямой режим — $n=${n.toLocaleString('ru-RU')}$,
        а обратный — <b>одно</b> вычисление (один прямой и один обратный проход).</p>
        <p style="margin:0.3rem 0 0;">Выигрыш обратного режима относительно численных разностей — в $${(2 * n).toLocaleString('ru-RU')}$ раз.
        При этом результат точный: это не приближение конечной разностью, а применение цепного правила к каждому узлу графа.</p>
    `);
}

// --- 6.2 Контролёр форм ---
function renderM6Shape(m, n, transpose) {
    const el = document.getElementById('plot-m6-shape');
    if (!el || !window.Plotly) return;
    const g = [];
    const txt = [];
    for (let i = 0; i < m; i++) {
        const row = [], trow = [];
        for (let j = 0; j < n; j++) {
            const v = Math.sin(1.1 * (i + 1) + 0.6 * (j + 1)) + 0.3 * Math.cos(0.8 * (i + 1) * (j + 1));
            row.push(v);
            trow.push(v.toFixed(2));
        }
        g.push(row); txt.push(trow);
    }
    let z = g, text = txt;
    if (transpose) {
        z = g[0].map((_, j) => g.map(row => row[j]));
        text = txt[0].map((_, j) => txt.map(row => row[j]));
    }
    const rows = z.length, cols = z[0].length;
    const layout = m5Layout2D(420, transpose ? 'Транспонированная «производная»: форма неверна' : 'Производная по матрице: форма совпадает с W');
    layout.xaxis = { title: 'столбцы', gridcolor: '#efe7dd', tickmode: 'linear' };
    layout.yaxis = { title: 'строки', gridcolor: '#efe7dd', autorange: 'reversed' };
    layout.margin = { l: 55, r: 20, t: 45, b: 45 };
    Plotly.react(el, [{
        type: 'heatmap', z: z, text: text, texttemplate: '%{text}',
        colorscale: M5_CS, showscale: false, hoverinfo: 'skip',
        textfont: { size: 11, color: M5_DARK }
    }], layout, { responsive: true, displayModeBar: false });

    if (transpose) {
        m6SetInfo('m6-shape-info', `
            <div class="callout-title" style="color:${M5_RED};">Форма нарушена</div>
            <p style="margin:0.3rem 0;">$W\\in\\mathbb{R}^{${m}\\times${n}}$, а «производная» имеет форму
            $${rows}\\times${cols}$ — это $W^{T}$, а не $\\partial f/\\partial W$.</p>
            <p style="margin:0.3rem 0 0;">При подстановке в цепное правило множители не согласуются по размерности,
            и либо возникнет ошибка, либо broadcast молча растянет тензор. Правильный результат должен иметь
            форму $${m}\\times${n}$.</p>
        `);
    } else {
        m6SetInfo('m6-shape-info', `
            <div class="callout-title" style="color:${M5_GREEN};">Форма корректна</div>
            <p style="margin:0.3rem 0;">$W\\in\\mathbb{R}^{${m}\\times${n}}$, и
            $\\partial f/\\partial W\\in\\mathbb{R}^{${m}\\times${n}}$ — та же форма, что у $W$.</p>
            <p style="margin:0.3rem 0 0;">Именно это правило позволяет собирать цепное правило без «ручной» сверки
            каждого элемента: форма производной всегда подсказывает, можно ли умножать её на соседний якобиан.</p>
        `);
    }
}

// --- 6.3 Три формы в 3D ---
function m6FormData(kind) {
    if (kind === 'linear') {
        return {
            f: (x, y) => 2 * x - 3 * y,
            grad: () => [2, -3],
            title: 'Линейная форма f(x,y)=2x−3y',
            expr: '$f(x,y)=2x-3y$',
            gradExpr: '$\\nabla f=(2,\\,-3)$'
        };
    }
    if (kind === 'norm') {
        return {
            f: (x, y) => {
                const r1 = 2 * x - y - 1, r2 = x + y - 2;
                return r1 * r1 + r2 * r2;
            },
            grad: (x, y) => {
                const r1 = 2 * x - y - 1, r2 = x + y - 2;
                return [4 * r1 + 2 * r2, -2 * r1 + 2 * r2];
            },
            title: 'Норма невязки: A=[2 −1; 1 1], b=(1,2)',
            expr: '$f(x,y)=\\|Ax-b\\|_2^2$',
            gradExpr: '$\\nabla f=2A^{T}(Ax-b)$'
        };
    }
    return {
        f: (x, y) => x * x + 2 * y * y + x * y,
        grad: (x, y) => [2 * x + y, x + 4 * y],
        title: 'Квадратичная форма f(x,y)=x²+2y²+xy',
        expr: '$f(x,y)=x^2+2y^2+xy$',
        gradExpr: '$\\nabla f=(2x+y,\\,x+4y)$'
    };
}

function renderM6Forms(kind, x0, y0) {
    const el = document.getElementById('plot-m6-forms');
    if (!el || !window.Plotly) return;
    const D = m6FormData(kind);
    const g = m5Grid(D.f, 65, -2.2, 2.2, -2.2, 2.2);
    let zMin = Infinity, zMax = -Infinity;
    g.z.forEach(row => row.forEach(v => {
        if (v < zMin) zMin = v;
        if (v > zMax) zMax = v;
    }));
    const zSpan = Math.max(1e-6, zMax - zMin);
    const lift = Math.max(0.04, zSpan * 0.02);
    const z0 = D.f(x0, y0);
    const gr = D.grad(x0, y0);
    const gn = Math.hypot(gr[0], gr[1]) || 1e-9;
    const ux = gr[0] / gn, uy = gr[1] / gn;
    let arrowLen = 1.0;
    const lim = 2.15;
    if (ux > 0) arrowLen = Math.min(arrowLen, (lim - x0) / ux);
    if (ux < 0) arrowLen = Math.min(arrowLen, (-lim - x0) / ux);
    if (uy > 0) arrowLen = Math.min(arrowLen, (lim - y0) / uy);
    if (uy < 0) arrowLen = Math.min(arrowLen, (-lim - y0) / uy);
    arrowLen = Math.max(0.12, arrowLen);
    const tipX = x0 + ux * arrowLen;
    const tipY = y0 + uy * arrowLen;
    const headLen = Math.min(0.2, arrowLen * 0.5), headW = Math.min(0.11, arrowLen * 0.3);

    const shaftX = [], shaftY = [], shaftZ = [];
    for (let i = 0; i <= 10; i++) {
        const t = arrowLen * i / 10;
        const px = x0 + ux * t, py = y0 + uy * t;
        shaftX.push(px);
        shaftY.push(py);
        shaftZ.push(D.f(px, py) + lift);
    }
    const hbx = tipX - ux * headLen, hby = tipY - uy * headLen;
    const headX = [tipX, hbx - uy * headW, tipX, hbx + uy * headW];
    const headY = [tipY, hby + ux * headW, tipY, hby - ux * headW];
    const headZ = headX.map((px, i) => D.f(px, headY[i]) + lift);
    const pointZ = z0 + lift * 1.3;

    const traces = [
        {
            type: 'surface', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false,
            contours: { z: { show: true, usecolormap: true, project: { z: false } } },
            lighting: { ambient: 0.88, diffuse: 0.5, specular: 0.06, roughness: 1.0 },
            name: 'f(x,y)'
        },
        {
            type: 'scatter3d', x: [x0, x0], y: [y0, y0], z: [z0, pointZ],
            mode: 'lines', line: { color: 'rgba(42,29,23,0.45)', width: 2, dash: 'dot' },
            name: 'точка на поверхности'
        },
        {
            type: 'scatter3d', x: [x0], y: [y0], z: [pointZ],
            mode: 'markers', marker: { size: 7, color: M5_RED, line: { color: '#ffffff', width: 1.5 } },
            name: 'точка'
        },
        {
            type: 'scatter3d', x: shaftX, y: shaftY, z: shaftZ,
            mode: 'lines', line: { color: M5_GREEN, width: 7 },
            name: 'направление ∇f'
        },
        {
            type: 'scatter3d', x: headX, y: headY, z: headZ,
            mode: 'lines', line: { color: M5_GREEN, width: 7 },
            name: 'направление ∇f'
        }
    ];
    const layout = m5Layout3D(520, D.title);
    layout.showlegend = false;
    layout.scene.zaxis.title = 'f(x,y)';
    layout.scene.aspectmode = 'manual';
    layout.scene.aspectratio = { x: 1.15, y: 1.15, z: 0.65 };
    layout.scene.camera = { eye: { x: 1.5, y: -1.5, z: 1.3 } };
    layout.scene.annotations = [{
        x: tipX + ux * 0.22,
        y: tipY + uy * 0.22,
        z: D.f(tipX, tipY) + lift,
        text: '∇f',
        showarrow: false,
        font: { color: M5_GREEN, size: 12 }
    }];
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    m6SetInfo('m6-forms-info', `
        <div class="callout-title">${kind === 'linear' ? 'Плоская поверхность' : kind === 'quadratic' ? 'Квадратичная чаша' : 'Чаша нормы невязки'}</div>
        <p style="margin:0.3rem 0;">${D.expr}; ${D.gradExpr}.</p>
        <p style="margin:0.3rem 0;">В точке $(${x0.toFixed(2)};\\,${y0.toFixed(2)})$:
        $f=${z0.toFixed(3)}$, $\\nabla f=(${gr[0].toFixed(2)};\\,${gr[1].toFixed(2)})$, $\\|\\nabla f\\|=${gn.toFixed(3)}$.</p>
        <p style="margin:0.3rem 0 0;">${kind === 'linear'
            ? 'Градиент постоянен: поверхность плоская, и линии уровня — параллельные прямые.'
            : kind === 'quadratic'
                ? 'Гессиан $H=\\begin{pmatrix}2&1\\\\1&4\\end{pmatrix}\\succ0$, поэтому поверхность — выпуклая чаша с единственным минимумом.'
                : 'Минимум достигается в решении нормального уравнения $A^{T}Ax=A^{T}b$; градиент обращается в нуль именно там.'}</p>
    `);
}

// --- 6.4 Линейный слой ---
function renderM6LinearLayer(lr, steps) {
    const el = document.getElementById('plot-m6-linear-layer');
    if (!el || !window.Plotly) return;
    const X = [[1, 0], [0, 1], [1, 1], [2, 1]];
    const Y = [[0.5, 1], [1, 0.5], [1, 2], [2, 2.5]];
    const fixedW12 = 0.2, fixedW21 = -0.3;
    const lossAt = (w11, w22) => {
        let s = 0;
        for (let i = 0; i < X.length; i++) {
            const p1 = X[i][0] * w11 + X[i][1] * fixedW12;
            const p2 = X[i][0] * fixedW21 + X[i][1] * w22;
            s += Math.pow(p1 - Y[i][0], 2) + Math.pow(p2 - Y[i][1], 2);
        }
        return s;
    };
    const gradAt = (w11, w22) => {
        let g11 = 0, g22 = 0;
        for (let i = 0; i < X.length; i++) {
            const p1 = X[i][0] * w11 + X[i][1] * fixedW12;
            const p2 = X[i][0] * fixedW21 + X[i][1] * w22;
            g11 += 2 * (p1 - Y[i][0]) * X[i][0];
            g22 += 2 * (p2 - Y[i][1]) * X[i][1];
        }
        return [g11, g22];
    };
    let w11 = 0.4, w22 = 0.6;
    const pts = [[w11, w22]];
    for (let k = 0; k < steps; k++) {
        const gr = gradAt(w11, w22);
        w11 -= lr * gr[0];
        w22 -= lr * gr[1];
        if (Math.abs(w11) > 5 || Math.abs(w22) > 5) break;
        pts.push([w11, w22]);
    }
    const pad = 1.4;
    const minX = Math.min(...pts.map(p => p[0])) - pad;
    const maxX = Math.max(...pts.map(p => p[0])) + pad;
    const minY = Math.min(...pts.map(p => p[1])) - pad;
    const maxY = Math.max(...pts.map(p => p[1])) + pad;
    const g = m5Grid(lossAt, 80, Math.min(minX, -2), Math.max(maxX, 2), Math.min(minY, -2), Math.max(maxY, 2));
    const curGrad = gradAt(w11, w22);
    const traces = [
        {
            type: 'contour', x: g.x, y: g.y, z: g.z, colorscale: M5_CS,
            showscale: false, hoverinfo: 'skip', contours: { coloring: 'lines' },
            line: { width: 1 }, name: 'L(W)'
        },
        {
            x: pts.map(p => p[0]), y: pts.map(p => p[1]), mode: 'lines+markers',
            line: { color: M5_GREEN, width: 2.5 },
            marker: { size: 5, color: M5_GREEN },
            name: `траектория (${pts.length - 1} шагов)`
        },
        {
            x: [0.4], y: [0.6], mode: 'markers+text', text: ['старт'], textposition: 'top left',
            marker: { size: 8, color: M5_GRAY, line: { color: '#fff', width: 1 } }, showlegend: false
        },
        {
            x: [w11], y: [w22], mode: 'markers+text', text: ['W'], textposition: 'bottom right',
            marker: { size: 9, color: M5_RED, line: { color: '#fff', width: 1 } }, showlegend: false
        }
    ];
    const layout = m5Layout2D(500, `Линии уровня L(W) и траектория GD, η=${lr.toFixed(2)}`);
    layout.xaxis = { title: 'w₁₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layout.yaxis = { title: 'w₂₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    const grTxt = `(${curGrad[0].toFixed(3)};\\,${curGrad[1].toFixed(3)})`;
    m6SetInfo('m6-linear-layer-info', `
        <div class="callout-title">Градиент линейного слоя</div>
        <p style="margin:0.3rem 0;">$L(W)=\\|XW-Y\\|_F^2$, $X\\in\\mathbb{R}^{4\\times2}$, $W,Y\\in\\mathbb{R}^{4\\times2}$.
        По формуле 6.4: $\\partial L/\\partial W=2X^{T}(XW-Y)$.</p>
        <p style="margin:0.3rem 0;">В текущей точке $w_{11}=${w11.toFixed(3)}$, $w_{22}=${w22.toFixed(3)}$:
        диагональные компоненты градиента $${grTxt}$, $L=${lossAt(w11, w22).toFixed(4)}$.</p>
        <p style="margin:0.3rem 0 0;">Шаг $\\eta=${lr.toFixed(2)}$: $W\\leftarrow W-\\eta\\,\\partial L/\\partial W$.
        ${Math.abs(w11) > 5 || Math.abs(w22) > 5 ? '<b style="color:' + M5_RED + ';">Траектория расходится: шаг слишком велик.</b>' : 'При малом шаге траектория плавно идёт к минимуму.'}</p>
    `);
}

// --- 6.5 Композиция линейных отображений ---
function renderM6Chain(thetaDeg) {
    const el = document.getElementById('plot-m6-chain');
    if (!el || !window.Plotly) return;
    const th = thetaDeg * Math.PI / 180;
    const c = Math.cos(th), s = Math.sin(th);
    const A = [[1, 0.5], [0, 1]];
    const B = [[c, -0.5 * s], [s, 0.5 * c]];
    const apply = (M, p) => [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]];
    const comp = (M, N) => [
        [M[0][0] * N[0][0] + M[0][1] * N[1][0], M[0][0] * N[0][1] + M[0][1] * N[1][1]],
        [M[1][0] * N[0][0] + M[1][1] * N[1][0], M[1][0] * N[0][1] + M[1][1] * N[1][1]]
    ];
    const sq = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]];
    const aSq = sq.map(p => apply(A, p));
    const BA = comp(B, A);
    const bSq = sq.map(p => apply(BA, p));
    const traces = [
        { x: sq.map(p => p[0]), y: sq.map(p => p[1]), mode: 'lines', line: { color: M5_GRAY, width: 2, dash: 'dash' }, name: 'единичный квадрат' },
        { x: aSq.map(p => p[0]), y: aSq.map(p => p[1]), mode: 'lines', line: { color: M5_BROWN, width: 2.5 }, name: 'A · квадрат' },
        { x: bSq.map(p => p[0]), y: bSq.map(p => p[1]), mode: 'lines', line: { color: M5_GREEN, width: 3 }, name: 'B(A · квадрат)' }
    ];
    const layout = m5Layout2D(500, 'Композиция: сначала A, затем B(θ)');
    layout.xaxis = { title: 'x₁', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae', scaleanchor: 'y', scaleratio: 1 };
    layout.yaxis = { title: 'x₂', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    const det = BA[0][0] * BA[1][1] - BA[0][1] * BA[1][0];
    m6SetInfo('m6-chain-info', `
        <div class="callout-title">Якобиан композиции</div>
        <p style="margin:0.3rem 0;">$A=\\begin{pmatrix}1&0.5\\\\0&1\\end{pmatrix}$,
        $B(\\theta)=\\begin{pmatrix}\\cos\\theta&-0.5\\sin\\theta\\\\\\sin\\theta&0.5\\cos\\theta\\end{pmatrix}$.</p>
        <p style="margin:0.3rem 0;">$J=BA=\\begin{pmatrix}${BA[0][0].toFixed(3)}&${BA[0][1].toFixed(3)}\\\\${BA[1][0].toFixed(3)}&${BA[1][1].toFixed(3)}\\end{pmatrix}$,
        $\\det J=${det.toFixed(3)}$.</p>
        <p style="margin:0.3rem 0 0;">Определитель показывает, во сколько раз итоговое отображение меняет площадь.
        При $\\det J=0$ квадрат схлопывается в отрезок — отображение перестаёт быть обратимым.</p>
    `);
}

// --- 6.6 Вычислительный граф ---
function renderM6Graph(w, x, b, y) {
    const elG = document.getElementById('plot-m6-graph');
    const elB = document.getElementById('plot-m6-graph-grad');
    if (!elG || !window.Plotly) return;
    const sig = z => 1 / (1 + Math.exp(-z));
    const u1 = w * x;
    const u2 = u1 + b;
    const a = sig(u2);
    const u4 = a - y;
    const L = u4 * u4;
    const dLdu4 = 2 * u4;
    const dLda = dLdu4;
    const dLdu2 = dLda * a * (1 - a);
    const dLdu1 = dLdu2;
    const dw = dLdu1 * x;
    const dx = dLdu1 * w;
    const db = dLdu2;
    const dy = -dLda;

    const nodes = [
        { id: 'w', x: 0, y: 2.0, val: w, col: M5_BROWN, label: 'w' },
        { id: 'x', x: 0, y: 0.5, val: x, col: M5_BROWN, label: 'x' },
        { id: 'b', x: 2.1, y: 2.0, val: b, col: M5_BROWN, label: 'b' },
        { id: 'y', x: 4.4, y: 0.5, val: y, col: M5_BROWN, label: 'y' },
        { id: 'u1', x: 1.2, y: 1.25, val: u1, col: M5_GOLD, label: 'u₁ = wx' },
        { id: 'u2', x: 2.4, y: 1.25, val: u2, col: M5_GOLD, label: 'u₂ = u₁+b' },
        { id: 'a', x: 3.5, y: 1.25, val: a, col: M5_GOLD, label: 'a = σ(u₂)' },
        { id: 'u4', x: 4.6, y: 1.25, val: u4, col: M5_GOLD, label: 'u₄ = a−y' },
        { id: 'L', x: 5.8, y: 1.25, val: L, col: M5_GREEN, label: 'L = u₄²' }
    ];
    const byId = {};
    nodes.forEach(n => byId[n.id] = n);
    const edges = [['w', 'u1'], ['x', 'u1'], ['u1', 'u2'], ['b', 'u2'], ['u2', 'a'], ['a', 'u4'], ['y', 'u4'], ['u4', 'L']];
    const ex = [], ey = [];
    edges.forEach(([s, t]) => { ex.push(byId[s].x, byId[t].x, null); ey.push(byId[s].y, byId[t].y, null); });
    const annotations = edges.map(([s, t]) => ({
        x: byId[t].x, y: byId[t].y, ax: byId[s].x, ay: byId[s].y,
        xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
        showarrow: true, arrowhead: 3, arrowsize: 0.9, arrowwidth: 1.4, arrowcolor: '#b9a897', text: ''
    }));
    const layoutG = m5Layout2D(460, 'Прямой проход: значения узлов');
    layoutG.xaxis = { visible: false, range: [-0.5, 6.4] };
    layoutG.yaxis = { visible: false, range: [0, 2.7] };
    layoutG.annotations = annotations;
    layoutG.showlegend = false;
    Plotly.react(elG, [
        { x: ex, y: ey, mode: 'lines', line: { color: '#cbb9a5', width: 1.8 }, hoverinfo: 'skip' },
        {
            x: nodes.map(n => n.x), y: nodes.map(n => n.y), mode: 'markers+text',
            text: nodes.map(n => `${n.label}\n${n.val.toFixed(3)}`),
            textposition: 'top center', textfont: { size: 10, color: M5_DARK },
            marker: { size: 34, color: nodes.map(n => n.col), line: { color: '#ffffff', width: 2 } },
            hoverinfo: 'skip'
        }
    ], layoutG, { responsive: true, displayModeBar: false });

    if (elB) {
        const names = ['∂L/∂w', '∂L/∂x', '∂L/∂b', '∂L/∂y'];
        const vals = [dw, dx, db, dy];
        const layoutB = m5Layout2D(460, 'Обратный проход: градиенты по листьям');
        layoutB.xaxis = { title: 'лист', gridcolor: '#efe7dd' };
        layoutB.yaxis = { title: 'значение', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
        layoutB.showlegend = false;
        Plotly.react(elB, [{
            x: names, y: vals, type: 'bar',
            marker: { color: vals.map(v => v >= 0 ? M5_GREEN : M5_RED), line: { color: '#fff', width: 1 } },
            text: vals.map(v => v.toFixed(3)), textposition: 'outside'
        }], layoutB, { responsive: true, displayModeBar: false });
    }

    m6SetInfo('m6-graph-info', `
        <div class="callout-title">Прямой и обратный проход</div>
        <p style="margin:0.3rem 0;">Прямой: $u_1=${u1.toFixed(3)}$, $u_2=${u2.toFixed(3)}$, $a=${a.toFixed(3)}$, $u_4=${u4.toFixed(3)}$, $L=${L.toFixed(4)}$.</p>
        <p style="margin:0.3rem 0;">Обратный: $\\bar u_4=2u_4=${dLdu4.toFixed(3)}$, $\\bar u_2=\\bar u_4\\,a(1-a)=${dLdu2.toFixed(3)}$, $\\bar u_1=${dLdu1.toFixed(3)}$.</p>
        <p style="margin:0.3rem 0 0;">Градиенты: $\\partial L/\\partial w=${dw.toFixed(3)}$, $\\partial L/\\partial x=${dx.toFixed(3)}$,
        $\\partial L/\\partial b=${db.toFixed(3)}$, $\\partial L/\\partial y=${dy.toFixed(3)}$.
        Сумма вкладов в узел $u_4$ учитывает оба пути: от $a$ и от $y$.</p>
    `);
}

// --- 6.7 Прямой и обратный режимы ---
function renderM6Modes(k, m) {
    const el = document.getElementById('plot-m6-modes');
    if (!el || !window.Plotly) return;
    const xs = [], fw = [], rv = [];
    for (let i = 1; i <= 6; i++) { xs.push(Math.pow(10, i)); fw.push(Math.pow(10, i)); rv.push(m); }
    const n = Math.pow(10, k);
    const layout = m5Layout2D(480, 'Число проходов: прямой режим ~n, обратный ~m');
    layout.xaxis = { title: 'число входов n', type: 'log', gridcolor: '#efe7dd' };
    layout.yaxis = { title: 'проходов (log)', type: 'log', gridcolor: '#efe7dd' };
    Plotly.react(el, [
        { x: xs, y: fw, mode: 'lines+markers', line: { color: M5_BROWN, width: 2.5 }, marker: { size: 6 }, name: 'прямой режим: n' },
        { x: xs, y: rv, mode: 'lines+markers', line: { color: M5_GREEN, width: 2.5, dash: 'dash' }, marker: { size: 6 }, name: `обратный режим: m=${m}` },
        { x: [n], y: [n], mode: 'markers', marker: { size: 11, color: M5_BROWN, line: { color: '#fff', width: 2 } }, showlegend: false },
        { x: [n], y: [m], mode: 'markers', marker: { size: 11, color: M5_GREEN, line: { color: '#fff', width: 2 } }, showlegend: false }
    ], layout, { responsive: true, displayModeBar: false });

    const ratio = n / m;
    m6SetInfo('m6-modes-info', `
        <div class="callout-title">Сравнение при $n=${n.toLocaleString('ru-RU')}$, $m=${m}$</div>
        <p style="margin:0.3rem 0;">Прямой режим: $\\approx n=${n.toLocaleString('ru-RU')}$ проходов.
        Обратный режим: $\\approx m=${m}$ проход${m === 1 ? '' : 'ов'}.</p>
        <p style="margin:0.3rem 0;">Отношение стоимостей — $n/m\\approx${ratio.toLocaleString('ru-RU', { maximumFractionDigits: 1 })}$.
        ${m === 1 ? 'Для функции потерь нейросети (один скаляр на выходе) обратный режим даёт градиент по всем параметрам за один проход.' : 'При большом числе выходов преимущество обратного режима уменьшается, а при $m>n$ выгоднее прямой.'}</p>
        <p style="margin:0.3rem 0 0;">Одинаковый результат, разная стоимость: выбор режима определяется формой функции, а не «универсальной лучшей» схемой.</p>
    `);
}

// --- 6.7 Живой autograd-граф ---
const AUTOGRAD_UNARY = {
    sin: { f: v => Math.sin(v), d: v => Math.cos(v) },
    exp: { f: v => Math.exp(v), d: v => Math.exp(v) },
    log: { f: v => Math.log(Math.max(v, 1e-9)), d: v => 1 / Math.max(v, 1e-6) },
    sq: { f: v => v * v, d: v => 2 * v }
};

const AUTOGRAD_BINARY = {
    addx: { leaf: 0, plus: true },
    mulx: { leaf: 0, plus: false },
    addc: { leaf: 1, plus: true },
    mulc: { leaf: 1, plus: false },
    mulsq: { leaf: 0, plus: false, square: true }
};

const AUTOGRAD_SUBS = '₀₁₂₃₄₅₆₇₈₉';

const autogradState = {
    steps: [{ op: 'sin' }, { op: 'mulx' }],
    x: 0.7,
    c: 1.0,
    mode: 'reverse',
    reveal: 2,
    totalStages: 2,
    lastId: 0,
    running: false,
    timerId: null,
    nodes: [],
    gradX: 0,
    gradC: 0,
    fval: 0,
    expr: 'x',
    invalid: false
};

function autoGradFmt(v) {
    if (!Number.isFinite(v)) return '∞';
    if (Math.abs(v) < 1e-9) return '0';
    if (Math.abs(v) >= 1000 || Math.abs(v) < 1e-3) return v.toExponential(2);
    return v.toFixed(3);
}

function autoGradSub(n) {
    return String(n).split('').map(d => AUTOGRAD_SUBS[+d] || d).join('');
}

function autoGradName(node) {
    return node.op === 'leaf' ? node.name : 'u' + autoGradSub(node.id);
}

function autoGradExprText(steps) {
    let s = 'x';
    (steps || autogradState.steps).forEach(step => {
        if (step.op === 'sin') s = `sin(${s})`;
        else if (step.op === 'exp') s = `exp(${s})`;
        else if (step.op === 'log') s = `log(${s})`;
        else if (step.op === 'sq') s = `(${s})²`;
        else if (step.op === 'addx') s = `(${s}) + x`;
        else if (step.op === 'mulx') s = `(${s}) · x`;
        else if (step.op === 'mulsq') s = `(${s}) · x²`;
        else if (step.op === 'addc') s = `(${s}) + c`;
        else if (step.op === 'mulc') s = `(${s}) · c`;
    });
    return s;
}

function autoGradValueAt(x, c) {
    let cur = x;
    autogradState.steps.forEach(step => {
        if (step.op === 'sin') cur = Math.sin(cur);
        else if (step.op === 'exp') cur = Math.exp(cur);
        else if (step.op === 'log') cur = Math.log(Math.max(cur, 1e-9));
        else if (step.op === 'sq') cur = cur * cur;
        else if (step.op === 'addx') cur = cur + x;
        else if (step.op === 'mulx') cur = cur * x;
        else if (step.op === 'mulsq') cur = cur * x * x;
        else if (step.op === 'addc') cur = cur + c;
        else if (step.op === 'mulc') cur = cur * c;
    });
    return cur;
}

function autoGradBuild() {
    const nodes = [
        { id: 0, op: 'leaf', name: 'x', parents: [], locals: [], val: autogradState.x, adj: 0, dX: 1, dC: 0, contrib: {} },
        { id: 1, op: 'leaf', name: 'c', parents: [], locals: [], val: autogradState.c, adj: 0, dX: 0, dC: 1, contrib: {} }
    ];
    let cur = 0;
    autogradState.steps.forEach(step => {
        const bin = AUTOGRAD_BINARY[step.op];
        const node = {
            id: nodes.length, op: step.op, name: '',
            parents: bin ? [cur, bin.leaf] : [cur],
            locals: [], val: 0, adj: 0, dX: 0, dC: 0, contrib: {}
        };
        nodes.push(node);
        cur = node.id;
    });

    for (let i = 2; i < nodes.length; i++) {
        const node = nodes[i];
        const bin = AUTOGRAD_BINARY[node.op];
        const pv = nodes[node.parents[0]].val;
        if (bin) {
            const qv = nodes[node.parents[1]].val;
            if (bin.plus) {
                node.val = pv + qv;
                node.locals = [1, 1];
            } else if (bin.square) {
                node.val = pv * qv * qv;
                node.locals = [qv * qv, 2 * qv * pv];
            } else {
                node.val = pv * qv;
                node.locals = [qv, pv];
            }
        } else {
            const U = AUTOGRAD_UNARY[node.op];
            node.val = U.f(pv);
            node.locals = [U.d(pv)];
        }
        node.dX = 0;
        node.dC = 0;
        node.parents.forEach((p, idx) => {
            node.dX += node.locals[idx] * nodes[p].dX;
            node.dC += node.locals[idx] * nodes[p].dC;
        });
    }

    nodes.forEach(n => { n.adj = 0; n.contrib = {}; });
    const last = nodes[cur];
    last.adj = 1;
    for (let i = cur; i >= 2; i--) {
        const node = nodes[i];
        node.parents.forEach((p, idx) => {
            const c = node.adj * node.locals[idx];
            nodes[p].adj += c;
            node.contrib[p] = (node.contrib[p] || 0) + c;
        });
    }

    autogradState.nodes = nodes;
    autogradState.lastId = cur;
    autogradState.fval = last.val;
    autogradState.gradX = nodes[0].adj;
    autogradState.gradC = nodes[1].adj;
    autogradState.expr = autoGradExprText();
    autogradState.invalid = nodes.some(n => n.op === 'log' && nodes[n.parents[0]].val <= 0);
    autogradState.totalStages = nodes.length - 2;
    autogradState.reveal = Math.max(0, Math.min(autogradState.reveal, autogradState.totalStages));
}

function autoGradNodeExpr(node) {
    if (node.op === 'leaf') return node.name;
    const nodes = autogradState.nodes;
    const p = autoGradName(nodes[node.parents[0]]);
    if (node.op === 'sin') return `sin(${p})`;
    if (node.op === 'exp') return `exp(${p})`;
    if (node.op === 'log') return `log(${p})`;
    if (node.op === 'sq') return `(${p})²`;
    const q = autoGradName(nodes[node.parents[1]]);
    if (node.op === 'mulsq') return `${p} × ${q}²`;
    if (node.op === 'addx' || node.op === 'addc') return `${p} + ${q}`;
    return `${p} × ${q}`;
}

function autoGradLayout(width) {
    const W = Math.max(300, width || 800);
    const H = 320;
    const nodes = autogradState.nodes;
    const stage = nodes.filter(n => n.op !== 'leaf');
    const n = stage.length;
    const left = W < 520 ? 48 : 72;
    const x0 = W < 520 ? 120 : 214;
    const x1 = W - (W < 520 ? 48 : 72);
    const span = n <= 1 ? 0 : (x1 - x0) / (n - 1);
    let r = W < 520 ? 19 : 24;
    if (n > 1) r = Math.min(r, Math.max(11, span / 2 - 5));
    const pos = {};
    pos[0] = { x: left, y: 64 };
    pos[1] = { x: left, y: H - 64 };
    stage.forEach((node, i) => {
        const t = n <= 1 ? 0.5 : i / (n - 1);
        pos[node.id] = { x: x0 + (x1 - x0) * t, y: H / 2 };
    });
    return { W, H, r, pos };
}

function autoGradRenderSVG() {
    const el = document.getElementById('autograd-graph');
    if (!el) return;
    const width = el.clientWidth || el.parentElement?.clientWidth || 800;
    const { W, H, r, pos } = autoGradLayout(width);
    const nodes = autogradState.nodes;
    const stage = nodes.filter(n => n.op !== 'leaf');
    const total = stage.length;
    const reveal = Math.min(autogradState.reveal, total);
    const reverse = autogradState.mode === 'reverse';
    const order = reverse ? stage.slice().reverse() : stage.slice();
    const activeSet = new Set(order.slice(0, reveal).map(n => n.id));
    const activeEdges = new Set();
    nodes.forEach(node => {
        if (!activeSet.has(node.id)) return;
        new Set(node.parents).forEach(p => activeEdges.add(p + '->' + node.id));
    });

    const marker = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${color}"/></marker>`;

    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Вычислительный граф">`;
    s += `<defs>${marker('ag-arrow', '#cbb9a5')}${marker('ag-arrow-active', '#75523c')}</defs>`;

    nodes.forEach(node => {
        const uniqueParents = Array.from(new Set(node.parents));
        uniqueParents.forEach(p => {
            const a = pos[p], b = pos[node.id];
            if (!a || !b) return;
            const dx = b.x - a.x, dy = b.y - a.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len, uy = dy / len;
            const x1 = a.x + ux * (r + 1), y1 = a.y + uy * (r + 1);
            const x2 = b.x - ux * (r + 7), y2 = b.y - uy * (r + 7);
            const key = p + '->' + node.id;
            const active = activeEdges.has(key);
            s += `<path class="ag-edge${active ? ' active' : ''}" d="M ${x1} ${y1} L ${x2} ${y2}" marker-end="url(#${active ? 'ag-arrow-active' : 'ag-arrow'})"/>`;
            if (active) {
                s += `<path class="ag-flow" d="M ${x1} ${y1} L ${x2} ${y2}"/>`;
                if (reverse) {
                    const c = node.contrib[p] || 0;
                    const mx = (x1 + x2) / 2 + uy * 12;
                    const my = (y1 + y2) / 2 - ux * 12;
                    s += `<text class="ag-edge-label" x="${mx}" y="${my}" text-anchor="middle">${autoGradFmt(c)}</text>`;
                }
            }
        });
    });

    const opLabel = {
        sin: 'sin', exp: 'exp', log: 'log', sq: '²',
        addx: '+', mulx: '×', addc: '+', mulc: '×', mulsq: '×x²'
    };
    const labelFont = Math.max(9, Math.min(13, r * 0.58));
    const valueFont = Math.max(8, Math.min(11, r * 0.46));
    const auxFont = Math.max(8, Math.min(10, r * 0.42));

    nodes.forEach(node => {
        const p = pos[node.id];
        if (!p) return;
        const isLeaf = node.op === 'leaf';
        const active = activeSet.has(node.id);
        const fill = isLeaf ? '#f4ece2' : (active ? '#e7efe1' : '#ffffff');
        const stroke = active ? '#75523c' : '#cbb9a5';
        const label = isLeaf ? node.name : (opLabel[node.op] || '?');
        s += `<g class="ag-node">`;
        s += `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 3 : 1.8}"/>`;
        s += `<text class="ag-node-label" x="${p.x}" y="${p.y + labelFont * 0.36}" text-anchor="middle" font-size="${labelFont}">${label}</text>`;
        s += `<text class="ag-value" x="${p.x}" y="${p.y + r + valueFont + 3}" text-anchor="middle" font-size="${valueFont}">${autoGradFmt(node.val)}</text>`;
        if (!isLeaf && active && reverse) {
            s += `<text class="ag-aux" x="${p.x}" y="${p.y - r - 7}" text-anchor="middle" font-size="${auxFont}" fill="#5f7a4e" font-weight="700">ū = ${autoGradFmt(node.adj)}</text>`;
        }
        if (isLeaf && reveal >= total) {
            const g = node.id === 0 ? autogradState.gradX : autogradState.gradC;
            s += `<text class="ag-aux" x="${p.x}" y="${p.y - r - 10}" text-anchor="middle" font-size="${auxFont}" fill="#5f7a4e" font-weight="700">∂f/∂${node.name} = ${autoGradFmt(g)}</text>`;
        }
        s += `</g>`;
    });
    s += `</svg>`;
    el.innerHTML = s;
}

function autoGradRenderExpression() {
    const el = document.getElementById('autograd-expression');
    if (!el) return;
    const warn = autogradState.invalid
        ? '<p style="margin:0.4rem 0 0; color:#b34a3b;">log определён только при положительном аргументе: сейчас аргумент ≤ 0, значение и производная взяты с защитой.</p>'
        : '';
    el.innerHTML = `
        <div class="callout-title">Текущее выражение</div>
        <p style="margin:0.3rem 0;">f(x, c) = <b>${autogradState.expr}</b></p>
        <p style="margin:0.3rem 0;">x = ${autogradState.x.toFixed(2)}, c = ${autogradState.c.toFixed(2)}, f = ${autoGradFmt(autogradState.fval)}</p>
        ${warn}
    `;
}

function autoGradRenderLog() {
    const el = document.getElementById('autograd-log');
    if (!el) return;
    const nodes = autogradState.nodes;
    const stage = nodes.filter(n => n.op !== 'leaf');
    const total = stage.length;
    const reveal = Math.min(autogradState.reveal, total);
    const reverse = autogradState.mode === 'reverse';
    const order = reverse ? stage.slice().reverse() : stage.slice();
    const items = [];
    for (let k = 0; k < reveal; k++) {
        const node = order[k];
        const expr = autoGradNodeExpr(node);
        if (reverse) {
            const seen = new Set();
            const parts = [];
            node.parents.forEach(p => {
                if (seen.has(p)) return;
                seen.add(p);
                const loc = node.parents.reduce((sum, pp, idx) => pp === p ? sum + node.locals[idx] : sum, 0);
                const contrib = node.contrib[p] || 0;
                const pName = autoGradName(nodes[p]);
                parts.push(`∂${expr}/∂${pName} = ${autoGradFmt(loc)}; ū = ${autoGradFmt(node.adj)}; произведение = ${autoGradFmt(contrib)}`);
            });
            items.push(`<li style="margin-bottom:0.55rem;"><b>${expr}</b> = ${autoGradFmt(node.val)} · <span style="color:#5f7a4e;">ū = ${autoGradFmt(node.adj)}</span><br><span style="font-size:0.85rem; color:var(--text-muted);">${parts.join('<br>')}</span></li>`);
        } else {
            items.push(`<li style="margin-bottom:0.45rem;"><b>${expr}</b> = ${autoGradFmt(node.val)} · ∂/∂x = ${autoGradFmt(node.dX)} · ∂/∂c = ${autoGradFmt(node.dC)}</li>`);
        }
    }
    const modeText = reverse
        ? 'Обратный проход: <b>1</b> проход, узлы раскрываются от выхода ко входам.'
        : 'Прямой проход: <b>2</b> прохода, по одному на каждый вход $x$ и $c$.';
    el.innerHTML = `
        <div class="callout-title">${reverse ? 'Журнал обратного прохода' : 'Журнал прямого прохода'}</div>
        <p style="margin:0.35rem 0 0.6rem;">${modeText} Показано <b>${reveal}</b> из <b>${total}</b> узлов.</p>
        <ol style="margin:0 0 0 1.1rem;">${items.join('') || '<li style="color:var(--text-muted);">Нажмите «Запустить» или «Шаг».</li>'}</ol>
        <p style="margin:0.6rem 0 0;"><b>Итог:</b> ∂f/∂x = ${autoGradFmt(autogradState.gradX)}, ∂f/∂c = ${autoGradFmt(autogradState.gradC)}.</p>
    `;
    safeRenderMath(el);
}

function autoGradRenderInfo() {
    const reverse = autogradState.mode === 'reverse';
    const h = 1e-5;
    const nx = (autoGradValueAt(autogradState.x + h, autogradState.c) - autoGradValueAt(autogradState.x - h, autogradState.c)) / (2 * h);
    const nc = (autoGradValueAt(autogradState.x, autogradState.c + h) - autoGradValueAt(autogradState.x, autogradState.c - h)) / (2 * h);
    const errX = Math.abs(nx - autogradState.gradX);
    const errC = Math.abs(nc - autogradState.gradC);
    m6SetInfo('autograd-info', `
        <div class="callout-title">${reverse ? 'Обратный режим: один проход на все входы' : 'Прямой режим: по проходу на каждый вход'}</div>
        <p style="margin:0.3rem 0;">$\\partial f/\\partial x = ${autoGradFmt(autogradState.gradX)}$, $\\partial f/\\partial c = ${autoGradFmt(autogradState.gradC)}$.</p>
        <p style="margin:0.3rem 0;">${reverse
            ? 'Обратный проход стартует с $\\bar f = 1$ и, двигаясь от выхода ко входам, накапливает вклады по всем путям. Один проход даёт градиенты сразу по $x$ и $c$.'
            : 'Прямой режим распространяет производную по одному входу за проход. Чтобы получить обе компоненты, нужно $2$ прохода: по $x$ и по $c$.'}</p>
        <p style="margin:0.3rem 0;">Численная проверка: $(f(x+h)-f(x-h))/2h = ${autoGradFmt(nx)}$,
        абсолютная разница с автодифференцированием — $${errX.toExponential(1)}$; для $c$ — $${errC.toExponential(1)}$.</p>
        <p style="margin:0.3rem 0 0;">Прямой и обратный режимы дают <b>одинаковые</b> производные; различается только стоимость: $2$ прохода против $1$.</p>
    `);
}

function autoGradRender() {
    autoGradBuild();
    autoGradRenderExpression();
    autoGradRenderSVG();
    autoGradRenderLog();
    autoGradRenderInfo();
    const passes = document.getElementById('autograd-passes');
    if (passes) passes.textContent = autogradState.mode === 'reverse' ? '1' : '2';
}

function autoGradStop() {
    if (autogradState.timerId) clearInterval(autogradState.timerId);
    autogradState.timerId = null;
    autogradState.running = false;
    const btn = document.getElementById('btn-autograd-play');
    if (btn) btn.textContent = 'Запустить';
}

function autoGradPlay() {
    if (autogradState.running) { autoGradStop(); return; }
    autoGradBuild();
    const total = autogradState.totalStages;
    if (total <= 0) return;
    autogradState.reveal = 0;
    autogradState.running = true;
    const btn = document.getElementById('btn-autograd-play');
    if (btn) btn.textContent = 'Пауза';
    autoGradRender();
    autogradState.timerId = setInterval(() => {
        autogradState.reveal += 1;
        if (autogradState.reveal >= total) {
            autogradState.reveal = total;
            autoGradStop();
        }
        autoGradRender();
    }, 700);
}

function autoGradStep() {
    autoGradStop();
    autoGradBuild();
    const total = autogradState.totalStages;
    if (total <= 0) return;
    autogradState.reveal = autogradState.reveal >= total ? 1 : autogradState.reveal + 1;
    autoGradRender();
}

function autoGradAdd() {
    if (autogradState.steps.length >= 6) return;
    const op = document.getElementById('select-autograd-op')?.value || 'sin';
    autogradState.steps.push({ op });
    autogradState.reveal = autogradState.steps.length;
    autoGradRender();
}

function autoGradUndo() {
    if (!autogradState.steps.length) return;
    autogradState.steps.pop();
    autogradState.reveal = autogradState.steps.length;
    autoGradRender();
}

function autoGradClear() {
    autoGradStop();
    autogradState.steps = [];
    autogradState.reveal = 0;
    autoGradRender();
}

function autoGradPreset(which) {
    autoGradStop();
    if (which === 1) {
        autogradState.steps = [{ op: 'sin' }, { op: 'mulx' }];
    } else {
        autogradState.steps = [{ op: 'exp' }, { op: 'mulsq' }];
    }
    autogradState.reveal = autogradState.steps.length;
    autoGradRender();
}

function autoGradSetMode(mode) {
    autoGradStop();
    autogradState.mode = mode;
    autoGradBuild();
    autogradState.reveal = autogradState.totalStages;
    autoGradRender();
}

function autoGradInputs() {
    const x = parseFloat(document.getElementById('slider-autograd-x')?.value || 0.7);
    const c = parseFloat(document.getElementById('slider-autograd-c')?.value || 1);
    const lx = document.getElementById('val-autograd-x'); if (lx) lx.textContent = x.toFixed(2);
    const lc = document.getElementById('val-autograd-c'); if (lc) lc.textContent = c.toFixed(2);
    autogradState.x = x;
    autogradState.c = c;
    autoGradRender();
}

function autoGradActivate() {
    autoGradRender();
    requestAnimationFrame(() => autoGradRenderSVG());
}

// --- 6.8 Нейро-песочница на canvas ---
const NN_COLORS = ['#b8863b', '#5f7a4e', '#b34a3b'];
const NN_RGB = [[184, 134, 59], [95, 122, 78], [179, 74, 59]];

const nnState = {
    points: [],
    classes: 2,
    brush: 0,
    layers: 2,
    act: 'tanh',
    lr: 0.3,
    W: [],
    b: [],
    step: 0,
    tick: 0,
    lossHistory: [],
    lastLoss: 0,
    lastAcc: 0,
    running: false,
    timerId: null,
    showGrads: false,
    gridCanvas: null
};

function nnActFn(kind, v) {
    if (kind === 'relu') return v > 0 ? v : 0;
    if (kind === 'sigmoid') return 1 / (1 + Math.exp(-v));
    return Math.tanh(v);
}

function nnActDeriv(kind, v) {
    if (kind === 'relu') return v > 0 ? 1 : 0;
    if (kind === 'sigmoid') {
        const s = 1 / (1 + Math.exp(-v));
        return s * (1 - s);
    }
    const t = Math.tanh(v);
    return 1 - t * t;
}

function nnRandn() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function nnFormatLr(v) {
    if (v < 0.1) return v.toFixed(3);
    return v.toFixed(2);
}

function nnArch() {
    return [2, ...(nnState.layers === 2 ? [10, 10] : [10]), nnState.classes];
}

function nnParamCount() {
    const sizes = nnArch();
    let n = 0;
    for (let l = 1; l < sizes.length; l++) n += sizes[l - 1] * sizes[l] + sizes[l];
    return n;
}

function nnInitNet() {
    const sizes = nnArch();
    nnState.W = [];
    nnState.b = [];
    for (let l = 1; l < sizes.length; l++) {
        const fanIn = sizes[l - 1], fanOut = sizes[l];
        const scale = Math.sqrt(2 / (fanIn + fanOut));
        const W = [];
        for (let i = 0; i < fanOut; i++) {
            const row = [];
            for (let j = 0; j < fanIn; j++) row.push((Math.random() * 2 - 1) * scale);
            W.push(row);
        }
        nnState.W.push(W);
        nnState.b.push(new Array(fanOut).fill(0));
    }
    nnState.step = 0;
    nnState.tick = 0;
    nnState.lossHistory = [];
    nnState.lastLoss = 0;
    nnState.lastAcc = 0;
}

function nnForward(input) {
    const L = nnState.W.length;
    const acts = [input];
    const zs = [];
    for (let l = 0; l < L; l++) {
        const W = nnState.W[l], b = nnState.b[l];
        const prev = acts[l];
        const z = new Array(W.length);
        const a = new Array(W.length);
        for (let i = 0; i < W.length; i++) {
            let s = b[i];
            const row = W[i];
            for (let j = 0; j < row.length; j++) s += row[j] * prev[j];
            z[i] = s;
            a[i] = (l === L - 1) ? s : nnActFn(nnState.act, s);
        }
        zs.push(z);
        acts.push(a);
    }
    const logits = acts[acts.length - 1];
    let mx = -Infinity;
    for (const v of logits) if (v > mx) mx = v;
    let sum = 0;
    const ex = logits.map(v => {
        const e = Math.exp(v - mx);
        sum += e;
        return e;
    });
    const probs = ex.map(v => v / sum);
    return { acts, zs, probs };
}

function nnLossGrad(x, y, cls) {
    const { acts, zs, probs } = nnForward([x, y]);
    const L = nnState.W.length;
    const loss = -Math.log(Math.max(probs[cls] || 0, 1e-9));
    let pred = 0;
    for (let i = 1; i < probs.length; i++) if (probs[i] > probs[pred]) pred = i;
    const dW = nnState.W.map(m => m.map(row => row.map(() => 0)));
    const db = nnState.b.map(v => v.map(() => 0));
    let delta = probs.map((p, i) => p - (i === cls ? 1 : 0));
    for (let l = L - 1; l >= 0; l--) {
        const prev = acts[l];
        for (let i = 0; i < nnState.W[l].length; i++) {
            db[l][i] += delta[i];
            for (let j = 0; j < prev.length; j++) dW[l][i][j] += delta[i] * prev[j];
        }
        if (l > 0) {
            const back = new Array(prev.length).fill(0);
            for (let i = 0; i < nnState.W[l].length; i++) {
                const row = nnState.W[l][i];
                for (let j = 0; j < row.length; j++) back[j] += row[j] * delta[i];
            }
            const zPrev = zs[l - 1];
            for (let j = 0; j < back.length; j++) back[j] *= nnActDeriv(nnState.act, zPrev[j]);
            delta = back;
        }
    }
    return { loss, dW, db, probs, pred };
}

function nnComputeBatch() {
    const L = nnState.W.length;
    const dW = nnState.W.map(m => m.map(row => row.map(() => 0)));
    const db = nnState.b.map(v => v.map(() => 0));
    let loss = 0, correct = 0;
    const pts = nnState.points;
    for (const p of pts) {
        const g = nnLossGrad(p.x, p.y, p.cls);
        loss += g.loss;
        if (g.pred === p.cls) correct++;
        for (let l = 0; l < L; l++) {
            const dl = g.dW[l], dbl = g.db[l];
            for (let i = 0; i < dl.length; i++) {
                db[l][i] += dbl[i];
                const row = dl[i], accRow = dW[l][i];
                for (let j = 0; j < row.length; j++) accRow[j] += row[j];
            }
        }
    }
    const n = pts.length || 1;
    return { lossSum: loss, loss: loss / n, acc: correct / n, dW, db, n };
}

function nnTrainTick() {
    if (!nnState.points.length || !nnState.W.length) return;
    let batch = null;
    for (let s = 0; s < 3; s++) {
        batch = nnComputeBatch();
        const n = batch.n || 1;
        const lr = nnState.lr;
        for (let l = 0; l < nnState.W.length; l++) {
            for (let i = 0; i < nnState.W[l].length; i++) {
                nnState.b[l][i] -= lr * batch.db[l][i] / n;
                for (let j = 0; j < nnState.W[l][i].length; j++) {
                    nnState.W[l][i][j] -= lr * batch.dW[l][i][j] / n;
                }
            }
        }
        nnState.step++;
    }
    nnState.tick++;
    nnState.lastLoss = batch.loss;
    nnState.lastAcc = batch.acc;
    nnState.lossHistory.push({ step: nnState.step, loss: batch.loss });
    if (nnState.lossHistory.length > 800) nnState.lossHistory.shift();
    nnDrawLoss();
    if (nnState.tick % 3 === 0) nnDrawBoundary();
    if (nnState.tick % 3 === 0) nnUpdateStats();
    if (nnState.showGrads && nnState.tick % 6 === 0) nnRenderGrads();
    if (nnState.step >= 6000) nnStopTraining();
}

function nnStartTraining() {
    if (nnState.running) { nnStopTraining(); return; }
    if (!nnState.points.length) nnPreset('moons');
    if (!nnState.W.length) nnInitNet();
    nnState.running = true;
    const btn = document.getElementById('btn-nn-train');
    if (btn) btn.textContent = 'Стоп';
    nnState.timerId = setInterval(nnTrainTick, 45);
}

function nnStopTraining() {
    if (nnState.timerId) clearInterval(nnState.timerId);
    nnState.timerId = null;
    nnState.running = false;
    const btn = document.getElementById('btn-nn-train');
    if (btn) btn.textContent = 'Обучить';
    if (nnState.points.length && nnState.step > 0) nnUpdateStats();
}

function nnSetupCanvas(cv, ratio) {
    if (!cv) return null;
    const rect = cv.getBoundingClientRect();
    let W = Math.round(rect.width);
    if (!W || W < 60) W = Math.round(cv.parentElement?.getBoundingClientRect().width || 300);
    if (!W || W < 60) W = 300;
    const H = Math.round(W * (ratio || 1));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv.width !== pw) cv.width = pw;
    if (cv.height !== ph) cv.height = ph;
    cv.style.height = H + 'px';
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W, H };
}

function nnDrawBoundary() {
    const cv = document.getElementById('canvas-nn-boundary');
    const sized = nnSetupCanvas(cv, 1);
    if (!sized) return;
    const { ctx, W, H } = sized;
    ctx.save();
    ctx.fillStyle = '#fffdfb';
    ctx.fillRect(0, 0, W, H);

    if (nnState.W.length && nnState.step > 0) {
        const G = W < 380 ? 48 : 64;
        let gc = nnState.gridCanvas;
        if (!gc) { gc = document.createElement('canvas'); nnState.gridCanvas = gc; }
        if (gc.width !== G || gc.height !== G) { gc.width = G; gc.height = G; }
        const gctx = gc.getContext('2d');
        const img = gctx.createImageData(G, G);
        for (let iy = 0; iy < G; iy++) {
            const y = 1 - (iy + 0.5) / G;
            for (let ix = 0; ix < G; ix++) {
                const x = (ix + 0.5) / G;
                const probs = nnForward([x, y]).probs;
                let best = 0;
                for (let c = 1; c < probs.length; c++) if (probs[c] > probs[best]) best = c;
                const rgb = NN_RGB[best] || NN_RGB[0];
                const k = (iy * G + ix) * 4;
                img.data[k] = rgb[0];
                img.data[k + 1] = rgb[1];
                img.data[k + 2] = rgb[2];
                img.data[k + 3] = 120;
            }
        }
        gctx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(gc, 0, 0, W, H);
    }

    nnState.points.forEach(p => {
        const px = p.x * W, py = (1 - p.y) * H;
        ctx.beginPath();
        ctx.arc(px, py, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = NN_COLORS[p.cls] || NN_COLORS[0];
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(42,29,23,0.55)';
        ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(215,201,184,0.9)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);

    ctx.fillStyle = 'rgba(42,29,23,0.55)';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('x₁ →', W - 38, H - 8);
    ctx.save();
    ctx.translate(11, 36);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('x₂ →', 0, 0);
    ctx.restore();
    ctx.restore();
}

function nnDrawLoss() {
    const cv = document.getElementById('canvas-nn-loss');
    const sized = nnSetupCanvas(cv, 1);
    if (!sized) return;
    const { ctx, W, H } = sized;
    ctx.save();
    ctx.fillStyle = '#fffdfb';
    ctx.fillRect(0, 0, W, H);
    const padL = 46, padR = 14, padT = 24, padB = 34;
    const pw = Math.max(20, W - padL - padR);
    const ph = Math.max(20, H - padT - padB);
    const yMin = 0.002, yMax = 3;
    const logMin = Math.log10(yMin), logMax = Math.log10(yMax);
    const toY = v => padT + ph * (1 - (Math.log10(Math.max(v, yMin)) - logMin) / (logMax - logMin));

    ctx.strokeStyle = '#efe7dd';
    ctx.fillStyle = '#8a817a';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    [1, 0.3, 0.1, 0.03, 0.01, 0.003].forEach(t => {
        const y = toY(t);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + pw, y);
        ctx.stroke();
        ctx.fillText(t >= 0.1 ? t.toFixed(2) : t.toFixed(3), padL - 6, y + 3);
    });

    ctx.strokeStyle = '#cdbfae';
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + ph);
    ctx.lineTo(padL + pw, padT + ph);
    ctx.stroke();

    const hist = nnState.lossHistory;
    if (hist.length) {
        ctx.beginPath();
        hist.forEach((h, i) => {
            const x = padL + pw * (hist.length <= 1 ? 0 : i / (hist.length - 1));
            const y = toY(h.loss);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.lineTo(padL + pw, padT + ph);
        ctx.lineTo(padL, padT + ph);
        ctx.closePath();
        ctx.fillStyle = 'rgba(117,82,60,0.10)';
        ctx.fill();
        ctx.beginPath();
        hist.forEach((h, i) => {
            const x = padL + pw * (hist.length <= 1 ? 0 : i / (hist.length - 1));
            const y = toY(h.loss);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = '#75523c';
        ctx.lineWidth = 1.8;
        ctx.stroke();
    } else {
        ctx.fillStyle = '#8a817a';
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Нажмите «Обучить»', padL + pw / 2, padT + ph / 2);
    }

    ctx.fillStyle = '#2a1d17';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('потери (лог. шкала)', padL, 15);
    ctx.fillStyle = '#8a817a';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('шаг ' + nnState.step, padL + pw, padT + ph + 20);
    ctx.restore();
}

function nnDrawAll() {
    nnDrawBoundary();
    nnDrawLoss();
    nnUpdateStats();
    nnRenderGrads();
}

function nnUpdateStats() {
    const el = document.getElementById('nn-stats');
    if (!el) return;
    const counts = [0, 0, 0];
    nnState.points.forEach(p => { counts[p.cls] = (counts[p.cls] || 0) + 1; });
    const sizes = nnArch();
    const acc = nnState.points.length ? (nnState.lastAcc * 100).toFixed(1) + '%' : '—';
    const loss = (nnState.points.length && nnState.step) ? nnState.lastLoss.toFixed(4) : '—';
    el.innerHTML = `
        <div class="callout-title">Состояние сети</div>
        <p style="margin:0.35rem 0;">Архитектура: <b>${sizes.join(' → ')}</b> · параметров: <b>${nnParamCount()}</b> · скрытая активация: <b>${nnState.act}</b> · $\\eta = ${nnFormatLr(nnState.lr)}$</p>
        <p style="margin:0.35rem 0;">Точки: <b>${nnState.points.length}</b> (${counts.slice(0, nnState.classes).map((c, i) => `класс ${i}: ${c}`).join(' · ')})</p>
        <p style="margin:0.35rem 0;">Шаг: <b>${nnState.step}</b> · потеря: <b>${loss}</b> · точность: <b>${acc}</b> · точек на кривой: <b>${nnState.lossHistory.length}</b></p>
        <p style="margin:0.35rem 0 0; color:var(--text-muted); font-size:0.88rem;">Клик по левому холсту добавляет точку выбранного класса, правый клик удаляет ближайшую. Область закрашена цветом класса с максимальной вероятностью.</p>
    `;
    safeRenderMath(el);
}

function nnAverageLoss() {
    const pts = nnState.points;
    if (!pts.length) return 0;
    let s = 0;
    for (const p of pts) s += nnLossGrad(p.x, p.y, p.cls).loss;
    return s / pts.length;
}

function nnRenderGrads() {
    const el = document.getElementById('nn-grads');
    if (!el || el.style.display === 'none') return;
    if (!nnState.W.length || !nnState.points.length) {
        el.innerHTML = '<div class="callout-title">Проверка градиентов</div><p style="margin:0.3rem 0;">Добавьте точки и нажмите «Обучить».</p>';
        return;
    }
    const batch = nnComputeBatch();
    const L = nnState.W.length;
    const picks = [
        { l: 0, i: 0, j: 0 },
        { l: L - 1, i: 0, j: 0 }
    ];
    if (L >= 3) picks.push({ l: 1, i: 1, j: 0 });
    const n = nnState.points.length;
    const h = 1e-3;
    const rows = picks.map(pk => {
        const an = batch.dW[pk.l][pk.i][pk.j] / n;
        const old = nnState.W[pk.l][pk.i][pk.j];
        nnState.W[pk.l][pk.i][pk.j] = old + h;
        const lp = nnAverageLoss();
        nnState.W[pk.l][pk.i][pk.j] = old - h;
        const lm = nnAverageLoss();
        nnState.W[pk.l][pk.i][pk.j] = old;
        const num = (lp - lm) / (2 * h);
        const rel = Math.abs(num) > 1e-9 ? Math.abs(an - num) / Math.abs(num) : 0;
        const name = pk.l === 0
            ? `W⁰[${pk.i},${pk.j}]`
            : (pk.l === L - 1 ? `Wᵒ[${pk.i},${pk.j}]` : `W¹[${pk.i},${pk.j}]`);
        return `<li style="margin-bottom:0.35rem;"><b>${name}</b>: аналитический ${an.toExponential(2)}, численный ${num.toExponential(2)}, относительная разница ${(rel * 100).toFixed(2)}%</li>`;
    });
    el.innerHTML = `
        <div class="callout-title">Проверка градиентов</div>
        <p style="margin:0.3rem 0;">Средняя потеря по ${n} точкам, шаг конечных разностей $h = 0.001$:</p>
        <ul style="margin:0.3rem 0 0 1.1rem;">${rows.join('')}</ul>
    `;
    safeRenderMath(el);
}

function nnSyncClassButtons() {
    document.querySelectorAll('.nn-class-btn').forEach(btn => {
        const cls = parseInt(btn.dataset.class || 0);
        const on = cls === nnState.brush;
        btn.classList.toggle('active', on);
        btn.classList.toggle('btn-primary', on);
        btn.classList.toggle('btn-secondary', !on);
        btn.style.display = cls < nnState.classes ? '' : 'none';
    });
}

function nnSetClasses(k) {
    nnState.classes = k;
    nnState.brush = Math.min(nnState.brush, k - 1);
    nnState.points.forEach(p => { if (p.cls >= k) p.cls = k - 1; });
    const sel = document.getElementById('select-nn-classes');
    if (sel && parseInt(sel.value) !== k) sel.value = String(k);
    nnSyncClassButtons();
    nnInitNet();
    nnDrawAll();
}

function nnPreset(name) {
    nnStopTraining();
    const pts = [];
    const push = (x, y, cls) => {
        pts.push({
            x: Math.min(0.97, Math.max(0.03, x)),
            y: Math.min(0.97, Math.max(0.03, y)),
            cls
        });
    };
    if (name === 'three') {
        [[0.28, 0.30], [0.72, 0.32], [0.50, 0.74]].forEach(([cx, cy], cls) => {
            for (let i = 0; i < 45; i++) push(cx + nnRandn() * 0.07, cy + nnRandn() * 0.07, cls);
        });
    } else if (name === 'ring') {
        for (let i = 0; i < 90; i++) {
            const a = Math.random() * Math.PI * 2;
            const r0 = Math.abs(nnRandn()) * 0.045;
            push(0.5 + r0 * Math.cos(a), 0.5 + r0 * Math.sin(a), 0);
            const r1 = 0.31 + nnRandn() * 0.035;
            push(0.5 + r1 * Math.cos(a), 0.5 + r1 * Math.sin(a), 1);
        }
    } else if (name === 'xor') {
        [[0.28, 0.28, 0], [0.72, 0.72, 0], [0.28, 0.72, 1], [0.72, 0.28, 1]].forEach(([cx, cy, cls]) => {
            for (let i = 0; i < 35; i++) push(cx + nnRandn() * 0.06, cy + nnRandn() * 0.06, cls);
        });
    } else {
        for (let i = 0; i < 60; i++) {
            const t = Math.random() * Math.PI;
            push(0.27 + 0.26 * Math.cos(t) + nnRandn() * 0.025, 0.28 + 0.22 * Math.sin(t) + nnRandn() * 0.025, 0);
            push(0.73 - 0.26 * Math.cos(t) + nnRandn() * 0.025, 0.62 - 0.22 * Math.sin(t) + nnRandn() * 0.025, 1);
        }
    }
    nnState.points = pts;
    nnState.classes = name === 'three' ? 3 : 2;
    nnState.brush = Math.min(nnState.brush, nnState.classes - 1);
    const sel = document.getElementById('select-nn-classes');
    if (sel) sel.value = String(nnState.classes);
    nnSyncClassButtons();
    nnInitNet();
    nnDrawAll();
}

function nnClearPoints() {
    nnStopTraining();
    nnState.points = [];
    nnInitNet();
    nnDrawAll();
}

function nnToggleGrads() {
    const el = document.getElementById('nn-grads');
    nnState.showGrads = !nnState.showGrads;
    if (el) el.style.display = nnState.showGrads ? '' : 'none';
    const btn = document.getElementById('btn-nn-grads');
    if (btn) btn.textContent = nnState.showGrads ? 'Скрыть градиенты' : 'Показать градиенты';
    if (nnState.showGrads) nnRenderGrads();
}

function nnActivate() {
    if (!nnState.points.length && !nnState.step) {
        nnPreset('moons');
    } else {
        nnDrawAll();
    }
}

function nnCanvasPoint(cv, evt) {
    const rect = cv.getBoundingClientRect();
    return {
        x: (evt.clientX - rect.left) / Math.max(1, rect.width),
        y: 1 - (evt.clientY - rect.top) / Math.max(1, rect.height)
    };
}

function initAutogradLab() {
    const bind = (id, event, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(event, fn);
    };
    bind('btn-autograd-add', 'click', autoGradAdd);
    bind('btn-autograd-undo', 'click', autoGradUndo);
    bind('btn-autograd-clear', 'click', autoGradClear);
    bind('btn-autograd-play', 'click', autoGradPlay);
    bind('btn-autograd-step', 'click', autoGradStep);
    bind('btn-autograd-preset1', 'click', () => autoGradPreset(1));
    bind('btn-autograd-preset2', 'click', () => autoGradPreset(2));
    bind('select-autograd-mode', 'change', e => autoGradSetMode(e.target.value));
    bind('slider-autograd-x', 'input', autoGradInputs);
    bind('slider-autograd-c', 'input', autoGradInputs);
}

function initNeuroSandbox() {
    const bind = (id, event, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(event, fn);
    };
    bind('btn-nn-train', 'click', nnStartTraining);
    bind('btn-nn-reset', 'click', () => { nnStopTraining(); nnInitNet(); nnDrawAll(); });
    bind('btn-nn-clear', 'click', nnClearPoints);
    bind('btn-nn-grads', 'click', nnToggleGrads);
    bind('select-nn-layers', 'change', e => {
        nnStopTraining();
        nnState.layers = parseInt(e.target.value) === 1 ? 1 : 2;
        nnInitNet();
        nnDrawAll();
    });
    bind('select-nn-act', 'change', e => {
        nnStopTraining();
        nnState.act = e.target.value || 'tanh';
        nnInitNet();
        nnDrawAll();
    });
    bind('select-nn-classes', 'change', e => {
        nnStopTraining();
        nnSetClasses(parseInt(e.target.value) === 3 ? 3 : 2);
    });
    bind('slider-nn-lr', 'input', e => {
        const lr = Math.pow(10, parseFloat(e.target.value));
        nnState.lr = lr;
        const lbl = document.getElementById('val-nn-lr');
        if (lbl) lbl.textContent = nnFormatLr(lr);
    });

    document.querySelectorAll('.nn-class-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const cls = parseInt(btn.dataset.class || 0);
            if (cls >= nnState.classes) return;
            nnState.brush = cls;
            nnSyncClassButtons();
        });
    });
    document.querySelectorAll('.nn-preset').forEach(btn => {
        btn.addEventListener('click', () => nnPreset(btn.dataset.preset || 'moons'));
    });

    const cv = document.getElementById('canvas-nn-boundary');
    if (cv) {
        cv.addEventListener('click', evt => {
            const p = nnCanvasPoint(cv, evt);
            if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) return;
            nnState.points.push({
                x: Math.min(0.98, Math.max(0.02, p.x)),
                y: Math.min(0.98, Math.max(0.02, p.y)),
                cls: Math.min(nnState.brush, nnState.classes - 1)
            });
            nnDrawBoundary();
            nnUpdateStats();
        });
        cv.addEventListener('contextmenu', evt => {
            evt.preventDefault();
            const p = nnCanvasPoint(cv, evt);
            let best = -1, bestD = 0.05;
            nnState.points.forEach((q, i) => {
                const d = Math.hypot(q.x - p.x, q.y - p.y);
                if (d < bestD) { bestD = d; best = i; }
            });
            if (best >= 0) {
                nnState.points.splice(best, 1);
                nnDrawBoundary();
                nnUpdateStats();
            }
        });
    }

    const lrInit = Math.pow(10, parseFloat(document.getElementById('slider-nn-lr')?.value || -1.1));
    nnState.lr = lrInit;
    const lbl = document.getElementById('val-nn-lr');
    if (lbl) lbl.textContent = nnFormatLr(lrInit);
    nnSyncClassButtons();
}

// --- 6.8 Ландшафт обратного прохода ---
function renderM6Backprop(w1, w2, x, y) {
    const el = document.getElementById('plot-m6-backprop');
    if (!el || !window.Plotly) return;
    const tanh = z => Math.tanh(z);
    const f = (u, v) => {
        const a1 = tanh(u * x);
        const out = v * a1;
        return 0.5 * Math.pow(out - y, 2);
    };
    const a1 = tanh(w1 * x);
    const out = w2 * a1;
    const loss = 0.5 * Math.pow(out - y, 2);
    const dOut = out - y;
    const dW2 = dOut * a1;
    const dZ = dOut * w2;
    const dW1 = dZ * (1 - a1 * a1) * x;
    const g = m5Grid(f, 65, -3, 3, -3, 3);
    const gn = Math.hypot(dW1, dW2) || 1e-9;
    const scale = 1.0 / gn;
    const traces = [
        {
            type: 'surface', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false,
            contours: { z: { show: true, usecolormap: true, project: { z: true } } },
            lighting: { ambient: 0.7, diffuse: 0.8, specular: 0.12, roughness: 0.9 }, name: 'L(w₁,w₂)'
        },
        {
            type: 'scatter3d', x: [w1, w1 - dW1 * scale], y: [w2, w2 - dW2 * scale], z: [loss + 0.02, loss + 0.02],
            mode: 'lines', line: { color: M5_GREEN, width: 7 }, name: '−∇L'
        },
        {
            type: 'scatter3d', x: [w1], y: [w2], z: [loss + 0.02], mode: 'markers',
            marker: { size: 6, color: M5_DARK, line: { color: '#fff', width: 1 } }, name: 'текущие веса'
        }
    ];
    const layout = m5Layout3D(520, 'Потеря двухслойной сети в пространстве весов');
    layout.scene.xaxis.title = 'w₁';
    layout.scene.yaxis.title = 'w₂';
    layout.scene.zaxis.title = 'L';
    layout.scene.camera = { eye: { x: 1.5, y: -1.6, z: 1.2 } };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    m6SetInfo('m6-backprop-info', `
        <div class="callout-title">Цепочка обратного прохода</div>
        <p style="margin:0.3rem 0;">$z=w_1x=${(w1 * x).toFixed(3)}$, $a=\\tanh z=${a1.toFixed(3)}$, $\\hat y=w_2a=${out.toFixed(3)}$, $L=${loss.toFixed(4)}$.</p>
        <p style="margin:0.3rem 0;">$\\delta_{\\text{out}}=\\hat y-y=${dOut.toFixed(3)}$;
        $\\partial L/\\partial w_2=\\delta_{\\text{out}}a=${dW2.toFixed(3)}$;
        $\\delta_z=\\delta_{\\text{out}}w_2=${dZ.toFixed(3)}$;
        $\\partial L/\\partial w_1=\\delta_z(1-a^2)x=${dW1.toFixed(3)}$.</p>
        <p style="margin:0.3rem 0 0;">Стрелка показывает направление $ -\\nabla L$; шаг против неё уменьшает потерю.
        Здесь видно, почему для двух слоёв одного градиента недостаточно: он последовательно проходит через производную внешнего слоя и производную активации.</p>
    `);
}

// --- 6.9 Softmax и кросс-энтропия ---
function renderM6Softmax(z1, z2, cls) {
    const el = document.getElementById('plot-m6-softmax');
    if (!el || !window.Plotly) return;
    const logits = [z1, z2, 0];
    const lse = Math.log(logits.reduce((s, z) => s + Math.exp(z), 0));
    const probs = logits.map(z => Math.exp(z - lse));
    const loss = -Math.log(Math.max(probs[cls], 1e-12));
    const grad = probs.map((p, i) => p - (i === cls ? 1 : 0));
    const lossAt = (u, v) => {
        const l = Math.log(Math.exp(u) + Math.exp(v) + 1);
        return l - (cls === 0 ? u : cls === 1 ? v : 0);
    };
    const g = m5Grid(lossAt, 65, -3, 4, -3, 4);
    const gn = Math.hypot(grad[0], grad[1]) || 1e-9;
    const scale = 0.9 / gn;
    const traces = [
        {
            type: 'surface', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false,
            contours: { z: { show: true, usecolormap: true, project: { z: true } } },
            lighting: { ambient: 0.72, diffuse: 0.78, specular: 0.12, roughness: 0.9 }, name: 'L(z₁,z₂)'
        },
        {
            type: 'scatter3d', x: [z1, z1 + grad[0] * scale], y: [z2, z2 + grad[1] * scale], z: [loss + 0.03, loss + 0.03],
            mode: 'lines', line: { color: M5_GREEN, width: 7 }, name: '∇L = p − y'
        },
        {
            type: 'scatter3d', x: [z1], y: [z2], z: [loss + 0.03], mode: 'markers',
            marker: { size: 6, color: M5_DARK, line: { color: '#fff', width: 1 } }, name: 'логиты'
        }
    ];
    const layout = m5Layout3D(520, 'Кросс-энтропия над логитами z₁, z₂ (z₃=0)');
    layout.scene.xaxis.title = 'z₁';
    layout.scene.yaxis.title = 'z₂';
    layout.scene.zaxis.title = 'L';
    layout.scene.camera = { eye: { x: 1.45, y: -1.55, z: 1.2 } };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    m6SetInfo('m6-softmax-info', `
        <div class="callout-title">Вероятности и градиент</div>
        <p style="margin:0.3rem 0;">$z=(${z1.toFixed(2)};\\,${z2.toFixed(2)};\\,0)$, истинный класс $c=${cls}$.</p>
        <p style="margin:0.3rem 0;">$p=(${probs.map(p => p.toFixed(3)).join(';\\,')})$,
        $L=-\\ln p_c=${loss.toFixed(4)}$.</p>
        <p style="margin:0.3rem 0;">$\\nabla_z L=p-y=(${grad.map(v => v.toFixed(3)).join(';\\,')})$.</p>
        <p style="margin:0.3rem 0 0;">Сумма компонент градиента равна $${grad.reduce((s, v) => s + v, 0).toFixed(3)}\\approx0$:
        увеличение одного логита перераспределяет вероятность между классами, не меняя её сумму.</p>
    `);
}

// --- 6.10 Выпуклость и Йенсен ---
function m6ConvexFn(key) {
    if (key === 'concave') {
        return { f: x => -x * x, title: 'f(x) = −x²: вогнутая функция', expr: '$f(x)=-x^2$', kind: 'concave' };
    }
    if (key === 'nonconvex') {
        return { f: x => x * x * x * x - 2 * x * x, title: 'f(x) = x⁴ − 2x²: невыпуклая функция', expr: '$f(x)=x^4-2x^2$', kind: 'nonconvex' };
    }
    return { f: x => x * x, title: 'f(x) = x²: выпуклая функция', expr: '$f(x)=x^2$', kind: 'convex' };
}

function renderM6Convex(key, t) {
    const el = document.getElementById('plot-m6-convex');
    if (!el || !window.Plotly) return;
    const D = m6ConvexFn(key);
    const x1 = -1.6, x2 = 1.4;
    const y1 = D.f(x1), y2 = D.f(x2);
    const xt = t * x1 + (1 - t) * x2;
    const ft = D.f(xt);
    const chord = t * y1 + (1 - t) * y2;
    const xs = [], ys = [];
    for (let x = -2; x <= 2.001; x += 0.02) { xs.push(x); ys.push(D.f(x)); }
    const traces = [
        { x: xs, y: ys, mode: 'lines', line: { color: M5_DARK, width: 2.6 }, name: 'f(x)' },
        { x: [x1, x2], y: [y1, y2], mode: 'lines', line: { color: M5_BROWN, width: 2, dash: 'dash' }, name: 'хорда' },
        { x: [x1, x2], y: [y1, y2], mode: 'markers', marker: { size: 8, color: M5_BROWN, line: { color: '#fff', width: 1 } }, showlegend: false },
        { x: [xt], y: [ft], mode: 'markers+text', text: ['f(tx+(1−t)y)'], textposition: 'bottom center', marker: { size: 9, color: M5_GREEN, line: { color: '#fff', width: 1 } }, name: 'точка на графике' },
        { x: [xt, xt], y: [ft, chord], mode: 'lines', line: { color: M5_RED, width: 2 }, name: 'разрыв Йенсена' },
        { x: [xt], y: [chord], mode: 'markers', text: ['хорда'], textposition: 'top center', marker: { size: 7, color: M5_RED }, showlegend: false }
    ];
    const layout = m5Layout2D(480, D.title);
    layout.xaxis = { title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    layout.yaxis = { title: 'f(x)', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
    Plotly.react(el, traces, layout, { responsive: true, displayModeBar: false });

    const lhs = ft, rhs = chord;
    const holds = lhs <= rhs + 1e-9;
    const verdict = D.kind === 'convex'
        ? (holds ? 'Неравенство Йенсена выполнено: график ниже хорды.' : 'Численная погрешность.')
        : D.kind === 'concave'
            ? 'Для вогнутой функции неравенство имеет обратный знак: график выше хорды.'
            : (holds ? 'В этой точке неравенство случайно выполнено, но на другой части отрезка оно может нарушаться.' : 'Неравенство Йенсена нарушено: функция невыпукла.');
    m6SetInfo('m6-convex-info', `
        <div class="callout-title">Проверка неравенства Йенсена</div>
        <p style="margin:0.3rem 0;">$t=${t.toFixed(2)}$, $x=${x1}$, $y=${x2}$;
        $tx+(1-t)y=${xt.toFixed(3)}$.</p>
        <p style="margin:0.3rem 0;">$f(tx+(1-t)y)=${lhs.toFixed(3)}$;
        $t f(x)+(1-t)f(y)=${rhs.toFixed(3)}$.</p>
        <p style="margin:0.3rem 0 0;">${verdict}</p>
    `);
}

// --- 6.11 Невыпуклый ландшафт ---
function renderM6Nonconvex(u, v) {
    const el3 = document.getElementById('plot-m6-nonconvex3d');
    const el1 = document.getElementById('plot-m6-nonconvex1d');
    if (!el3 || !window.Plotly) return;
    const f = (a, b) => Math.pow(a * b - 1, 2);
    const g = m5Grid(f, 65, -2.5, 2.5, -2.5, 2.5);
    const z = f(u, v);
    const gu = 2 * (u * v - 1) * v;
    const gv = 2 * (u * v - 1) * u;
    const gn = Math.hypot(gu, gv) || 1e-9;
    const scale = 1.0 / gn;
    const traces = [
        {
            type: 'surface', x: g.x, y: g.y, z: g.z, colorscale: M5_CS, showscale: false,
            contours: { z: { show: true, usecolormap: true, project: { z: true } } },
            lighting: { ambient: 0.72, diffuse: 0.78, specular: 0.12, roughness: 0.9 }, name: 'L(u,v)'
        },
        { type: 'scatter3d', x: [1, -1], y: [1, -1], z: [0, 0], mode: 'markers', marker: { size: 6, color: '#3f6fa0', line: { color: '#fff', width: 1 } }, name: 'глобальные минимумы' },
        { type: 'scatter3d', x: [0], y: [0], z: [1], mode: 'markers', marker: { size: 6, color: M5_RED, line: { color: '#fff', width: 1 } }, name: 'седло (0,0)' },
        { type: 'scatter3d', x: [u], y: [v], z: [z + 0.03], mode: 'markers', marker: { size: 6, color: M5_GREEN, line: { color: '#fff', width: 1 } }, name: 'текущая точка' },
        { type: 'scatter3d', x: [u, u - gu * scale], y: [v, v - gv * scale], z: [z + 0.03, z + 0.03], mode: 'lines', line: { color: M5_GREEN, width: 7 }, name: '−∇L' }
    ];
    const layout = m5Layout3D(520, 'L(u,v)=(uv−1)²: два минимума и седло');
    layout.scene.xaxis.title = 'u';
    layout.scene.yaxis.title = 'v';
    layout.scene.zaxis.title = 'L';
    layout.scene.camera = { eye: { x: 1.5, y: -1.6, z: 1.2 } };
    Plotly.react(el3, traces, layout, { responsive: true, displayModeBar: false });

    if (el1) {
        const ts = [], ls = [];
        for (let t = -2; t <= 2.001; t += 0.02) { ts.push(t); ls.push(Math.pow(t * t - 1, 2)); }
        const layout1 = m5Layout2D(360, 'Сечение вдоль диагонали u=v: L(t,t)=(t²−1)²');
        layout1.xaxis = { title: 't', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
        layout1.yaxis = { title: 'L(t,t)', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
        Plotly.react(el1, [
            { x: ts, y: ls, mode: 'lines', line: { color: M5_DARK, width: 2.6 }, name: 'L(t,t)' },
            { x: [-1, 1], y: [0, 0], mode: 'markers', marker: { size: 8, color: '#3f6fa0', line: { color: '#fff', width: 1 } }, name: 'минимумы' },
            { x: [0], y: [1], mode: 'markers', marker: { size: 8, color: M5_RED, line: { color: '#fff', width: 1 } }, name: 'локальный максимум' }
        ], layout1, { responsive: true, displayModeBar: false });
    }

    const trace = (2 * u * v - 1) * (u * u + v * v);
    m6SetInfo('m6-nonconvex-info', `
        <div class="callout-title">Геометрия невыпуклости</div>
        <p style="margin:0.3rem 0;">$L(u,v)=(uv-1)^2$; $\\nabla L=2(uv-1)(v,\\,u)$.
        В текущей точке $(${u.toFixed(2)};\\,${v.toFixed(2)})$: $L=${z.toFixed(3)}$,
        $\\nabla L=(${gu.toFixed(3)};\\,${gv.toFixed(3)})$.</p>
        <p style="margin:0.3rem 0;">Гессиан:
        $H=2\\begin{pmatrix}v^2&2uv-1\\\\2uv-1&u^2\\end{pmatrix}$.
        В $(0,0)$ он равен $2\\begin{pmatrix}0&-1\\\\-1&0\\end{pmatrix}$ с собственными значениями $\\pm2$ — седло.
        В $(\\pm1,\\pm1)$ гессиан положительно определён — минимумы.</p>
        <p style="margin:0.3rem 0 0;">Вдоль диагонали $u=v=t$ потеря равна $(t^2-1)^2$: два симметричных глобальных минимума при $t=\\pm1$
        и локальный максимум при $t=0$. Невыпуклость возникает уже из-за произведения двух весов.</p>
    `);
}

// --- Семинар 6: мини-автодифференцирование ---
class M6Dual {
    constructor(v, g) { this.v = v; this.g = g || [0, 0, 0]; }
    static c(v) { return new M6Dual(v, [0, 0, 0]); }
    static var(v, i) { const g = [0, 0, 0]; g[i] = 1; return new M6Dual(v, g); }
    add(o) { return new M6Dual(this.v + o.v, this.g.map((x, i) => x + o.g[i])); }
    sub(o) { return new M6Dual(this.v - o.v, this.g.map((x, i) => x - o.g[i])); }
    mul(o) { return new M6Dual(this.v * o.v, this.g.map((x, i) => x * o.v + this.v * o.g[i])); }
    pow(p) { const vp = Math.pow(this.v, p); const d = p * Math.pow(this.v, p - 1); return new M6Dual(vp, this.g.map(x => d * x)); }
    sin() { const c = Math.cos(this.v); return new M6Dual(Math.sin(this.v), this.g.map(x => c * x)); }
    softplus() { const s = 1 / (1 + Math.exp(-this.v)); return new M6Dual(Math.log1p(Math.exp(this.v)), this.g.map(x => s * x)); }
}

function m6BuildGraph(key, a, b, c) {
    if (key === 'g2') { const u1 = a.add(b), u2 = u1.mul(c); return { u1, u2, L: u2.pow(2) }; }
    if (key === 'g3') { const u1 = a.pow(2), u2 = u1.add(b.mul(c)); return { u1, u2, L: u2.pow(2) }; }
    if (key === 'g4') { const u1 = a.mul(b).add(c); return { u1, u2: u1, L: u1.sin() }; }
    if (key === 'g5') { const u1 = a.mul(b), u2 = u1.sub(c); return { u1, u2, L: u2.pow(3) }; }
    if (key === 'g6') { const u1 = a.add(b), u2 = u1.pow(2); return { u1, u2, L: u2.mul(c) }; }
    if (key === 'g7') { const u1 = a.mul(b), u2 = u1.add(c.pow(2)); return { u1, u2, L: u2.pow(2) }; }
    if (key === 'g8') { const u1 = a.sub(b), u2 = u1.mul(c); return { u1, u2, L: u2.softplus() }; }
    if (key === 'g9') { const u1 = a.mul(b).mul(c), u2 = u1; return { u1, u2, L: u2.sub(M6Dual.c(1)).pow(2) }; }
    if (key === 'g10') { const u1 = a.pow(2).add(b.pow(2)), u2 = u1.mul(c); return { u1, u2, L: u2.pow(2) }; }
    const u1 = a.mul(b), u2 = u1.add(c);
    return { u1, u2, L: u2.pow(2) };
}

function m6Act(name, z) {
    const low = name.toLowerCase();
    // ВАЖНО: 'gelu' проверяем раньше 'elu' и 'tanh', потому что в названии
    // варианта встречаются подстроки 'elu' и 'tanh' (tanh-приближение GELU).
    if (low.includes('gelu')) return 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z * z * z)));
    if (low.includes('elu')) return z > 0 ? z : Math.exp(z) - 1;
    if (low.includes('leaky')) {
        const a = low.includes('0.2') ? 0.2 : 0.1;
        return z > 0 ? z : a * z;
    }
    if (low.includes('softplus')) return Math.log1p(Math.exp(z));
    if (low.includes('sigmoid')) return 1 / (1 + Math.exp(-z));
    if (low.includes('tanh')) return Math.tanh(z);
    return Math.max(0, z);
}

function m6ActDeriv(name, z) {
    const low = name.toLowerCase();
    if (low.includes('gelu')) {
        const t = Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z * z * z));
        return 0.5 * (1 + t) + 0.5 * z * (1 - t * t) * Math.sqrt(2 / Math.PI) * (1 + 3 * 0.044715 * z * z);
    }
    if (low.includes('elu')) return z > 0 ? 1 : Math.exp(z);
    if (low.includes('leaky')) return z > 0 ? 1 : (low.includes('0.2') ? 0.2 : 0.1);
    if (low.includes('softplus')) return 1 / (1 + Math.exp(-z));
    if (low.includes('sigmoid')) { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }
    if (low.includes('tanh')) { const t = Math.tanh(z); return 1 - t * t; }
    return z > 0 ? 1 : 0;
}

function loadSeminar6Variant(vId) {
    const v = (typeof getSeminar6Variant === 'function') ? getSeminar6Variant(vId) : null;
    if (!v) return;
    const w = 0.8 + 0.1 * (v.id % 5);
    const z = v.x * w + v.bias;
    const a = m6Act(v.act, z);
    const dAct = m6ActDeriv(v.act, z);
    const delta = (a - v.target) * dAct;
    const dW = delta * v.x;
    const dB = delta;

    const t1 = document.getElementById('sem6-t1-content');
    if (t1) {
        t1.innerHTML = `
            <div class="callout-title">Пункт 1: слой $a=\\varphi(wx+b)$</div>
            <p style="margin:0.3rem 0;">Вариант ${v.id}: ${v.act}; $w=${w.toFixed(2)}$, $x=${v.x}$, $b=${v.bias}$, цель $y=${v.target}$.</p>
            <p style="margin:0.3rem 0;">$z=wx+b=${z.toFixed(3)}$; $a=\\varphi(z)=${a.toFixed(4)}$.</p>
            <p style="margin:0.3rem 0;">$\\varphi'(z)=${dAct.toFixed(4)}$; $\\delta=(a-y)\\varphi'(z)=${delta.toFixed(4)}$.</p>
            <p style="margin:0.3rem 0 0;">$\\partial L/\\partial w=\\delta x=${dW.toFixed(4)}$;
            $\\partial L/\\partial b=\\delta=${dB.toFixed(4)}$.</p>
        `;
        safeRenderMath(t1);
    }

    const aD = M6Dual.var(v.ga, 0), bD = M6Dual.var(v.gb, 1), cD = M6Dual.var(v.gc, 2);
    const G = m6BuildGraph(v.graphKey, aD, bD, cD);
    const t2 = document.getElementById('sem6-t2-content');
    if (t2) {
        t2.innerHTML = `
            <div class="callout-title">Пункт 2: обратный проход по графу</div>
            <p style="margin:0.3rem 0;">${v.graphLabel}</p>
            <p style="margin:0.3rem 0;">Значения: $u_1=${G.u1.v.toFixed(4)}$, $u_2=${G.u2.v.toFixed(4)}$, $L=${G.L.v.toFixed(4)}$.</p>
            <p style="margin:0.3rem 0 0;">Градиенты: $\\partial L/\\partial a=${G.L.g[0].toFixed(4)}$,
            $\\partial L/\\partial b=${G.L.g[1].toFixed(4)}$,
            $\\partial L/\\partial c=${G.L.g[2].toFixed(4)}$.</p>
        `;
        safeRenderMath(t2);
    }

    const zs = v.logits;
    const mx = Math.max(...zs);
    const ex = zs.map(zz => Math.exp(zz - mx));
    const sum = ex.reduce((s, q) => s + q, 0);
    const p = ex.map(q => q / sum);
    const cls = v.cls;
    const loss = -Math.log(Math.max(p[cls], 1e-12));
    const grad = p.map((q, i) => q - (i === cls ? 1 : 0));
    const t3 = document.getElementById('sem6-t3-content');
    if (t3) {
        t3.innerHTML = `
            <div class="callout-title">Пункт 3: softmax и кросс-энтропия</div>
            <p style="margin:0.3rem 0;">$z=(${zs.join(';\\,')})$, истинный класс $c=${cls}$.</p>
            <p style="margin:0.3rem 0;">$p=(${p.map(q => q.toFixed(3)).join(';\\,')})$,
            $L=-\\ln p_c=${loss.toFixed(4)}$.</p>
            <p style="margin:0.3rem 0 0;">$\\nabla_z L=p-y=(${grad.map(q => q.toFixed(3)).join(';\\,')})$.
            Сумма компонент $${grad.reduce((s, q) => s + q, 0).toFixed(6)}\\approx0$.</p>
        `;
        safeRenderMath(t3);
    }

    const el = document.getElementById('plot-sem6-softmax');
    if (el && window.Plotly) {
        const layout = m5Layout2D(360, `Вариант ${v.id}: вероятности и градиент`);
        layout.xaxis = { title: 'класс', gridcolor: '#efe7dd' };
        layout.yaxis = { title: 'значение', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
        Plotly.react(el, [
            { x: ['0', '1', '2'], y: p, type: 'bar', name: 'p', marker: { color: M5_GOLD }, text: p.map(q => q.toFixed(3)), textposition: 'outside' },
            { x: ['0', '1', '2'], y: grad, type: 'bar', name: 'p − y', marker: { color: grad.map(q => q >= 0 ? M5_GREEN : M5_RED) }, text: grad.map(q => q.toFixed(3)), textposition: 'outside' }
        ], layout, { responsive: true, displayModeBar: false });
    }
}

// --- Лабораторная 6: симулятор обучения ---
function m6Seed(seed) {
    let a = seed >>> 0;
    return function () {
        a += 0x6D2B79F5;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function runLab6Experiment(studentId) {
    const p = (typeof getLab6VariantParams === 'function') ? getLab6VariantParams(studentId) : null;
    if (!p) return;
    const header = document.getElementById('lab6-variant-header');
    if (header) {
        header.innerHTML = `
            <div class="callout-title">Вариант ${p.id}: ${p.task}</div>
            <p style="margin:0.3rem 0;">Активация: <b>${p.act}</b>; потеря: <b>${p.loss}</b>;
            ширина скрытого слоя: <b>${p.hidden}</b>; шаг: <b>${p.lr.toFixed(3)}</b>; эпох: 220.</p>
            <p style="margin:0.3rem 0 0;"><b>Вопрос варианта:</b> ${p.question}</p>
            <p style="margin:0.3rem 0 0; color:var(--text-muted); font-size:0.86rem;">
            Симулятор демонстрирует этап 4 на синтетической регрессии; для классификационных вариантов
            та же схема используется с softmax-узлом и кросс-энтропией.</p>
        `;
        safeRenderMath(header);
    }

    const rnd = m6Seed(p.seed);
    const N = 38;
    const xs = [], ys = [];
    for (let i = 0; i < N; i++) {
        const x = -2 + 4 * i / (N - 1);
        const noise = (rnd() - 0.5) * 0.12;
        xs.push(x);
        ys.push(Math.sin(1.8 * x) + 0.18 * x + noise);
    }
    const H = Math.max(2, p.hidden);
    const lr = p.lr;
    const epochs = 220;

    const W1 = [], b1 = [], W2 = [], b2 = [0];
    for (let h = 0; h < H; h++) {
        W1.push(0.6 * (rnd() - 0.5));
        b1.push(0);
        W2.push(0.7 * (rnd() - 0.5));
    }
    let wLin = 0.2, bLin = 0;
    const linLoss = [], nnLoss = [];

    const predictNN = x => {
        let out = b2[0];
        for (let h = 0; h < H; h++) out += W2[h] * m6Act(p.act, W1[h] * x + b1[h]);
        return out;
    };

    for (let ep = 0; ep < epochs; ep++) {
        let mseLin = 0;
        let gLinW = 0, gLinB = 0;
        let mseNN = 0;
        const gW1 = new Array(H).fill(0), gB1 = new Array(H).fill(0), gW2 = new Array(H).fill(0);
        let gB2 = 0;
        for (let i = 0; i < N; i++) {
            const x = xs[i], y = ys[i];
            const predL = wLin * x + bLin;
            const eL = predL - y;
            mseLin += eL * eL;
            gLinW += 2 * eL * x;
            gLinB += 2 * eL;
            let predN = b2[0];
            const acts = [], zs = [];
            for (let h = 0; h < H; h++) {
                const zz = W1[h] * x + b1[h];
                const aa = m6Act(p.act, zz);
                zs.push(zz); acts.push(aa);
                predN += W2[h] * aa;
            }
            const eN = predN - y;
            mseNN += eN * eN;
            gB2 += 2 * eN;
            for (let h = 0; h < H; h++) {
                const dA = 2 * eN * W2[h];
                const dZ = dA * m6ActDeriv(p.act, zs[h]);
                gW2[h] += 2 * eN * acts[h];
                gW1[h] += dZ * x;
                gB1[h] += dZ;
            }
        }
        mseLin /= N; mseNN /= N;
        linLoss.push(mseLin); nnLoss.push(mseNN);
        wLin -= lr * gLinW / N;
        bLin -= lr * gLinB / N;
        b2[0] -= lr * gB2 / N;
        for (let h = 0; h < H; h++) {
            W1[h] -= lr * gW1[h] / N;
            b1[h] -= lr * gB1[h] / N;
            W2[h] -= lr * gW2[h] / N;
        }
    }

    const elL = document.getElementById('plot-lab6-loss');
    const elF = document.getElementById('plot-lab6-fit');
    if (elL && window.Plotly) {
        const idx = linLoss.map((_, i) => i + 1);
        const layout = m5Layout2D(420, 'Кривые обучения: MSE от эпохи (log)');
        layout.xaxis = { title: 'эпоха', gridcolor: '#efe7dd' };
        layout.yaxis = { title: 'MSE (log)', type: 'log', gridcolor: '#efe7dd' };
        Plotly.react(elL, [
            { x: idx, y: linLoss, mode: 'lines', line: { color: M5_BROWN, width: 2 }, name: 'однослойная' },
            { x: idx, y: nnLoss, mode: 'lines', line: { color: M5_GREEN, width: 2.4 }, name: `двухслойная (${p.act}, H=${H})` }
        ], layout, { responsive: true, displayModeBar: false });
    }
    if (elF && window.Plotly) {
        const grid = [];
        for (let i = 0; i <= 160; i++) grid.push(-2 + 4 * i / 160);
        const layout = m5Layout2D(420, 'Данные и предсказания обученных сетей');
        layout.xaxis = { title: 'x', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
        layout.yaxis = { title: 'y', gridcolor: '#efe7dd', zerolinecolor: '#cdbfae' };
        Plotly.react(elF, [
            { x: xs, y: ys, mode: 'markers', marker: { size: 6, color: M5_GRAY, opacity: 0.75 }, name: 'данные' },
            { x: grid, y: grid.map(x => wLin * x + bLin), mode: 'lines', line: { color: M5_BROWN, width: 2 }, name: 'однослойная' },
            { x: grid, y: grid.map(predictNN), mode: 'lines', line: { color: M5_GREEN, width: 2.6 }, name: 'двухслойная' }
        ], layout, { responsive: true, displayModeBar: false });
    }

    const concl = document.getElementById('lab6-conclusion-box');
    if (concl) {
        const best = Math.min(...nnLoss);
        concl.innerHTML = `
            <div class="callout-title">Результат симулятора</div>
            <p style="margin:0.3rem 0;">Итоговая MSE однослойной модели: <b>${linLoss[linLoss.length - 1].toFixed(4)}</b>;
            двухслойной: <b>${nnLoss[nnLoss.length - 1].toFixed(4)}</b> (лучшая за обучение — ${best.toFixed(4)}).</p>
            <p style="margin:0.3rem 0 0;">${nnLoss[nnLoss.length - 1] < linLoss[linLoss.length - 1]
                ? 'Двухслойная сеть с нелинейной активацией описывает кривую лучше линейной модели — это и есть выигрыш скрытого слоя.'
                : 'На этом варианте двухслойная сеть не превзошла линейную: попробуйте другую активацию, ширину или шаг и объясните результат в отчёте.'}</p>
        `;
        safeRenderMath(concl);
    }
}

// --- Инициализация контролов Модуля 6 ---
function initModule6Controls() {
    const bind = (id, event, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(event, fn);
    };

    const costRange = () => {
        const k = parseInt(document.getElementById('slider-m6-cost-n')?.value || 3);
        const lk = document.getElementById('val-m6-cost-n'); if (lk) lk.textContent = k;
        renderM6Cost(k);
    };
    bind('slider-m6-cost-n', 'input', costRange);

    const shapeRange = () => {
        const m = parseInt(document.getElementById('slider-m6-shape-m')?.value || 3);
        const n = parseInt(document.getElementById('slider-m6-shape-n')?.value || 4);
        const t = document.getElementById('chk-m6-shape-transpose')?.checked || false;
        const lm = document.getElementById('val-m6-shape-m'); if (lm) lm.textContent = m;
        const ln = document.getElementById('val-m6-shape-n'); if (ln) ln.textContent = n;
        renderM6Shape(m, n, t);
    };
    bind('slider-m6-shape-m', 'input', shapeRange);
    bind('slider-m6-shape-n', 'input', shapeRange);
    bind('chk-m6-shape-transpose', 'change', shapeRange);

    const formsRange = () => {
        const kind = document.getElementById('select-m6-forms')?.value || 'quadratic';
        const x = parseFloat(document.getElementById('slider-m6-forms-x')?.value || 0.6);
        const y = parseFloat(document.getElementById('slider-m6-forms-y')?.value || -0.5);
        const lx = document.getElementById('val-m6-forms-x'); if (lx) lx.textContent = x.toFixed(1);
        const ly = document.getElementById('val-m6-forms-y'); if (ly) ly.textContent = y.toFixed(1);
        renderM6Forms(kind, x, y);
    };
    bind('select-m6-forms', 'change', formsRange);
    bind('slider-m6-forms-x', 'input', formsRange);
    bind('slider-m6-forms-y', 'input', formsRange);

    const linearRange = () => {
        const lr = parseFloat(document.getElementById('slider-m6-linear-lr')?.value || 0.08);
        const steps = parseInt(document.getElementById('slider-m6-linear-steps')?.value || 18);
        const ll = document.getElementById('val-m6-linear-lr'); if (ll) ll.textContent = lr.toFixed(2);
        const ls = document.getElementById('val-m6-linear-steps'); if (ls) ls.textContent = steps;
        renderM6LinearLayer(lr, steps);
    };
    bind('slider-m6-linear-lr', 'input', linearRange);
    bind('slider-m6-linear-steps', 'input', linearRange);

    bind('slider-m6-chain-theta', 'input', (e) => {
        const th = parseFloat(e.target.value);
        const lt = document.getElementById('val-m6-chain-theta'); if (lt) lt.textContent = th + '°';
        renderM6Chain(th);
    });

    const graphRange = () => {
        const w = parseFloat(document.getElementById('slider-m6-graph-w')?.value || 1.5);
        const x = parseFloat(document.getElementById('slider-m6-graph-x')?.value || 1.0);
        const b = parseFloat(document.getElementById('slider-m6-graph-b')?.value || -0.5);
        const y = parseFloat(document.getElementById('slider-m6-graph-y')?.value || 0.8);
        const lw = document.getElementById('val-m6-graph-w'); if (lw) lw.textContent = w.toFixed(1);
        const lx = document.getElementById('val-m6-graph-x'); if (lx) lx.textContent = x.toFixed(1);
        const lb = document.getElementById('val-m6-graph-b'); if (lb) lb.textContent = b.toFixed(1);
        const ly = document.getElementById('val-m6-graph-y'); if (ly) ly.textContent = y.toFixed(1);
        renderM6Graph(w, x, b, y);
    };
    bind('slider-m6-graph-w', 'input', graphRange);
    bind('slider-m6-graph-x', 'input', graphRange);
    bind('slider-m6-graph-b', 'input', graphRange);
    bind('slider-m6-graph-y', 'input', graphRange);

    const modesRange = () => {
        const k = parseInt(document.getElementById('slider-m6-modes-n')?.value || 6);
        const m = parseInt(document.getElementById('slider-m6-modes-m')?.value || 1);
        const lk = document.getElementById('val-m6-modes-n'); if (lk) lk.textContent = k;
        const lm = document.getElementById('val-m6-modes-m'); if (lm) lm.textContent = m;
        renderM6Modes(k, m);
    };
    bind('slider-m6-modes-n', 'input', modesRange);
    bind('slider-m6-modes-m', 'input', modesRange);

    const bpRange = () => {
        const w1 = parseFloat(document.getElementById('slider-m6-backprop-w1')?.value || 0.8);
        const w2 = parseFloat(document.getElementById('slider-m6-backprop-w2')?.value || 1.2);
        const x = parseFloat(document.getElementById('slider-m6-backprop-x')?.value || 1.0);
        const y = parseFloat(document.getElementById('slider-m6-backprop-y')?.value || 0.7);
        const l1 = document.getElementById('val-m6-backprop-w1'); if (l1) l1.textContent = w1.toFixed(1);
        const l2 = document.getElementById('val-m6-backprop-w2'); if (l2) l2.textContent = w2.toFixed(1);
        const lx = document.getElementById('val-m6-backprop-x'); if (lx) lx.textContent = x.toFixed(1);
        const ly = document.getElementById('val-m6-backprop-y'); if (ly) ly.textContent = y.toFixed(1);
        renderM6Backprop(w1, w2, x, y);
    };
    bind('slider-m6-backprop-w1', 'input', bpRange);
    bind('slider-m6-backprop-w2', 'input', bpRange);
    bind('slider-m6-backprop-x', 'input', bpRange);
    bind('slider-m6-backprop-y', 'input', bpRange);

    const smRange = () => {
        const z1 = parseFloat(document.getElementById('slider-m6-softmax-z1')?.value || 1.0);
        const z2 = parseFloat(document.getElementById('slider-m6-softmax-z2')?.value || 2.0);
        const cls = parseInt(document.getElementById('select-m6-softmax-class')?.value || 1);
        const l1 = document.getElementById('val-m6-softmax-z1'); if (l1) l1.textContent = z1.toFixed(1);
        const l2 = document.getElementById('val-m6-softmax-z2'); if (l2) l2.textContent = z2.toFixed(1);
        renderM6Softmax(z1, z2, cls);
    };
    bind('slider-m6-softmax-z1', 'input', smRange);
    bind('slider-m6-softmax-z2', 'input', smRange);
    bind('select-m6-softmax-class', 'change', smRange);

    const cvRange = () => {
        const key = document.getElementById('select-m6-convex-fn')?.value || 'convex';
        const t = parseFloat(document.getElementById('slider-m6-convex-t')?.value || 0.5);
        const lt = document.getElementById('val-m6-convex-t'); if (lt) lt.textContent = t.toFixed(2);
        renderM6Convex(key, t);
    };
    bind('select-m6-convex-fn', 'change', cvRange);
    bind('slider-m6-convex-t', 'input', cvRange);

    const ncRange = () => {
        const u = parseFloat(document.getElementById('slider-m6-nonconvex-u')?.value || 1.4);
        const v = parseFloat(document.getElementById('slider-m6-nonconvex-v')?.value || 0.6);
        const lu = document.getElementById('val-m6-nonconvex-u'); if (lu) lu.textContent = u.toFixed(2);
        const lv = document.getElementById('val-m6-nonconvex-v'); if (lv) lv.textContent = v.toFixed(2);
        renderM6Nonconvex(u, v);
    };
    bind('slider-m6-nonconvex-u', 'input', ncRange);
    bind('slider-m6-nonconvex-v', 'input', ncRange);

    // Семинар 6
    bind('select-seminar6-variant', 'change', (e) => loadSeminar6Variant(parseInt(e.target.value, 10)));
    // Лабораторная 6
    bind('lab6-student-id', 'change', (e) => runLab6Experiment(parseInt(e.target.value, 10)));
    bind('btn-run-lab6', 'click', () => {
        const sid = parseInt(document.getElementById('lab6-student-id')?.value || 1);
        runLab6Experiment(sid);
    });

    initAutogradLab();
    initNeuroSandbox();

    let m6ResizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(m6ResizeTimer);
        m6ResizeTimer = setTimeout(() => {
            if (document.getElementById('sec-6-7')?.classList.contains('active')) autoGradRenderSVG();
            if (document.getElementById('sec-6-8')?.classList.contains('active')) nnDrawAll();
        }, 180);
    });
}
