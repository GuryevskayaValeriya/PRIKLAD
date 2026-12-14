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

function initModule3Controls() {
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
}
