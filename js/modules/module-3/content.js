document.querySelector('.main-wrapper').insertAdjacentHTML('beforeend', String.raw`
<!-- ==================== МОДУЛЬ 3 ==================== -->
<!-- 3.0: Обзор модуля 3 -->
<section id="sec-3-intro" class="content-section">
    <h1 class="section-title">Прикладные методы алгебры и анализа</h1>
    <p class="section-subtitle">Модуль 3. Спектральная теория, сингулярное разложение (SVD) и тензорные вычисления</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-intro">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
                <div class="callout callout-theory">
        <div class="callout-title">Место модуля в системе курса</div>
        Модуль 3 завершает раздел линейной алгебры и переходит к <b>спектральной структуре матриц, сингулярному разложению (SVD) и многомерным тензорам</b>. Вы научитесь раскладывать операторы по собственным осям, сжимать матрицы и изображения по теореме Эккарта–Юнга, строить метод главных компонент (PCA), управлять тензорами в <code>einsum</code> и оценивать низкоранговую адаптацию весов (LoRA).
    </div>
    <div class="interactive-card">
        <h3>Карта Модуля 3: Спектр, SVD, тензоры</h3>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Компонент</th>
                    <th>Часы</th>
                    <th>Содержание</th>
                    <th>Вычислительный фокус</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><b>Лекция 3</b></td>
                    <td>2 ч.</td>
                    <td>Темы 3.1–3.11: инвариантные направления, спектр, диагонализация, спектральная теорема, квадратичные формы, SVD, псевдообращение, теорема Эккарта-Юнга, PCA, тензоры, broadcast, einsum, сжатие весов нейросетей</td>
                    <td>Формулы, теоремы с доказательствами, геометрическая интуиция</td>
                </tr>
                <tr>
                    <td><b>Семинар 3</b></td>
                    <td>2 ч.</td>
                    <td>Спектр симметричной матрицы, структура $M = \alpha I + \beta J$, ручное SVD $2 \times 2$, правила broadcasting и тензорный анализ, 20 индивидуальных вариантов</td>
                    <td>Точные ручные вычисления обыкновенными дробями и радикалами</td>
                </tr>
                <tr>
                    <td><b>Лабораторная 3</b></td>
                    <td>4 ч.</td>
                    <td>PCA с нуля через SVD центрированных данных, компрессия изображений, низкоранговая аппроксимация матрицы весов полносвязного слоя по Эккарту-Юнгу</td>
                    <td>Python, NumPy, SciPy, сравнительный анализ, отчёт</td>
                </tr>
            </tbody>
        </table>
    </div>
</section>

<!-- 3.1: Задача, ради которой вводится абстракция -->
<section id="sec-3-1" class="content-section">
    <h1 class="section-title">3.1 Задача: что делает линейный оператор с направлениями?</h1>
    <p class="section-subtitle">От произвольной геометрической деформации к инвариантным осям и диагональному виду</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-1">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <p>
        Линейный оператор в общем случае поворачивает и растягивает пространство сложным образом: направление вектора после применения оператора меняется.
    </p>
    <div class="callout callout-theory">
        <div class="callout-title">Инвариантные направления оператора</div>
        У почти любого линейного оператора $A: \mathbb{R}^n \to \mathbb{R}^n$ находятся особые направления, которые он <b>не поворачивает</b>, а только растягивает или сжимает вдоль них самих:
        $$A v = \lambda v, \qquad v \neq 0$$
        Если такие направления найдены и приняты за новый базис пространства, оператор в этом базисе становится <b>диагональной матрицей</b> — предельно простым математическим объектом: независимое растяжение по каждой оси без какого-либо смешивания координат.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Два фундаментальных вопроса Модуля 3</div>
        Этот модуль отвечает на два неразрывно связанных вопроса:
        <ol style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Первый:</b> для каких квадратных операторов такие особые направления вообще существуют и как их гарантированно найти? — это <b>теория собственных значений и диагонализация</b> (Разделы 3.2–3.5).</li>
            <li><b>Второй:</b> если оператор прямоугольный (переводит пространство одной размерности в пространство другой размерности) или его особые направления на входе и выходе не совпадают — как обобщить ту же идею? — это <b>сингулярное разложение (SVD)</b>, универсальная конструкция, применимая к абсолютно любой матрице без исключений (Разделы 3.6–3.11).</li>
        </ol>
    </div>
</section>

<!-- 3.2: Собственные значения и собственные векторы -->
<section id="sec-3-2" class="content-section">
    <h1 class="section-title">3.2 Собственные значения и собственные векторы</h1>
    <p class="section-subtitle">Определение, геометрический смысл, характеристический многочлен и алгебраическая/геометрическая кратность</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-2">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение собственного значения и вектора</div>
        Число $\lambda \in \mathbb{C}$ (или $\mathbb{R}$) называется <b>собственным значением</b> матрицы $A \in \mathbb{R}^{n \times n}$, если существует ненулевой вектор $v \in \mathbb{R}^n \setminus \{0\}$, для которого:
        $$A v = \lambda v$$
        Такой вектор $v$ называется <b>собственным вектором</b>, отвечающим собственному значению $\lambda$.
        <br><br>
        <b>Геометрический смысл:</b> применение оператора $A$ к собственному вектору не меняет линию его действия (направление), а лишь масштабирует его длину в $|\lambda|$ раз (с обращением направления при $\lambda < 0$).
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Характеристический многочлен и критерий существования</div>
        Уравнение $A v = \lambda v$ переписывается как однородная система линейных уравнений:
        $$(A - \lambda I) v = 0$$
        По теореме Кронекера-Капелли (Модуль 2) эта система имеет нетривиальное решение $v \neq 0$ тогда и только тогда, когда матрица $(A - \lambda I)$ вырождена:
        $$p_A(\lambda) = \det(A - \lambda I) = 0$$
        Многочлен $p_A(\lambda)$ степени $n$ называется <b>характеристическим</b>; его корни — в точности собственные значения матрицы. Для любой матрицы размера $n \times n$ над $\mathbb{C}$ существует ровно $n$ корней с учётом кратности.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Собственное подпространство и кратности</div>
        Собственное подпространство, отвечающее $\lambda$, — это ядро $E_\lambda = \operatorname{Ker}(A - \lambda I)$, то есть множество всех собственных векторов данного $\lambda$ вместе с нулевым вектором.
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Геометрическая кратность $g_\lambda$:</b> размерность собственного подпространства $\dim(E_\lambda)$.</li>
            <li><b>Алгебраическая кратность $a_\lambda$:</b> кратность корня $\lambda$ в характеристическом многочлене $p_A(\lambda)$.</li>
            <li>Всегда выполняется фундаментальное неравенство: $1 \le g_\lambda \le a_\lambda$. Несовпадение кратностей ($g_\lambda < a_\lambda$) — признак того, что матрица не диагонализуется.</li>
        </ul>
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Пример из учебника (симметричная матрица 2x2)</div>
        Рассмотрим матрицу $A = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$.
        <br>
        Характеристический многочлен:
        $$\det(A - \lambda I) = \begin{vmatrix} 5 - \lambda & 2 \\ 2 & 2 - \lambda \end{vmatrix} = (5 - \lambda)(2 - \lambda) - 4 = \lambda^2 - 7\lambda + 6 = (\lambda - 6)(\lambda - 1) = 0$$
        Собственные значения: $\lambda_1 = 6, \; \lambda_2 = 1$.
        <br><br>
        1. Для $\lambda_1 = 6$: $(A - 6I) v = \begin{pmatrix} -1 & 2 \\ 2 & -4 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} = 0 \implies -x_1 + 2x_2 = 0 \implies v_1 = \begin{pmatrix} 2 \\ 1 \end{pmatrix}$.
        <br>
        2. Для $\lambda_2 = 1$: $(A - I) v = \begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} = 0 \implies 2x_1 + x_2 = 0 \implies v_2 = \begin{pmatrix} 1 \\ -2 \end{pmatrix}$.
        <br><br>
        <b>Заметим:</b> скалярное произведение $\langle v_1, v_2 \rangle = 2\cdot 1 + 1\cdot(-2) = 0$. Собственные векторы оказались строго ортогональны. Это не случайность: матрица $A$ симметрична, и для неё ортогональность гарантирована спектральной теоремой.
        <span class="proof-end"></span>
    </div>
    <!-- Интерактивный стенд: Собственные векторы 2D -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная геометрия собственных направлений в $\mathbb{R}^2$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте, как матрица $A$ деформирует единичную окружность $S^1$ и тестовый вектор $x$. Вращайте угол вектора $x$ слайдером: обратите внимание, что вдоль собственных направлений $v_1, v_2$ угол отклонения между $x$ и $Ax$ строго равен $0^\circ$ или $180^\circ$!
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Пресет матрицы $A$:</label>
                <select id="select-eigen-preset">
                    <option value="symm_positive">Симметричная положительная: [[3, 1], [1, 2]]</option>
                    <option value="symm_saddle">Симметричная знаконеопределённая: [[2, 2], [2, -1]]</option>
                    <option value="diagonal">Диагональная (чистый масштаб): [[3, 0], [0, 1.5]]</option>
                    <option value="shear">Сдвиг (Shear, дефект векторов): [[1, 2], [0, 1]]</option>
                    <option value="rotation">Поворот на 45° (комплексные собственные числа): [[0.7, -0.7], [0.7, 0.7]]</option>
                </select>
            </div>
            <div class="control-group">
                <label>Угол тестового вектора $x$ ($\phi$): <span id="val-eigen-vec-angle">30</span>°</label>
                <input type="range" id="slider-eigen-vec-angle" min="0" max="360" value="30" step="5">
            </div>
        </div>
        <div id="plot-eigen-2d" class="plot-container" style="margin-top:1rem;"></div>
        <div id="eigen-stats-card" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 3.3: Диагонализация -->
<section id="sec-3-3" class="content-section">
    <h1 class="section-title">3.3 Диагонализация матрицы</h1>
    <p class="section-subtitle">Разложение $A = S \Lambda S^{-1}$, критерий диагонализуемости и степени матриц в итеративных алгоритмах</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-3">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение диагонализуемой матрицы</div>
        Матрица $A \in \mathbb{R}^{n \times n}$ называется <b>диагонализуемой</b>, если существует обратимая матрица $S \in \mathbb{R}^{n \times n}$ такая, что:
        $$S^{-1} A S = \Lambda \iff A = S \Lambda S^{-1}, \qquad \Lambda = \operatorname{diag}(\lambda_1, \lambda_2, \dots, \lambda_n)$$
        Если $A$ имеет $n$ линейно независимых собственных векторов $v_1, \dots, v_n$ с собственными значениями $\lambda_1, \dots, \lambda_n$, то составив матрицу $S = [v_1 \mid v_2 \mid \dots \mid v_n]$, получаем равенство:
        $$A S = A [v_1 \mid \dots \mid v_n] = [\lambda_1 v_1 \mid \dots \mid \lambda_n v_n] = [v_1 \mid \dots \mid v_n] \Lambda = S \Lambda$$
        откуда умножением слева на $S^{-1}$ следует $S^{-1} A S = \Lambda$.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Критерий диагонализуемости</div>
        Матрица диагонализуема тогда и только тогда, когда для каждого собственного значения геометрическая кратность равна алгебраической ($g_\lambda = a_\lambda$) — собственных векторов набирается ровно столько, сколько необходимо для базиса пространства $\mathbb{R}^n$.
        <br><br>
        <b>Жорданова клетка (патологический пример):</b> Матрица $J = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ имеет $\lambda = 1$ кратности 2, но ранг $(J - I) = 1 \implies \dim \operatorname{Ker}(J - I) = 1$. Собственных векторов не хватает для базиса, диагонализация невозможна. В прикладных задачах курса все рабочие матрицы (симметричные, ковариационные) диагонализуемы гарантированно.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Практическая польза: вычисление степеней и сходимость градиентного спуска</div>
        Диагонализация кардинально упрощает вычисление степеней и функций от матрицы:
        $$A^k = (S \Lambda S^{-1})^k = S \Lambda^k S^{-1} = S \operatorname{diag}(\lambda_1^k, \dots, \lambda_n^k) S^{-1}$$
        Это прямо используется при анализе устойчивости итеративных процессов в оптимизации: если вектор ошибок на шаге $k$ выражается как $e_k = A^k e_0$, то поведение процесса при $k \to \infty$ целиком определяется тем, меньше ли единицы по модулю спектральный радиус матрицы $\rho(A) = \max_i |\lambda_i|$. К этому выводу курс возвращается в Модуле 5 при исследовании шага градиентного спуска.
    </div>
</section>

<!-- 3.4: Спектральная теорема для симметричных матриц -->
<section id="sec-3-4" class="content-section">
    <h1 class="section-title">3.4 Спектральная теорема для симметричных матриц</h1>
    <p class="section-subtitle">Ортонормированный собственный базис $A = Q \Lambda Q^T$, строгое доказательство ортогональности и геометрия эллипсоида</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-4">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Спектральная теорема (Фундамент линейной алгебры)</div>
        Если матрица $A \in \mathbb{R}^{n \times n}$ симметрична ($A = A^T$), то:
        <ol style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>Все её собственные значения строго вещественны: $\lambda_i \in \mathbb{R}$.</li>
            <li>Собственные векторы, отвечающие различным собственным значениям, попарно ортогональны: $\lambda_i \neq \lambda_j \implies \langle v_i, v_j \rangle = 0$.</li>
            <li>Существует <b>ортонормированный базис</b> пространства $\mathbb{R}^n$, составленный из собственных векторов матрицы $A$.</li>
        </ol>
        Иными словами, симметричная матрица факторизуется в виде:
        $$A = Q \Lambda Q^T = \sum_{i=1}^n \lambda_i q_i q_i^T, \qquad Q^T Q = I$$
        где $Q$ — ортогональная матрица, а $\Lambda$ — диагональная матрица вещественных собственных значений.
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Строгое доказательство ортогональности собственных векторов</div>
        Пусть $A v_1 = \lambda_1 v_1$ и $A v_2 = \lambda_2 v_2$ при $\lambda_1 \neq \lambda_2$. Вычислим билинейную форму $\langle A v_1, v_2 \rangle$ двумя способами:
        <br><br>
        1. Пользуясь тем, что $v_1$ — собственный вектор с числом $\lambda_1$:
        $$\langle A v_1, v_2 \rangle = \langle \lambda_1 v_1, v_2 \rangle = \lambda_1 \langle v_1, v_2 \rangle$$
        2. Пользуясь симметричностью матрицы $A = A^T$ и тем, что $v_2$ — собственный вектор:
        $$\langle A v_1, v_2 \rangle = (A v_1)^T v_2 = v_1^T A^T v_2 \overset{A=A^T}{=} v_1^T (A v_2) = v_1^T (\lambda_2 v_2) = \lambda_2 \langle v_1, v_2 \rangle$$
        Вычитая одно выражение из другого, получаем:
        $$(\lambda_1 - \lambda_2) \langle v_1, v_2 \rangle = 0$$
        Так как по условию собственные значения различны ($\lambda_1 \neq \lambda_2$), разность $(\lambda_1 - \lambda_2) \neq 0$. Следовательно, необходимо:
        $$\langle v_1, v_2 \rangle = 0$$
        Векторы $v_1$ и $v_2$ строго ортогональны.
        <span class="proof-end"></span>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Геометрический смысл спектрального разложения</div>
        Спектральное разложение $A = Q \Lambda Q^T$ означает: в ортонормированном базисе столбцов матрицы $Q$ оператор $A$ действует как независимое растяжение вдоль каждой координатной оси на величину $\lambda_i$, причём эти оси взаимно перпендикулярны.
        <br><br>
        Геометрически образ единичной сферы $S^{n-1}$ под действием симметричной матрицы представляет собой <b>эллипсоид</b>, полуоси которого направлены строго вдоль собственных векторов $q_i$, а длины полуосей равны $|\lambda_i|$.
    </div>
    <div class="callout callout-proof" style="margin-top:1.2rem;">
        <div class="callout-title">Пример вычислений: Полное спектральное разложение симметричной матрицы</div>
        Рассмотрим симметричную матрицу $A = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix} = A^T$.
        Построим её ортонормированный собственный базис, проверим ортогональность и факторизацию $A = Q \Lambda Q^T = \lambda_1 P_1 + \lambda_2 P_2$.
        <br><br>
        <b>Шаг 1. Характеристическое уравнение и спектр:</b>
        $$\det(A - \lambda I) = \begin{vmatrix} 3 - \lambda & 1 \\ 1 & 3 - \lambda \end{vmatrix} = (3 - \lambda)^2 - 1 = \lambda^2 - 6\lambda + 8 = (\lambda - 4)(\lambda - 2) = 0$$
        Собственные значения вещественны и различны: $\lambda_1 = 4$, $\lambda_2 = 2$.
        <br><br>
        <b>Шаг 2. Поиск собственных векторов и нормировка:</b>
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Для $\lambda_1 = 4$:
                $$(A - 4I) v_1 = \begin{pmatrix} -1 & 1 \\ 1 & -1 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} \implies -x_1 + x_2 = 0 \implies v_1 = \begin{pmatrix} 1 \\ 1 \end{pmatrix}$$
                Нормируем вектор: $\|v_1\|_2 = \sqrt{1^2 + 1^2} = \sqrt{2} \implies q_1 = \frac{1}{\sqrt{2}} \begin{pmatrix} 1 \\ 1 \end{pmatrix}$.
            </li>
            <li style="margin-top:0.4rem;">Для $\lambda_2 = 2$:
                $$(A - 2I) v_2 = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} \implies x_1 + x_2 = 0 \implies v_2 = \begin{pmatrix} -1 \\ 1 \end{pmatrix}$$
                Нормируем вектор: $\|v_2\|_2 = \sqrt{(-1)^2 + 1^2} = \sqrt{2} \implies q_2 = \frac{1}{\sqrt{2}} \begin{pmatrix} -1 \\ 1 \end{pmatrix}$.
            </li>
        </ul>
        <br>
        <b>Шаг 3. Проверка ортогональности и матрицы $Q$:</b>
        $$\langle q_1, q_2 \rangle = \frac{1}{\sqrt{2}} \cdot \left(-\frac{1}{\sqrt{2}}\right) + \frac{1}{\sqrt{2}} \cdot \frac{1}{\sqrt{2}} = -\frac{1}{2} + \frac{1}{2} = 0$$
        Составляем ортогональную матрицу перехода $Q = [q_1 \mid q_2]$:
        $$Q = \frac{1}{\sqrt{2}} \begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix}, \qquad Q^T Q = \frac{1}{2} \begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix} \begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} = I$$
        <br>
        <b>Шаг 4. Спектральная факторизация $A = Q \Lambda Q^T$:</b>
        $$Q \Lambda Q^T = \frac{1}{\sqrt{2}} \begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} 4 & 0 \\ 0 & 2 \end{pmatrix} \frac{1}{\sqrt{2}} \begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix} = \frac{1}{2} \begin{pmatrix} 4 & -2 \\ 4 & 2 \end{pmatrix} \begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix} = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix} = A$$
        <br>
        <b>Шаг 5. Разложение по ортогональным проекторам ранга 1:</b>
        $$P_1 = q_1 q_1^T = \frac{1}{2} \begin{pmatrix} 1 \\ 1 \end{pmatrix} \begin{pmatrix} 1 & 1 \end{pmatrix} = \frac{1}{2} \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}, \qquad P_2 = q_2 q_2^T = \frac{1}{2} \begin{pmatrix} -1 \\ 1 \end{pmatrix} \begin{pmatrix} -1 & 1 \end{pmatrix} = \frac{1}{2} \begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix}$$
        $$A = 4 P_1 + 2 P_2 = 2 \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix} + \begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix} = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$$
        <div style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.6rem; padding:0.6rem 0.8rem; background:rgba(0,0,0,0.02); border-left:3px solid var(--accent-primary); border-radius:4px;">
            <b>Геометрический вывод:</b> Оператор $A$ растягивает плоскость вдоль направления $q_1 = (1/\sqrt{2}, 1/\sqrt{2})^T$ в 4 раза, а вдоль перпендикулярного направления $q_2 = (-1/\sqrt{2}, 1/\sqrt{2})^T$ — в 2 раза. Образом единичного круга является эллипс с главными полуосями $a = 4$ и $b = 2$, повёрнутый на угол $45^\circ$.
        </div>
    </div>
    <!-- Интерактивный стенд: Спектральная декомпозиция симметричной матрицы A = Q Λ Qᵀ -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная визуализация примера: Спектральная декомпозиция в 4 шага</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:0.8rem;">
            Пошаговая геометрическая декомпозиция симметричной матрицы из примера выше $A = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$. Переключайте шаги кнопками и наблюдайте, как ортогональный поворот $Q^T$, диагональное масштабирование $\Lambda$ на $\lambda_1 = 4, \; \lambda_2 = 2$ и обратный поворот $Q$ трансформируют единичный круг в итоговый эллипс $A(S^1)$:
        </p>
        <div style="margin: 0.6rem 0 1rem 0; padding: 0.65rem 0.95rem; background: var(--bg-main, #faf8f5); border: 1px solid var(--border-color, #e6ded7); border-radius: 8px; font-size: 0.9rem; line-height: 1.6;">
            <b>Матрицы факторизации $A = Q \Lambda Q^T$:</b> $\quad A = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$, $\quad \Lambda = \begin{pmatrix} 4 & 0 \\ 0 & 2 \end{pmatrix}$, $\quad Q = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix}, \quad Q^T = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix}$.
        </div>
        <div class="controls-grid" style="align-items:center;">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                <button class="btn btn-secondary" id="btn-spectral-step0">Шаг 0: Круг $S^1$ и векторы $q_1, q_2$</button>
                <button class="btn btn-secondary" id="btn-spectral-step1">Шаг 1: Поворот $Q^T$</button>
                <button class="btn btn-secondary" id="btn-spectral-step2">Шаг 2: Растяжение $\Lambda$ ($\lambda_1=4, \lambda_2=2$)</button>
                <button class="btn btn-primary" id="btn-spectral-step3">Шаг 3: Поворот $Q$ ($A = Q\Lambda Q^T$)</button>
            </div>
        </div>
        <div style="margin-top:1.2rem;">
            <div id="plot-spectral-geometry" class="plot-container" style="background:#ffffff; width:100%; min-height:480px; border:1px solid var(--border-color, #e6ded7); border-radius:10px; padding:0.5rem; box-sizing:border-box;"></div>
        </div>
        <div id="spectral-step-explanation" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 3.5: Квадратичные формы и положительная определённость -->
<section id="sec-3-5" class="content-section">
    <h1 class="section-title">3.5 Квадратичные формы и положительная определённость</h1>
    <p class="section-subtitle">Канонический вид, классификация знакоопределённости и связь с матрицей Гессе в оптимизации</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-5">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение квадратичной формы</div>
        <b>Квадратичной формой</b>, порождённой симметричной матрицей $A = A^T \in \mathbb{R}^{n \times n}$, называется скалярная функция вектора:
        $$q(x) = x^T A x = \sum_{i=1}^n \sum_{j=1}^n A_{ij} x_i x_j$$
        Применяя спектральную теорему $A = Q \Lambda Q^T$ и переходя к координатам в базисе собственных векторов $y = Q^T x$, получаем <b>канонический вид</b> (сумму квадратов без перекрёстных слагаемых):
        $$q(x) = (Q y)^T A (Q y) = y^T (Q^T A Q) y = y^T \Lambda y = \sum_{i=1}^n \lambda_i y_i^2$$
        Исчезновение перекрёстных слагаемых в силу ортогональности $Q$ мгновенно даёт исчерпывающий спектральный критерий знакоопределённости.
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Классификация знакоопределённости симметричных матриц</h3>
        <div class="grid-2" style="margin-top:0.8rem;">
            <div class="metric-box">
                <div class="metric-label">Положительно определённая ($A \succ 0$)</div>
                <div class="metric-val" style="font-size:1.15rem; color:var(--success);">$\forall \lambda_i > 0$</div>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.3rem;">
                    $x^T A x > 0$ для всех $x \neq 0$. Линии уровня — эллипсоиды.
                </p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Положительно полуопределённая ($A \succeq 0$)</div>
                <div class="metric-val" style="font-size:1.15rem; color:var(--accent-primary);">$\forall \lambda_i \ge 0$</div>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.3rem;">
                    $x^T A x \ge 0$ для всех $x$. Допускается $x^T A x = 0$ при $x \neq 0$.
                </p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Отрицательно определённая ($A \prec 0$)</div>
                <div class="metric-val" style="font-size:1.15rem; color:var(--danger);">$\forall \lambda_i < 0$</div>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.3rem;">
                    $x^T A x < 0$ для всех $x \neq 0$. Функция строго вогнута.
                </p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Знаконеопределённая (Indefinite)</div>
                <div class="metric-val" style="font-size:1.15rem; color:var(--danger);">Есть $\lambda_i > 0$ и $\lambda_j < 0$</div>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.3rem;">
                    Линии уровня — гиперболоиды. В оптимизации — седловая точка.
                </p>
            </div>
        </div>
    </div>
    <div class="callout callout-ml" style="margin-top:1rem;">
        <div class="callout-title">Прикладная значимость в оптимизации и ML (Модуль 5)</div>
        В машинном обучении при минимизации функции потерь $L(w)$ матрица вторых производных (Гессиан) $\nabla^2 L(w)$ симметрична. В стационарной точке $\nabla L(w) = 0$:
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>$\nabla^2 L(w) \succ 0$ (все $\lambda_i > 0$) — достаточный критерий строгого локального минимума;</li>
            <li>$\nabla^2 L(w)$ знаконеопределена — стационарная точка является <b>седловой</b> (градиентный спуск застревает вдоль нулевых направлений).</li>
        </ul>
    </div>
    <div class="callout callout-proof" style="margin-top:1.2rem;">
        <div class="callout-title">Пример вычислений: Исследование квадратичной формы и приведение к каноническому виду</div>
        Пусть задана квадратичная форма от двух переменных:
        $$q(x_1, x_2) = 5x_1^2 - 4x_1 x_2 + 2x_2^2$$
        Исследуем её знакоопределённость критерием Сильвестра и спектральным методом, затем найдём ортогональную замену координат для канонического вида.
        <br><br>
        <b>Шаг 1. Матрица квадратичной формы:</b>
        Коэффициенты при квадратах стоят на главной диагонали, а перекрёстный коэффициент $(-4)$ делится поровну между симметричными элементами $A_{12} = A_{21} = -2$:
        $$A = \begin{pmatrix} 5 & -2 \\ -2 & 2 \end{pmatrix} = A^T$$
        <br>
        <b>Шаг 2. Метод 1: Критерий Сильвестра (через угловые миноры):</b>
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Первый угловой минор: $\Delta_1 = 5 > 0$.</li>
            <li>Второй угловой минор (определитель матрицы):
                $$\Delta_2 = \det(A) = 5 \cdot 2 - (-2) \cdot (-2) = 10 - 4 = 6 > 0$$
            </li>
        </ul>
        Так как все ведущие главные миноры строго положительны ($\Delta_1 > 0, \Delta_2 > 0$), по критерию Сильвестра форма <b>строго положительно определена</b>: $A \succ 0$. Для любого ненулевого вектора $(x_1, x_2) \neq (0, 0)$ значение $q(x) > 0$.
        <br><br>
        <b>Шаг 3. Метод 2: Спектральный анализ (собственные значения):</b>
        $$\det(A - \lambda I) = (5 - \lambda)(2 - \lambda) - 4 = \lambda^2 - 7\lambda + 6 = (\lambda - 6)(\lambda - 1) = 0$$
        Собственные значения: $\lambda_1 = 6 > 0$, $\lambda_2 = 1 > 0$.
        Оба собственных значения строго положительны — это второе строгое доказательство того, что $A \succ 0$.
        <br><br>
        <b>Шаг 4. Приведение к каноническому виду через ортогональную замену $x = Q y$:</b>
        Нормированные собственные векторы:
        $$q_1 = \frac{1}{\sqrt{5}} \begin{pmatrix} 2 \\ -1 \end{pmatrix}, \qquad q_2 = \frac{1}{\sqrt{5}} \begin{pmatrix} 1 \\ 2 \end{pmatrix}, \qquad Q = \frac{1}{\sqrt{5}} \begin{pmatrix} 2 & 1 \\ -1 & 2 \end{pmatrix}$$
        Выполняя ортогональную замену переменных $x = Q y \iff y = Q^T x$:
        $$q(x) = y^T (Q^T A Q) y = y^T \begin{pmatrix} 6 & 0 \\ 0 & 1 \end{pmatrix} y = 6 y_1^2 + y_2^2$$
        В новых координатах $(y_1, y_2)$ перекрёстное слагаемое исчезло. Линии уровня $6 y_1^2 + y_2^2 = C > 0$ представляют собой семейство соосных концентрических эллипсов.
        <br><br>
        <b>Контрастный пример: Знаконеопределённая форма (седловая точка в ML):</b>
        Рассмотрим форму $g(x_1, x_2) = x_1^2 + 4x_1 x_2 + x_2^2$ с матрицей $B = \begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$.
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Миноры: $\Delta_1 = 1 > 0$, но $\Delta_2 = 1 - 4 = -3 < 0$. Критерий Сильвестра нарушен.</li>
            <li>Собственные значения: $\det(B - \lambda I) = (1 - \lambda)^2 - 4 = 0 \implies \lambda_1 = 3 > 0, \; \lambda_2 = -1 < 0$.</li>
            <li>Канонический вид: $g(y) = 3 y_1^2 - y_2^2$.</li>
        </ul>
        <div style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.6rem; padding:0.6rem 0.8rem; background:rgba(0,0,0,0.02); border-left:3px solid var(--accent-primary); border-radius:4px;">
            <b>Вывод для машинного обучения:</b> Если матрица вторых производных (Гессиан $\nabla^2 L$) в точке нулевого градиента равна $A$, то алгоритм оптимизации находится в <b>строгом локальном минимуме</b> (функция локально чашеобразна во всех направлениях). Если же Гессиан равен $B$, точка является <b>седловой</b>: вдоль направления $y_1$ функция растёт ($+3 y_1^2$), а вдоль $y_2$ — убывает ($-y_2^2$).
        </div>
    </div>
</section>

<!-- 3.6: Сингулярное разложение (SVD) -->
<section id="sec-3-6" class="content-section">
    <h1 class="section-title">3.6 Сингулярное разложение (SVD)</h1>
    <p class="section-subtitle">Универсальная факторизация любой прямоугольной матрицы $A = U \Sigma V^T$, схема построения и геометрия отображения</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-6">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о сингулярном разложении (SVD)</div>
        Спектральная теорема требует строгой квадратности и симметричности. Сингулярное разложение полностью снимает оба ограничения.
        <br><br>
        Для <b>любой</b> матрицы $A \in \mathbb{R}^{m \times n}$ существуют ортогональная матрица $U \in \mathbb{R}^{m \times m}$ ($U^T U = I_m$), ортогональная матрица $V \in \mathbb{R}^{n \times n}$ ($V^T V = I_n$) и матрица $\Sigma \in \mathbb{R}^{m \times n}$ с неотрицательными числами $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0$ на главной диагонали и нулями вне её, такие что:
        $$A = U \Sigma V^T = \sum_{i=1}^r \sigma_i u_i v_i^T$$
        Числа $\sigma_i$ называются <b>сингулярными числами</b>, столбцы $u_i$ — <b>левыми</b>, а столбцы $v_i$ — <b>правыми</b> сингулярными векторами.
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Конструктивная схема построения SVD</div>
        1. Матрица $A^T A \in \mathbb{R}^{n \times n}$ симметрична и положительно полуопределена: для любого $x \in \mathbb{R}^n$ квадратичная форма $x^T (A^T A) x = \|A x\|_2^2 \ge 0$.
        <br>
        2. По спектральной теореме $A^T A = V \Lambda V^T$ с неотрицательными собственными значениями $\lambda_i \ge 0$. Полагаем:
        $$\sigma_i = \sqrt{\lambda_i(A^T A)}$$
        Столбцы ортогональной матрицы $V$ являются правыми сингулярными векторами $v_i$.
        <br>
        3. Для каждого $\sigma_i > 0$ определяем левые сингулярные векторы:
        $$u_i = \frac{1}{\sigma_i} A v_i$$
        Они автоматически взаимно ортонормированы:
        $$\langle u_i, u_j \rangle = u_i^T u_j = \frac{1}{\sigma_i \sigma_j} (A v_i)^T (A v_j) = \frac{1}{\sigma_i \sigma_j} v_i^T (A^T A v_j) = \frac{\lambda_j}{\sigma_i \sigma_j} v_i^T v_j = \frac{\sigma_j^2}{\sigma_i \sigma_j} \delta_{ij} = \delta_{ij}$$
        4. Если $r < m$, векторы $u_1, \dots, u_r$ дополняются до полного ортонормированного базиса $\mathbb{R}^m$ процессом Грама-Шмидта.
        <span class="proof-end"></span>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Пример ручного расчёта SVD из программы курса</div>
        Для матрицы $A = \begin{pmatrix} -2 & 2 \\ 2 & 1 \end{pmatrix}$:
        $$A^T A = \begin{pmatrix} -2 & 2 \\ 2 & 1 \end{pmatrix} \begin{pmatrix} -2 & 2 \\ 2 & 1 \end{pmatrix} = \begin{pmatrix} 8 & -2 \\ -2 & 5 \end{pmatrix}$$
        Характеристический многочлен: $\lambda^2 - 13\lambda + 36 = (\lambda - 9)(\lambda - 4) = 0$.
        Сингулярные числа: $\sigma_1 = \sqrt{9} = 3, \; \sigma_2 = \sqrt{4} = 2$.
        <br>
        Собственные векторы $A^T A$: для $\lambda_1=9 \implies v_1 = \frac{1}{\sqrt{5}}(-2, 1)^T$; для $\lambda_2=4 \implies v_2 = \frac{1}{\sqrt{5}}(1, 2)^T$.
        <br>
        Левые векторы: $u_1 = \frac{1}{3} A v_1 = \frac{1}{\sqrt{5}}(2, -1)^T$; $u_2 = \frac{1}{2} A v_2 = \frac{1}{\sqrt{5}}(1, 2)^T$.
        Произведение $U \Sigma V^T$ в точности восстанавливает матрицу $A$.
    </div>
    <!-- Интерактивный стенд: SVD 4 шага (Визуализация примера из лекции) -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная визуализация примера из лекции: SVD в 4 шага</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:0.8rem;">
            Пошаговая геометрическая декомпозиция для матрицы из лекции $A = \begin{pmatrix} -2 & 2 \\ 2 & 1 \end{pmatrix}$. Переключайте шаги кнопками и наблюдайте, как поворот $V^T$, масштаб $\Sigma$ на $\sigma_1 = 3, \; \sigma_2 = 2$ и поворот $U$ трансформируют единичный круг в итоговый эллипс $A(S^1)$:
        </p>
        <div style="margin: 0.6rem 0 1rem 0; padding: 0.65rem 0.95rem; background: var(--bg-main, #faf8f5); border: 1px solid var(--border-color, #e6ded7); border-radius: 8px; font-size: 0.9rem; line-height: 1.6;">
            <b>Матрицы факторизации $A = U \Sigma V^T$:</b> $\quad A = \begin{pmatrix} -2 & 2 \\ 2 & 1 \end{pmatrix}$, $\quad \Sigma = \begin{pmatrix} 3 & 0 \\ 0 & 2 \end{pmatrix}$, $\quad V = \frac{1}{\sqrt{5}}\begin{pmatrix} -2 & 1 \\ 1 & 2 \end{pmatrix}$, $\quad U = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & 1 \\ -1 & 2 \end{pmatrix}$.
        </div>
        <div class="controls-grid" style="align-items:center;">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                <button class="btn btn-secondary" id="btn-svd-step0">Шаг 0: Круг $S^1$ и векторы $v_1, v_2$</button>
                <button class="btn btn-secondary" id="btn-svd-step1">Шаг 1: Поворот $V^T$</button>
                <button class="btn btn-secondary" id="btn-svd-step2">Шаг 2: Растяжение $\Sigma$ ($\sigma_1=3, \sigma_2=2$)</button>
                <button class="btn btn-primary" id="btn-svd-step3">Шаг 3: Поворот $U$ ($A = U\Sigma V^T$)</button>
            </div>
        </div>
        <div id="plot-svd-geometry" class="plot-container" style="margin-top:1rem;"></div>
        <div id="svd-step-explanation" class="callout callout-ml" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 3.7: Псевдообратная матрица и число обусловленности -->
<section id="sec-3-7" class="content-section">
    <h1 class="section-title">3.7 Псевдообратная матрица и число обусловленности</h1>
    <p class="section-subtitle">Псевдообращение Мура-Пенроуза $A^+$, спектральная норма $\|A\|_2$ и точная оценка погрешности $\kappa(A)$</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-7">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Псевдообратная матрица Мура-Пенроуза</div>
        Для любой матрицы $A \in \mathbb{R}^{m \times n}$ ранга $r$ с разложением $A = U \Sigma V^T$ <b>псевдообратной матрицей</b> называется:
        $$A^+ = V \Sigma^+ U^T, \qquad \Sigma^+ \in \mathbb{R}^{n \times m}$$
        где матрица $\Sigma^+$ получена транспонированием $\Sigma$ и заменой каждого ненулевого сингулярного числа $\sigma_i$ на взаимно обратное $\frac{1}{\sigma_i}$:
        $$\Sigma^+ = \operatorname{diag}\left(\frac{1}{\sigma_1}, \frac{1}{\sigma_2}, \dots, \frac{1}{\sigma_r}, 0, \dots, 0\right)$$
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>Для квадратной невырожденной матрицы $A^+$ в точности совпадает с классической обратной: $A^+ = A^{-1}$.</li>
            <li>Для прямоугольной матрицы полного столбцового ранга: $A^+ = (A^T A)^{-1} A^T$ — в точности формула нормальных уравнений МНК из Модуля 2.</li>
        </ul>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Спектральное число обусловленности и устойчивость решений</div>
        Число обусловленности матрицы $A$ по спектральной норме определяется соотношением:
        $$\kappa(A) = \|A\|_2 \cdot \|A^+\|_2 = \frac{\sigma_{\max}(A)}{\sigma_{\min}(A)}$$
        (для матрицы неполного ранга полагается $\kappa(A) = \infty$).
        <br><br>
        <b>Точная оценка усиления ошибки:</b> Относительная погрешность решения системы $Ax = b$ удовлетворяет неравенству:
        $$\frac{\|\Delta x\|_2}{\|x\|_2} \le \kappa(A) \cdot \frac{\|\Delta b\|_2}{\|b\|_2}$$
        При $\kappa(A) = 1$ (ортогональная матрица) ошибка не усиливается вообще. При больших $\kappa(A)$ погрешность возрастает пропорционально $\kappa(A)$.
    </div>
    <div class="callout callout-warning">
        <div class="callout-title">Формализация удвоения потери точности: $\kappa(X^T X) = \kappa(X)^2$</div>
        Сингулярные числа матрицы Грама $X^T X$ равны квадратам сингулярных чисел исходной матрицы $X$: $\sigma_i(X^T X) = \sigma_i(X)^2$. Следовательно:
        $$\kappa(X^T X) = \frac{\sigma_{\max}(X^T X)}{\sigma_{\min}(X^T X)} = \frac{\sigma_{\max}(X)^2}{\sigma_{\min}(X^2)} = \kappa(X)^2$$
        Это строгая математическая формализация того, почему явное формирование нормального уравнения удваивает в логарифмической шкале потерю верных разрядов: потеря точности составляет $\log_{10} \kappa(X^T X) = 2 \log_{10} \kappa(X)$ десятичных цифр. Решение через SVD ($X^+ y$) сохраняет число обусловленности $\kappa(X)$ и гарантирует наивысшую вычислительную точность.
    </div>
    <div class="callout callout-proof" style="margin-top:1.2rem;">
        <div class="callout-title">Пример вычислений: Построение псевдообратной матрицы $A^+$ и анализ устойчивости СЛАУ</div>
        Рассмотрим два ключевых аспекта: нахождение псевдообратной матрицы $A^+$ для переопределённой системы и влияние числа обусловленности $\kappa(A)$ на устойчивость решений.
        <br><br>
        <b>Часть 1. Аналитическое вычисление $A^+$ для прямоугольной матрицы $3 \times 2$:</b>
        Пусть задана переопределённая система $A x \approx b$ с матрицей:
        $$A = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{pmatrix} \in \mathbb{R}^{3 \times 2}$$
        Столбцы матрицы линейно независимы ($\operatorname{rank}(A) = 2 = n$). Найдём матрицу Грама:
        $$A^T A = \begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$$
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Собственные значения: $\det(A^T A - \lambda I) = (2 - \lambda)^2 - 1 = \lambda^2 - 4\lambda + 3 = 0 \implies \lambda_1 = 3, \; \lambda_2 = 1$.</li>
            <li>Сингулярные числа: $\sigma_1 = \sqrt{3} \approx 1.732$, $\sigma_2 = \sqrt{1} = 1$.</li>
            <li>Спектральная норма матрицы: $\|A\|_2 = \sigma_{\max} = \sqrt{3} \approx 1.732$.</li>
            <li>Спектральная норма псевдообратной матрицы: $\|A^+\|_2 = \frac{1}{\sigma_{\min}} = 1$.</li>
            <li>Спектральное число обусловленности: $\kappa(A) = \frac{\sigma_1}{\sigma_2} = \sqrt{3} \approx 1.732$.</li>
        </ul>
        Так как ранг полный по столбцам, псевдообратная матрица Мура-Пенроуза вычисляется по формуле:
        $$A^+ = (A^T A)^{-1} A^T = \frac{1}{3} \begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix} \begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \end{pmatrix} = \frac{1}{3} \begin{pmatrix} 2 & -1 & 1 \\ -1 & 2 & 1 \end{pmatrix} \in \mathbb{R}^{2 \times 3}$$
        Для любого вектора наблюдений $b = (b_1, b_2, b_3)^T$ нормальное решение МНК $\hat{x} = A^+ b$ минимизирует евклидову норму невязки $\|A x - b\|_2$.
        <br><br>
        <b>Часть 2. Число обусловленности и взрыв погрешности:</b>
        Рассмотрим систему $A_\theta x = b$, столбцы которой образуют малый угол $\theta$:
        $$A_\theta = \begin{pmatrix} 1 & \cos\theta \\ 0 & \sin\theta \end{pmatrix}$$
        Сингулярные числа выражаются аналитически: $\sigma_1 = \sqrt{2}\cos(\theta/2)$, $\sigma_2 = \sqrt{2}\sin(\theta/2)$, откуда:
        $$\kappa(A_\theta) = \frac{\sigma_1}{\sigma_2} = \operatorname{ctg}\left(\frac{\theta}{2}\right)$$
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Ортогональный базис ($\theta = 90^\circ$):</b> $\kappa(A) = \operatorname{ctg}(45^\circ) = 1.0$. Относительное возмущение в правой части $\|\Delta b\|_2 / \|b\|_2 = 1\%$ даёт ровно такую же погрешность в решении $\|\Delta x\|_2 / \|x\|_2 = 1\%$. Решение максимально устойчиво.</li>
            <li><b>Почти зависимые столбцы ($\theta = 2^\circ$):</b> $\kappa(A) = \operatorname{ctg}(1^\circ) \approx 57.3$. Если шум измерения составляет всего $0.5\%$, то ошибка решения возрастает до $57.3 \times 0.5\% \approx 28.6\%$ — погрешность усилилась почти в $60$ раз!</li>
        </ul>
        <div style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.6rem; padding:0.6rem 0.8rem; background:rgba(0,0,0,0.02); border-left:3px solid var(--accent-primary); border-radius:4px;">
            <b>Вывод для вычислений:</b> Число обусловленности $\kappa(A)$ — это предельный коэффициент усиления относительной погрешности при решении СЛАУ и обращении матриц. При $\kappa(A) \approx 10^k$ вычисления теряют до $k$ значащих десятичных цифр.
        </div>
    </div>
    <!-- Интерактивный симулятор: Геометрия обусловленности и устойчивость решений -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный симулятор: Геометрия обусловленности и псевдообращения $A^+$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте, как взаимное расположение столбцов матрицы $A = [a_1, a_2]$ влияет на спектральное число обусловленности $\kappa(A) = \operatorname{ctg}(\theta/2)$ и устойчивость СЛАУ. Наблюдайте, как малый круговой шум правой части $\|\Delta b\|$ преобразуется через $A^+$ в вытянутый эллипс погрешности решений:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Пресеты обусловленности:</label>
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.25rem;">
                    <button class="btn btn-secondary" id="btn-cond-preset-ideal">Идеальная ($\theta = 90^\circ$, $\kappa = 1$)</button>
                    <button class="btn btn-primary" id="btn-cond-preset-medium">Умеренная ($\theta = 45^\circ$, $\kappa \approx 2.4$)</button>
                    <button class="btn btn-secondary" id="btn-cond-preset-bad">Критическая ($\theta = 5^\circ$, $\kappa \approx 23$)</button>
                </div>
            </div>
            <div class="control-group">
                <label>Угол между столбцами $\theta$: <span id="val-cond-angle">45</span>°</label>
                <input type="range" id="slider-cond-angle" min="2" max="90" value="45" step="1">
            </div>
            <div class="control-group">
                <label>Относительный шум правой части $\|\Delta b\| / \|b\|$: <span id="val-cond-noise">3</span>%</label>
                <input type="range" id="slider-cond-noise" min="0" max="10" value="3" step="0.5">
            </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:1.5rem; margin-top:1.2rem;">
            <div id="plot-cond-space-b" class="plot-container" style="background:#ffffff; width:100%; min-height:420px; border:1px solid var(--border-color, #e6ded7); border-radius:10px; padding:0.5rem; box-sizing:border-box;"></div>
            <div id="plot-cond-space-x" class="plot-container" style="background:#ffffff; width:100%; min-height:420px; border:1px solid var(--border-color, #e6ded7); border-radius:10px; padding:0.5rem; box-sizing:border-box;"></div>
        </div>
        <div id="cond-sim-metrics" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 3.8: Теорема Эккарта-Юнга и усечённое SVD -->
<section id="sec-3-8" class="content-section">
    <h1 class="section-title">3.8 Теорема Эккарта-Юнга и усечённое SVD</h1>
    <p class="section-subtitle">Оптимальная низкоранговая аппроксимация, норма Фробениуса и спектральная норма</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-8">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Усечённое сингулярное разложение (Truncated SVD)</div>
        <b>Усечённым SVD ранга $k$</b> ($k < r$) называется матрица $A_k$, полученная сохранением только $k$ старших сингулярных троек:
        $$A_k = \sum_{i=1}^k \sigma_i u_i v_i^T = U_k \Sigma_k V_k^T$$
        где $U_k \in \mathbb{R}^{m \times k}$, $\Sigma_k \in \mathbb{R}^{k \times k}$, $V_k \in \mathbb{R}^{n \times k}$.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема Эккарта-Юнга-Мирского (1936)</div>
        Среди всех матриц $B \in \mathbb{R}^{m \times n}$ ранга не выше $k$ ($\operatorname{rank}(B) \le k$), матрица $A_k$ является ближайшей к $A$ одновременно по норме Фробениуса и по спектральной норме:
        $$\min_{\operatorname{rank}(B) \le k} \|A - B\|_F = \|A - A_k\|_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}$$
        $$\min_{\operatorname{rank}(B) \le k} \|A - B\|_2 = \|A - A_k\|_2 = \sigma_{k+1}$$
        <b>Смысл теоремы:</b> сингулярные числа упорядочены по убыванию не просто для удобства, а потому что они ранжируют направления по их истинному вкладу в матрицу. Отбрасывание младших сингулярных троек — <b>оптимальное сжатие матрицы</b> до ранга $k$, и никакой другой выбор матрицы ранга $k$ не даст меньшей ошибки приближения.
    </div>
    <div class="callout callout-proof" style="margin-top:1.2rem;">
        <div class="callout-title">Пример вычислений: Оптимальная низкоранговая аппроксимация по теореме Эккарта-Юнга</div>
        Рассмотрим прямоугольную матрицу наблюдений ранга 2:
        $$A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \\ -1 & 1 \end{pmatrix} \in \mathbb{R}^{3 \times 2}, \qquad \operatorname{rank}(A) = 2$$
        Построим её наилучшее приближение матрицей ранга $k = 1$ ($A_1$), проверим теоретические границы погрешности и подсчитаем сохранённую спектральную энергию.
        <br><br>
        <b>Шаг 1. Полное сингулярное разложение матрицы $A$:</b>
        Найдём матрицу Грама $A^T A$:
        $$A^T A = \begin{pmatrix} 1 & 0 & -1 \\ 1 & 1 & 1 \end{pmatrix} \begin{pmatrix} 1 & 1 \\ 0 & 1 \\ -1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}$$
        Матрица Грама диагональна. Её собственные значения упорядочиваем по убыванию:
        $$\lambda_1 = 3 \implies \sigma_1 = \sqrt{3} \approx 1.732, \qquad \lambda_2 = 2 \implies \sigma_2 = \sqrt{2} \approx 1.414$$
        Правые и левые сингулярные векторы:
        $$v_1 = \begin{pmatrix} 0 \\ 1 \end{pmatrix}, \quad v_2 = \begin{pmatrix} 1 \\ 0 \end{pmatrix}, \qquad u_1 = \frac{1}{\sqrt{3}} A v_1 = \frac{1}{\sqrt{3}} \begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix}, \quad u_2 = \frac{1}{\sqrt{2}} A v_2 = \frac{1}{\sqrt{2}} \begin{pmatrix} 1 \\ 0 \\ -1 \end{pmatrix}$$
        Векторы $u_1, u_2$ взаимно ортонормированы: $\langle u_1, u_2 \rangle = \frac{1}{\sqrt{6}}(1 \cdot 1 + 1 \cdot 0 + 1 \cdot (-1)) = 0$.
        Точное SVD-разложение ранга 2:
        $$A = \sigma_1 u_1 v_1^T + \sigma_2 u_2 v_2^T = \begin{pmatrix} 0 & 1 \\ 0 & 1 \\ 0 & 1 \end{pmatrix} + \begin{pmatrix} 1 & 0 \\ 0 & 0 \\ -1 & 0 \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 0 & 1 \\ -1 & 1 \end{pmatrix}$$
        <br>
        <b>Шаг 2. Построение наилучшей матрицы ранга $k = 1$ ($A_1$):</b>
        По теореме Эккарта-Юнга оптимальное приближение получается усечением — сохранением только первой сингулярной тройки $(\sigma_1, u_1, v_1)$:
        $$A_1 = \sigma_1 u_1 v_1^T = \sqrt{3} \left(\frac{1}{\sqrt{3}} \begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix}\right) \begin{pmatrix} 0 & 1 \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ 0 & 1 \\ 0 & 1 \end{pmatrix}$$
        Ранг матрицы $A_1$ равен 1: все её столбцы коллинеарны вектору $(1, 1, 1)^T$.
        <br><br>
        <b>Шаг 3. Матрица остатка и проверка точности теоремы Эккарта-Юнга:</b>
        Матрица ошибки приближения:
        $$E_1 = A - A_1 = \begin{pmatrix} 1 & 0 \\ 0 & 0 \\ -1 & 0 \end{pmatrix} = \sigma_2 u_2 v_2^T$$
        Проверим совпадение обеих теоретических норм:
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Спектральная норма ошибки:</b>
                $$\|A - A_1\|_2 = \|E_1\|_2 = \sigma_2 = \sqrt{2} \approx 1.414$$
                Норма ошибки в точности равна первому отброшенному сингулярному числу $\sigma_{k+1} = \sigma_2 = \sqrt{2}$.
            </li>
            <li style="margin-top:0.3rem;"><b>Норма Фробениуса ошибки:</b>
                $$\|A - A_1\|_F = \sqrt{1^2 + 0^2 + 0^2 + 0^2 + (-1)^2 + 0^2} = \sqrt{1 + 1} = \sqrt{2}$$
                По теореме Эккарта-Юнга: $\|A - A_1\|_F = \sqrt{\sum_{i=2}^2 \sigma_i^2} = \sqrt{\sigma_2^2} = \sqrt{2}$. Полное тождественное совпадение!
            </li>
        </ul>
        <br>
        <b>Шаг 4. Доля сохранённой энергии и выигрыш от сжатия:</b>
        Полная энергия исходной матрицы (квадрат нормы Фробениуса):
        $$\|A\|_F^2 = \sigma_1^2 + \sigma_2^2 = (\sqrt{3})^2 + (\sqrt{2})^2 = 3 + 2 = 5$$
        Доля сохранённой энергии при сжатии до ранга $1$:
        $$\operatorname{Energy}(A_1) = \frac{\sigma_1^2}{\sigma_1^2 + \sigma_2^2} = \frac{3}{3 + 2} = \frac{3}{5} = 60\%$$
        <div style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.6rem; padding:0.6rem 0.8rem; background:rgba(0,0,0,0.02); border-left:3px solid var(--accent-primary); border-radius:4px;">
            <b>Практический вывод (Принцип сжатия данных и LoRA в нейросетях):</b> Никакая другая матрица ранга 1 (включая любые эвристики или округления) не может приблизить матрицу $A$ лучше, чем $A_1$. В больших нейросетях замена матрицы весов $W \in \mathbb{R}^{d \times d}$ на факторизованное низкоранговое произведение $W \approx B \cdot A$ ($B \in \mathbb{R}^{d \times k}, A \in \mathbb{R}^{k \times d}$ при $k \ll d$) лежит в основе адаптации моделей LoRA (Low-Rank Adaptation), сокращая число обучаемых параметров в сотни раз при сохранении подавляющей части энергии весов.
        </div>
    </div>
    <!-- Интерактивный стенд: Сжатие матрицы по Эккарту-Юнгу -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная лаборатория: Сжатие матрицы весов и изображений</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте теорему Эккарта-Юнга на аналитической матрице весов $16 \times 16$ или на реальном фото. Выберите режим стенда, меняйте ранг $k$ и наблюдайте сжатое приближение $A_k$, карту остатков $|A - A_k|$ и выигрыш в памяти:
        </p>
        <div class="controls-grid" style="align-items:center; margin-bottom: 0.8rem;">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                <span style="font-size:0.88rem; font-weight:600; color:var(--text-main);">Режим стенда:</span>
                <button class="btn btn-secondary" id="btn-eckart-mode-matrix">Матрица весов 16×16</button>
                <button class="btn btn-primary" id="btn-eckart-mode-image">Сжатие реального изображения (SVD)</button>
            </div>
        </div>
        <!-- РЕЖИМ 1: Матрица весов 16x16 (по умолчанию скрыта, открывается по кнопке) -->
        <div id="eckart-matrix-container-view" style="display:none;">
            <div class="controls-grid">
                <div class="control-group">
                    <label>Целевой ранг $k$: <span id="val-eckart-k">2</span> (из 16)</label>
                    <input type="range" id="slider-eckart-k" min="1" max="16" value="2" step="1">
                </div>
                <div class="control-group">
                    <label>Паттерн матрицы $A$:</label>
                    <select id="select-eckart-pattern">
                        <option value="smooth_cross">Гладкий градиент + крест (быстрый спад спектра)</option>
                        <option value="checkerboard">Шахматная доска (средний спад)</option>
                        <option value="noisy_matrix">Зашумлённая матрица (медленный спад спектра)</option>
                    </select>
                </div>
            </div>
            <div class="grid-2" style="margin-top:1rem;">
                <div id="plot-eckart-matrix" class="plot-container"></div>
                <div id="plot-eckart-spectrum" class="plot-container"></div>
            </div>
            <div id="eckart-energy-stats" class="callout callout-theory" style="margin-top:1rem;"></div>
        </div>
        <!-- РЕЖИМ 2: Сжатие реального изображения через SVD -->
        <div id="eckart-image-container-view">
            <!-- Панель загрузки и пресетов -->
            <div class="image-upload-panel" id="image-upload-dropzone">
                <div style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center; justify-content:space-between;">
                    <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
                        <span style="font-weight:600; font-size:0.86rem; color:var(--text-main);">Готовые пресеты:</span>
                        <button class="btn btn-secondary btn-sm active" id="btn-img-preset-portrait">Портрет (Эйнштейн)</button>
                        <button class="btn btn-secondary btn-sm" id="btn-img-preset-cat">Кот</button>
                        <button class="btn btn-secondary btn-sm" id="btn-img-preset-geo">Геометрия</button>
                    </div>
                    <div>
                        <label for="input-svd-image-file" class="btn btn-primary btn-sm" style="cursor:pointer; display:inline-flex; align-items:center; gap:0.4rem; margin:0;">
                            <span>Загрузить своё фото</span>
                        </label>
                        <input type="file" id="input-svd-image-file" accept="image/*" style="display:none;">
                    </div>
                </div>
                <div id="image-drop-hint" style="font-size:0.8rem; color:var(--text-muted); margin-top:0.5rem;">
                    Поддерживаются JPG, PNG, WebP. Вы также можете перетащить изображение прямо в эту область.
                </div>
            </div>
            <!-- Управление рангом k -->
            <div class="controls-grid" style="margin-top:1.2rem; align-items:center;">
                <div class="control-group" style="flex:1;">
                    <label style="display:flex; justify-content:space-between; align-items:center; font-weight:600; flex-wrap:wrap; gap:0.4rem;">
                        <span>Целевой ранг $k$: <span id="val-img-rank" style="color:var(--primary); font-size:1.1rem;">10</span> (из <span id="val-img-max-rank">72</span>)</span>
                        <span id="val-img-compression-badge" class="badge" style="background:var(--primary-light); color:var(--primary-hover); font-weight:700;">Объём данных: 27.8% от оригинала</span>
                    </label>
                    <input type="range" id="slider-img-rank" min="1" max="72" value="10" step="1" style="width:100%; margin-top:0.35rem;">
                </div>
            </div>
            <!-- Быстрые кнопки выбора ранга -->
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.6rem; align-items:center;">
                <span style="font-size:0.8rem; font-weight:600; color:var(--text-muted); margin-right:0.3rem;">Быстрый ранг:</span>
                <button class="btn btn-secondary btn-xs" id="btn-quick-rank-1">k = 1</button>
                <button class="btn btn-secondary btn-xs" id="btn-quick-rank-3">k = 3</button>
                <button class="btn btn-secondary btn-xs" id="btn-quick-rank-8">k = 8</button>
                <button class="btn btn-secondary btn-xs" id="btn-quick-rank-15">k = 15</button>
                <button class="btn btn-secondary btn-xs" id="btn-quick-rank-25">k = 25</button>
                <button class="btn btn-secondary btn-xs" id="btn-quick-rank-40">k = 40</button>
                <button class="btn btn-secondary btn-xs" id="btn-img-rank-max">k = Max (100%)</button>
            </div>
            <!-- Сетка из трёх холстов изображений -->
            <div class="grid-3 image-compare-grid" style="margin-top:1.2rem; gap:1rem;">
                <!-- Холст 1: Оригинал -->
                <div class="img-preview-card">
                    <div class="img-preview-title">
                        1. Исходное фото $A$
                    </div>
                    <div class="img-canvas-box">
                        <canvas id="canvas-img-original" width="72" height="72"></canvas>
                    </div>
                    <div class="img-preview-meta">
                        Ранг $r =$ <span id="val-orig-rank">72</span> &bull; $100\%$ памяти
                    </div>
                </div>
                <!-- Холст 2: Сжатое по Эккарту-Юнгу -->
                <div class="img-preview-card img-preview-highlight">
                    <div class="img-preview-title" style="color:var(--primary-hover);">
                        2. Сжатое $A_k = U_k \Sigma_k V_k^T$
                    </div>
                    <div class="img-canvas-box">
                        <canvas id="canvas-img-reconstructed" width="72" height="72"></canvas>
                    </div>
                    <div class="img-preview-meta" style="color:var(--primary); font-weight:600;">
                        Ранг $k =$ <span id="val-rec-k-sub">10</span> &bull; Сохранено <span id="val-rec-energy-sub">95.4%</span>
                    </div>
                </div>
                <!-- Холст 3: Карта остатков / ошибки -->
                <div class="img-preview-card">
                    <div class="img-preview-title" style="color:var(--danger);">
                        3. Карта невязки $|A - A_k|$
                    </div>
                    <div class="img-canvas-box">
                        <canvas id="canvas-img-residual" width="72" height="72"></canvas>
                    </div>
                    <div class="img-preview-meta" style="color:var(--text-muted);">
                        Отброшенная энергия: &asymp; <span id="val-res-energy-sub">4.6%</span>
                    </div>
                </div>
            </div>
            <!-- График спектра Plotly -->
            <div id="plot-img-spectrum" class="plot-container" style="margin-top:1.2rem; min-height:300px; height:320px; background:#ffffff;"></div>
            <!-- Живые математические метрики сжатия -->
            <div id="image-compression-stats" class="callout callout-theory" style="margin-top:1rem;"></div>
        </div>
    </div>
</section>

<!-- 3.9: ML-приложение: PCA -->
<section id="sec-3-9" class="content-section">
    <h1 class="section-title">3.9 ML-приложение: Метод главных компонент (PCA)</h1>
    <p class="section-subtitle">Оптимальная проекция данных, выборочная ковариация, связь с SVD и Explained Variance Ratio</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-9">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Постановка задачи PCA</div>
        Метод главных компонент отвечает на вопрос: как найти $k$-мерное подпространство, при ортогональной проекции на которое данные теряют наименьшее количество информации (в смысле суммы квадратов расстояний от исходных точек до подпространства — ровно та же метрика, что и в теореме о наилучшем приближении из Модуля 2, применённая ко всей выборке).
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Связь PCA с ковариационной матрицей и SVD</div>
        Пусть $X \in \mathbb{R}^{N \times d}$ — матрица данных с центрированными столбцами ($X_c = X - \mu$, среднее каждого признака равно нулю).
        <br><br>
        1. <b>Ковариационная матрица выборки:</b>
        $$\Sigma = \frac{1}{N - 1} X_c^T X_c \in \mathbb{R}^{d \times d}$$
        Она симметрична и неотрицательно определена, значит по спектральной теореме $\Sigma = V \Lambda V^T$. Столбцы матрицы $V$ — <b>главные компоненты</b>, а $\lambda_i$ — дисперсия данных вдоль $i$-й компоненты.
        <br><br>
        2. <b>Прямое вычисление через SVD матрицы данных:</b>
        Если применить SVD напрямую к центрированной матрице $X_c = U S V^T$, то:
        $$\Sigma = \frac{1}{N - 1} (U S V^T)^T (U S V^T) = \frac{1}{N - 1} V S U^T U S V^T = V \left(\frac{S^2}{N - 1}\right) V^T$$
        Правые сингулярные векторы $V$ — это в точности главные компоненты, а сингулярные числа связаны с дисперсиями соотношением $\lambda_i = \frac{s_i^2}{N - 1}$.
        <br><br>
        На практике PCA почти всегда реализуют через SVD матрицы данных $X_c$ напрямую, не формируя ковариационную матрицу явно, чтобы избежать квадратичного роста числа обусловленности $\kappa(X_c^T X_c) = \kappa(X_c)^2$.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Доля объяснённой дисперсии (Explained Variance Ratio)</div>
        Доля дисперсии, объяснённая первыми $k$ компонентами:
        $$\operatorname{EVR}(k) = \frac{\sum_{i=1}^k \lambda_i}{\sum_{j=1}^d \lambda_j} = \frac{\sum_{i=1}^k s_i^2}{\sum_{j=1}^d s_j^2}$$
        Это стандартный практический критерий выбора числа компонент $k$ (например, сохранение 95% или 99% дисперсии), эквивалентный по теореме Эккарта-Юнга минимизации нормы ошибки приближения данных матрицей ранга $k$.
    </div>
    <div class="callout callout-theory" style="margin-top: 1.2rem;">
        <div class="callout-title">Подробный практический пример: пошаговый расчет PCA вручную</div>
        Рассмотрим классическую задачу снижения размерности с $d = 2$ до $k = 1$ для выборки из $N = 4$ двумерных наблюдений:
        $$X = \begin{pmatrix} 1 & 1 \\ 2 & 3 \\ 3 & 2 \\ 6 & 6 \end{pmatrix} \in \mathbb{R}^{4 \times 2}, \quad x_1 = \begin{pmatrix} 1 \\ 1 \end{pmatrix}, \; x_2 = \begin{pmatrix} 2 \\ 3 \end{pmatrix}, \; x_3 = \begin{pmatrix} 3 \\ 2 \end{pmatrix}, \; x_4 = \begin{pmatrix} 6 \\ 6 \end{pmatrix}$$
        <br>
        <b>Шаг 1. Вычисление выборочного среднего и центрирование данных:</b>
        Вектор математического ожидания (центр масс выборки):
        $$\mu = \frac{1}{N} \sum_{i=1}^N x_i = \frac{1}{4} \begin{pmatrix} 1 + 2 + 3 + 6 \\ 1 + 3 + 2 + 6 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix}$$
        Центрированная матрица данных $X_c = X - \mathbf{1}\mu^T$:
        $$X_c = \begin{pmatrix} 1 - 3 & 1 - 3 \\ 2 - 3 & 3 - 3 \\ 3 - 3 & 2 - 3 \\ 6 - 3 & 6 - 3 \end{pmatrix} = \begin{pmatrix} -2 & -2 \\ -1 & 0 \\ 0 & -1 \\ 3 & 3 \end{pmatrix}$$
        Центр выборки перенесён строго в начало координат: $\frac{1}{4}\sum_{i=1}^4 x_{c,i} = \begin{pmatrix} 0 \\ 0 \end{pmatrix}$.
        <br><br>
        <b>Шаг 2. Выборочная ковариационная матрица $\Sigma$:</b>
        Используем стандартную несмещённую оценку ковариации выборки с делителем $N - 1 = 3$:
        $$\Sigma = \frac{1}{N - 1} X_c^T X_c = \frac{1}{3} \begin{pmatrix} -2 & -1 & 0 & 3 \\ -2 & 0 & -1 & 3 \end{pmatrix} \begin{pmatrix} -2 & -2 \\ -1 & 0 \\ 0 & -1 \\ 3 & 3 \end{pmatrix}$$
        Вычисляем элементы симметричной матрицы $\Sigma$:
        $$\Sigma_{11} = \frac{(-2)^2 + (-1)^2 + 0^2 + 3^2}{3} = \frac{4 + 1 + 0 + 9}{3} = \frac{14}{3} \approx 4.67$$
        $$\Sigma_{12} = \Sigma_{21} = \frac{(-2)(-2) + (-1)(0) + (0)(-1) + (3)(3)}{3} = \frac{4 + 0 + 0 + 9}{3} = \frac{13}{3} \approx 4.33$$
        $$\Sigma_{22} = \frac{(-2)^2 + 0^2 + (-1)^2 + 3^2}{3} = \frac{4 + 0 + 1 + 9}{3} = \frac{14}{3} \approx 4.67$$
        $$\Sigma = \frac{1}{3} \begin{pmatrix} 14 & 13 \\ 13 & 14 \end{pmatrix} = \begin{pmatrix} 14/3 & 13/3 \\ 13/3 & 14/3 \end{pmatrix}$$
        <br>
        <b>Шаг 3. Спектральное разложение ковариационной матрицы $\Sigma = V \Lambda V^T$:</b>
        Характеристическое уравнение $\det(\Sigma - \lambda I) = 0$:
        $$\det \begin{pmatrix} 14/3 - \lambda & 13/3 \\ 13/3 & 14/3 - \lambda \end{pmatrix} = \left(\frac{14}{3} - \lambda\right)^2 - \left(\frac{13}{3}\right)^2 = \left(\frac{14}{3} - \lambda - \frac{13}{3}\right)\left(\frac{14}{3} - \lambda + \frac{13}{3}\right) = \left(\frac{1}{3} - \lambda\right)(9 - \lambda) = 0$$
        Собственные значения (дисперсии вдоль главных направлений):
        $$\lambda_1 = 9, \quad \lambda_2 = \frac{1}{3} \approx 0.333$$
        Полная дисперсия выборки: $\operatorname{tr}(\Sigma) = \frac{14}{3} + \frac{14}{3} = \frac{28}{3} = \lambda_1 + \lambda_2 = 9 + \frac{1}{3} = \frac{28}{3}$.
        <br><br>
        Доля объяснённой дисперсии (Explained Variance Ratio):
        $$\operatorname{EVR}_1 = \frac{\lambda_1}{\lambda_1 + \lambda_2} = \frac{9}{28/3} = \frac{27}{28} \approx 96.43\%$$
        $$\operatorname{EVR}_2 = \frac{\lambda_2}{\lambda_1 + \lambda_2} = \frac{1/3}{28/3} = \frac{1}{28} \approx 3.57\%$$
        Первая главная компонента концентрирует в себе <b>96.43%</b> всей вариации данных!
        <br><br>
        Нормированные собственные векторы (направления главных осей):
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Для $\lambda_1 = 9$:
                $$(\Sigma - 9 I) v_1 = \begin{pmatrix} -13/3 & 13/3 \\ 13/3 & -13/3 \end{pmatrix} \begin{pmatrix} v_{11} \\ v_{12} \end{pmatrix} = 0 \implies v_{11} = v_{12} \implies v_1 = \frac{1}{\sqrt{2}} \begin{pmatrix} 1 \\ 1 \end{pmatrix} \approx \begin{pmatrix} 0.7071 \\ 0.7071 \end{pmatrix} \quad (\theta = 45^\circ)$$
            </li>
            <li style="margin-top:0.3rem;">Для $\lambda_2 = 1/3$:
                $$\left(\Sigma - \frac{1}{3} I\right) v_2 = \begin{pmatrix} 13/3 & 13/3 \\ 13/3 & 13/3 \end{pmatrix} \begin{pmatrix} v_{21} \\ v_{22} \end{pmatrix} = 0 \implies v_{21} = -v_{22} \implies v_2 = \frac{1}{\sqrt{2}} \begin{pmatrix} -1 \\ 1 \end{pmatrix} \approx \begin{pmatrix} -0.7071 \\ 0.7071 \end{pmatrix} \quad (\theta = 135^\circ)$$
            </li>
        </ul>
        <br>
        <b>Шаг 4. Снижение размерности — ортогональная проекция на $PC_1$:</b>
        Проецируем центрированные точки $x_{c,i}$ на ось $v_1$ ($z_i = x_{c,i}^T v_1$):
        $$z_1 = \begin{pmatrix} -2 & -2 \end{pmatrix} \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = -\frac{4}{\sqrt{2}} = -2\sqrt{2} \approx -2.828$$
        $$z_2 = \begin{pmatrix} -1 & 0 \end{pmatrix} \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = -\frac{1}{\sqrt{2}} \approx -0.707$$
        $$z_3 = \begin{pmatrix} 0 & -1 \end{pmatrix} \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = -\frac{1}{\sqrt{2}} \approx -0.707$$
        $$z_4 = \begin{pmatrix} 3 & 3 \end{pmatrix} \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \frac{6}{\sqrt{2}} = 3\sqrt{2} \approx 4.243$$
        Проверка выборочной дисперсии одномерных проекций:
        $$S_z^2 = \frac{1}{3}\sum_{i=1}^4 z_i^2 = \frac{1}{3}\left(8 + \frac{1}{2} + \frac{1}{2} + 18\right) = \frac{27}{3} = 9 = \lambda_1 \quad \text{(строго тождественно } \lambda_1\text{)}$$
        <br>
        <b>Шаг 5. Восстановление данных $\hat{X}$ и проверка ошибки реконструкции:</b>
        Восстанавливаем каждую точку обратно в двумерное пространство по формуле $\hat{x}_i = \mu + z_i v_1$:
        $$\hat{x}_1 = \begin{pmatrix} 3 \\ 3 \end{pmatrix} + (-2\sqrt{2})\frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix} - \begin{pmatrix} 2 \\ 2 \end{pmatrix} = \begin{pmatrix} 1 \\ 1 \end{pmatrix} = x_1 \quad (\text{невязка } 0)$$
        $$\hat{x}_2 = \begin{pmatrix} 3 \\ 3 \end{pmatrix} + \left(-\frac{1}{\sqrt{2}}\right)\frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix} - \begin{pmatrix} 0.5 \\ 0.5 \end{pmatrix} = \begin{pmatrix} 2.5 \\ 2.5 \end{pmatrix}$$
        $$\hat{x}_3 = \begin{pmatrix} 3 \\ 3 \end{pmatrix} + \left(-\frac{1}{\sqrt{2}}\right)\frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix} - \begin{pmatrix} 0.5 \\ 0.5 \end{pmatrix} = \begin{pmatrix} 2.5 \\ 2.5 \end{pmatrix}$$
        $$\hat{x}_4 = \begin{pmatrix} 3 \\ 3 \end{pmatrix} + (3\sqrt{2})\frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix} + \begin{pmatrix} 3 \\ 3 \end{pmatrix} = \begin{pmatrix} 6 \\ 6 \end{pmatrix} = x_4 \quad (\text{невязка } 0)$$
        <br>
        Суммарная квадратичная ошибка реконструкции выборки:
        $$\|X - \hat{X}\|_F^2 = \sum_{i=1}^4 \|x_i - \hat{x}_i\|^2 = 0 + \left((2-2.5)^2 + (3-2.5)^2\right) + \left((3-2.5)^2 + (2-2.5)^2\right) + 0$$
        $$\|X - \hat{X}\|_F^2 = 0 + (0.25 + 0.25) + (0.25 + 0.25) + 0 = 0.5 + 0.5 = 1.0$$
        <div style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.6rem; padding:0.6rem 0.8rem; background:rgba(0,0,0,0.02); border-left:3px solid var(--accent-primary); border-radius:4px;">
            <b>Тождество Эккарта-Юнга для PCA:</b>
            Сумма квадратов ошибок реконструкции строго равна произведению числа степеней свободы выборки на отброшенные собственные значения:
            $$\|X - \hat{X}\|_F^2 = (N - 1) \cdot \lambda_2 = 3 \cdot \frac{1}{3} = 1.0 \equiv 1.0$$
            Это демонстрирует фундаментальное свойство PCA: ортогональная проекция на первые $k$ компонент гарантирует <b>минимально возможную</b> среднеквадратичную ошибку восстановления среди всех аффинных подпространств размерности $k$.
        </div>
    </div>
    <!-- Интерактивный стенд: Пошаговый пайплайн PCA -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный тренажёр: Пошаговый пайплайн PCA (Шаги 1–5)</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Пройдите весь путь алгоритма PCA шаг за шагом: от сырых нецентрированных данных до проекции и восстановления. Выберите режим выборки (пример вычислений с 4 точками или интерактивное облако точек):
        </p>
        <div class="controls-grid" style="align-items:center; margin-bottom: 0.8rem;">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                <span style="font-size:0.88rem; font-weight:600; color:var(--text-main);">Набор данных:</span>
                <button class="btn btn-primary" id="btn-pca-mode-example">Пример вычислений (4 точки)</button>
                <button class="btn btn-secondary" id="btn-pca-mode-cloud">Облако данных (80 точек)</button>
            </div>
        </div>
        <div class="controls-grid" style="align-items:center;">
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                <button class="btn btn-secondary" id="btn-pca-step1">Шаг 1: Исходные данные $X$</button>
                <button class="btn btn-secondary" id="btn-pca-step2">Шаг 2: Центрирование $X_c$</button>
                <button class="btn btn-secondary" id="btn-pca-step3">Шаг 3: Оси $PC_1, PC_2$</button>
                <button class="btn btn-secondary" id="btn-pca-step4">Шаг 4: Проекция на $PC_1$</button>
                <button class="btn btn-primary" id="btn-pca-step5">Шаг 5: Восстановление $\hat{X}$</button>
            </div>
        </div>
        <div id="pca-sliders-container" class="controls-grid" style="margin-top:1rem; display:none;">
            <div class="control-group">
                <label>Угол наклона данных ($\theta$): <span id="val-pca-angle">35</span>°</label>
                <input type="range" id="slider-pca-angle" min="0" max="90" value="35" step="5">
            </div>
            <div class="control-group">
                <label>Уровень поперечного шума ($\sigma_2$): <span id="val-pca-noise">0.30</span></label>
                <input type="range" id="slider-pca-noise" min="0.05" max="0.8" value="0.30" step="0.05">
            </div>
        </div>
        <div id="plot-pca-stepper" class="plot-container" style="margin-top:1rem; background:#ffffff; border-radius:6px; box-shadow:0 1px 3px rgba(0,0,0,0.06);"></div>
        <div id="pca-step-explanation" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 3.10: Тензоры, broadcast и einsum -->
<section id="sec-3-10" class="content-section">
    <h1 class="section-title">3.10 Тензоры, broadcast и einsum</h1>
    <p class="section-subtitle">Многомерные массивы, правила совместимости размерностей справа налево и нотация Эйнштейна</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-10">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение тензора в машинном обучении</div>
        Тензором в вычислительном смысле машинного обучения называется многомерный массив чисел.
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Число измерений массива называется <b>рангом тензора</b> (не путать с рангом матрицы — это разные термины).</li>
            <li>Размер по каждому измерению образует кортеж формы — <b>форма (shape)</b>.</li>
            <li>Скаляр — тензор ранга 0; вектор — ранга 1; матрица — ранга 2; батч цветных изображений — ранга 4 формы <code>(batch, channels, height, width)</code>.</li>
        </ul>
    </div>
    <div class="callout callout-warning">
        <div class="callout-title">Правила Broadcasting и скрытые ошибки формы</div>
        <b>Broadcast</b> — правило, по которому поэлементные операции между тензорами разной формы выполняются без копирования данных в памяти. Формы выравниваются <b>справа налево</b>:
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Две формы совместимы по оси, если размеры совпадают или один из них равен 1.</li>
            <li>Если у одного из операндов измерений меньше, недостающие измерения слева дополняются единицами.</li>
            <li>Оси размера 1 виртуально растягиваются через нулевой шаг адресации памяти (strides = 0).</li>
        </ol>
        <b>Главная опасность:</b> вектор формы <code>(100,)</code> и столбец формы <code>(100, 1)</code> при сложении не вызывают ошибки, а дают матрицу <code>(100, 100)</code> внешнего сложения! Код работает, но вычисляет не то, что задумано. Практическое правило: после любой операции с тензорами разной формы явно проверять <code>.shape</code> результата.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример 1: Пошаговый расчёт Broadcasting на числах и ловушка размерностей</div>
        Рассмотрим практическую задачу центрирования матрицы признаков $X \in \mathbb{R}^{3 \times 2}$ (3 объекта, 2 признака: рост в см и вес в кг) вычитанием вектора средних $\mu \in \mathbb{R}^2$:
        $$X = \begin{pmatrix} 170 & 65 \\ 180 & 80 \\ 190 & 95 \end{pmatrix}, \qquad \mu = \begin{pmatrix} 180 & 80 \end{pmatrix}$$
        <b>1. Сопоставление размерностей справа налево:</b>
        <table class="data-table" style="margin-top:0.5rem; margin-bottom:0.8rem; font-size:0.88rem;">
            <thead>
                <tr>
                    <th>Тензор</th>
                    <th>Ось 0 (объекты)</th>
                    <th>Ось 1 (признаки)</th>
                    <th>Механизм выравнивания</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>$X$ <code>(3, 2)</code></td>
                    <td>$3$</td>
                    <td>$2$</td>
                    <td>Исходная матрица данных</td>
                </tr>
                <tr>
                    <td>$\mu$ <code>(2,)</code> &rarr; <code>(1, 2)</code></td>
                    <td>$1$ (дополнено слева)</td>
                    <td>$2$ (совпадает)</td>
                    <td>Ось 0 размера 1 виртуально тиражируется на 3 строки</td>
                </tr>
                <tr style="font-weight:700; background:var(--primary-light);">
                    <td>Результат $X - \mu$</td>
                    <td>$3 = \max(3, 1)$</td>
                    <td>$2 = \max(2, 2)$</td>
                    <td>Форма <code>(3, 2)</code> полностью совместима!</td>
                </tr>
            </tbody>
        </table>
        <b>2. Результат вычитания:</b>
        $$X - \mu = \begin{pmatrix} 170 - 180 & 65 - 80 \\ 180 - 180 & 80 - 80 \\ 190 - 180 & 95 - 80 \end{pmatrix} = \begin{pmatrix} -10 & -15 \\ 0 & 0 \\ 10 & 15 \end{pmatrix}$$
        <div style="margin-top:0.6rem; padding:0.6rem 0.8rem; background:#fff8f4; border-left:3px solid var(--danger); border-radius:4px; font-size:0.87rem;">
            <b>Внимание: Классический тихий баг (Silent Outer Product Bug):</b><br>
            Если случайно сложить вектор $a$ формы <code>(100,)</code> со столбцом $b$ формы <code>(100, 1)</code>:
            форма <code>(1, 100) + (100, 1)</code> вернёт матрицу <code>(100, 100)</code> внешнего сложения! В коде не возникнет ошибки, но вместо $N$ чисел будет выделено $N^2$ памяти ($O(N^2)$ аллокация).
        </div>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Соглашение о суммировании Эйнштейна (Einsum)</div>
        Многие операции (матричное умножение, транспонирование, след, батч-умножение) являются частными случаями одной операции: суммирования произведения элементов по повторяющимся индексам.
        <br><br>
        <b>Правило чтения строки индексов:</b> индекс, встречающийся в обеих входных строках, но отсутствующий в выходной, <b>суммируется (сворачивается)</b>. Индекс, присутствующий в выходной строке, сохраняется как ось результата.
        $$\text{Скалярное произведение:} \quad \text{einsum('i, i -> ', u, v)} = \sum_i u_i v_i$$
        $$\text{Матричное умножение:} \quad \text{einsum('ik, kj -> ij', A, B)} = \sum_k A_{ik} B_{kj}$$
        $$\text{След матрицы:} \quad \text{einsum('ii -> ', A)} = \sum_i A_{ii} = \operatorname{tr}(A)$$
        $$\text{Батч-матричное умножение:} \quad \text{einsum('nik, nkj -> nij', X, W)}$$
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Пример 2: Einsum в трансформерах (Multi-Head Attention) и сравнение с matmul</div>
        В архитектуре Transformer (GPT-4, LLaMA) на этапе Self-Attention вычисляются матричные произведения тензоров запросов $Q$ и ключей $K$.
        <br><br>
        <b>Контекст задачи:</b>
        Пусть батч текстов обработан $H$ головами внимания. Тензоры имеют форму:
        $$Q \in \mathbb{R}^{B \times H \times S \times D}, \qquad K \in \mathbb{R}^{B \times H \times S \times D}$$
        где $B$ — батч, $H$ — число голов, $S$ — длина последовательности токенов, $D$ — размерность головы.
        <br><br>
        Нужно вычислить матрицу попарного внимания токенов: $\text{Attention}(i, j) = \sum_{d=1}^D Q_{b, h, i, d} K_{b, h, j, d}$.
        <div class="grid-2" style="gap:1rem; margin-top:0.7rem; font-size:0.88rem;">
            <div style="background:var(--bg-controls); padding:0.75rem; border-radius:6px; border:1px solid var(--border-color);">
                <b>Способ 1: Стандартный PyTorch Matmul</b>
                <pre style="margin-top:0.4rem; font-size:0.82rem; background:#221915; color:#f5f1eb; padding:0.5rem; border-radius:4px; overflow-x:auto;"><code># Требуется явное транспонирование последних осей:
K_t = K.transpose(-2, -1)     # (B, H, D, S)
scores = torch.matmul(Q, K_t) # (B, H, S, S)</code></pre>
                <span style="color:var(--text-muted); font-size:0.82rem;">Недостаток: нужно отслеживать отрицательные индексы осей при изменении ранга тензора.</span>
            </div>
            <div style="background:var(--bg-controls); padding:0.75rem; border-radius:6px; border:1px solid var(--border-color);">
                <b>Способ 2: Декларативный Einsum</b>
                <pre style="margin-top:0.4rem; font-size:0.82rem; background:#221915; color:#f5f1eb; padding:0.5rem; border-radius:4px; overflow-x:auto;"><code># Индекс d повторяется на входе и отсутствует на выходе -> сумма!
scores = torch.einsum('bhid, bhjd -> bhij', Q, K)
# Результат: форма (B, H, S, S)</code></pre>
                <span style="color:var(--primary); font-weight:600; font-size:0.82rem;">Преимущество: читаемость и надёжность — порядок осей $i$ и $j$ задан прямо в формуле.</span>
            </div>
        </div>
    </div>
    <!-- Интерактивный валидатор Broadcasting -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный валидатор Broadcasting и песочница Einsum</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Введите формы двух тензоров через запятую (например, <code>16, 3, 64, 64</code> и <code>3, 1, 1</code>), чтобы проверить их совместимость по правилам broadcast:
        </p>
        <div style="margin-bottom:0.8rem; display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
            <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Быстрые пресеты:</span>
            <button class="btn btn-secondary btn-xs" id="btn-bc-preset-conv">ConvNet батч (16,3,64,64 + 3,1,1)</button>
            <button class="btn btn-secondary btn-xs" id="btn-bc-preset-linear">Linear Bias (32,512 + 512)</button>
            <button class="btn btn-secondary btn-xs" id="btn-bc-preset-bug">Ловушка бага (100 + 100,1)</button>
            <button class="btn btn-secondary btn-xs" id="btn-bc-preset-err">Ошибка несовместимости (8,64,32,32 + 64,16)</button>
        </div>
        <div class="controls-grid">
            <div class="control-group">
                <label>Форма тензора A:</label>
                <input type="text" id="input-broadcast-a" value="16, 3, 64, 64" placeholder="например 32, 128">
            </div>
            <div class="control-group">
                <label>Форма тензора B:</label>
                <input type="text" id="input-broadcast-b" value="3, 1, 1" placeholder="например 128">
            </div>
        </div>
        <button class="btn btn-primary" id="btn-check-broadcast" style="margin-top:0.8rem;">Проверить совместимость Broadcasting</button>
        <div id="broadcast-result-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <!-- Интерактивный симулятор механизма внимания (Self-Attention Heatmap) -->
    <div class="interactive-card" id="attention-simulator-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный симулятор Attention Heatmap в Transformers</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте вычисление матрицы внимания $\text{Attention}(Q, K, V) = \operatorname{softmax}\left(\frac{Q K^T}{\sqrt{d_k}}\right) V$ в архитектуре трансформеров. Введите свою фразу или выберите пресет, меняйте масштабирующий делитель $\sqrt{d_k}$, переключайте головы внимания и причинную маску:
        </p>
        <!-- Верхняя панель: пресеты предложений -->
        <div style="margin-bottom:0.8rem; display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
            <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Пресеты фраз:</span>
            <button class="btn btn-primary btn-xs active btn-attn-preset" data-preset="cat">Анафора: Кот не перешел дорогу , потому что он устал</button>
            <button class="btn btn-secondary btn-xs btn-attn-preset" data-preset="bank">Контекст: Банк заблокировал карту из-за подозрительной операции</button>
            <button class="btn btn-secondary btn-xs btn-attn-preset" data-preset="trophy">Winograd: The trophy did not fit into suitcase</button>
            <button class="btn btn-secondary btn-xs btn-attn-preset" data-preset="math">Тензоры: y = W @ x + b</button>
        </div>
        <!-- Поле ввода текста -->
        <div class="control-group" style="margin-bottom:0.8rem;">
            <label style="display:flex; justify-content:space-between; align-items:center;">
                <span>Входная последовательность токенов:</span>
                <span style="font-size:0.78rem; color:var(--text-muted);">Разделитель: пробелы и знаки препинания</span>
            </label>
            <div style="display:flex; gap:0.5rem; align-items:center;">
                <input type="text" id="input-attn-text" value="Кот не перешел дорогу , потому что он устал" style="flex:1; padding:0.4rem 0.7rem; font-size:0.9rem; border-radius:6px; border:1px solid var(--border-color); background:#ffffff;">
                <button class="btn btn-primary btn-sm" id="btn-attn-apply">Обновить</button>
            </div>
        </div>
        <!-- Панель гиперпараметров: Голова внимания, Масштаб sqrt(d_k), Causal Mask -->
        <div style="display:flex; gap:1.2rem; flex-wrap:wrap; align-items:center; background:#faf8f5; padding:0.7rem 0.9rem; border-radius:6px; border:1px solid var(--border-color); margin-bottom:1rem;">
            <div>
                <label style="font-size:0.8rem; font-weight:600; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Голова внимания (Head):</label>
                <select id="select-attn-head" style="font-size:0.85rem; padding:0.35rem 0.6rem; border-radius:4px; border:1px solid var(--border-color); background:#ffffff;">
                    <option value="semantic" selected>Head 1: Смысловые связи (Анафора / Субъект)</option>
                    <option value="syntax">Head 2: Синтаксис (Глагол + Объект)</option>
                    <option value="positional">Head 3: Локальный контекст (Соседние слова)</option>
                </select>
            </div>
            <div style="flex:1; min-width:180px;">
                <label style="font-size:0.8rem; font-weight:600; color:var(--text-muted); display:flex; justify-content:space-between; margin-bottom:0.2rem;">
                    <span>Масштабирующий делитель $\sqrt{d_k}$:</span>
                    <span id="val-attn-temp" style="font-weight:700; color:var(--primary);">8.0</span>
                </label>
                <input type="range" id="slider-attn-temp" min="1.0" max="25.0" step="0.5" value="8.0" style="width:100%;">
            </div>
            <div style="display:flex; align-items:center; gap:0.4rem; padding-top:0.8rem;">
                <label style="font-size:0.85rem; cursor:pointer; display:inline-flex; align-items:center; gap:0.4rem;">
                    <input type="checkbox" id="cb-attn-causal"> Причинная маска (Causal / GPT)
                </label>
            </div>
        </div>
        <!-- Основная область: Тепловая матрица Attention Heatmap -->
        <div id="plot-attn-heatmap" class="plot-container" style="min-height:460px; height:490px; background:#ffffff;"></div>
        <!-- Интерактивная лента токенов и фокус внимания (Attention Flow) -->
        <div style="margin-top:1rem; padding:0.8rem; background:#faf8f5; border-radius:6px; border:1px solid var(--border-color);">
            <div style="font-size:0.82rem; font-weight:600; color:var(--text-muted); margin-bottom:0.4rem;">
                Фокус внимания выбранного токена (нажмите на слово):
            </div>
            <div id="attn-tokens-bar" style="display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
                <!-- Динамические токены-кнопки -->
            </div>
            <div id="attn-token-distribution" style="margin-top:0.6rem; font-size:0.85rem; color:var(--text-main);">
                <!-- Распределение внимания для выбранного токена -->
            </div>
        </div>
        <!-- Блок визуализации пространства эмбеддингов токенов -->
        <div style="margin-top:1.2rem; padding:0.9rem; background:#faf8f5; border-radius:6px; border:1px solid var(--border-color);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.8rem; padding-bottom:0.6rem; border-bottom:1px solid var(--border-color);">
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    <span style="font-weight:700; font-size:0.9rem; color:var(--text-main);">Визуализация пространства эмбеддингов токенов:</span>
                </div>
                <div style="display:flex; gap:0.4rem; align-items:center;">
                    <button class="btn btn-primary btn-xs active btn-emb-mode" data-mode="pca">2D Семантическая карта (PCA)</button>
                    <button class="btn btn-secondary btn-xs btn-emb-mode" data-mode="matrix">Матрица скрытых признаков (X / Q / K)</button>
                </div>
            </div>
            <!-- Панель управления слоями скрытых признаков -->
            <div id="emb-matrix-controls" style="display:none; margin-bottom:0.8rem; align-items:center; gap:0.6rem; flex-wrap:wrap;">
                <span style="font-size:0.8rem; font-weight:600; color:var(--text-muted);">Слой представления:</span>
                <select id="select-emb-layer" style="font-size:0.82rem; padding:0.25rem 0.5rem; border-radius:4px; border:1px solid var(--border-color); background:#ffffff;">
                    <option value="x" selected>Входной эмбеддинг X (Token + Positional Encoding)</option>
                    <option value="q">Векторы Запросов Q = X · W_Q</option>
                    <option value="k">Векторы Ключей K = X · W_K</option>
                </select>
            </div>
            <!-- Контейнер графика Plotly для визуализации эмбеддингов -->
            <div id="plot-emb-visualizer" class="plot-container" style="min-height:360px; height:380px; background:#ffffff;"></div>
            <!-- Плашка косинусного сходства для выбранного токена -->
            <div id="emb-similarity-box" style="margin-top:0.6rem; font-size:0.84rem; color:var(--text-secondary);">
                <!-- Заполняется динамически через JS -->
            </div>
        </div>
        <!-- Аналитический блок расчёта и нотации einsum -->
        <div id="attn-analysis-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 3.11: NN-приложение: Сжатие моделей и представление батчей -->
<section id="sec-3-11" class="content-section">
    <h1 class="section-title">3.11 NN-приложение: Сжатие моделей и представление батчей</h1>
    <p class="section-subtitle">Низкоранговая факторизация весов, архитектура LoRA и сохранение batch-согласованности в нейросетях</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-11">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Сжатие весов полносвязного слоя по теореме Эккарта-Юнга</div>
        Матрица весов полносвязного слоя $W \in \mathbb{R}^{m \times n}$ по теореме Эккарта-Юнга может быть заменена усечённым SVD ранга $k$:
        $$W \approx W_k = U_k \Sigma_k V_k^T = B \cdot A$$
        где $B = U_k \Sigma_k \in \mathbb{R}^{m \times k}$, а $A = V_k^T \in \mathbb{R}^{k \times n}$.
        <br><br>
        Вычисление $y = W x$ заменяется на последовательное умножение $y = B (A x)$ — два умножения на матрицы меньшего суммарного размера: $k(m + n)$ параметров вместо $m \cdot n$, с гарантированно наименьшей потерей точности среди всех приближений такого ранга.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Связь с методом LoRA (Low-Rank Adaptation)</div>
        В современных LLM (Llama, Mistral) исходная весовая матрица $W_0$ замораживается, а дообучается низкоранговая добавка:
        $$W = W_0 + \frac{\alpha}{k} B A$$
        При $k=8$ для матрицы $4096 \times 4096$ объём обучаемых параметров сокращается в <b>256 раз</b>, позволяя тонко настраивать гигантские модели на одной видеокарте без деградации качества.
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Представление батчей и согласованность размерностей</div>
        Данные внутри нейросети представлены тензором формы <code>(batch, ..., признаки)</code>, и все операции обязаны быть согласованы по batch-оси: свёрточный слой применяет одни и те же фильтры к каждому изображению батча независимо; полносвязный слой применяет одну и ту же матрицу весов к каждому объекту батча независимо.
        <br><br>
        Формально применение линейного слоя к батчу — это батч-операция вида <code>einsum('nd, dk -> nk', X, W)</code>, требующая строгого контроля за тем, какая ось что означает.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример 1: Полный численный расчёт сжатия слоя Linear(4096, 4096) по SVD</div>
        Рассмотрим проекционный слой $W$ блока внимания в языковой модели (скрытая размерность $d_{\text{model}} = 4096$).
        <br><br>
        <b>1. Параметры и память исходного полносвязного слоя:</b>
        <ul style="margin:0.2rem 0 0.6rem 1.2rem;">
            <li>Форма матрицы весов: $W \in \mathbb{R}^{4096 \times 4096}$.</li>
            <li>Количество скаляров: $4096 \times 4096 = 16\,777\,216$ параметров ($\approx 16.78\text{M}$).</li>
            <li>Объём в памяти (FP32, 4 байта на число): $16\,777\,216 \times 4 = \mathbf{67.11\,\text{MB}}$ (в FP16 / BF16: $33.55\,\text{MB}$).</li>
            <li>Вычислительная сложность $y = W x$ для одного токена: $2 \times 4096^2 \approx \mathbf{33.55 \times 10^6 \text{ FLOPs}}$.</li>
        </ul>
        <b>2. Факторизация ранга $k = 64$ (Truncated SVD / Low-Rank Factorization):</b>
        Заменяем один слой $W$ на два последовательных линейных слоя без промежуточной функции активации:
        $$y = W x \approx B \cdot (A \cdot x), \qquad A \in \mathbb{R}^{64 \times 4096}, \quad B \in \mathbb{R}^{4096 \times 64}$$
        <ul style="margin:0.2rem 0 0.6rem 1.2rem;">
            <li>Новое количество параметров: $4096 \times 64 + 64 \times 4096 = 2 \times 262\,144 = \mathbf{524\,288}$ параметров ($\approx 0.52\text{M}$).</li>
            <li>Объём в памяти (FP32): $524\,288 \times 4 = \mathbf{2.10\,\text{MB}}$.</li>
            <li><b>Экономия памяти:</b> $\frac{16\,777\,216}{524\,288} = \mathbf{32\times}$ (сокращение на $96.88\%$).</li>
            <li>Вычислительная сложность: $2 \times (4096 \times 64) + 2 \times (64 \times 4096) \approx \mathbf{1.05 \times 10^6 \text{ FLOPs}}$ — <b>ускорение инференса ровно в 32 раза!</b></li>
        </ul>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Пример 2: Архитектура LoRA — Секрет нулевой инициализации и слияние весов</div>
        В методе <b>LoRA (Low-Rank Adaptation)</b> исходная матрица модели $W_0$ замораживается (градиенты не вычисляются), а параллельно обучается низкоранговая факторизованная добавка:
        $$h = W_0 x + \Delta W x = W_0 x + \frac{\alpha}{r} (B \cdot A) x$$
        <div class="grid-2" style="gap:1rem; margin-top:0.7rem; font-size:0.88rem;">
            <div style="background:var(--bg-controls); padding:0.75rem; border-radius:6px; border:1px solid var(--border-color);">
                <b>1. Инициализация (Zero-Init Trick):</b>
                <ul style="margin:0.3rem 0 0 1.1rem; padding:0;">
                    <li>Матрица $A \in \mathbb{R}^{r \times d}$ инициализируется нормальным шумом $\mathcal{N}(0, \sigma^2)$.</li>
                    <li>Матрица $B \in \mathbb{R}^{d \times r}$ инициализируется <b>строго нулями ($B = 0$)</b>.</li>
                    <li>В момент начала обучения:
                    $$\Delta W = B \cdot A = 0 \cdot A = 0$$
                    Модель стартует <i>абсолютно идентично предобученной</i>, без начального взрыва лосса (loss spike).</li>
                </ul>
            </div>
            <div style="background:var(--bg-controls); padding:0.75rem; border-radius:6px; border:1px solid var(--border-color);">
                <b>2. Бесплатный деплой (Zero Latency Overhead):</b>
                <ul style="margin:0.3rem 0 0 1.1rem; padding:0;">
                    <li>При инференсе два слоя вычислять не нужно!</li>
                    <li>Благодаря дистрибутивности матричного умножения:
                    $$W_{\text{deploy}} = W_0 + \frac{\alpha}{r} (B A)$$
                    Веса суммируются один раз офлайн. В продакшене работает ровно одна матрица стандартного размера, без единой миллисекунды задержки.</li>
                </ul>
            </div>
        </div>
    </div>
    <!-- Интерактивный калькулятор экономии LoRA -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный калькулятор параметров LoRA и экономии VRAM</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите архитектуру LLM, целевой ранг $r$ и коэффициенты, чтобы в реальном времени рассчитать объём обучаемых параметров и экономию видеопамяти при дообучении:
        </p>
        <!-- Пресеты моделей -->
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:1rem; align-items:center;">
            <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Пресеты моделей:</span>
            <button class="btn btn-primary btn-xs active" id="btn-lora-preset-llama3">LLaMA-3 8B (d=4096, 32 слоя)</button>
            <button class="btn btn-secondary btn-xs" id="btn-lora-preset-mistral">Mistral 7B (d=4096, 32 слоя)</button>
            <button class="btn btn-secondary btn-xs" id="btn-lora-preset-gpt2">GPT-2 XL (d=1600, 48 слоёв)</button>
            <button class="btn btn-secondary btn-xs" id="btn-lora-preset-bert">BERT-Base (d=768, 12 слоёв)</button>
        </div>
        <div class="controls-grid">
            <div class="control-group">
                <label>Скрытая размерность $d_{\text{model}}$: <span id="val-lora-d">4096</span></label>
                <input type="range" id="slider-lora-d" min="512" max="8192" step="256" value="4096">
            </div>
            <div class="control-group">
                <label>Число слоёв модели $L$: <span id="val-lora-layers">32</span></label>
                <input type="range" id="slider-lora-layers" min="6" max="80" step="2" value="32">
            </div>
            <div class="control-group">
                <label>Ранг адаптера $r$: <span id="val-lora-r" style="color:var(--primary); font-weight:700;">8</span></label>
                <input type="range" id="slider-lora-r" min="1" max="64" step="1" value="8">
            </div>
            <div class="control-group">
                <label>Целевые матрицы адаптера:</label>
                <select id="select-lora-targets">
                    <option value="qv" selected>Только W_q, W_v (Классический LoRA)</option>
                    <option value="qkvo">Все проекции внимания W_q, W_k, W_v, W_o</option>
                    <option value="all">Внимание + MLP (W_q, W_k, W_v, W_o, Gate, Up, Down)</option>
                </select>
            </div>
        </div>
        <!-- Результаты расчёта LoRA -->
        <div id="lora-calculation-results" class="callout callout-theory" style="margin-top:1.2rem;"></div>
    </div>
</section>

<!-- sec-3-quiz: Контрольные вопросы -->
<section id="sec-3-quiz" class="content-section">
    <h1 class="section-title">Контрольные вопросы к лекции 3</h1>
    <p class="section-subtitle">7 вопросов рабочей программы курса для проверки глубокого понимания спектральной теории, сингулярных чисел и работы с тензорами</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-quiz">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="accordion-group">
        <details class="quiz-item">
            <summary><b>Вопрос 1:</b> У матрицы $A \in \mathbb{R}^{2 \times 2}$ найдено одно собственное значение кратности 2 и только один собственный вектор. Диагонализуема ли такая матрица? Может ли она быть симметричной?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b> <b>Нет, не диагонализуема</b> и <b>нет, не может быть симметричной</b>.
                <br><br>
                <b>Обоснование:</b>
                <ol style="margin-left:1.3rem; margin-top:0.3rem;">
                    <li>Матрица порядка $n$ диагонализуема тогда и только тогда, когда геометрическая кратность каждого собственного значения равна алгебраической ($g_\lambda = a_\lambda$). Здесь для $n=2$ алгебраическая кратность равна 2, а геометрическая равна 1 ($g_1 = 1 < 2$). Базис составить невозможно, матрица не диагонализуема.</li>
                    <li>По спектральной теореме, любая симметричная матрица $A = A^T$ гарантированно диагонализуема в ортонормированном базисе. Если бы симметричная матрица $2 \times 2$ имела собственное значение кратности 2, она являлась бы скалярной матрицей $A = \lambda I$, у которой всё пространство $\mathbb{R}^2$ служит собственным подпространством (размерность 2, а не 1). Следовательно, данная матрица не может быть симметричной.</li>
                </ol>
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 2:</b> Почему сингулярные числа матрицы всегда неотрицательны, а собственные значения произвольной квадратной матрицы могут быть отрицательными или комплексными?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b>
                Сингулярные числа матрицы $A$ определены как арифметические квадратные корни $\sigma_i = \sqrt{\lambda_i(A^T A)}$.
                <br><br>
                Матрица Грама $A^T A$ всегда симметрична ($(A^T A)^T = A^T A$) и положительно полуопределена: для любого $x$ квадратичная форма $x^T (A^T A) x = \|Ax\|_2^2 \ge 0$. По спектральной теореме все её собственные значения вещественны и неотрицательны ($\lambda_i(A^T A) \ge 0$). Извлечение корня $\sqrt{\lambda_i}$ всегда даёт вещественное неотрицательное число $\sigma_i \ge 0$.
                <br><br>
                В то же время исходная квадратная матрица $A$ не обязана быть симметричной или знакоопределённой, поэтому корни её характеристического многочлена $\det(A - \lambda I) = 0$ могут быть отрицательными или комплексно-сопряжёнными.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 3:</b> Матрица $A$ имеет ранг 3, а её 5-е по величине сингулярное число равно $10^{-14}$ при машинной точности порядка $10^{-16}$. Каков «настоящий» ранг $A$ и почему вопрос некорректен без указания порога?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b>
                В строгом абстрактно-алгебраическом смысле, если 5-е сингулярное число строго отлично от нуля, ранг равен 5. Однако в реальных вычислениях с плавающей точкой float64 величина $10^{-14}$ может быть как результатом накопленной погрешности округления тождественно нулевого сингулярного числа, так и реальным направлением данных с ничтожной амплитудой.
                <br><br>
                Поэтому вопрос некорректен без указания <b>порога отсечения численного ранга (numerical rank)</b> $\tau$. Стандартный порог (в NumPy/SciPy): $\tau = \varepsilon_{\text{mach}} \cdot \max(m, n) \cdot \sigma_1$. Если $\tau = 10^{-13}$, то ранг равен 3 или 4; если $\tau = 10^{-15}$, то ранг равен 5.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 4:</b> Чем усечённое SVD ранга $k$ отличается от того, что получилось бы, если просто занулить $n-k$ строк исходной матрицы?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b>
                Зануление $n-k$ строк полностью уничтожает информацию об этих конкретных объектах, проецируя данные на подпространство, параллельное исходным координатным осям, что почти никогда не является оптимальным приближением.
                <br><br>
                Усечённое SVD по теореме Эккарта-Юнга строит матрицу ранга $k$, которая является глобально <b>наилучшим приближением</b> по норме Фробениуса: оно проецирует данные на подпространство главных осей ковариации, сохраняя взвешенный вклад <i>всех</i> строк и столбцов матрицы с минимально возможной потерей нормы $\|A - A_k\|_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}$.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 5:</b> Ковариационная матрица данных диагональна. Что это означает для главных компонент и совпадают ли они с исходными осями признаков?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b>
                Диагональность ковариационной матрицы $\Sigma = \operatorname{diag}(\sigma_1^2, \dots, \sigma_d^2)$ означает, что все признаки <b>попарно некоррелированы</b> ($\operatorname{cov}(X_i, X_j) = 0$ при $i \neq j$).
                <br><br>
                В этом случае собственными векторами матрицы $\Sigma$ являются векторы стандартного координатного базиса $e_1, \dots, e_d$. Следовательно, главные компоненты PCA в точности <b>совпадают с исходными осями признаков</b> (с точностью до порядка убывания их собственных дисперсий $\sigma_i^2$).
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 6:</b> Тензоры формы $(32, 128)$ и $(32,)$ складываются оператором &#96;+&#96;. Получится ли ошибка? Если нет, какой будет форма результата?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b>
                <b>Да, возникнет ошибка выполнения (ValueError: operands could not be broadcast together)!</b>
                <br><br>
                <b>Разбор по правилам broadcast:</b> формы выравниваются строго справа налево:
                <br>Форма A: <code>(32, 128)</code>
                <br>Форма B: <code>(    32)</code>
                <br>Крайнее правое измерение у операнда A равно $128$, а у B — $32$. Ни одно из них не равно 1, и они не равны между собой ($128 \neq 32$). Происходит неустранимый конфликт.
                <br><br>
                <b>Исправление:</b> чтобы прибавить вектор $(32,)$ к каждому столбцу матрицы, его форму необходимо расширить до $(32, 1)$ через <code>B[:, None]</code> или <code>B.reshape(32, 1)</code>.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 7:</b> Почему тождество $\kappa(X^T X) = \kappa(X)^2$ является одновременно фактом линейной алгебры и практическим предостережением при построении регрессии?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b>
                1. <b>Факт линейной алгебры:</b> сингулярные числа матрицы Грама $X^T X$ равны квадратам сингулярных чисел матрицы $X$: $\sigma_i(X^T X) = \sigma_i(X)^2$. Следовательно, число обусловленности строго возводится в квадрат: $\kappa(X^T X) = \kappa(X)^2$.
                <br><br>
                2. <b>Практическое предостережение в регрессии:</b> при решении нормальных уравнений $(X^T X) w = X^T y$ потеря точности составляет $\log_{10} \kappa(X^T X) = 2 \log_{10} \kappa(X)$ знаков. Если признаки имеют умеренную обусловленность $\kappa(X) = 10^8$, то $\kappa(X^T X) = 10^{16}$, и в 64-битной арифметике (16 знаков мантиссы) нормальное уравнение полностью теряет точность (катастрофический взрыв ошибки). Поэтому в надежных библиотеках используют QR или SVD солверы, где обусловленность остаётся равной $\kappa(X)$.
            </div>
        </details>
    </div>
</section>

<!-- sec-3-seminar: Семинар 3 -->
<section id="sec-3-seminar" class="content-section">
    <h1 class="section-title">Семинар 3. Ручные вычисления со спектром и SVD</h1>
    <p class="section-subtitle">Опорные задачи A, B, C с полным разбором, 7 фронтальных задач и интерактивный калькулятор всех 20 вариантов</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-seminar">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Методические указания к Семинару 3</div>
        Все вычисления проводятся <b>вручную на числах малой размерности</b> через характеристические многочлены, ортогонализацию и явное построение SVD, чтобы понимать, что именно выполняет библиотека при вызове численных функций.
    </div>
    <!-- Опорные задачи с разбором -->
    <div class="card" style="margin-top:1rem;">
        <h3>Опорные задачи с подробным разбором</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача A (у доски полностью):</b> Найти собственные значения и векторы $A = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$, проверить ортогональность и построить диагонализацию $A = P D P^{-1}$</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b>
                    <br>
                    Характеристический многочлен: $\det(A - \lambda I) = \lambda^2 - 7\lambda + 6 = 0 \implies \lambda_1 = 6, \; \lambda_2 = 1$.
                    <br>
                    Собственные векторы: $v_1 = (2, 1)^T$, $v_2 = (1, -2)^T$.
                    <br>
                    Проверка ортогональности: $\langle v_1, v_2 \rangle = 2\cdot 1 + 1\cdot(-2) = 0$.
                    <br>
                    Ортонормированные векторы: $q_1 = \frac{1}{\sqrt{5}}(2, 1)^T$, $q_2 = \frac{1}{\sqrt{5}}(1, -2)^T$.
                    <br>
                    Диагонализация: $P = \begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix}$, $D = \operatorname{diag}(6, 1)$, причём $A = P D P^{-1}$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача B:</b> Найти сингулярное разложение $A = \begin{pmatrix} -2 & 2 \\ 2 & 1 \end{pmatrix}$ вручную</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b>
                    <br>
                    1. Матрица $A^T A = \begin{pmatrix} 8 & -2 \\ -2 & 5 \end{pmatrix}$. Корни характеристического уравнения: $\lambda_1 = 9, \; \lambda_2 = 4$.
                    <br>
                    2. Сингулярные числа: $\sigma_1 = \sqrt{9} = 3, \; \sigma_2 = \sqrt{4} = 2$.
                    <br>
                    3. Правые сингулярные векторы: $v_1 = \frac{1}{\sqrt{5}}(-2, 1)^T$, $v_2 = \frac{1}{\sqrt{5}}(1, 2)^T$.
                    <br>
                    4. Левые сингулярные векторы: $u_1 = \frac{1}{\sigma_1} A v_1 = \frac{1}{\sqrt{5}}(2, -1)^T$, $u_2 = \frac{1}{\sigma_2} A v_2 = \frac{1}{\sqrt{5}}(1, 2)^T$.
                    <br>
                    5. Проверка: $U \Sigma V^T = A$ выполняется тождественно.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача C:</b> Для матрицы $A = a I + b J$ ($3 \times 3$, $J$ — матрица из всех единиц) при $a=1, b=2$ найти спектр без характеристического уравнения</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b>
                    <br>
                    1. Для вектора $e = (1, 1, 1)^T$: $J e = 3 e \implies A e = (a I + b J) e = (a + 3b) e$.
                    Следовательно, $e$ — собственный вектор с собственным значением $\lambda = a + 3b = 1 + 6 = 7$ (кратность 1).
                    <br>
                    2. Для любого вектора $v \perp e$ ($v_1 + v_2 + v_3 = 0$): $J v = 0$, так как все строки $J$ равны $(1, 1, 1)$.
                    Тогда $A v = (a I + b J) v = a v$.
                    Следовательно, подпространство $e^\perp$ размерности $3 - 1 = 2$ является собственным подпространством с $\lambda = a = 1$ (кратность 2).
                    <br>
                    <b>Ответ:</b> $\lambda_1 = 7$ (кратность 1) и $\lambda_2 = 1$ (кратность 2).
                </div>
            </details>
        </div>
    </div>
    <!-- Фронтальные задачи -->
    <div class="card" style="margin-top:1rem;">
        <h3>Фронтальные задачи семинара (7 задач из программы)</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача 1:</b> Найти собственные значения и векторы $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$, проверить след и определитель</summary>
                <div class="quiz-answer">$\det = \lambda^2 - 6\lambda + 8 = 0 \implies \lambda_1 = 4, \; \lambda_2 = 2$. Собственные векторы: $v_1 = (1, 1)^T, \; v_2 = (1, -1)^T$. След: $\operatorname{tr}(A) = 3 + 3 = 6 = 4 + 2$. Определитель: $\det(A) = 9 - 1 = 8 = 4 \cdot 2$. Свойства спектра проверены!</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 2:</b> Критерий положительной определённости на $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ и $\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$</summary>
                <div class="quiz-answer">Для первой: $\lambda^2 - 4\lambda + 3 = 0 \implies \lambda = 3, 1 > 0 \implies$ положительно определена ($A \succ 0$). Для второй: $\lambda^2 - 2\lambda - 3 = 0 \implies \lambda = 3, -1$. Есть положительное и отрицательное значение $\implies$ матрица знаконеопределённая (седловая).</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 3:</b> SVD матрицы $\begin{pmatrix} 3 & 0 \\ 0 & 2 \end{pmatrix}$</summary>
                <div class="quiz-answer">Матрица уже диагональна с положительными элементами. Сингулярные числа: $\sigma_1 = 3, \; \sigma_2 = 2$. Левые и правые сингулярные векторы совпадают со стандартным базисом: $U = I, \; V = I, \; \Sigma = A$.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 4:</b> Единственное сингулярное число матрицы ранга 1 $A = u v^T$, где $u=(1, 2)^T, v=(2, 1)^T$</summary>
                <div class="quiz-answer">$\|u\|_2 = \sqrt{1+4} = \sqrt{5}$, $\|v\|_2 = \sqrt{4+1} = \sqrt{5}$. Матрица $A^T A = v (u^T u) v^T = \|u\|^2 v v^T$. Единственное ненулевое собственное значение равно $\|u\|^2 \|v\|^2 = 5 \cdot 5 = 25$. Сингулярное число: $\sigma_1 = \sqrt{25} = 5 = \|u\|_2 \|v\|_2$.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 5:</b> Тензор формы $(8, 3, 32, 32)$ и вектор формы $(3,)$. Совместимость broadcast</summary>
                <div class="quiz-answer">При выравнивании справа: $(8, 3, 32, 32)$ и $(3,)$ конфликтуют на последней оси ($32 \neq 3$). Операция вызовет ошибку. Чтобы вычесть среднее по каналам, форму вектора необходимо изменить на $(3, 1, 1)$, тогда broadcast выровняет $(1, 3, 1, 1)$ и корректно применит вычитание ко всем $32 \times 32$ пикселям 8 изображений.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 6:</b> Einsum для суммы поэлементного произведения двух матриц (эквивалент <code>(A*B).sum()</code>)</summary>
                <div class="quiz-answer">Выражение: <code>np.einsum('ij, ij -> ', A, B)</code>. Оба индекса $i$ и $j$ присутствуют в обоих входах, но отсутствуют в выходной строке после стрелки <code>-></code>. Следовательно, оба индекса суммируются: $\sum_i \sum_j A_{ij} B_{ij}$. Результат не содержит свободных индексов, то есть является скаляром.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 7:</b> Ковариационная матрица $\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$. Доля дисперсии первой главной компоненты</summary>
                <div class="quiz-answer">$\det = \lambda^2 - 5\lambda + 0 = 0 \implies \lambda_1 = 5, \; \lambda_2 = 0$. Полная дисперсия: $\operatorname{tr}(\Sigma) = 4 + 1 = 5$. Доля дисперсии первой компоненты: $\operatorname{EVR}_1 = \frac{5}{5} = 1.0$ (100%). Данные строго одномерны!</div>
            </details>
        </div>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР ВАРИАНТОВ СЕМИНАРА 3 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный калькулятор индивидуальных вариантов Семинара 3 (20 вариантов)</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите номер варианта (1..20). Система автоматически выполнит аналитический расчёт спектра матрицы 2x2, структуры $M = \alpha I + \beta J$, сингулярного разложения и валидации broadcasting по данным Таблиц 9, 10, 11 и 12 рабочей программы:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Номер варианта (студента):</label>
                <select id="select-seminar3-variant" style="font-weight:700; font-size:1.05rem;">
                    <option value="1">Вариант №1</option>
                    <option value="2">Вариант №2</option>
                    <option value="3">Вариант №3</option>
                    <option value="4">Вариант №4</option>
                    <option value="5">Вариант №5</option>
                    <option value="6">Вариант №6</option>
                    <option value="7">Вариант №7</option>
                    <option value="8">Вариант №8</option>
                    <option value="9">Вариант №9</option>
                    <option value="10">Вариант №10</option>
                    <option value="11">Вариант №11</option>
                    <option value="12">Вариант №12</option>
                    <option value="13">Вариант №13</option>
                    <option value="14">Вариант №14</option>
                    <option value="15">Вариант №15</option>
                    <option value="16">Вариант №16</option>
                    <option value="17">Вариант №17</option>
                    <option value="18">Вариант №18</option>
                    <option value="19">Вариант №19</option>
                    <option value="20">Вариант №20</option>
                </select>
            </div>
        </div>
        <div class="grid-2" style="margin-top:1.5rem;">
            <!-- Задача 1: Симметричная матрица 2x2 -->
            <div class="card" id="sem3-card-task1">
                <h4>Пункт 1: Диагонализация симметричной матрицы (Таблица 9)</h4>
                <div id="sem3-t1-content" style="margin-top:0.6rem;"></div>
            </div>
            <!-- Задача 2: Структурная матрица 3x3 -->
            <div class="card" id="sem3-card-task2">
                <h4>Пункт 2: Спектральная структура $M = \alpha I + \beta J$ (Таблица 10)</h4>
                <div id="sem3-t2-content" style="margin-top:0.6rem;"></div>
            </div>
        </div>
        <div class="grid-2" style="margin-top:1.5rem;">
            <!-- Задача 3: Ручное SVD 2x2 -->
            <div class="card" id="sem3-card-task3">
                <h4>Пункт 3: Сингулярное разложение $A = U \Sigma V^T$ (Таблица 11)</h4>
                <div id="sem3-t3-content" style="margin-top:0.6rem;"></div>
            </div>
            <!-- Задача 4: Тензорный Broadcast -->
            <div class="card" id="sem3-card-task4">
                <h4>Пункт 4: Анализ совместимости форм Broadcasting (Таблица 12)</h4>
                <div id="sem3-t4-content" style="margin-top:0.6rem;"></div>
            </div>
        </div>
    </div>
</section>

<!-- sec-3-lab: Лабораторная работа 3 -->
<section id="sec-3-lab" class="content-section">
    <h1 class="section-title">Лабораторная работа 3. PCA и сжатие матрицы весов</h1>
    <p class="section-subtitle">Продолжительность: 4 ак. часа. PCA с нуля через SVD, компрессия изображений и низкоранговая факторизация весов по Эккарту-Юнгу</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-3-lab">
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
            <span class="tts-indicator">
                <span class="tts-pulse-dot"></span>
                <span class="tts-status-text">Готово к чтению</span>
            </span>
        </div>
    </div>
    <div class="card">
        <h3>Цель и постановка исследовательской задачи</h3>
        <p>
            <b>Цель работы:</b> освоить практическое применение сингулярного разложения (SVD) в двух фундаментальных задачах машинного обучения:
        </p>
        <div class="grid-2" style="margin-top:1rem;">
            <div class="metric-box">
                <div class="metric-label">Часть 1: Анализ главных компонент (PCA)</div>
                <div class="metric-val" style="font-size:1.05rem;">$X_c = U S V^T$</div>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.3rem;">
                    Реализация PCA через SVD центрированных данных без формирования $X^T X$, снижение размерности и реконструкция изображений.
                </p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Часть 2: Сжатие весов по Эккарту-Юнгу</div>
                <div class="metric-val" style="font-size:1.05rem;">$W_k = U_k \Sigma_k V_k^T$</div>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.3rem;">
                    Низкоранговое приближение весовой матрицы полносвязного слоя и исследование компромисса между рангом $k$ и качеством модели.
                </p>
            </div>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Ход выполнения лабораторной работы</h3>
        <ol style="margin-left:1.4rem; display:flex; flex-direction:column; gap:0.5rem;">
            <li><b>Этап 1 (PCA с нуля):</b> реализация функций <code>pca_fit</code>, <code>pca_transform</code>, <code>pca_inverse_transform</code> через <code>np.linalg.svd(X_c, full_matrices=False)</code>.</li>
            <li><b>Этап 2 (Верификация):</b> строгое сопоставление <code>explained_variance_ratio</code> и сингулярных векторов с библиотечным эталоном <code>sklearn.decomposition.PCA</code> (с учётом инвариантности к знаку).</li>
            <li><b>Этап 3 (PCA на изображениях):</b> сжатие и восстановление изображений варианта при наборе компонент $k \in \{2, 5, 10, 20\}$ и построение графика накопленной дисперсии.</li>
            <li><b>Этап 4 (Сжатие весов):</b> построение усечённых приближений $W_k$ для набора рангов $k$ и расчёт относительной ошибки Фробениуса $\frac{\|W - W_k\|_F}{\|W\|_F}$.</li>
            <li><b>Этап 5 (Эксперимент по варианту):</b> оценка метрики качества слоя и ответ на содержательный вопрос индивидуального варианта (Таблица 13).</li>
        </ol>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ СИМУЛЯТОР ЛАБОРАТОРНОЙ 3 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный симулятор Лабораторной работы 3 (20 индивидуальных вариантов)</h3>
        </div>
        <div class="controls-grid" style="align-items:flex-end;">
            <div class="control-group">
                <label>Вариант студента (Таблица 13):</label>
                <select id="lab3-student-id" style="font-weight:700; font-size:1.05rem;">
                    <option value="1">Студент №1</option>
                    <option value="2">Студент №2</option>
                    <option value="3">Студент №3</option>
                    <option value="4">Студент №4</option>
                    <option value="5">Студент №5</option>
                    <option value="6">Студент №6</option>
                    <option value="7">Студент №7</option>
                    <option value="8">Студент №8</option>
                    <option value="9">Студент №9</option>
                    <option value="10">Студент №10</option>
                    <option value="11">Студент №11</option>
                    <option value="12">Студент №12</option>
                    <option value="13">Студент №13</option>
                    <option value="14">Студент №14</option>
                    <option value="15">Студент №15</option>
                    <option value="16">Студент №16</option>
                    <option value="17">Студент №17</option>
                    <option value="18">Студент №18</option>
                    <option value="19">Студент №19</option>
                    <option value="20">Студент №20</option>
                </select>
            </div>
            <div class="control-group">
                <button class="btn btn-primary" id="btn-run-lab3">Запустить вычисления PCA и сжатия весов</button>
            </div>
        </div>
        <div id="lab3-variant-header" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div class="tabs-header" style="margin-top:1.5rem;">
            <button class="tab-btn active" data-tab="tab-lab3-pca">Часть 1: PCA с нуля и реконструкция данных</button>
            <button class="tab-btn" data-tab="tab-lab3-eckart">Часть 2: Сжатие весов по Эккарту-Юнгу</button>
        </div>
        <!-- Вкладка 1: PCA -->
        <div id="tab-lab3-pca" class="tab-pane active" style="margin-top:1rem;">
            <h4>Реконструкция данных при различных значениях $k$ компонент</h4>
            <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:1rem;">
                Данные центрируются $X_c = X - \mu$, строится сингулярное разложение $X_c = U S V^T$. Восстановленное изображение при $k$ главных компонентах: $\hat{X}_k = \mu + X_c V_k V_k^T$.
            </p>
            <div class="grid-2">
                <div id="plot-lab3-pca-images" class="plot-container"></div>
                <div id="plot-lab3-pca-variance" class="plot-container"></div>
            </div>
        </div>
        <!-- Вкладка 2: Сжатие весов -->
        <div id="tab-lab3-eckart" class="tab-pane" style="margin-top:1rem;">
            <h4>Зависимость ошибки Фробениуса $\frac{\|W - W_k\|_F}{\|W\|_F}$ и метрики качества от ранга $k$</h4>
            <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:1rem;">
                Теорема Эккарта-Юнга гарантирует, что усечённое SVD $W_k = \sum_{i=1}^k \sigma_i u_i v_i^T$ минимизирует ошибку восстановления при заданном числе параметров $k(m+n)$.
            </p>
            <div class="grid-2">
                <div id="plot-lab3-weight-compression" class="plot-container"></div>
                <div id="plot-lab3-singular-spectrum" class="plot-container"></div>
            </div>
            <div id="lab3-conclusion-box" class="callout callout-ml" style="margin-top:1.5rem;"></div>
        </div>
    </div>
</section>

`);
