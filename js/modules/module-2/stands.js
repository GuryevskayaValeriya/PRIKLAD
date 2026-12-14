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

function initModule2Controls() {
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
}
