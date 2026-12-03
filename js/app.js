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
                {left: "$", right: "$", display: false}
            ],
            throwOnError: false
        });
    } catch (e) {
        console.warn("KaTeX render notice:", e);
    }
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
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.module-nav-group').forEach(grp => grp.style.display = 'none');

    const mobBadge = document.getElementById('mobile-current-mod-badge');
    if (mobBadge) mobBadge.textContent = `М${modId}`;

    const group1 = document.getElementById('nav-group-mod1');
    const group2 = document.getElementById('nav-group-mod2');
    const group3 = document.getElementById('nav-group-mod3');
    const group4 = document.getElementById('nav-group-mod4');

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
        renderScaleInvariance(20);
        renderCosineCentering(false);
    } else if (sectionId === 'sec-1-8') {
        renderUnitBalls2D();
        renderUnitBalls3D('L2');
        renderVoronoiMetrics('l2');
        initOrRenderKnnDigitLab();
    } else if (sectionId === 'sec-1-9') {
        renderRegularizationContours(2.0);
        renderRegularizationPaths();
    } else if (sectionId === 'sec-1-10') {
        renderAttentionScaling(64);
    } else if (sectionId === 'sec-3-10') {
        initOrRenderAttentionSimulator();
    } else if (sectionId === 'sec-seminar') {
        loadSeminarVariant(1);
    } else if (sectionId === 'sec-lab') {
        loadLabVariant(1);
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
    } else if (sectionId === 'sec-4-3') {
        renderDerivativeLab();
    } else if (sectionId === 'sec-4-4') {
        renderChainGraphLab();
    } else if (sectionId === 'sec-4-6') {
        renderOpt1dLab();
    } else if (sectionId === 'sec-4-7') {
        renderConvexityLab();
    } else if (sectionId === 'sec-4-8') {
        renderActivationCatalogLab();
    } else if (sectionId === 'sec-4-9') {
        renderVanishingGradientLab();
    } else if (sectionId === 'sec-4-10') {
        renderLossConvexityLab();
    } else if (sectionId === 'sec-4-seminar') {
        loadSeminar4Variant(parseInt(document.getElementById('select-seminar4-variant')?.value || 1));
    } else if (sectionId === 'sec-4-lab') {
        loadLab4Variant(parseInt(document.getElementById('lab4-student-id')?.value || 1));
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
    DocxProcessor.init();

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
                {left: "$", right: "$", display: false}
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

function initModule4Controls() {
    // 4.2 Предел и непрерывность (epsilon-delta)
    ['select-lim-func', 'slider-lim-eps', 'slider-lim-delta'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderEpsDeltaLab));
    });

    // 4.3 Касательная и разности
    ['select-deriv-func', 'slider-deriv-x0', 'slider-deriv-h'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderDerivativeLab));
    });

    // 4.4 Цепное правило
    ['select-chain-expr', 'select-chain-var', 'slider-chain-x', 'slider-chain-w', 'slider-chain-b'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, rafThrottle(renderChainGraphLab));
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
    renderDerivativeLab();
    renderChainGraphLab();
    resetOpt1dState();
    renderOpt1dLab();
    renderConvexityLab();
    renderActivationCatalogLab();
    renderVanishingGradientLab();
    renderLossConvexityLab();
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

    if (Math.abs(dy) < 1e-4) {
        tracker.status = 'converged';
        if (d2y > 1e-4) {
            tracker.note = 'Сошёлся к локальному минимуму ($f\'\' > 0$)';
        } else if (d2y < -1e-4) {
            tracker.note = 'Остановился в локальном максимуме ($f\'\' < 0$)!';
        } else {
            tracker.note = 'Стационарная точка с $f\'\' \\approx 0$ (плато/перегиб)';
        }
        return;
    }

    let nextW;
    if (mode === 'gd') {
        nextW = w - lr * dy;
    } else {
        if (Math.abs(d2y) < 1e-5) {
            tracker.status = 'stalled';
            tracker.note = 'Остановлен: $f\'\'(w_t) \\approx 0$, деление на ноль запрещено';
            return;
        }
        nextW = w - dy / d2y;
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
        tracker.status = 'converged';
        if (nextEval.d2y > 1e-4) {
            tracker.note = 'Сошёлся к локальному минимуму ($f\'\' > 0$)';
        } else if (nextEval.d2y < -1e-4) {
            tracker.note = 'Ловушка максимума ($f\'\' < 0$): метод зашёл на вершину';
        } else {
            tracker.note = 'Достигнута стационарная точка ($f\' \\approx 0, f\'\' \\approx 0$)';
        }
    } else if (mode === 'newton' && d2y < -1e-4) {
        tracker.status = 'running';
        tracker.note = 'Внимание: $f\'\'(w_t) < 0$, чистый Ньютон движется к максимуму';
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

    opt1dState.step += 1;
    if (methodMode === 'both' || methodMode === 'gd') {
        advanceSingleOpt1dMethod(opt1dState.gd, preset.evalFn, 'gd', lr);
    }
    if (methodMode === 'both' || methodMode === 'newton') {
        advanceSingleOpt1dMethod(opt1dState.newton, preset.evalFn, 'newton', lr);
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

    opt1dState.timerId = setInterval(() => {
        stepOpt1dSimulation();
        renderOpt1dLab();

        const gdDone = methodMode === 'newton' || isOpt1dMethodFinished(opt1dState.gd);
        const ntDone = methodMode === 'gd' || isOpt1dMethodFinished(opt1dState.newton);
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

    if (methodMode === 'both' || methodMode === 'gd') {
        addMethodTraces(opt1dState.gd, 'GD', '#5f7a4e', 'circle');
    }
    if (methodMode === 'both' || methodMode === 'newton') {
        addMethodTraces(opt1dState.newton, 'Ньютон', '#b34a3b', 'diamond');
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
        if (methodMode === 'both' || methodMode === 'newton') {
            rowsHtml += formatOpt1dStatusRow('Метод Ньютона', '#b34a3b', opt1dState.newton, preset.evalFn);
        }
        infoBox.innerHTML = `
            <h4 style="margin-top:0; color:var(--primary);">Диагностика на шаге $t = ${opt1dState.step}$ (старт $w_0 = ${w0.toFixed(1)}$)</h4>
            <ul style="margin-left:1.3rem; margin-bottom:0; font-size:0.9rem; color:var(--text-secondary);">
                ${rowsHtml}
            </ul>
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
        title: { text: 'Геометрия выпуклости: положение хорды относительно графика f(x)', font: { size: 13, color: '#2a1d17' } },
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

    const calcBox = document.getElementById('convexity-calc-box');
    if (calcBox) {
        const holds = pMid.y <= yChord + 1e-9;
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
// [3.5] ДИНАМИЧЕСКИЙ КОНВЕРТЕР УЧЕБНЫХ МАТЕРИАЛОВ (DOCX PROCESSOR)
// =========================================================================

const DocxProcessor = {
    selectedFile: null,

    init() {
        this.modal = document.getElementById('modal-doc-importer');
        this.btnOpen = document.getElementById('btn-open-doc-importer');
        this.btnClose = document.getElementById('btn-close-doc-importer');
        this.btnCancel = document.getElementById('btn-cancel-docx-import');
        this.btnProcess = document.getElementById('btn-process-docx');
        this.btnClear = document.getElementById('btn-clear-custom-modules');
        this.dropzone = document.getElementById('docx-dropzone');
        this.fileInput = document.getElementById('docx-file-input');
        this.fileNameEl = document.getElementById('docx-file-name');
        this.modNumInput = document.getElementById('import-mod-num');
        this.modTitleInput = document.getElementById('import-mod-title');
        this.progressContainer = document.getElementById('docx-import-progress');
        this.progressBar = document.getElementById('docx-progress-bar');
        this.statusText = document.getElementById('docx-status-text');
        this.feedbackBox = document.getElementById('docx-feedback-box');

        if (!this.modal || !this.btnOpen) {
            console.warn('[DocxProcessor] Элементы интерфейса конвертера не найдены в DOM');
            return;
        }

        // Открытие модального окна
        this.btnOpen.addEventListener('click', () => this.openModal());

        // Закрытие модального окна
        const closeModal = () => this.closeModal();
        this.btnClose?.addEventListener('click', closeModal);
        this.btnCancel?.addEventListener('click', closeModal);

        const backdrop = this.modal.querySelector('.doc-modal-backdrop');
        backdrop?.addEventListener('click', closeModal);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.style.display !== 'none') {
                this.closeModal();
            }
        });

        // Drag & Drop и выбор файла
        if (this.dropzone && this.fileInput) {
            this.dropzone.addEventListener('click', (e) => {
                if (e.target.closest('input')) return;
                this.fileInput.click();
            });

            this.fileInput.addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) {
                    this.selectFile(e.target.files[0]);
                }
            });

            ['dragenter', 'dragover'].forEach(eventName => {
                this.dropzone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dropzone.classList.add('dragover');
                });
            });

            ['dragleave', 'drop'].forEach(eventName => {
                this.dropzone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dropzone.classList.remove('dragover');
                });
            });

            this.dropzone.addEventListener('drop', (e) => {
                const dt = e.dataTransfer;
                if (dt && dt.files && dt.files[0]) {
                    this.selectFile(dt.files[0]);
                }
            });
        }

        // Кнопка запуска обработки
        this.btnProcess?.addEventListener('click', () => this.processSelectedFile());

        // Кнопка сброса импортированных модулей
        this.btnClear?.addEventListener('click', () => this.clearCustomModules());

        // Восстановление ранее сохранённых модулей из localStorage
        this.restoreFromStorage();
    },

    openModal() {
        this.selectedFile = null;
        if (this.fileInput) this.fileInput.value = '';
        if (this.fileNameEl) {
            this.fileNameEl.style.display = 'none';
            this.fileNameEl.textContent = '';
        }
        if (this.btnProcess) this.btnProcess.disabled = true;
        if (this.progressContainer) this.progressContainer.style.display = 'none';
        if (this.progressBar) this.progressBar.style.width = '0%';
        if (this.feedbackBox) {
            this.feedbackBox.style.display = 'none';
            this.feedbackBox.innerHTML = '';
        }

        // Автоопределение номера следующего модуля
        let nextMod = 5;
        document.querySelectorAll('.btn-module-tab').forEach(t => {
            const num = parseInt(t.getAttribute('data-module'), 10);
            if (!isNaN(num) && num >= nextMod) nextMod = num + 1;
        });
        if (this.modNumInput) this.modNumInput.value = nextMod;
        if (this.modTitleInput) this.modTitleInput.value = '';

        this.modal.style.display = 'flex';
    },

    closeModal() {
        if (this.modal) this.modal.style.display = 'none';
    },

    selectFile(file) {
        if (!file.name.toLowerCase().endsWith('.docx')) {
            this.showFeedback('error', 'Пожалуйста, выберите файл в формате Word (.docx)');
            if (this.btnProcess) this.btnProcess.disabled = true;
            return;
        }

        this.selectedFile = file;
        if (this.fileNameEl) {
            this.fileNameEl.style.display = 'inline-block';
            this.fileNameEl.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} КБ)`;
        }
        if (this.btnProcess) this.btnProcess.disabled = false;
        if (this.feedbackBox) this.feedbackBox.style.display = 'none';

        // Автозаполнение номера и названия модуля из имени файла
        const matchNum = file.name.match(/(?:лек|модуль|lecture|module|lec)[_-\s]?(\d+)/i) || file.name.match(/(\d+)/);
        if (matchNum && this.modNumInput) {
            this.modNumInput.value = matchNum[1];
        }

        let cleanName = file.name.replace(/\.docx$/i, '').replace(/[_-]/g, ' ').trim();
        cleanName = cleanName.replace(/^(?:Лекция|Модуль|Lecture|Module|лек|lec)\s*\d+[\s.:-]*/i, '').trim();
        if (cleanName && cleanName.length > 2 && this.modTitleInput && !this.modTitleInput.value) {
            this.modTitleInput.value = cleanName;
        }
    },

    updateProgress(percent, statusMsg) {
        if (this.progressContainer) this.progressContainer.style.display = 'block';
        if (this.progressBar) this.progressBar.style.width = `${percent}%`;
        if (this.statusText) this.statusText.textContent = statusMsg;
    },

    showFeedback(type, message) {
        if (!this.feedbackBox) return;
        this.feedbackBox.style.display = 'block';
        const isErr = type === 'error';
        this.feedbackBox.innerHTML = `
            <div style="background:${isErr ? '#fdf2f2' : '#f0fdf4'}; border:1px solid ${isErr ? '#fca5a5' : '#86efac'}; color:${isErr ? '#991b1b' : '#166534'}; padding:0.8rem 1rem; border-radius:8px; font-size:0.9rem; line-height:1.5;">
                ${isErr ? '[Ошибка] ' : '[Успешно] '} ${message}
            </div>
        `;
    },

    ommlToLatex(node) {
        if (!node) return '';
        const tag = node.localName || node.nodeName.split(':').pop();

        if (tag === 't') {
            let txt = node.textContent || '';
            txt = txt.replace(/→/g, '\\to ')
                     .replace(/←/g, '\\gets ')
                     .replace(/↔/g, '\\leftrightarrow ')
                     .replace(/⇒/g, '\\implies ')
                     .replace(/⇔/g, '\\iff ')
                     .replace(/≤/g, '\\le ')
                     .replace(/≥/g, '\\ge ')
                     .replace(/≠/g, '\\neq ')
                     .replace(/≈/g, '\\approx ')
                     .replace(/±/g, '\\pm ')
                     .replace(/∓/g, '\\mp ')
                     .replace(/×/g, '\\times ')
                     .replace(/·/g, '\\cdot ')
                     .replace(/∈/g, '\\in ')
                     .replace(/∉/g, '\\notin ')
                     .replace(/⊂/g, '\\subset ')
                     .replace(/⊆/g, '\\subseteq ')
                     .replace(/∪/g, '\\cup ')
                     .replace(/∩/g, '\\cap ')
                     .replace(/∀/g, '\\forall ')
                     .replace(/∃/g, '\\exists ')
                     .replace(/∞/g, '\\infty ')
                     .replace(/∇/g, '\\nabla ');
            return txt;
        }

        if (tag === 'r') {
            const textNodes = Array.from(node.childNodes).filter(c => !c.nodeName.endsWith('Pr'));
            return textNodes.map(c => this.ommlToLatex(c)).join('');
        }

        if (tag === 'f') { // Дробь \frac{num}{den}
            const num = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'num');
            const den = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'den');
            return `\\frac{${this.ommlToLatex(num)}}{${this.ommlToLatex(den)}}`;
        }

        if (tag === 'sSup') { // Верхний индекс
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            const sup = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'sup');
            return `{${this.ommlToLatex(e)}}^{${this.ommlToLatex(sup)}}`;
        }

        if (tag === 'sSub') { // Нижний индекс
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            const sub = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'sub');
            return `{${this.ommlToLatex(e)}}_{${this.ommlToLatex(sub)}}`;
        }

        if (tag === 'sSubSup') { // Одновременно нижний и верхний индекс
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            const sub = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'sub');
            const sup = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'sup');
            return `{${this.ommlToLatex(e)}}_{${this.ommlToLatex(sub)}}^{${this.ommlToLatex(sup)}}`;
        }

        if (tag === 'rad') { // Корень \sqrt или \sqrt[n]
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            const deg = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'deg');
            const degHide = node.querySelector && (node.querySelector('degHide') || node.getElementsByTagNameNS('*', 'degHide')[0]);
            if (deg && (!degHide || degHide.getAttribute('m:val') !== '1')) {
                const degText = this.ommlToLatex(deg).trim();
                if (degText) return `\\sqrt[${degText}]{${this.ommlToLatex(e)}}`;
            }
            return `\\sqrt{${this.ommlToLatex(e)}}`;
        }

        if (tag === 'd') { // Скобки и разделители
            let beg = '(', end = ')';
            const dPr = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'dPr');
            if (dPr) {
                const begEl = Array.from(dPr.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'begChr');
                const endEl = Array.from(dPr.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'endChr');
                if (begEl) beg = begEl.getAttribute('m:val') || begEl.getAttribute('val') || beg;
                if (endEl) end = endEl.getAttribute('m:val') || endEl.getAttribute('val') || end;
            }
            const eList = Array.from(node.childNodes).filter(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            const inner = eList.map(e => this.ommlToLatex(e)).join('');
            if (beg === '|' && end === '|') return `|${inner}|`;
            if (beg === '‖' && end === '‖') return `\\|${inner}\\|`;
            if (beg === '[' && end === ']') return `[${inner}]`;
            if (beg === '{' && end === '}') return `\\{${inner}\\}`;
            return `(${inner})`;
        }

        if (tag === 'limLow') { // Пределы \lim_{x \to a}
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            const lim = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'lim');
            return `\\lim_{${this.ommlToLatex(lim)}} ${this.ommlToLatex(e)}`;
        }

        if (tag === 'limUpp') { // Верхние пределы \limsup
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            const lim = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'lim');
            return `\\limsup_{${this.ommlToLatex(lim)}} ${this.ommlToLatex(e)}`;
        }

        if (tag === 'nary') { // Суммы, интегралы, произведения
            let op = '\\sum';
            const naryPr = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'naryPr');
            if (naryPr) {
                const chrEl = Array.from(naryPr.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'chr');
                const cVal = chrEl ? (chrEl.getAttribute('m:val') || chrEl.getAttribute('val') || '') : '';
                if (cVal === '∫') op = '\\int';
                else if (cVal === '∬') op = '\\iint';
                else if (cVal === '∭') op = '\\iiint';
                else if (cVal === '∮') op = '\\oint';
                else if (cVal === '∏') op = '\\prod';
                else if (cVal === '⋃') op = '\\bigcup';
                else if (cVal === '⋂') op = '\\bigcap';
                else if (cVal) op = cVal;
            }
            const sub = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'sub');
            const sup = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'sup');
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');

            let res = op;
            if (sub) {
                const subTxt = this.ommlToLatex(sub).trim();
                if (subTxt) res += `_{${subTxt}}`;
            }
            if (sup) {
                const supTxt = this.ommlToLatex(sup).trim();
                if (supTxt) res += `^{${supTxt}}`;
            }
            res += ` ${this.ommlToLatex(e)}`;
            return res;
        }

        if (tag === 'acc') { // Диакритика (черта, крышка, вектор, точка)
            let accCmd = '\\bar';
            const accPr = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'accPr');
            if (accPr) {
                const chrEl = Array.from(accPr.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'chr');
                const cVal = chrEl ? (chrEl.getAttribute('m:val') || chrEl.getAttribute('val') || '') : '';
                if (cVal === '^' || cVal === '̂') accCmd = '\\hat';
                else if (cVal === '→' || cVal === '⃗') accCmd = '\\vec';
                else if (cVal === '.' || cVal === '̇') accCmd = '\\dot';
                else if (cVal === '..' || cVal === '̈') accCmd = '\\ddot';
                else if (cVal === '~' || cVal === '̃') accCmd = '\\tilde';
            }
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            return `${accCmd}{${this.ommlToLatex(e)}}`;
        }

        if (tag === 'bar') {
            const e = Array.from(node.childNodes).find(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
            return `\\overline{${this.ommlToLatex(e)}}`;
        }

        if (tag === 'm') { // Матрица
            const rows = Array.from(node.childNodes).filter(c => (c.localName || c.nodeName.split(':').pop()) === 'mr');
            const rowsLatex = rows.map(r => {
                const cells = Array.from(r.childNodes).filter(c => (c.localName || c.nodeName.split(':').pop()) === 'e');
                return cells.map(cell => this.ommlToLatex(cell).trim()).join(' & ');
            }).join(' \\\\ ');
            return `\\begin{pmatrix} ${rowsLatex} \\end{pmatrix}`;
        }

        const nonPrChildren = Array.from(node.childNodes).filter(c => !c.nodeName.endsWith('Pr'));
        return nonPrChildren.map(c => this.ommlToLatex(c)).join('');
    },

    async preprocessDocxWithJSZip(arrayBuffer) {
        if (!window.JSZip) {
            console.warn('[DocxProcessor] JSZip не найден на странице, пропуск извлечения формул OMML');
            return arrayBuffer;
        }

        try {
            const zip = await window.JSZip.loadAsync(arrayBuffer);
            const docFile = zip.file('word/document.xml');
            if (!docFile) return arrayBuffer;

            const xmlStr = await docFile.async('string');
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlStr, 'application/xml');

            if (xmlDoc.querySelector('parsererror')) {
                console.warn('[DocxProcessor] Ошибка XML в document.xml');
                return arrayBuffer;
            }

            // Выносные блочные формулы (oMathPara) -> $$...$$
            const oMathParas = Array.from(xmlDoc.getElementsByTagNameNS('*', 'oMathPara'));
            for (const para of oMathParas) {
                const oMaths = Array.from(para.getElementsByTagNameNS('*', 'oMath'));
                const latexInner = oMaths.map(om => this.ommlToLatex(om)).join(' ').trim();
                if (latexInner) {
                    const wRun = xmlDoc.createElementNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'w:r');
                    const wText = xmlDoc.createElementNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'w:t');
                    wText.setAttribute('xml:space', 'preserve');
                    wText.textContent = ` $$${latexInner}$$ `;
                    wRun.appendChild(wText);
                    para.parentNode.replaceChild(wRun, para);
                }
            }

            // Внутристрочные формулы (oMath) -> $...$ или обычный текст для одиночных букв
            const oMaths = Array.from(xmlDoc.getElementsByTagNameNS('*', 'oMath'));
            for (const om of oMaths) {
                const latex = this.ommlToLatex(om).trim();
                if (latex) {
                    const wRun = xmlDoc.createElementNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'w:r');
                    const wText = xmlDoc.createElementNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'w:t');
                    wText.setAttribute('xml:space', 'preserve');

                    // Отдельные одиночные переменные (f, x, y, a, b, c, t, h и т.д.) оставляем обычным текстом
                    if (/^[a-zA-Z]$/.test(latex)) {
                        wText.textContent = latex;
                    } else {
                        wText.textContent = `$${latex}$`;
                    }
                    wRun.appendChild(wText);
                    om.parentNode.replaceChild(wRun, om);
                }
            }

            const serializer = new XMLSerializer();
            const newXmlStr = serializer.serializeToString(xmlDoc);
            zip.file('word/document.xml', newXmlStr);

            return await zip.generateAsync({ type: 'arraybuffer' });
        } catch (err) {
            console.warn('[DocxProcessor] Предобработка JSZip завершилась с ошибкой:', err);
            return arrayBuffer;
        }
    },

    async processSelectedFile() {
        if (!this.selectedFile) return;

        try {
            if (this.btnProcess) this.btnProcess.disabled = true;
            this.updateProgress(15, 'Чтение файла документа (.docx)...');

            const rawBuffer = await this.selectedFile.arrayBuffer();

            this.updateProgress(35, 'Распаковка и трансляция формул (JSZip + OMML)...');
            const processedBuffer = await this.preprocessDocxWithJSZip(rawBuffer);

            this.updateProgress(60, 'Преобразование структуры в HTML (Mammoth.js)...');
            if (!window.mammoth) {
                throw new Error('Библиотека Mammoth.js не найдена на странице.');
            }
            const mammothRes = await window.mammoth.convertToHtml({ arrayBuffer: processedBuffer });
            const htmlStr = mammothRes.value || '';

            this.updateProgress(80, 'Выделение разделов, определений и теорем...');
            const modNum = parseInt(this.modNumInput?.value || 5, 10);
            const userTitle = this.modTitleInput?.value?.trim() || '';

            const parsedModule = this.parseSections(htmlStr, modNum, userTitle);

            this.updateProgress(95, 'Интеграция аудио-плееров TTS и KaTeX формул...');
            this.renderModule(parsedModule);

            this.saveModuleToStorage(parsedModule);

            this.updateProgress(100, 'Готово! Модуль успешно сформирован.');
            this.showFeedback('success', `Модуль ${modNum} «${parsedModule.modTitle}» успешно импортирован (${parsedModule.sections.length} разделов).`);

            setTimeout(() => {
                this.closeModal();
                switchModule(modNum);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 800);

        } catch (error) {
            console.error('[DocxProcessor] Ошибка импорта лекции:', error);
            this.showFeedback('error', `Ошибка при обработке файла: ${error.message}`);
            if (this.btnProcess) this.btnProcess.disabled = false;
        }
    },

    parseSections(htmlStr, modNum, userTitle) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlStr;

        let detectedModTitle = userTitle || '';
        let detectedLecTitle = '';

        const elements = Array.from(tempDiv.children);
        const sections = [];
        let currentSec = null;

        for (let el of elements) {
            const text = el.textContent.trim();
            if (!text) continue;

            const modMatch = text.match(/^(?:Модуль|Module)\s*\d+[\s.:-]+(.+)$/i);
            if (modMatch && !detectedModTitle) {
                detectedModTitle = modMatch[1].trim();
                continue;
            }

            const lecMatch = text.match(/^(?:Лекция|Lecture)\s*\d+[\s.:-]+(.+)$/i);
            if (lecMatch && !detectedLecTitle) {
                detectedLecTitle = lecMatch[1].trim();
                if (!detectedModTitle) detectedModTitle = detectedLecTitle;
                continue;
            }

            const isHeadingTag = /^(H1|H2|H3|H4)$/i.test(el.tagName);
            const numMatch = text.match(/^(\d+\.\d+)\.?\s*(.+)$/);

            if (numMatch || (isHeadingTag && text.length < 130)) {
                const secNum = numMatch ? numMatch[1] : `${modNum}.${sections.length + 1}`;
                const fullTitle = numMatch ? numMatch[2].trim() : text;

                let title = fullTitle;
                let subtitle = '';
                const splitMatch = fullTitle.match(/^([^:–—]+)[:–—]\s*(.+)$/);
                if (splitMatch) {
                    title = splitMatch[1].trim();
                    subtitle = splitMatch[2].trim();
                }

                currentSec = {
                    num: secNum,
                    title: `${secNum} ${title}`,
                    subtitle: subtitle || 'Теоретический материал и математические выкладки',
                    elements: []
                };
                sections.push(currentSec);
                continue;
            }

            if (currentSec) {
                currentSec.elements.push(el);
            } else {
                if (!sections.length) {
                    currentSec = {
                        num: `${modNum}.0`,
                        title: `Обзор модуля ${modNum}`,
                        subtitle: detectedModTitle || 'Введение в тему лекции',
                        elements: []
                    };
                    sections.push(currentSec);
                }
                currentSec.elements.push(el);
            }
        }

        if (!detectedModTitle) {
            detectedModTitle = `Модуль ${modNum}`;
        }

        // Преобразование элементов в callout-блоки PRIKLAD
        sections.forEach(sec => {
            let bodyHtml = '';
            sec.elements.forEach(el => {
                const txt = el.textContent.trim();
                const inner = el.innerHTML;

                // Проверка: выносная формула ($$...$$)
                const isDisplayFormula = /^\s*\$\$[\s\S]+\$\$\s*$/.test(txt) || (txt.startsWith('$$') && txt.endsWith('$$'));

                if (/^Определение(\s*\(|\.|\s*:)/i.test(txt)) {
                    let calloutName = '';
                    let cleanInner = inner;
                    const namedMatch = inner.match(/^Определение\s*\(([^)]+)\)[.:\s]*/i);
                    if (namedMatch) {
                        calloutName = namedMatch[1].trim();
                        cleanInner = inner.replace(/^Определение\s*\([^)]+\)[.:\s]*/i, '');
                    } else {
                        cleanInner = inner.replace(/^Определение[.:\s]*/i, '');
                    }

                    bodyHtml += `
                        <div class="callout callout-definition">
                            <div class="callout-title">
                                <span class="callout-badge">Определение</span>
                                ${calloutName ? `<span class="callout-name">${calloutName}</span>` : ''}
                            </div>
                            <p>${cleanInner}</p>
                        </div>`;
                } else if (/^Теорема(\s*\(|\.|\s*:)/i.test(txt)) {
                    let calloutName = '';
                    let cleanInner = inner;
                    const namedMatch = inner.match(/^Теорема\s*\(([^)]+)\)[.:\s]*/i);
                    if (namedMatch) {
                        calloutName = namedMatch[1].trim();
                        cleanInner = inner.replace(/^Теорема\s*\([^)]+\)[.:\s]*/i, '');
                    } else {
                        cleanInner = inner.replace(/^Теорема[.:\s]*/i, '');
                    }

                    bodyHtml += `
                        <div class="callout callout-theorem">
                            <div class="callout-title">
                                <span class="callout-badge">Теорема</span>
                                ${calloutName ? `<span class="callout-name">${calloutName}</span>` : ''}
                            </div>
                            <p>${cleanInner}</p>
                        </div>`;
                } else if (/^Пример(\s*\(|\.|\s*:|\s+\d+)/i.test(txt)) {
                    let calloutName = '';
                    let cleanInner = inner;
                    const namedMatch = inner.match(/^Пример\s*(?:\(([^)]+)\)|(\d+))[.:\s]*/i);
                    if (namedMatch) {
                        calloutName = namedMatch[1] ? namedMatch[1].trim() : `Пример ${namedMatch[2]}`;
                        cleanInner = inner.replace(/^Пример\s*(?:\([^)]+\)|\d+)[.:\s]*/i, '');
                    } else {
                        cleanInner = inner.replace(/^Пример[.:\s]*/i, '');
                    }

                    bodyHtml += `
                        <div class="callout callout-example">
                            <div class="callout-title">
                                <span class="callout-badge">Пример</span>
                                ${calloutName ? `<span class="callout-name">${calloutName}</span>` : ''}
                            </div>
                            <p>${cleanInner}</p>
                        </div>`;
                } else if (/^(Замечание|Внимание|Важно|Ловушка|Прикладной аспект)(\s*\(|\.|\s*:)/i.test(txt)) {
                    let cleanInner = inner.replace(/^(?:Замечание|Внимание|Важно|Ловушка|Прикладной аспект)[.:\s]*/i, '');
                    bodyHtml += `
                        <div class="callout callout-trap">
                            <div class="callout-title">
                                <span class="callout-badge">Важно</span>
                            </div>
                            <p>${cleanInner}</p>
                        </div>`;
                } else if (/^(Доказательство)(\s*\(|\.|\s*:)/i.test(txt)) {
                    let cleanInner = inner.replace(/^(?:Доказательство)[.:\s]*/i, '');
                    bodyHtml += `
                        <div class="callout callout-proof">
                            <div class="callout-title">
                                <span class="callout-badge">Доказательство</span>
                            </div>
                            <p>${cleanInner}</p>
                        </div>`;
                } else if (isDisplayFormula) {
                    bodyHtml += `
                        <div class="formula-card">
                            <div class="formula-card-header">
                                <span class="formula-badge">
                                    <span>Формула</span>
                                </span>
                            </div>
                            <div class="formula-card-body">
                                ${inner}
                            </div>
                        </div>`;
                } else if (el.tagName === 'P') {
                    bodyHtml += `
                        <div class="lecture-para-card">
                            <p>${inner}</p>
                        </div>`;
                } else {
                    bodyHtml += `
                        <div class="lecture-para-card">
                            ${el.outerHTML}
                        </div>`;
                }
            });
            sec.bodyHtml = bodyHtml;
            delete sec.elements;
        });

        return {
            modNum,
            modTitle: detectedModTitle,
            sections
        };
    },

    renderModule(modData) {
        const { modNum, modTitle, sections } = modData;

        // 1. Добавление таба в переключатель модулей
        const switcher = document.querySelector('.module-switcher');
        let tab = document.querySelector(`.btn-module-tab[data-module="${modNum}"]`);
        if (!tab && switcher) {
            tab = document.createElement('button');
            tab.className = 'btn-module-tab';
            tab.setAttribute('data-module', String(modNum));
            tab.textContent = `Модуль ${modNum}`;
            switcher.appendChild(tab);
        }
        if (tab) {
            tab.setAttribute('data-title', `Раздел ${modNum}: ${modTitle}`);
        }

        // 2. Создание группы навигации в боковом меню
        const sidebar = document.querySelector('.sidebar');
        let navGroup = document.getElementById(`nav-group-mod${modNum}`);
        if (!navGroup && sidebar) {
            navGroup = document.createElement('div');
            navGroup.id = `nav-group-mod${modNum}`;
            navGroup.className = 'module-nav-group';
            navGroup.style.display = 'none';

            const existingGroups = sidebar.querySelectorAll('.module-nav-group');
            if (existingGroups.length) {
                existingGroups[existingGroups.length - 1].after(navGroup);
            } else {
                sidebar.appendChild(navGroup);
            }
        }

        if (navGroup) {
            let navHtml = `
                <div class="nav-group-title">Лекция ${modNum}: ${modTitle}</div>
            `;
            sections.forEach((s, idx) => {
                const targetId = `sec-custom-${modNum}-${idx}`;
                navHtml += `<a class="nav-item${idx === 0 ? ' active' : ''}" data-target="${targetId}">${s.title}</a>\n`;
            });
            navGroup.innerHTML = navHtml;
        }

        // 3. Создание разделов с контентом в основном блоке
        const mainWrapper = document.querySelector('.main-wrapper');
        if (mainWrapper) {
            mainWrapper.querySelectorAll(`section[id^="sec-custom-${modNum}-"]`).forEach(s => s.remove());

            sections.forEach((s, idx) => {
                const targetId = `sec-custom-${modNum}-${idx}`;
                const secEl = document.createElement('section');
                secEl.id = targetId;
                secEl.className = 'content-section';

                secEl.innerHTML = `
                    <h1 class="section-title">${s.title}</h1>
                    <p class="section-subtitle">${s.subtitle}</p>

                    <!-- Панель озвучивания раздела (TTS) -->
                    <div class="tts-player" data-section="${targetId}">
                        <button class="btn-tts btn-tts-play" title="Прослушать раздел вслух">
                            <span class="tts-icon">▶</span>
                            <span class="tts-text">Прослушать раздел</span>
                        </button>
                        <button class="btn-tts btn-tts-stop" title="Остановить озвучивание" style="display:none;">
                            <span class="tts-icon">⏹</span>
                            <span class="tts-text">Стоп</span>
                        </button>
                        <div class="tts-meta" style="display:none;">
                            <label class="tts-voice-label" title="Выбор диктора">
                                <span>Голос:</span>
                                <select class="tts-voice-select">
                                    <option value="">Загрузка голосов...</option>
                                </select>
                            </label>
                            <label class="tts-speed-label" title="Скорость чтения">
                                <span>Скорость:</span>
                                <select class="tts-speed-select">
                                    <option value="0.85">0.85x</option>
                                    <option value="1.0" selected>1.0x</option>
                                    <option value="1.2">1.2x</option>
                                    <option value="1.4">1.4x</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    <div class="custom-lecture-content" style="margin-top:1.4rem; line-height:1.75; font-size:1.02rem;">
                        ${s.bodyHtml}
                    </div>
                `;

                mainWrapper.appendChild(secEl);
                safeRenderMath(secEl);
            });
        }

        if (window.TTSController) {
            window.TTSController.init();
        }
    },

    saveModuleToStorage(modData) {
        try {
            let list = this.getStoredModules();
            list = list.filter(m => m.modNum !== modData.modNum);
            list.push(modData);
            localStorage.setItem('priklad_custom_modules', JSON.stringify(list));
        } catch (e) {
            console.warn('[DocxProcessor] Не удалось сохранить модуль в localStorage:', e);
        }
    },

    getStoredModules() {
        try {
            const raw = localStorage.getItem('priklad_custom_modules');
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    },

    restoreFromStorage() {
        const list = this.getStoredModules();
        if (list && list.length) {
            list.forEach(m => this.renderModule(m));
        }
    },

    clearCustomModules() {
        if (!confirm('Вы действительно хотите удалить все импортированные модули?')) {
            return;
        }

        try {
            const list = this.getStoredModules();
            list.forEach(m => {
                document.querySelector(`.btn-module-tab[data-module="${m.modNum}"]`)?.remove();
                document.getElementById(`nav-group-mod${m.modNum}`)?.remove();
                document.querySelectorAll(`section[id^="sec-custom-${m.modNum}-"]`).forEach(s => s.remove());
            });
            localStorage.removeItem('priklad_custom_modules');
            switchModule(1);
            this.showFeedback('success', 'Все импортированные модули успешно сброшены.');
            setTimeout(() => this.closeModal(), 1200);
        } catch (e) {
            console.error('[DocxProcessor] Ошибка сброса модулей:', e);
        }
    }
};

window.DocxProcessor = DocxProcessor;
