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
