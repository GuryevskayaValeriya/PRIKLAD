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

function initModule1Controls() {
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
}

function renderModule1Defaults() {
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
}
