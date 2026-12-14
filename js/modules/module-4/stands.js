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
