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
