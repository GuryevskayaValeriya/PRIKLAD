/**
 * Базовые математические алгоритмы, общие для интерактивных стендов.
 * Подключается как обычный скрипт, чтобы функции оставались доступны приложению.
 */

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
