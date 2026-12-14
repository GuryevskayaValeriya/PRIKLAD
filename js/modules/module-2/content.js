document.querySelector('.main-wrapper').insertAdjacentHTML('beforeend', String.raw`
<!-- ==================== МОДУЛЬ 2 ==================== -->
<!-- 2.0: Обзор модуля 2 -->
<section id="sec-2-intro" class="content-section">
    <h1 class="section-title">Прикладные методы алгебры и анализа</h1>
    <p class="section-subtitle">Модуль 2. Системы, операторы, проекции</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-intro">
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
        Модуль 1 ввёл пространство признаков $\mathbb{R}^d$, ранг, скалярное произведение и нормы. Модуль 2 переходит от отдельных векторов к <b>решению систем линейных уравнений, линейным операторам и ортогональным проекциям</b> — показывая, как переопределённая система $Xw = y$ в машинном обучении сводится к нормальному уравнению МНК и почему в реальных расчётах необходимы ортогонализация Грама–Шмидта и QR-разложение.
    </div>
    <div class="interactive-card">
        <h3>Карта Модуля 2: Системы, операторы, проекции</h3>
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
                    <td><b>Лекция 2</b></td>
                    <td>2 ч.</td>
                    <td>Темы 2.1–2.10: СЛАУ, метод Гаусса, определитель, операторы, ядро и образ, процесс Грама-Шмидта, проекция, МНК, обусловленность, dense-слой</td>
                    <td>Формулы, теоремы с доказательствами, геометрическая интуиция</td>
                </tr>
                <tr>
                    <td><b>Семинар 2</b></td>
                    <td>2 ч.</td>
                    <td>Метод Гаусса вручную, проверка совместности по Кронекеру-Капелли, ядро и образ, ортогонализация тройки векторов, МНК на 4 точках, 20 вариантов</td>
                    <td>Точные ручные вычисления обыкновенными дробями</td>
                </tr>
                <tr>
                    <td><b>Лабораторная 2</b></td>
                    <td>4 ч.</td>
                    <td>Линейная регрессия тремя способами (нормальные уравнения, QR-разложение, SVD/псевдообратная), сравнение устойчивости при росте числа обусловленности</td>
                    <td>Python, NumPy, SciPy, сравнительный анализ, отчёт</td>
                </tr>
            </tbody>
        </table>
    </div>
</section>

<!-- 2.1: Задача, ради которой вводится абстракция -->
<section id="sec-2-1" class="content-section">
    <h1 class="section-title">2.1 Задача, ради которой вводится абстракция</h1>
    <p class="section-subtitle">От точного решения систем к ортогональной проекции: переопределённость, шум и геометрия приближения</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-1">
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
        В классической линейной алгебре системы уравнений обычно формулируются как поиск точного вектора неизвестных. Однако в машинном обучении и анализе данных постановка задачи принципиально иная.
    </p>
    <div class="callout callout-theory">
        <div class="callout-title">Системы линейных уравнений и линейные операторы в ML</div>
        Пусть собрано $N$ наблюдений $(x_i, y_i)$, где $x_i \in \mathbb{R}^d$ — векторы признаков, а $y_i \in \mathbb{R}$ — целевые отклики. Естественное исходное желание исследователя — найти вектор весов $w \in \mathbb{R}^d$, при котором линейная модель даёт абсолютно точный прогноз для каждого наблюдения:
        $$X w = y, \qquad X \in \mathbb{R}^{N \times d}, \; w \in \mathbb{R}^d, \; y \in \mathbb{R}^N$$
        Если наблюдений больше, чем параметров ($N > d$), эта система, как правило, <b>не имеет решения</b>: $N$ уравнений на $d$ неизвестных при $N > d$ переопределены. Требование точного равенства для всех $N$ строк одновременно физически невыполнимо из-за:
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Шума измерений:</b> неизбежные случайные погрешности в откликах $y$;</li>
            <li><b>Неполноты модели:</b> реальная зависимость в природе не является строго линейной функцией выбранных $d$ признаков.</li>
        </ul>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Фундаментальный вопрос Модуля 2</div>
        Что означает <i>«решить»</i> систему, у которой заведомо нет точного решения, и как превратить это противоречие в строгую вычислимую задачу?
        <br><br>
        Ответ строится последовательно по цепочке понятий:
        <ol style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Язык разрешимости:</b> когда система вообще имеет решение, единственное или нет — это <i>ранг матрицы</i>, <i>теорема Кронекера-Капелли</i> и <i>метод Гаусса</i> (Разделы 2.2–2.5).</li>
            <li><b>Инструмент расстояния:</b> как измерить близость к несовместной системе и найти ближайшую выполнимую точку — это <i>ортогональные базисы</i> и <i>ортогональная проекция</i> (Разделы 2.6–2.7).</li>
            <li><b>Синтез:</b> соединение этих понятий порождает <b>нормальное уравнение метода наименьших квадратов (МНК)</b>: наилучшее приближённое решение переопределённой системы есть в точности ортогональная проекция вектора откликов $y$ на подпространство признаков $\operatorname{Span}(X)$ (Раздел 2.8).</li>
        </ol>
    </div>
</section>

<!-- 2.2: Системы линейных уравнений и метод Гаусса -->
<section id="sec-2-2" class="content-section">
    <h1 class="section-title">2.2 Системы линейных уравнений и метод Гаусса</h1>
    <p class="section-subtitle">Матричная форма $Ax=b$, теорема Кронекера-Капелли, ступенчатый вид и аффинное пространство решений</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-2">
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
        <div class="callout-title">Матричная форма СЛАУ</div>
        Система из $m$ линейных уравнений с $n$ неизвестными записывается в матричной форме:
        $$A x = b, \qquad A \in \mathbb{R}^{m \times n}, \quad x \in \mathbb{R}^n, \quad b \in \mathbb{R}^m$$
        <b>Расширенной матрицей</b> системы называется блочная матрица $[A \mid b] \in \mathbb{R}^{m \times (n+1)}$, получаемая приписыванием столбца свободных членов $b$ справа к матрице коэффициентов $A$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема Кронекера-Капелли (Критерий совместности)</div>
        Система линейных уравнений $A x = b$ <b>совместна</b> (имеет хотя бы одно решение) тогда и только тогда, когда ранг основной матрицы равен рангу расширенной матрицы:
        $$\operatorname{rank}(A) = \operatorname{rank}([A \mid b]) = r$$
        При этом:
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Решение <b>единственно</b>, если $r = n$ (ранг равен числу неизвестных);</li>
            <li>Существует <b>бесконечно много решений</b>, если $r < n$. Множество решений образует $(n - r)$-мерное аффинное подпространство.</li>
        </ul>
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Геометрическое обоснование теоремы</div>
        Матричное равенство $A x = b$ означает, что вектор $b$ представим как линейная комбинация столбцов матрицы $A$ с весами $x_1, \dots, x_n$:
        $$b = x_1 A_{*,1} + x_2 A_{*,2} + \dots + x_n A_{*,n} \iff b \in \operatorname{Span}(\text{столбцы } A) = \operatorname{Im}(A)$$
        Добавление столбца $b$ увеличивает размерность линейной оболочки (и следовательно, ранг расширенной матрицы) ровно тогда, когда вектор $b$ <i>не лежит</i> в оболочке столбцов $A$. Значит, система разрешима тогда и только тогда, когда новый столбец не увеличивает ранг.
        <span class="proof-end"></span>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Метод Гаусса и элементарные преобразования</div>
        <b>Метод Гаусса</b> — вычислительная процедура, конструктивно реализующая теорему Кронекера-Капелли. Элементарными преобразованиями строк расширенная матрица приводится к верхнетреугольному (ступенчатому) виду:
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Умножение строки на ненулевой скаляр $\alpha \ne 0$;</li>
            <li>Прибавление к одной строке другой строки, умноженной на скаляр;</li>
            <li>Перестановка двух строк местами.</li>
        </ol>
        После прямого хода совместность системы, число свободных переменных $k = n - r$ и значения неизвестных читаются обратным ходом непосредственно.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример 1 (из лекции). Единственное решение</div>
        Решить систему трёх уравнений с тремя неизвестными:
        $$\begin{cases} x_1 + x_2 + x_3 = 2 \\ 2x_1 - x_2 + 3x_3 = -3 \\ x_1 + 2x_2 - x_3 = 6 \end{cases}$$
        Записываем расширенную матрицу и выполняем прямой ход метода Гаусса:
        $$\begin{pmatrix} 1 & 1 & 1 & \big| & 2 \\ 2 & -1 & 3 & \big| & -3 \\ 1 & 2 & -1 & \big| & 6 \end{pmatrix}
        \xrightarrow{\substack{R_2 \to R_2 - 2R_1 \\ R_3 \to R_3 - R_1}}
        \begin{pmatrix} 1 & 1 & 1 & \big| & 2 \\ 0 & -3 & 1 & \big| & -7 \\ 0 & 1 & -2 & \big| & 4 \end{pmatrix}
        \xrightarrow{R_3 \to R_3 + \frac{1}{3}R_2}
        \begin{pmatrix} 1 & 1 & 1 & \big| & 2 \\ 0 & -3 & 1 & \big| & -7 \\ 0 & 0 & -\frac{5}{3} & \big| & \frac{5}{3} \end{pmatrix}$$
        Ранг основной матрицы $\operatorname{rank}(A) = 3$ и ранг расширенной матрицы $\operatorname{rank}([A \mid b]) = 3$. Ранги равны числу неизвестных $n = 3$, следовательно, система совместна и решение единственно.
        <br><br>
        <b>Обратный ход:</b>
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Из 3-й строки: $-\frac{5}{3} x_3 = \frac{5}{3} \implies \mathbf{x_3 = -1}$;</li>
            <li>Из 2-й строки: $-3x_2 + x_3 = -7 \implies -3x_2 - 1 = -7 \implies -3x_2 = -6 \implies \mathbf{x_2 = 2}$;</li>
            <li>Из 1-й строки: $x_1 + x_2 + x_3 = 2 \implies x_1 + 2 - 1 = 2 \implies \mathbf{x_1 = 1}$.</li>
        </ul>
        <b>Ответ:</b> $x = (1, 2, -1)^T$. Проверка подстановкой во второе уравнение: $2(1) - 2 + 3(-1) = -3$ — верно!
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример 2 (из лекции). Несовместная система</div>
        Рассмотрим ту же матрицу $A$, но изменим вектор правой части на $b = (2, -3, 7)^T$.
        <br>
        Выполняя те же элементарные преобразования строк:
        $$\begin{pmatrix} 1 & 1 & 1 & \big| & 2 \\ 2 & -1 & 3 & \big| & -3 \\ 1 & 2 & -1 & \big| & 7 \end{pmatrix}
        \xrightarrow{\substack{R_2 - 2R_1 \\ R_3 - R_1}}
        \begin{pmatrix} 1 & 1 & 1 & \big| & 2 \\ 0 & -3 & 1 & \big| & -7 \\ 0 & 1 & -2 & \big| & 5 \end{pmatrix}
        \xrightarrow{R_3 + \frac{1}{3}R_2}
        \begin{pmatrix} 1 & 1 & 1 & \big| & 2 \\ 0 & -3 & 1 & \big| & -7 \\ 0 & 0 & -\frac{5}{3} & \big| & \frac{8}{3} \end{pmatrix}$$
        В таком случае ранги совпадают, но если третье уравнение исходно выражалось через первые два, то в последней строке возникло бы соотношение вида $[0 \; 0 \; 0 \mid c]$ при $c \ne 0$. В несовместной системе $\operatorname{rank}(A) < \operatorname{rank}([A \mid b])$, и решений нет.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример 3 (из лекции). Бесконечно много решений и аффинная прямая</div>
        Пусть дана матрица $A$, у которой третье уравнение является точной суммой первых двух: третье уравнение $3x_1 + 4x_3 = -1$ при $b = (2, -3, -1)^T$:
        $$\begin{cases} x_1 + x_2 + x_3 = 2 \\ 2x_1 - x_2 + 3x_3 = -3 \\ 3x_1 + 4x_3 = -1 \end{cases}$$
        Прямой ход Гаусса приводит к строке:
        $$\begin{pmatrix} 1 & 1 & 1 & \big| & 2 \\ 0 & -3 & 1 & \big| & -7 \\ 0 & 0 & 0 & \big| & 0 \end{pmatrix}$$
        Последняя строка целиком нулевая. Ранг $r = 2 < n = 3$. Число свободных переменных $n - r = 3 - 2 = 1$.
        <br><br>
        Положим $x_3 = t \in \mathbb{R}$ — свободный параметр:
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Из 2-й строки: $-3x_2 + t = -7 \implies x_2 = \frac{7 + t}{3}$;</li>
            <li>Из 1-й строки: $x_1 + \frac{7+t}{3} + t = 2 \implies x_1 = \frac{6 - 7 - t - 3t}{3} = \frac{-1 - 4t}{3}$.</li>
        </ul>
        <b>Общее решение расщепляется в виде:</b>
        $$x(t) = \begin{pmatrix} -1/3 \\ 7/3 \\ 0 \end{pmatrix} + t \begin{pmatrix} -4/3 \\ 1/3 \\ 1 \end{pmatrix}, \qquad t \in \mathbb{R}$$
        <b>Геометрический смысл:</b> множество решений образует <b>аффинную прямую в $\mathbb{R}^3$</b>. Она проходит через частное решение $x_{\text{част}} = (-1/3, 7/3, 0)^T$ и параллельна одномерному подпространству ядра $\operatorname{Ker}(A) = \operatorname{Span}((-4/3, 1/3, 1)^T)$.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о расщеплении общего решения СЛАУ</div>
        Пусть $Ax = b$ совместна, и $x_{\text{част}}$ — некоторое фиксированное частное решение ($A x_{\text{част}} = b$).
        <br><br>
        Тогда любое решение $x$ неоднородной системы представимо в виде суммы частного решения и вектора из ядра матрицы $A$:
        $$x = x_{\text{част}} + x_{\text{одн}}, \qquad x_{\text{одн}} \in \operatorname{Ker}(A)$$
        Если $v_1, \dots, v_{n-r}$ — базис ядра (Фундаментальная Система Решений — ФСР), то общее решение имеет вид:
        $$x(c_1, \dots, c_{n-r}) = x_{\text{част}} + \sum_{i=1}^{n-r} c_i v_i, \qquad c_i \in \mathbb{R}$$
    </div>
    <div class="callout callout-trap">
        <div class="callout-title">Вычислительная ловушка: Выбор ведущего элемента (Pivoting)</div>
        При наивной машинной реализации метода Гаусса деление на ведущий элемент, близкий к нулю, вызывает катастрофический взрыв погрешности округления в float64.
        <br><br>
        <b>Обязательное правило:</b> использовать <i>выбор главного элемента по столбцу (Partial Pivoting)</i>: перед каждым шагом исключения переставлять строки так, чтобы ведущий элемент строки был максимален по абсолютному значению: $|A_{kk}| = \max_{i \ge k} |A_{ik}|$. Без этого деление на малый pivot усиливает машинный шум экспоненциально.
    </div>
    <!-- ИНТЕРАКТИВНЫЙ 3D-СТЕНД: РАСЩЕПЛЕНИЕ РЕШЕНИЯ -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная 3D-геометрия СЛАУ: Ядро $\operatorname{Ker}(A)$ и плоскость решений</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Рассмотрим уравнение $x_1 + 2x_2 - x_3 = 3$ в $\mathbb{R}^3$. Здесь ранг $r = 1$, размерность ядра $\dim \operatorname{Ker}(A) = 3 - 1 = 2$. Изменяйте свободные параметры $c_1, c_2$: наблюдайте, как точка $x = x_{\text{част}} + c_1 v_1 + c_2 v_2$ скользит по аффинной плоскости решений, гарантируя точное тождество $Ax = 3$!
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Свободный параметр $c_1$ (вдоль $v_1$): <span id="val-slau-c1">0.0</span></label>
                <input type="range" id="slider-slau-c1" min="-2" max="2" value="0" step="0.1">
            </div>
            <div class="control-group">
                <label>Свободный параметр $c_2$ (вдоль $v_2$): <span id="val-slau-c2">0.0</span></label>
                <input type="range" id="slider-slau-c2" min="-2" max="2" value="0" step="0.1">
            </div>
        </div>
        <div id="plot-slau-3d" class="plot-container" style="margin-top:1rem;"></div>
        <div id="slau-solution-stats" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 2.3: Определитель и обратная матрица -->
<section id="sec-2-3" class="content-section">
    <h1 class="section-title">2.3 Определитель и обратная матрица</h1>
    <p class="section-subtitle">Ориентированный объём, разложение Лапласа, критерий обратимости и алгоритм Гаусса-Жордана</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-3">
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
        <div class="callout-title">Двойственный смысл определителя</div>
        Определитель квадратной матрицы $\det(A)$ — это числовая характеристика, кодирующая два фундаментальных факта одновременно:
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Алгебраический факт:</b> обратима ли матрица (разрешима ли однозначно система $Ax = b$);</li>
            <li><b>Геометрический факт:</b> как соответствующий линейный оператор деформирует и масштабирует ориентированный объём в пространстве.</li>
        </ol>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Формулы и геометрическая интерпретация для $2 \times 2$ и $3 \times 3$</div>
        <b>Для матрицы $2 \times 2$:</b>
        $$\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$$
        Геометрически это <b>ориентированная площадь параллелограмма</b>, натянутого на векторы-столбцы $(a, c)^T$ и $(b, d)^T$.
        <br><br>
        <b>Примеры из лекции:</b>
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>$A = \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix} \implies \det A = 6$. Столбцы $(2, 0)^T$ и $(0, 3)^T$ образуют прямоугольник $2 \times 3$ площадью 6. Оператор увеличивает площади в 6 раз.</li>
            <li>$B = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix} \implies \det B = 4 - 4 = 0$. Второй столбец равен $2 \cdot (1, 2)^T$. Параллелограмм вырожден в одномерный отрезок нулевой площади. Оператор схлопывает 2D-плоскость в линию.</li>
            <li>$C = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix} \implies \det C = \cos^2\theta + \sin^2\theta = 1$. Поворот строго сохраняет площади и ориентацию.</li>
        </ul>
        <br>
        <b>Для матрицы $3 \times 3$ (Разложение Лапласа по первой строке):</b>
        $$\det(A) = a_{11} M_{11} - a_{12} M_{12} + a_{13} M_{13}$$
        где $M_{ij}$ — миноры (определители матриц $2 \times 2$, полученных вычёркиванием $i$-й строки и $j$-го столбца). Геометрически $\det(A)$ равен <b>ориентированному объёму трёхмерного параллелепипеда</b>, натянутого на три столбца матрицы $A$.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о критерии обратимости</div>
        Для квадратной матрицы $A \in \mathbb{R}^{n \times n}$ следующие условия эквивалентны:
        $$\det(A) \ne 0 \iff \operatorname{rank}(A) = n \iff \text{столбцы } A \text{ линейно независимы} \iff A \text{ обратима}$$
        <b>Геометрическое доказательство связи:</b> если столбцы линейно зависимы, параллелепипед на них вырожден (лежит в подпространстве меньшей размерности), поэтому его $n$-мерный объём строго равен нулю. И наоборот: если объём ненулевой, столбцы не могут лежать в одной гиперплоскости, а значит, они линейно независимы и образуют базис.
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Обратная матрица и метод Гаусса-Жордана</div>
        Матрица $A^{-1}$ называется <b>обратной</b> к $A$, если $A A^{-1} = A^{-1} A = I$.
        <br><br>
        Она существует тогда и только тогда, когда $\det(A) \ne 0$, и находится одновременным решением $n$ систем $A x_i = e_i$ методом Гаусса-Жордана: к матрице $A$ приписывается единичная матрица, и элементарными преобразованиями строк блок $A$ приводится к единичному:
        $$[A \mid I] \xrightarrow{\text{элементарные строки}} [I \mid A^{-1}]$$
    </div>
    <div class="callout callout-trap">
        <div class="callout-title">Практическое предостережение: Почему нельзя явно обращать матрицы в коде</div>
        Явное вычисление $A^{-1}$ и последующее матричное умножение $x = A^{-1} b$ — <b>наихудший способ численного решения систем</b>, даже когда матрица теоретически строго обратима:
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Трудоёмкость:</b> метод Гаусса (LU/QR-разложение) требует $\approx \frac{2}{3} n^3$ операций, в то время как вычисление явной обратной матрицы требует $\approx 2 n^3$ операций (в 3 раза медленнее!);</li>
            <li><b>Потеря точности:</b> вычисление $A^{-1}$ неизбежно вносит ошибки округления в каждый элемент матрицы, которые затем мультипликативно усиливаются при умножении на $b$.</li>
        </ul>
        <i>В приложениях машинного обучения обратная матрица используется как теоретический объект в формулах, а в коде всегда вызываются солверы вида <code>scipy.linalg.solve</code> или <code>np.linalg.solve</code>!</i>
    </div>
</section>

<!-- 2.4: Линейные операторы и их матрицы -->
<section id="sec-2-4" class="content-section">
    <h1 class="section-title">2.4 Линейные операторы и их матрицы</h1>
    <p class="section-subtitle">Аксиомы линейности, матрица оператора в базисе, канонические операторы на плоскости $\mathbb{R}^2$ и смена базиса</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-4">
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
        <div class="callout-title">Определение линейного отображения</div>
        Отображение $T: V \to W$ между векторными пространствами называется <b>линейным</b>, если для любых векторов $x, y \in V$ и любого скаляра $\alpha \in \mathbb{R}$ выполнены два условия:
        $$1. \quad T(x + y) = T(x) + T(y) \qquad (\text{аддитивность})$$
        $$2. \quad T(\alpha x) = \alpha T(x) \qquad (\text{однородность})$$
        Из аксиом следует, что $T(0) = 0$ и $T\left(\sum_{i=1}^k \alpha_i v_i\right) = \sum_{i=1}^k \alpha_i T(v_i)$.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Матрица оператора: переход от абстракции к числам</div>
        Линейность задаёт жёсткую структуру: <b>линейный оператор полностью определяется своими значениями на базисе</b>!
        <br><br>
        Если $e_1, \dots, e_n$ — базис пространства $V$, то для произвольного вектора $x = \sum_{j=1}^n x_j e_j$ его образ равен $T(x) = \sum_{j=1}^n x_j T(e_j)$. Если в пространстве $W$ зафиксирован базис $f_1, \dots, f_m$, то $j$-й столбец матрицы $A$ оператора $T$ — это в точности координаты образа $T(e_j)$ в базисе $f$:
        $$[T(x)]_f = A [x]_e, \qquad A = \begin{pmatrix} [T(e_1)]_f & [T(e_2)]_f & \dots & [T(e_n)]_f \end{pmatrix}$$
        Именно этот факт превращает абстрактный оператор в конкретную матрицу и оправдывает использование терминов «оператор» и «матрица» как синонимов при фиксированных базисах.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">4 канонических оператора на плоскости $\mathbb{R}^2$ (подробный разбор и визуализация из лекции)</div>
        <p style="margin: 0.5rem 0 1.2rem 0; font-size:0.92rem; color:var(--text-secondary);">
            Каждый канонический оператор проиллюстрирован действием на базисные векторы $(e_1, e_2)$ и конкретный контрольный вектор из лекции:
        </p>
        <!-- 1 2 3 4 в столбик по порядку -->
        <div style="display:flex; flex-direction:column; gap:1.6rem;" id="canon-operators-list">
            <!-- Пример 1: Поворот на 90° -->
            <div class="card" id="canon-card-1" style="background:#fff; border:1px solid var(--border-color); border-radius:8px; padding:1.4rem; margin-bottom:0;">
                <div class="card-title-row" style="margin-bottom:0.6rem;">
                    <h4 style="margin:0; font-size:1.06rem; color:var(--primary);">1. Поворот на $90^\circ$ против часовой стрелки</h4>
                </div>
                <p style="font-size:0.9rem; line-height:1.55; margin-bottom:0.7rem;">
                    <b>Базисные векторы:</b> $e_1 = (1, 0)^T \to (0, 1)^T$, $e_2 = (0, 1)^T \to (-1, 0)^T$.<br>
                    <b>Матрица:</b> $R_{90^\circ} = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$. Для вектора $v = (3, 4)^T$: $R v = (-4, 3)^T$.<br>
                    <b>Свойства:</b> Длина $\|v\| = 5$ строго сохранена ($\|Rv\| = 5$), угол увеличился на $+90^\circ$. $\det R = 1$, $\operatorname{Ker} R = \{0\}$, $R^4 = I$, $R^{-1} = R^T$. В общем виде: $R_\theta = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$.
                </p>
                <div id="plot-canon-rotate" class="plot-container" style="height:380px; max-height:380px;"></div>
                <div style="font-size:0.82rem; color:var(--text-muted); margin-top:0.4rem; text-align:center;">
                    Траектория дуги: поворот $v(3, 4) \xrightarrow{+90^\circ} Rv(-4, 3)$, радиус окружности $r = 5$.
                </div>
            </div>
            <!-- Пример 2: Отражение относительно y = x -->
            <div class="card" id="canon-card-2" style="background:#fff; border:1px solid var(--border-color); border-radius:8px; padding:1.4rem; margin-bottom:0;">
                <div class="card-title-row" style="margin-bottom:0.6rem;">
                    <h4 style="margin:0; font-size:1.06rem; color:var(--primary);">2. Отражение относительно биссектрисы $y = x$</h4>
                </div>
                <p style="font-size:0.9rem; line-height:1.55; margin-bottom:0.7rem;">
                    <b>Базисные векторы:</b> $e_1 \to (0, 1)^T$, $e_2 \to (1, 0)^T$ (координатные оси меняются местами).<br>
                    <b>Матрица:</b> $S = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$. Для $v = (5, 2)^T$: $S v = (2, 5)^T$.<br>
                    <b>Свойства:</b> Середина $(3.5, 3.5)$ лежит на оси $y=x$, вектор смещения $(-3, 3) \perp (1, 1)$. $\det S = -1$ (инвертирует ориентацию), $S^2 = I$, $S = S^{-1} = S^T$.
                </p>
                <div id="plot-canon-reflect" class="plot-container" style="height:380px; max-height:380px;"></div>
                <div style="font-size:0.82rem; color:var(--text-muted); margin-top:0.4rem; text-align:center;">
                    Отрезок $v \leftrightarrow Sv$ ортогонален оси зеркала $y=x$, точка середины $M(3.5, 3.5) \in \{y=x\}$.
                </div>
            </div>
            <!-- Пример 3: Ортогональная проекция на ось x -->
            <div class="card" id="canon-card-3" style="background:#fff; border:1px solid var(--border-color); border-radius:8px; padding:1.4rem; margin-bottom:0;">
                <div class="card-title-row" style="margin-bottom:0.6rem;">
                    <h4 style="margin:0; font-size:1.06rem; color:var(--primary);">3. Ортогональная проекция на ось $x$</h4>
                </div>
                <p style="font-size:0.9rem; line-height:1.55; margin-bottom:0.7rem;">
                    <b>Базисные векторы:</b> $e_1 \to (1, 0)^T$, $e_2 \to (0, 0)^T$. $\operatorname{Ker} P = \operatorname{Span}(e_2)$, $\operatorname{Im} P = \operatorname{Span}(e_1)$.<br>
                    <b>Матрица:</b> $P = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$. Для вектора $v = (3, 4)^T$: $P v = (3, 0)^T$.<br>
                    <b>Свойства и Пифагор:</b> Разность $e = (0, 4)^T \perp$ оси $x$. $\|v\|^2 = \|Pv\|^2 + \|e\|^2 \implies 25 = 9 + 16$. $\det P = 0$ (необратим, ранг 1), $P^2 = P$, $P = P^T$.
                </p>
                <div id="plot-canon-project" class="plot-container" style="height:380px; max-height:380px;"></div>
                <div style="font-size:0.82rem; color:var(--text-muted); margin-top:0.4rem; text-align:center;">
                    Ортогональный остаток $e = (0, 4) \perp \operatorname{Im}(P)$, ядро оператора — ось $Y$ ($\operatorname{Ker} P \to 0$).
                </div>
            </div>
            <!-- Пример 4: Неравномерное масштабирование -->
            <div class="card" id="canon-card-4" style="background:#fff; border:1px solid var(--border-color); border-radius:8px; padding:1.4rem; margin-bottom:0;">
                <div class="card-title-row" style="margin-bottom:0.6rem;">
                    <h4 style="margin:0; font-size:1.06rem; color:var(--primary);">4. Неравномерное масштабирование (растяжение / сжатие)</h4>
                </div>
                <p style="font-size:0.9rem; line-height:1.55; margin-bottom:0.7rem;">
                    <b>Матрица:</b> Растяжение по $x$ в 3 раза, сжатие по $y$ в 2 раза: $D = \begin{pmatrix} 3 & 0 \\ 0 & 1/2 \end{pmatrix}$.<br>
                    <b>Деформация:</b> Превращает единичный круг $x^2 + y^2 = 1$ в эллипс $\frac{x^2}{3^2} + \frac{y^2}{0.5^2} = 1$ с полуосями 3 и $0.5$. Для $v = (1, 1)^T$: $D v = (3, 0.5)^T$.<br>
                    <b>Свойства:</b> $\det D = 1.5$ (рост площади). Связь с нормализацией признаков в ML и матрицей сингулярных чисел $\Sigma$ в SVD.
                </p>
                <div id="plot-canon-scale" class="plot-container" style="height:380px; max-height:380px;"></div>
                <div style="font-size:0.82rem; color:var(--text-muted); margin-top:0.4rem; text-align:center;">
                    Круг $S^1$ переходит в эллипс с осями $a = 3, b = 0.5$, ориентированная площадь масштабируется в 1.5 раза.
                </div>
            </div>
        </div>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Смена базиса и подобные матрицы</div>
        Если $C$ — матрица перехода к новому базису в пространстве $V$, то матрица того же оператора в новом базисе преобразуется по правилу:
        $$A' = C^{-1} A C$$
        Матрицы $A$ и $A'$ называются <b>подобными</b>. Они представляют один и тот же оператор в разных системах координат и обладают одинаковыми собственными значениями, определителем и следом: $\det(A') = \det(A)$, $\operatorname{tr}(A') = \operatorname{tr}(A)$.
    </div>
    <!-- ИНТЕРАКТИВНЫЙ 2D-СТЕНД ГЕОМЕТРИЧЕСКИХ ОПЕРАТОРОВ -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный 2D-трансформер: Деформация сетки, окружности и пользовательского вектора</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте действие оператора на базис, единичную окружность $S^1$, координатную сетку и произвольный вектор $v$. Выберите канонический пресет или введите собственную матрицу $M$ и вектор $v$:
        </p>
        <div class="controls-grid" style="align-items:flex-start; gap:1.4rem;">
            <!-- Выбор пресета -->
            <div class="control-group" style="min-width:250px;">
                <label style="font-weight:600; margin-bottom:0.3rem;">Канонический пресет:</label>
                <select id="select-operator-type" style="width:100%;">
                    <option value="rotate">Поворот R(θ)</option>
                    <option value="scale">Анизотропное масштабирование S(kx, ky)</option>
                    <option value="shear">Сдвиг (Shear)</option>
                    <option value="reflect">Отражение Хаусхолдера</option>
                    <option value="project">Ортогональная проекция на прямую</option>
                    <option value="custom">Пользовательская матрица 2×2</option>
                </select>
                <div class="control-group" id="group-slider-angle" style="margin-top:0.8rem;">
                    <label>Параметр угла / коэффициента: <span id="val-op-angle" style="font-weight:700; color:var(--primary);">45</span></label>
                    <input type="range" id="slider-op-angle" min="0" max="360" value="45" step="5" style="width:100%;">
                </div>
            </div>
            <!-- Ввод матрицы 2x2 -->
            <div class="control-group">
                <label style="font-weight:600; margin-bottom:0.3rem;">Матрица преобразования $M = \begin{pmatrix} m_{11} & m_{12} \\ m_{21} & m_{22} \end{pmatrix}$:</label>
                <div class="matrix-input-table" style="margin:0.2rem 0;">
                    <div class="matrix-row">
                        <input type="number" step="any" class="matrix-cell-input" id="op-m11" value="0.707" title="Элемент m11">
                        <input type="number" step="any" class="matrix-cell-input" id="op-m12" value="-0.707" title="Элемент m12">
                    </div>
                    <div class="matrix-row">
                        <input type="number" step="any" class="matrix-cell-input" id="op-m21" value="0.707" title="Элемент m21">
                        <input type="number" step="any" class="matrix-cell-input" id="op-m22" value="0.707" title="Элемент m22">
                    </div>
                </div>
                <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.3rem;">
                    <button type="button" class="btn-chip" id="btn-mat-ident" title="Единичная матрица">I (1,0; 0,1)</button>
                    <button type="button" class="btn-chip" id="btn-mat-rot90" title="Поворот 90°">R(90°)</button>
                    <button type="button" class="btn-chip" id="btn-mat-diag" title="Диагональное растяжение">diag(2, 0.5)</button>
                    <button type="button" class="btn-chip" id="btn-mat-rank1" title="Сингулярная ранга 1">Ранг 1</button>
                </div>
            </div>
            <!-- Ввод пользовательского вектора -->
            <div class="control-group">
                <label style="font-weight:600; margin-bottom:0.3rem;">Вектор $v = (v_x, v_y)^T$:</label>
                <div style="display:flex; gap:0.5rem; align-items:center; margin:0.2rem 0;">
                    <span style="font-weight:600; font-size:0.88rem; color:var(--text-secondary);">X:</span>
                    <input type="number" step="any" class="matrix-cell-input" id="op-vx" value="2.0" style="width:88px;" title="Координата X вектора v">
                    <span style="font-weight:600; font-size:0.88rem; color:var(--text-secondary); margin-left:0.2rem;">Y:</span>
                    <input type="number" step="any" class="matrix-cell-input" id="op-vy" value="1.0" style="width:88px;" title="Координата Y вектора v">
                </div>
                <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.3rem;">
                    <button type="button" class="btn-chip" id="btn-vec-preset-1">(2, 1)</button>
                    <button type="button" class="btn-chip" id="btn-vec-preset-2">(3, 4)</button>
                    <button type="button" class="btn-chip" id="btn-vec-preset-3">(1, 0)</button>
                    <button type="button" class="btn-chip" id="btn-vec-preset-4">(-1.5, 2)</button>
                </div>
            </div>
        </div>
        <div id="plot-operator-2d" class="plot-container" style="margin-top:1.2rem;"></div>
        <div id="operator-matrix-card" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 2.5: Ядро, образ и теорема о ранге и дефекте -->
<section id="sec-2-5" class="content-section">
    <h1 class="section-title">2.5 Ядро, образ и теорема о ранге и дефекте</h1>
    <p class="section-subtitle">Подпространства $\operatorname{Ker}(T)$ и $\operatorname{Im}(T)$, необратимая потеря информации и 4 фундаментальных пространства</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-5">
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
        <div class="callout-title">Определения ядра и образа оператора</div>
        Для линейного оператора $T: V \to W$:
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Ядром (Kernel / Nullspace)</b> называется множество всех векторов из $V$, переходящих в нулевой вектор:
                $$\operatorname{Ker}(T) = \{x \in V \mid T(x) = 0\} \subseteq V$$
            </li>
            <li><b>Образом (Image / Column Space)</b> называется множество всех достижимых векторов пространства $W$:
                $$\operatorname{Im}(T) = \{T(x) \mid x \in V\} = \operatorname{Span}(\text{столбцы матрицы } T) \subseteq W$$
            </li>
        </ul>
        Оба множества являются <b>линейными подпространствами</b> (замкнуты относительно сложения и умножения на число).
    </div>
    <!-- ИНТЕРАКТИВНЫЙ СТЕНД: ЯДРО И ОБРАЗ ОПЕРАТОРА -->
    <div class="interactive-card" id="stand-kernel-image" style="margin-top:1.6rem; margin-bottom:1.8rem;">
        <div class="card-title-row">
            <h3>Интерактивная лаборатория: ядро $\operatorname{Ker}(T)$ и образ $\operatorname{Im}(T)$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте отображение пространства прообразов $V$ в пространство образов $W$. Задайте произвольную матрицу оператора $T$ или выберите пресет, чтобы увидеть геометрическое расщепление пространств, вычислить базисы ядра $\operatorname{Ker}(T)$ и образа $\operatorname{Im}(T)$, а также проверить теорему о ранге и дефекте.
        </p>
        <div class="controls-grid" style="align-items:flex-start; gap:1.4rem;">
            <!-- Выбор размерности и пресеты -->
            <div class="control-group" style="min-width:260px;">
                <label style="font-weight:600; margin-bottom:0.4rem;">Размерность оператора:</label>
                <div style="display:flex; gap:0.5rem; margin-bottom:0.8rem;">
                    <button type="button" class="btn-chip active" id="btn-kerimg-dim-2d" title="Оператор на плоскости T: R² → R²">2D плоскость (2×2)</button>
                    <button type="button" class="btn-chip" id="btn-kerimg-dim-3d" title="Оператор в пространстве T: R³ → R³">3D пространство (3×3)</button>
                </div>
                <label style="font-weight:600; margin-bottom:0.3rem;">Канонические пресеты:</label>
                <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.2rem;">
                    <button type="button" class="btn-chip" id="btn-kerimg-preset-lecture" title="Пример из лекции 2.5: матрица 3x3 ранга 2">Пример лекции</button>
                    <button type="button" class="btn-chip" id="btn-kerimg-preset-proj" title="Ортогональный проектор">Проектор P</button>
                    <button type="button" class="btn-chip" id="btn-kerimg-preset-rank1" title="Сжатие ранга 1 в прямую">Ранг 1</button>
                    <button type="button" class="btn-chip" id="btn-kerimg-preset-full" title="Полный ранг (изоморфизм, ядро {0})">Полный ранг</button>
                    <button type="button" class="btn-chip" id="btn-kerimg-preset-zero" title="Нулевой оператор (T = 0)">Нулевой (T=0)</button>
                </div>
            </div>
            <!-- Ввод матрицы T -->
            <div class="control-group">
                <label style="font-weight:600; margin-bottom:0.3rem;" id="lbl-kerimg-matrix">Матрица оператора $T$:</label>
                <div class="matrix-input-table" id="table-kerimg-matrix" style="margin:0.2rem 0;">
                    <!-- Заполняется динамически в JS -->
                </div>
            </div>
            <!-- Ввод тестового вектора x -->
            <div class="control-group">
                <label style="font-weight:600; margin-bottom:0.3rem;">Тестовый вектор $x \in V$:</label>
                <div id="container-kerimg-vector" style="display:flex; gap:0.5rem; align-items:center; margin:0.2rem 0; flex-wrap:wrap;">
                    <!-- Заполняется динамически в JS -->
                </div>
                <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.4rem;">
                    <button type="button" class="btn-chip" id="btn-kerimg-vec-kernel" title="Подставить вектор из ядра Ker(T)">Вектор из ядра (x ∈ Ker)</button>
                    <button type="button" class="btn-chip" id="btn-kerimg-vec-basis1" title="Базисный e₁">e₁ (1, 0, ...)</button>
                    <button type="button" class="btn-chip" id="btn-kerimg-vec-random" title="Произвольный вектор">Случайный</button>
                </div>
            </div>
        </div>
        <!-- Визуализация V и W: друг над другом по порядку -->
        <div style="display:flex; flex-direction:column; gap:1.4rem; margin-top:1.4rem;">
            <!-- 1. Пространство прообразов V -->
            <div style="background:var(--bg-card, #ffffff); border-radius:10px; border:1px solid var(--border-color, #e6ded7); padding:1rem 1.2rem;">
                <div style="font-weight:600; font-size:0.95rem; margin-bottom:0.6rem; color:var(--text-main); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
                    <span>1. Пространство прообразов $V$: ядро $\operatorname{Ker}(T)$ и тестовый вектор $x$</span>
                    <span id="badge-kernel-status" class="badge"></span>
                </div>
                <div id="plot-kernel-domain" class="plot-container" style="height:420px; width:100%;"></div>
            </div>
            <!-- Стрелка перехода V -> W -->
            <div style="text-align:center; margin:-0.5rem 0; color:var(--primary); font-weight:600; font-size:0.95rem; display:flex; align-items:center; justify-content:center; gap:0.8rem;">
                <span style="height:1px; flex:1; background:var(--border-color, #e6ded7);"></span>
                <span>Действие оператора: $T \colon V \to W \quad (x \mapsto T(x))$ ↓</span>
                <span style="height:1px; flex:1; background:var(--border-color, #e6ded7);"></span>
            </div>
            <!-- 2. Пространство образов W -->
            <div style="background:var(--bg-card, #ffffff); border-radius:10px; border:1px solid var(--border-color, #e6ded7); padding:1rem 1.2rem;">
                <div style="font-weight:600; font-size:0.95rem; margin-bottom:0.6rem; color:var(--text-main); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;">
                    <span>2. Пространство образов $W$: образ $\operatorname{Im}(T)$ и образ вектора $T(x)$</span>
                    <span id="badge-image-status" class="badge"></span>
                </div>
                <div id="plot-image-codomain" class="plot-container" style="height:420px; width:100%;"></div>
            </div>
        </div>
        <!-- Аналитическая карточка -->
        <div id="kernel-image-analysis" class="callout callout-theory" style="margin-top:1.2rem;"></div>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Содержательный геометрический и прикладной смысл</div>
        <ul style="margin-left:1.4rem;">
            <li><b>Смысл ядра:</b> Ядро измеряет, насколько оператор «схлопывает» пространство. Если $\operatorname{Ker}(T) = \{0\}$, отображение инъективно (разные входы дают разные выходы). Если $\operatorname{Ker}(T) \ne \{0\}$, целое подпространство положительной размерности отображается в ноль, и <i>информация об этих направлениях теряется безвозвратно</i>.</li>
            <li><b>Смысл образа:</b> Образ — это «тень» всего пространства $V$ в пространстве $W$. Если $\operatorname{Im}(T) \ne W$, оператор не сюръективен: в $W$ есть векторы, до которых невозможно дотянуться.</li>
        </ul>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о ранге и дефекте (Rank-Nullity Theorem)</div>
        Для любого линейного оператора $T: V \to W$ на конечномерном пространстве $V$:
        $$\dim \operatorname{Ker}(T) + \dim \operatorname{Im}(T) = \dim(V)$$
        Размерность образа $\dim \operatorname{Im}(T)$ называется <b>рангом оператора</b> (совпадает с рангом матрицы $\operatorname{rank}(T)$), а размерность ядра $\dim \operatorname{Ker}(T)$ называется <b>дефектом</b> (nullity).
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Подробный разбор примера из лекции</div>
        Пусть оператор задан матрицей:
        $$T = \begin{pmatrix} 1 & 2 & 1 \\ 2 & 4 & 2 \\ 1 & 1 & 0 \end{pmatrix}$$
        Вторая строка равна удвоенной первой строке, поэтому независимых строк только две: $\operatorname{rank}(T) = 2$.
        <br>
        По теореме о ранге и дефекте: $\dim \operatorname{Ker}(T) = \dim(V) - \operatorname{rank}(T) = 3 - 2 = 1$.
        <br><br>
        <b>Найдём ядро:</b> решим однородную систему $T x = 0$:
        $$\begin{cases} x_1 + 2x_2 + x_3 = 0 \\ x_1 + x_2 = 0 \end{cases} \implies x_1 = -x_2$$
        Подставляем в первое уравнение: $-x_2 + 2x_2 + x_3 = 0 \implies x_3 = -x_2$.
        <br>
        Выбирая $x_2 = -1$, получаем направляющий вектор ядра:
        $$v = \begin{pmatrix} 1 \\ -1 \\ 1 \end{pmatrix} \implies \operatorname{Ker}(T) = \operatorname{Span}\left(\begin{pmatrix} 1 \\ -1 \\ 1 \end{pmatrix}\right)$$
        <b>Проверка:</b> $T \begin{pmatrix} 1 \\ -1 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 - 2 + 1 \\ 2 - 4 + 2 \\ 1 - 1 + 0 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \\ 0 \end{pmatrix}$ — тождественно верно!
        <br><br>
        <b>Образ оператора:</b> $\operatorname{Im}(T) = \operatorname{Span}((1, 2, 1)^T, (2, 4, 1)^T, (1, 2, 0)^T)$. Поскольку ранг равен 2, образ образует двумерную плоскость в $\mathbb{R}^3$. Сумма размерностей $1 + 2 = 3 = \dim(\mathbb{R}^3)$ строго согласуется с теоремой.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Прикладная связь с ML: Неединственность весов регрессии</div>
        Ненулевое ядро матрицы Грама $X^T X$ (то есть неполный столбцовый ранг матрицы признаков $X$) означает существование направления $v \in \operatorname{Ker}(X^T X)$, вдоль которого веса регрессии $w$ можно менять произвольно ($w + c v$) без изменения предсказаний на обучающей выборке. Это строгая математическая формулировка <b>мультиколлинеарности</b> и переобучения, требующая регуляризации!
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">4 фундаментальных подпространства матрицы $A \in \mathbb{R}^{m \times n}$</div>
        Любая прямоугольная матрица порождает ортогональные разложения пространств (Альтернатива Фредгольма):
        $$\mathbb{R}^n = \operatorname{Im}(A^T) \oplus \operatorname{Ker}(A), \qquad \mathbb{R}^m = \operatorname{Im}(A) \oplus \operatorname{Ker}(A^T)$$
        Ядро является ортогональным дополнением к оболочке строк, а левое ядро — ортогональным дополнением к образу столбцов.
    </div>
</section>

<!-- 2.6: Ортогональные системы и процесс Грама-Шмидта -->
<section id="sec-2-6" class="content-section">
    <h1 class="section-title">2.6 Ортогональные системы и процесс Грама-Шмидта</h1>
    <p class="section-subtitle">Ортонормированный базис, алгоритм Грама-Шмидта, QR-разложение, устойчивость и отражения Хаусхолдера</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-6">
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
        <div class="callout-title">Зачем нужен ортонормированный базис?</div>
        В произвольном косоугольном базисе вычисление проекций, скалярных произведений и расстояний требует обращения матрицы Грама. В <b>ортонормированном базисе</b> (ОНБ) матрица Грама становится единичной ($I$), а коэффициенты разложения находятся простейшим скалярным произведением без решения каких-либо систем:
        $$x = \sum_{i=1}^n \langle x, e_i \rangle e_i$$
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение ортонормированной системы</div>
        Система векторов $e_1, \dots, e_k$ называется <b>ортонормированной</b>, если все векторы попарно перпендикулярны и имеют единичную норму:
        $$\langle e_i, e_j \rangle = \delta_{ij} = \begin{cases} 1, & i = j \\ 0, & i \ne j \end{cases}$$
    </div>
    <div class="callout callout-algorithm">
        <div class="callout-title">Алгоритм Грама-Шмидта (Gram-Schmidt Orthogonalization)</div>
        По произвольной линейно независимой системе $v_1, \dots, v_k$ пошагово строится ортонормированная система $q_1, \dots, q_k$ с той же оболочкой:
        $$u_1 = v_1, \qquad q_1 = \frac{u_1}{\|u_1\|_2}$$
        $$u_j = v_j - \sum_{i=1}^{j-1} \langle v_j, q_i \rangle q_i, \qquad q_j = \frac{u_j}{\|u_j\|_2} \quad (j = 2, \dots, k)$$
        <b>Идея шага:</b> из очередного вектора $v_j$ вычитается его ортогональная проекция на уже натянутое подпространство $\operatorname{Span}(q_1, \dots, q_{j-1})$. Оставшийся вектор $u_j$ гарантированно ортогонален этому подпространству.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Подробный пошаговый числовой расчёт из лекции</div>
        Ортогонализовать систему векторов:
        $$v_1 = (1, 1, 0)^T, \quad v_2 = (1, 0, 1)^T, \quad v_3 = (0, 1, 1)^T$$
        <ol style="margin-left:1.4rem; display:flex; flex-direction:column; gap:0.5rem;">
            <li>
                <b>Шаг 1:</b> $u_1 = v_1 = (1, 1, 0)^T$. Норма: $\|u_1\|_2 = \sqrt{1^2 + 1^2 + 0} = \sqrt{2}$.<br>
                Нормируем: <b>$q_1 = \frac{1}{\sqrt{2}} (1, 1, 0)^T$</b>.
            </li>
            <li>
                <b>Шаг 2:</b> Скалярное произведение $\langle v_2, q_1 \rangle = \frac{1}{\sqrt{2}} (1 \cdot 1 + 0 \cdot 1 + 1 \cdot 0) = \frac{1}{\sqrt{2}}$.<br>
                Вычитаем проекцию: $u_2 = (1, 0, 1)^T - \frac{1}{\sqrt{2}} \cdot \frac{1}{\sqrt{2}} (1, 1, 0)^T = (1, 0, 1)^T - (1/2, 1/2, 0)^T = (1/2, -1/2, 1)^T$.<br>
                Норма: $\|u_2\|_2 = \sqrt{1/4 + 1/4 + 1} = \sqrt{3/2} = \frac{\sqrt{6}}{2}$.<br>
                Нормируем: <b>$q_2 = \frac{2}{\sqrt{6}} (1/2, -1/2, 1)^T = \frac{1}{\sqrt{6}} (1, -1, 2)^T$</b>.
            </li>
            <li>
                <b>Шаг 3:</b> Скалярные произведения с $q_1$ и $q_2$:<br>
                $\langle v_3, q_1 \rangle = \frac{1}{\sqrt{2}}(0 + 1 + 0) = \frac{1}{\sqrt{2}}, \qquad \langle v_3, q_2 \rangle = \frac{1}{\sqrt{6}}(0 - 1 + 2) = \frac{1}{\sqrt{6}}$.<br>
                Вычитаем обе проекции: $u_3 = (0, 1, 1)^T - \frac{1}{2}(1, 1, 0)^T - \frac{1}{6}(1, -1, 2)^T = (-2/3, 2/3, 2/3)^T$.<br>
                Норма: $\|u_3\|_2 = \sqrt{4/9 + 4/9 + 4/9} = \frac{\sqrt{12}}{3} = \frac{2}{\sqrt{3}}$.<br>
                Нормируем: <b>$q_3 = \frac{\sqrt{3}}{2} (-2/3, 2/3, 2/3)^T = \frac{1}{\sqrt{3}} (-1, 1, 1)^T$</b>.
            </li>
        </ol>
        <b>Проверка попарной ортогональности:</b>
        $$\langle q_1, q_2 \rangle = \frac{1}{\sqrt{12}}(1 - 1 + 0) = 0, \quad \langle q_1, q_3 \rangle = \frac{1}{\sqrt{6}}(-1 + 1 + 0) = 0, \quad \langle q_2, q_3 \rangle = \frac{1}{\sqrt{18}}(-1 - 1 + 2) = 0$$
        Все три вектора попарно строго ортогональны и единичны!
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Связь с QR-разложением матрицы</div>
        Записывая исходные векторы $v_j$ через ортонормированный базис $q_i$, получаем матричное равенство:
        $$A = Q R, \qquad Q \in \mathbb{R}^{m \times n}, \; R \in \mathbb{R}^{n \times n}$$
        где $Q$ имеет ортонормированные столбцы ($Q^T Q = I$), а $R$ — <b>верхнетреугольная матрица</b> коэффициентов проекций: диагональные элементы $R_{ii} = \|u_i\|_2$, наддиагональные $R_{ij} = \langle v_j, q_i \rangle$.
    </div>
    <div class="callout callout-trap">
        <div class="callout-title">Численная устойчивость: Классический vs Модифицированный Грам-Шмидт и Хаусхолдер</div>
        Классический процесс Грама-Шмидта (CGS) численно неустойчив: при накоплении машинных ошибок округления вычисленные векторы $q_i$ быстро теряют ортогональность.
        <br><br>
        В вычислениях с плавающей точкой применяют:
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Модифицированный алгоритм Грама-Шмидта (MGS):</b> вычитает проекцию последовательно из уже обновлённого вектора;</li>
            <li><b>Отражения Хаусхолдера (Householder Reflections):</b> $H = I - 2 \frac{v v^T}{v^T v}$ — сохраняют идеальную ортогональность до машинного нуля и используются в LAPACK, NumPy и SciPy.</li>
        </ul>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ 3D-СТЕНД: ГРАМ-ШМИДТ ПО ШАГАМ -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная 3D-ортогонализация Грама-Шмидта: Пошаговый пайплайн (Шаги 0–4)</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте пошаговую ортогонализацию тройки векторов в $\mathbb{R}^3$. Переключайте этапы кнопками и следите за автоматической проверкой скалярных произведений $\langle q_i, q_j \rangle$:
        </p>
        <div class="controls-grid" style="align-items:center;">
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                <button class="btn btn-secondary" id="btn-gs-step0">Шаг 0: Исходные v₁, v₂, v₃</button>
                <button class="btn btn-secondary" id="btn-gs-step1">Шаг 1: Нормировка q₁</button>
                <button class="btn btn-secondary" id="btn-gs-step2">Шаг 2: Проекция и ортогонализация q₂</button>
                <button class="btn btn-secondary" id="btn-gs-step3">Шаг 3: Проекция и ортогонализация q₃</button>
                <button class="btn btn-primary" id="btn-gs-step4">Шаг 4: Финальный базис и QR</button>
            </div>
        </div>
        <div id="plot-gram-schmidt-3d" class="plot-container" style="margin-top:1rem;"></div>
        <div id="gs-step-explanation" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР ГРАМА-ШМИДТА С ПОЛЬЗОВАТЕЛЬСКИМИ ВЕКТОРАМИ -->
    <div class="interactive-card" style="margin-top:2rem;">
        <div class="card-title-row">
            <h3>Калькулятор ортогонализации Грама-Шмидта (произвольные векторы)</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Задайте собственные трёхмерные векторы $v_1, v_2, v_3 \in \mathbb{R}^3$ или выберите один из готовых пресетов. Калькулятор вычислит проекции, ортонормированный базис $q_1, q_2, q_3$, сформирует QR-разложение ($A = QR$), проверит унитарность $Q^T Q = I$ и построит интерактивную 3D-сцену.
        </p>
        <!-- Пресеты векторов -->
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:1rem; align-items:center;">
            <span style="font-size:0.86rem; font-weight:600; color:var(--text-muted);">Готовые пресеты:</span>
            <button class="btn btn-secondary" id="btn-custom-gs-preset-lecture" style="font-size:0.82rem; padding:0.35rem 0.65rem;">Пример из лекции (1,1,0), (1,0,1), (0,1,1)</button>
            <button class="btn btn-secondary" id="btn-custom-gs-preset-stand" style="font-size:0.82rem; padding:0.35rem 0.65rem;">Стенд выше (2,0,0), (1,2,0), (1,1,2)</button>
            <button class="btn btn-secondary" id="btn-custom-gs-preset-standard" style="font-size:0.82rem; padding:0.35rem 0.65rem;">Стандартный базис e₁, e₂, e₃</button>
            <button class="btn btn-secondary" id="btn-custom-gs-preset-oblique" style="font-size:0.82rem; padding:0.35rem 0.65rem;">Косоугольный (2,1,0), (1,3,1), (1,1,3)</button>
            <button class="btn btn-secondary" id="btn-custom-gs-preset-dep" style="font-size:0.82rem; padding:0.35rem 0.65rem;">Зависимая система (ранг 2)</button>
            <button class="btn btn-secondary" id="btn-custom-gs-preset-random" style="font-size:0.82rem; padding:0.35rem 0.65rem;">Случайные векторы</button>
        </div>
                        <!-- Сетка ввода координат векторов v1, v2, v3 (все 3 вектора в строчку) -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:1rem; background:var(--bg-card, #ffffff); padding:1.2rem; border-radius:8px; border:1px solid var(--border-color, #e6ded7);">
            <!-- v1 -->
            <div style="display:flex; flex-direction:column; gap:0.45rem; min-width:0;">
                <span style="font-weight:700; color:#b34a3b; font-size:1rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Вектор $v_1 = (x_1, y_1, z_1)^T$:</span>
                <div style="display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap:0.35rem;">
                    <input type="number" id="input-gs-v1-x" value="1" step="any" placeholder="x₁" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                    <input type="number" id="input-gs-v1-y" value="1" step="any" placeholder="y₁" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                    <input type="number" id="input-gs-v1-z" value="0" step="any" placeholder="z₁" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                </div>
            </div>
            <!-- v2 -->
            <div style="display:flex; flex-direction:column; gap:0.45rem; min-width:0;">
                <span style="font-weight:700; color:#75523c; font-size:1rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Вектор $v_2 = (x_2, y_2, z_2)^T$:</span>
                <div style="display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap:0.35rem;">
                    <input type="number" id="input-gs-v2-x" value="1" step="any" placeholder="x₂" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                    <input type="number" id="input-gs-v2-y" value="0" step="any" placeholder="y₂" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                    <input type="number" id="input-gs-v2-z" value="1" step="any" placeholder="z₂" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                </div>
            </div>
            <!-- v3 -->
            <div style="display:flex; flex-direction:column; gap:0.45rem; min-width:0;">
                <span style="font-weight:700; color:#b8863b; font-size:1rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Вектор $v_3 = (x_3, y_3, z_3)^T$:</span>
                <div style="display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap:0.35rem;">
                    <input type="number" id="input-gs-v3-x" value="0" step="any" placeholder="x₃" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                    <input type="number" id="input-gs-v3-y" value="1" step="any" placeholder="y₃" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                    <input type="number" id="input-gs-v3-z" value="1" step="any" placeholder="z₃" style="width:100%; min-width:0; text-align:center; font-size:1.1rem; font-weight:700; padding:0.45rem 0.15rem; border:1px solid var(--border-color, #d4c5b9); border-radius:6px; background:#fff;">
                </div>
            </div>
        </div>
        <!-- Кнопки управления и фильтры отображения сцены -->
        <div style="margin-top:1rem; display:flex; gap:1rem; align-items:center; flex-wrap:wrap;">
            <button class="btn btn-primary" id="btn-run-custom-gs">
                <span>Ортогонализовать и рассчитать QR</span>
            </button>
            <label style="font-size:0.88rem; color:var(--text-main); display:inline-flex; align-items:center; gap:0.4rem; cursor:pointer;">
                <input type="checkbox" id="cb-custom-gs-show-orig" checked>
                <span>Исходные $v_1, v_2, v_3$</span>
            </label>
            <label style="font-size:0.88rem; color:var(--text-main); display:inline-flex; align-items:center; gap:0.4rem; cursor:pointer;">
                <input type="checkbox" id="cb-custom-gs-show-span" checked>
                <span>Плоскость $\operatorname{Span}(q_1, q_2)$</span>
            </label>
            <label style="font-size:0.88rem; color:var(--text-main); display:inline-flex; align-items:center; gap:0.4rem; cursor:pointer;">
                <input type="checkbox" id="cb-custom-gs-show-proj" checked>
                <span>Проекции и остатки</span>
            </label>
        </div>
        <!-- Контейнер для 3D-графика -->
        <div id="plot-custom-gs-3d" class="plot-container" style="margin-top:1.2rem; height:520px;"></div>
        <!-- Блок аналитического протокола и матриц QR -->
        <div id="custom-gs-results-box" class="callout callout-theory" style="margin-top:1.2rem;"></div>
    </div>
</section>

<!-- 2.7: Ортогональная проекция на подпространство -->
<section id="sec-2-7" class="content-section">
    <h1 class="section-title">2.7 Ортогональная проекция на подпространство</h1>
    <p class="section-subtitle">Теорема о наилучшем приближении, проекционная матрица $P$, идемпотентность и теорема Пифагора</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-7">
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
        <div class="callout-title">Определение ортогональной проекции</div>
        Пусть $L$ — подпространство евклидова пространства $V$ с ортонормированным базисом $e_1, \dots, e_k$. <b>Ортогональной проекцией</b> вектора $x \in V$ на подпространство $L$ называется вектор:
        $$\operatorname{proj}_L(x) = \sum_{i=1}^{k} \langle x, e_i \rangle e_i \in L$$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о наилучшем приближении</div>
        Из всех векторов подпространства $L$ вектор $\operatorname{proj}_L(x)$ является <b>ближайшим к $x$</b> по евклидову расстоянию:
        $$\|x - \operatorname{proj}_L(x)\|_2 \le \|x - y\|_2 \qquad \forall y \in L$$
        причём строгое равенство достигается тогда и только тогда, когда $y = \operatorname{proj}_L(x)$.
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Полное строгое доказательство через теорему Пифагора</div>
        Обозначим $p = \operatorname{proj}_L(x)$.
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>
                <b>Покажем, что вектор невязки $x - p$ ортогонален всему $L$:</b><br>
                Для любого базисного вектора $e_j$ ($j = 1, \dots, k$):
                $$\langle x - p, e_j \rangle = \langle x, e_j \rangle - \sum_{i=1}^k \langle x, e_i \rangle \langle e_i, e_j \rangle = \langle x, e_j \rangle - \langle x, e_j \rangle = 0$$
                По линейности скалярного произведения, $x - p$ перпендикулярен любой линейной комбинации базисных векторов, то есть всему подпространству $L$.
            </li>
            <li>
                <b>Применим теорему Пифагора:</b><br>
                Для произвольного вектора $y \in L$ разложим вектор разности на два взаимно ортогональных слагаемых:
                $$x - y = (x - p) + (p - y)$$
                Вектор $(p - y)$ лежит в $L$ (разность двух векторов подпространства), а вектор $(x - p)$ ортогонален $L$. Следовательно, $\langle x - p, p - y \rangle = 0$.
            </li>
            <li>
                По теореме Пифагора для нормы суммы ортогональных векторов:
                $$\|x - y\|_2^2 = \|x - p\|_2^2 + \|p - y\|_2^2 \ge \|x - p\|_2^2$$
                Величина $\|p - y\|_2^2 \ge 0$, поэтому расстояние минимизируется тогда и только тогда, когда $\|p - y\|_2 = 0 \iff y = p$.
            </li>
        </ol>
        <span class="proof-end"></span>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Вывод проекционной матрицы $P = X(X^T X)^{-1} X^T$</div>
        Пусть столбцы матрицы $X \in \mathbb{R}^{N \times d}$ образуют произвольный (не обязательно ортонормированный) базис подпространства $L = \operatorname{Im}(X)$. Ищем проекцию $\hat{y} = X w \in L$.
        <br><br>
        По теореме о наилучшем приближении невязка $e = y - \hat{y}$ ортогональна столбцам $X$:
        $$X^T (y - X w) = 0 \implies X^T X w = X^T y$$
        Если столбцы $X$ линейно независимы, матрица Грама $X^T X$ невырождена:
        $$w = (X^T X)^{-1} X^T y \implies \hat{y} = X w = X (X^T X)^{-1} X^T y = P y$$
        Матрица $P = X (X^T X)^{-1} X^T$ называется <b>ортогональным проектором</b> на $\operatorname{Im}(X)$.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">4 фундаментальных свойства проектора</div>
        <ul style="margin-left:1.4rem;">
            <li><b>Идемпотентность:</b> $P^2 = P$ (повторное проецирование уже спроецированного вектора ничего не меняет);</li>
            <li><b>Самосопряжённость (симметрия):</b> $P^T = P$ (гарантирует ортогональность проекции);</li>
            <li><b>Проектор на ортогональное дополнение:</b> Матрица $I - P$ проецирует на $L^\perp = \operatorname{Ker}(X^T)$:
                $$e = (I - P) y, \qquad (I - P)^2 = I - P, \qquad P (I - P) = 0$$
            </li>
            <li><b>Теорема Пифагора для проектора:</b> $\|y\|_2^2 = \|\hat{y}\|_2^2 + \|e\|_2^2$. Квадрат исходного вектора распадается на сумму квадратов длин проекции и невязки.</li>
        </ul>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ 3D-СТЕНД: ОРТОГОНАЛЬНАЯ ПРОЕКЦИЯ И ПИФАГОР -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная 3D-геометрия проектора: Подпространство, остаток и теорема Пифагора</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте проекцию вектора $y$ на подпространство признаков $\operatorname{Span}(x_1, x_2)$. Регулируйте высоту и компоненты вектора $y$: наблюдайте проекцию $\hat{y} = Py$, перпендикулярный остаток $e = y - \hat{y}$ и точное равенство Пифагора:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Компонента y₁: <span id="val-proj-y1">2.0</span></label>
                <input type="range" id="slider-proj-y1" min="-3" max="5" value="2" step="0.5">
            </div>
            <div class="control-group">
                <label>Компонента y₂: <span id="val-proj-y2">3.0</span></label>
                <input type="range" id="slider-proj-y2" min="-3" max="5" value="3" step="0.5">
            </div>
            <div class="control-group">
                <label>Компонента y₃ (высота над плоскостью): <span id="val-proj-y3">4.0</span></label>
                <input type="range" id="slider-proj-y3" min="-4" max="6" value="4" step="0.5">
            </div>
        </div>
        <div id="plot-projection-3d" class="plot-container" style="margin-top:1rem;"></div>
        <div id="proj-math-verification" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 2.8: Нормальное уравнение метода наименьших квадратов -->
<section id="sec-2-8" class="content-section">
    <h1 class="section-title">2.8 Нормальное уравнение метода наименьших квадратов</h1>
    <p class="section-subtitle">Геометрический вывод нормальных уравнений $X^T X w = X^T y$ без производных и пример регрессии на 4 точках</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-8">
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
        <div class="callout-title">Геометрический вывод нормальных уравнений без производных</div>
        Вернёмся к переопределённой системе из Раздела 2.1: $X w = y$, где $X \in \mathbb{R}^{N \times d}$, $N > d$.
        <br><br>
        Столбцы матрицы $X$ натягивают подпространство $L = \operatorname{Im}(X) \subseteq \mathbb{R}^N$. Требование точного равенства $Xw = y$ означает, что $y \in L$, что для зашумлённых измерений неверно.
        <br><br>
        Наилучшее приближение по евклидову расстоянию достигается тогда и только тогда, когда вектор предсказаний $X w$ совпадает с ортогональной проекцией:
        $$X w = \operatorname{proj}_L(y)$$
        По доказанной теореме о наилучшем приближении это равносильно тому, что вектор невязки $e = y - Xw$ перпендикулярен всему подпространству $L$, а значит, перпендикулярен каждому столбцу матрицы $X$:
        $$X^T (y - Xw) = 0 \iff \mathbf{X^T X w = X^T y}$$
        Это и есть знаменитое <b>нормальное уравнение метода наименьших квадратов (МНК)</b>.
        <br><br>
        Если столбцы $X$ линейно независимы (полный ранг $\operatorname{rank}(X) = d$), матрица Грама $X^T X$ строго обратима, и решение единственно:
        $$w^* = (X^T X)^{-1} X^T y$$
        <i>Вывод получен чисто геометрически, без дифференцирования и приравнивания градиентов к нулю!</i>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Подробный ручной расчёт примера из лекции (4 точки)</div>
        Даны $N = 4$ наблюдения:
        $$x = \{0, 1, 2, 3\}, \qquad y = \{1, 3, 4, 7\}$$
        Ищется прямая регрессии $y = w_1 x + w_2$. Матрица плана и вектор откликов:
        $$X = \begin{pmatrix} 0 & 1 \\ 1 & 1 \\ 2 & 1 \\ 3 & 1 \end{pmatrix}, \qquad y = \begin{pmatrix} 1 \\ 3 \\ 4 \\ 7 \end{pmatrix}$$
        <ol style="margin-left:1.4rem; display:flex; flex-direction:column; gap:0.4rem;">
            <li>
                <b>Матрица Грама $X^T X$:</b>
                $$X^T X = \begin{pmatrix} 0 & 1 & 2 & 3 \\ 1 & 1 & 1 & 1 \end{pmatrix} \begin{pmatrix} 0 & 1 \\ 1 & 1 \\ 2 & 1 \\ 3 & 1 \end{pmatrix} = \begin{pmatrix} 0 + 1 + 4 + 9 & 0 + 1 + 2 + 3 \\ 0 + 1 + 2 + 3 & 1 + 1 + 1 + 1 \end{pmatrix} = \begin{pmatrix} 14 & 6 \\ 6 & 4 \end{pmatrix}$$
            </li>
            <li>
                <b>Правая часть $X^T y$:</b>
                $$X^T y = \begin{pmatrix} 0(1) + 1(3) + 2(4) + 3(7) \\ 1 + 3 + 4 + 7 \end{pmatrix} = \begin{pmatrix} 0 + 3 + 8 + 21 \\ 15 \end{pmatrix} = \begin{pmatrix} 32 \\ 15 \end{pmatrix}$$
            </li>
            <li>
                <b>Решение нормальной системы:</b>
                $$\begin{cases} 14 w_1 + 6 w_2 = 32 \\ 6 w_1 + 4 w_2 = 15 \end{cases} \implies w_2 = \frac{15 - 6w_1}{4}$$
                Подставляем в первое уравнение:
                $$14 w_1 + 6 \cdot \frac{15 - 6w_1}{4} = 32 \implies 56 w_1 + 90 - 36 w_1 = 128 \implies 20 w_1 = 38 \implies \mathbf{w_1 = 1.9}$$
                Тогда свободный член:
                $$w_2 = \frac{15 - 6(1.9)}{4} = \frac{15 - 11.4}{4} = \frac{3.6}{4} = \mathbf{0.9}$$
            </li>
        </ol>
        <b>Итоговое уравнение МНК-прямой:</b>
        $$y = 1.9 x + 0.9$$
        Значения на обучающих точках: $\hat{y}(0) = 0.9$ (невязка $+0.1$), $\hat{y}(1) = 2.8$ (невязка $+0.2$), $\hat{y}(2) = 4.7$ (невязка $-0.7$), $\hat{y}(3) = 6.6$ (невязка $+0.4$).
        <br>
        Сумма невязок: $0.1 + 0.2 - 0.7 + 0.4 = 0$ — сумма остатков регрессии с константой всегда строго равна нулю!
    </div>
</section>

<!-- 2.9: ML-приложение: обусловленность и QR -->
<section id="sec-2-9" class="content-section">
    <h1 class="section-title">2.9 ML-приложение: обусловленность и QR как альтернатива нормальному уравнению</h1>
    <p class="section-subtitle">Число обусловленности $\kappa(A)$, квадратичный взрыв ошибки в float64 и численно устойчивое решение через QR</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-9">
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
        <div class="callout-title">Число обусловленности матрицы $\kappa(A)$</div>
        Число обусловленности показывает, во сколько раз относительная погрешность во входных данных или в округлении может усилиться при решении системы:
        $$\kappa(A) = \frac{\sigma_{\max}(A)}{\sigma_{\min}(A)} \ge 1$$
        где $\sigma_{\max}, \sigma_{\min}$ — наибольшее и наименьшее сингулярные числа матрицы.
    </div>
    <div class="callout callout-trap">
        <div class="callout-title">Квадратичный взрыв ошибки: Почему нельзя формировать $X^T X$</div>
        Формула $w^* = (X^T X)^{-1} X^T y$ алгебраически безупречна, но в реальных вычислениях скрывает смертельную опасность:
        $$\kappa(X^T X) = \kappa(X)^2$$
        <b>Формирование матрицы Грама $X^T X$ возводит число обусловленности в квадрат!</b>
        <br><br>
        В стандартной арифметике IEEE 754 float64 доступно ровно 53 бита мантиссы, что соответствует примерно <b>15–16 верным десятичным знакам</b> ($\varepsilon_{\text{mach}} \approx 2 \cdot 10^{-16}$).
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>Если матрица признаков имеет умеренную обусловленность $\kappa(X) = 10^4$, то $\kappa(X^T X) = 10^8$ — теряется 8 значащих цифр;</li>
            <li>Если $\kappa(X) = 10^8$ (коррелированные признаки), то $\kappa(X^T X) = 10^{16}$ — <b>теряются все 16 знаков float64</b>! Матрица $X^T X$ становится численно сингулярной, и нормальное уравнение выдаёт мусорные коэффициенты с относительной погрешностью $\ge 100\%$.</li>
        </ul>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Стабильная альтернатива: Решение через QR-разложение</div>
        Вместо формирования $X^T X$ выполним QR-разложение матрицы признаков: $X = Q R$, где $Q^T Q = I$, а $R$ — верхнетреугольная.
        <br>
        Подставляем в нормальное уравнение:
        $$(Q R)^T (Q R) w = (Q R)^T y \implies R^T (Q^T Q) R w = R^T Q^T y \implies R^T R w = R^T Q^T y$$
        Так как $R$ верхнетреугольная и невырожденная, умножаем слева на $(R^T)^{-1}$:
        $$\mathbf{R w = Q^T y}$$
        <b>Преимущества подхода:</b>
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Система $R w = Q^T y$ имеет треугольный вид и решается простой обратной подстановкой (back-substitution) без обращения матриц;</li>
            <li>Обусловленность треугольной матрицы равна обусловленности исходных признаков: $\kappa(R) = \kappa(X)$! Квадратичного возведения обусловленности <b>не происходит</b>;</li>
            <li>QR-солвер остаётся стабильным и даёт верные коэффициенты вплоть до $\kappa(X) \approx 10^{14}$!</li>
        </ol>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ ЭКСПЕРИМЕНТ ОБУСЛОВЛЕННОСТИ -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный эксперимент: Взрыв нормальных уравнений vs стабильность QR / SVD</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Изменяйте порядок числа обусловленности $\kappa(X) = 10^k$. Наблюдайте квадратичный рост $\kappa(X^T X) = 10^{2k}$, потерю верных цифр мантиссы в IEEE 754 float64 и фатальный крэш нормальных уравнений:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Порядок числа обусловленности $\kappa(X) = 10^k$: <span id="val-cond-k">7</span></label>
                <input type="range" id="slider-cond-k" min="1" max="16" value="7" step="1">
            </div>
        </div>
        <div id="plot-condition-methods" class="plot-container" style="margin-top:1rem;"></div>
        <div id="condition-benchmark-stats" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 2.10: NN-приложение: полносвязный слой как оператор -->
<section id="sec-2-10" class="content-section">
    <h1 class="section-title">2.10 NN-приложение: полносвязный слой как линейный оператор</h1>
    <p class="section-subtitle">Dense-слой $Wx+b$, ядро $\operatorname{Ker}(W)$, bottleneck-слои автокодировщиков и низкоранговое сжатие весов LoRA</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-10">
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
        <div class="callout-title">Полносвязный слой нейросети как отображение пространств</div>
        Полносвязный (dense / linear) слой нейросети без функции активации — это в точности линейный оператор:
        $$T(x) = W x, \qquad W \in \mathbb{R}^{m \times n}, \; x \in \mathbb{R}^n, \; T(x) \in \mathbb{R}^m$$
        Со сдвигом $T(x) = W x + b$ он становится аффинным отображением, но вся геометрия подпространств ядра и образа определяется исключительно матрицей весов $W$.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Геометрия сужения размерности: Архитектура Bottleneck</div>
        В автокодировщиках и моделях сжатия представлений размерность скрытого слоя выбирается меньше размерности входа: $m < n$.
        <br><br>
        По теореме о ранге и дефекте:
        $$\dim \operatorname{Ker}(W) = n - \dim \operatorname{Im}(W) \ge n - m > 0$$
        <b>Вывод:</b> сужение размерности <b>гарантирует существование нетривиального ядра $\operatorname{Ker}(W)$ размерности не менее $n - m$</b>.
        <br>
        Любые два входных объекта $x_1, x_2$, различающиеся на вектор из ядра ($x_1 - x_2 \in \operatorname{Ker}(W)$), отображаются в один и тот же скрытый код: $W x_1 = W x_2$. Никакой последующий слой восстановить эту разницу уже не способен. Это означает, что потеря информации при сжатии в bottleneck-слое является фундаментальным свойством линейной алгебры, а не случайным недостатком обучения.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Низкоранговая адаптация весов (LoRA) в современных LLM</div>
        Если матрица весов $W \in \mathbb{R}^{d_{\text{out}} \times d_{\text{in}}}$ слоя предобученной языковой модели содержит полезную адаптацию ранга $r \ll \min(d_{\text{out}}, d_{\text{in}})$, её представляют в виде произведения двух низкоранговых матриц:
        $$\Delta W = B \cdot A, \qquad B \in \mathbb{R}^{d_{\text{out}} \times r}, \quad A \in \mathbb{R}^{r \times d_{\text{in}}}$$
        Вместо обновления $d_{\text{out}} \times d_{\text{in}}$ весов обучаются лишь $r(d_{\text{out}} + d_{\text{in}})$ параметров, что экономит гигабайты видеопамяти при fine-tuning LLM (Llama, Mistral, GPT).
    </div>
</section>

<!-- sec-2-quiz: Контрольные вопросы -->
<section id="sec-2-quiz" class="content-section">
    <h1 class="section-title">Контрольные вопросы к лекции 2 (7 вопросов)</h1>
    <p class="section-subtitle">Самопроверка с развёрнутыми ответами, строгими доказательствами и контрпримерами из материалов курса</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-quiz">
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
    <div class="quiz-accordion">
        <details class="quiz-item">
            <summary><b>Вопрос 1:</b> Система $Ax = b$ имеет 3 уравнения и 5 неизвестных, $\operatorname{rank}(A) = 3$. Сколько решений у системы, если она совместна? От чего зависит совместность?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b><br>
                1. <b>Совместность системы:</b> по теореме Кронекера-Капелли система совместна тогда и только тогда, когда $\operatorname{rank}([A \mid b]) = \operatorname{rank}(A)$. Поскольку число строк матрицы равно 3, максимальный возможный ранг расширенной матрицы равен 3. Значит, $\operatorname{rank}([A \mid b]) = 3 = \operatorname{rank}(A)$ <b>при любой правой части $b$</b>! Система гарантированно совместна для любого вектора $b \in \mathbb{R}^3$.<br>
                2. <b>Число решений:</b> число неизвестных $n = 5$, ранг $r = 3$. Число свободных переменных равно $n - r = 5 - 3 = 2$. Система имеет <b>бесконечно много решений</b>, образующих 2-мерное аффинное подпространство (плоскость) в $\mathbb{R}^5$.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 2:</b> Почему $\det(A) = 0$ является одновременно алгебраическим (необратимость) и геометрическим (нулевой объём) фактом? Как это связано с рангом?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b><br>
                • <b>Алгебраически:</b> $\det(A) = 0 \iff$ строки и столбцы линейно зависимы $\iff \operatorname{rank}(A) < n$. Матрица не имеет обратной $A^{-1}$, а однородная система $Ax = 0$ имеет нетривиальное решение (ядро $\operatorname{Ker}(A) \ne \{0\}$).<br>
                • <b>Геометрически:</b> определитель равен коэффициенту масштабирования ориентированного объёма. Если столбцы линейно зависимы, параллелепипед на них вырождается и лежит в подпространстве размерности $\le n - 1$. Его $n$-мерный объём равен нулю. Оператор «сплющивает» пространство, схлопывая объём.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 3:</b> Оператор $T: \mathbb{R}^3 \to \mathbb{R}^2$. Может ли $\operatorname{Ker}(T) = \{0\}$? Обоснуйте через теорему о ранге и дефекте.</summary>
            <div class="quiz-answer">
                <b>Ответ:</b><br>
                <b>Нет, не может!</b><br>
                По теореме о ранге и дефекте для любого линейного оператора:
                $$\dim \operatorname{Ker}(T) + \dim \operatorname{Im}(T) = \dim(V) = 3$$
                Образ $\operatorname{Im}(T)$ лежит в $\mathbb{R}^2$, поэтому его размерность не может превышать размерности объемлющего пространства: $\dim \operatorname{Im}(T) \le 2$. Отсюда:
                $$\dim \operatorname{Ker}(T) = 3 - \dim \operatorname{Im}(T) \ge 3 - 2 = 1 > 0$$
                Размерность ядра составляет как минимум 1. Следовательно, ядро обязательно содержит ненулевые векторы (хотя бы одномерную прямую) и не может состоять только из нуля.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 4:</b> В чём разница между тем, что векторы ортогональны, и тем, что они линейно независимы? Может ли одно быть без другого?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b><br>
                1. <b>Ненулевые ортогональные векторы всегда линейно независимы:</b> если $\langle v_i, v_j \rangle = 0$ при $i \ne j$ и $v_i \ne 0$, то из $\sum \alpha_i v_i = 0$ скалярным умножением на $v_k$ сразу получаем $\alpha_k \|v_k\|^2 = 0 \implies \alpha_k = 0$.<br>
                2. <b>Независимые векторы НЕ обязаны быть ортогональными:</b> например, векторы $v_1 = (1, 0)^T$ и $v_2 = (1, 1)^T$ линейно независимы в $\mathbb{R}^2$, но $\langle v_1, v_2 \rangle = 1 \ne 0$.<br>
                3. <b>Исключение с нулём:</b> нулевой вектор ортогонален любому вектору ($\langle 0, v \rangle = 0$), но любая система с нулевым вектором автоматически линейно зависима.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 5:</b> Почему формула проекции $\sum \langle x, e_i \rangle e_i$ верна только для ортонормированного, а не произвольного базиса?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b><br>
                В ортонормированном базисе векторы взаимно перпендикулярны: $\langle e_i, e_j \rangle = \delta_{ij}$. Поэтому проекция на базисный вектор $e_i$ полностью изолирована от остальных координат.<br>
                Если же базис не ортогонален, базисные векторы имеют ненулевые проекции друг на друга ($\langle e_i, e_j \rangle \ne 0$). Чтобы найти коэффициенты проекции на подпространство с косоугольным базисом $X$, необходимо учитывать матрицу попарных скалярных произведений (матрицу Грама) через обращение: $w = (X^T X)^{-1} X^T x$. Формула $\sum \langle x, e_i \rangle e_i$ соответствует частному случаю, когда $X^T X = I$.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 6:</b> Выведите нормальное уравнение самостоятельно из требования $X^T(y - Xw) = 0$, и объясните каждый шаг вывода геометрически.</summary>
            <div class="quiz-answer">
                <b>Ответ:</b><br>
                1. Вектор $Xw$ лежит в подпространстве признаков $\operatorname{Im}(X)$ (линейная оболочка столбцов $X$).<br>
                2. По теореме о наилучшем приближении расстояние $\|y - Xw\|_2$ минимально тогда и только тогда, когда $Xw$ является ортогональной проекцией $y$ на $\operatorname{Im}(X)$.<br>
                3. Ортогональность означает, что вектор невязки $e = y - Xw$ перпендикулярен любому вектору из $\operatorname{Im}(X)$, а значит, перпендикулярен каждому столбцу матрицы $X$.<br>
                4. Записывая скалярные произведения невязки со всеми столбцами $X$ в виде матричного умножения:
                $$X^T (y - Xw) = 0 \iff X^T y - X^T X w = 0 \iff X^T X w = X^T y$$
                При полном ранге столбцов $X$ матрица $X^T X$ обратима: $w^* = (X^T X)^{-1} X^T y$.
            </div>
        </details>
        <details class="quiz-item">
            <summary><b>Вопрос 7:</b> Почему явное вычисление $(X^T X)^{-1}$ считается плохой практикой даже когда матрица обратима математически точно?</summary>
            <div class="quiz-answer">
                <b>Ответ:</b><br>
                1. <b>Квадратичный рост обусловленности:</b> $\kappa(X^T X) = \kappa(X)^2$. Если исходные признаки умеренно скоррелированы ($\kappa(X) \approx 10^7$), то обусловленность матрицы Грама достигает $\kappa(X^T X) \approx 10^{14}..10^{16}$.<br>
                2. <b>Потеря всех разрядов мантиссы:</b> арифметика float64 содержит 16 значащих десятичных цифр. При $\kappa \approx 10^{16}$ точность обращения полностью теряется, и результат превращается в численный шум.<br>
                3. <b>Решение через QR:</b> $X = QR \implies Rw = Q^T y$ не формирует матрицу Грама, сохраняет исходную обусловленность $\kappa(R) = \kappa(X)$ и решается быстрее и устойчивее.
            </div>
        </details>
    </div>
</section>

<!-- sec-2-seminar: Семинар 2 -->
<section id="sec-2-seminar" class="content-section">
    <h1 class="section-title">Семинар 2. Ручные вычисления с системами и проекциями</h1>
    <p class="section-subtitle">Опорные задачи A, B, C с полным разбором, 7 фронтальных задач и интерактивный калькулятор всех 20 вариантов</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-seminar">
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
        <div class="callout-title">Методические указания к Семинару 2</div>
        Все вычисления на семинаре выполняются <b>вручную методом Гаусса и через определения</b>. Формулы Крамера обсуждаются исключительно как теоретический факт, неприменимый для численных расчётов систем размерности выше $2 \times 2$.
    </div>
    <!-- Опорные задачи с разбором -->
    <div class="card" style="margin-top:1rem;">
        <h3>Опорные задачи с подробным разбором</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача A (у доски полностью):</b> Решить систему Гауссом и проверить через определитель</summary>
                <div class="quiz-answer">
                    $$\begin{cases} x_1 + x_2 + x_3 = 2 \\ 2x_1 - x_2 + 3x_3 = -3 \\ x_1 + 2x_2 - x_3 = 6 \end{cases}$$
                    <b>Решение методом Гаусса:</b> прямой ход приводит расширенную матрицу к виду $[A' \mid b']$ с диагональю $(1, -3, -5/3)$. Ранги $\operatorname{rank}(A) = \operatorname{rank}(A|b) = 3$. Обратным ходом получаем: $x = (1, 2, -1)^T$.
                    <br><br>
                    <b>Независимая проверка через определитель:</b>
                    $$\det(A) = 1(1 - 6) - 1(-2 - 3) + 1(4 - (-1)) = -5 + 5 + 5 = 5 \ne 0$$
                    Поскольку $\det(A) \ne 0$, матрица невырождена, система совместна и решение строго единственно. Две независимые проверки дают согласованный результат!
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача B:</b> Найти ядро, образ и проверить теорему о ранге и дефекте для матрицы $3 \times 3$</summary>
                <div class="quiz-answer">
                    Матрица оператора: $T = \begin{pmatrix} 1 & 2 & 1 \\ 2 & 4 & 2 \\ 1 & 1 & 0 \end{pmatrix}$.
                    <br>
                    1. Элементарные преобразования строк показывают, что строка 2 пропорциональна строке 1 $\implies \operatorname{rank}(T) = 2$.<br>
                    2. По теореме о ранге и дефекте: $\dim \operatorname{Ker}(T) = 3 - 2 = 1$.<br>
                    3. Решая $Tx = 0$, находим базис ядра: $\operatorname{Ker}(T) = \operatorname{Span}((1, -1, 1)^T)$.<br>
                    4. Базис образа: $\operatorname{Im}(T) = \operatorname{Span}((1, 2, 1)^T, (1, 1, 0)^T)$, $\dim \operatorname{Im}(T) = 2$.<br>
                    5. Проверка: $\dim \operatorname{Ker} + \dim \operatorname{Im} = 1 + 2 = 3 = \dim(V)$ — сходится!
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача C:</b> Ортогонализовать тройку $(1,1,0)^T, (1,0,1)^T, (0,1,1)^T$ процессом Грама-Шмидта</summary>
                <div class="quiz-answer">
                    1. $u_1 = (1, 1, 0)^T \implies q_1 = \frac{1}{\sqrt{2}}(1, 1, 0)^T$.<br>
                    2. $u_2 = v_2 - \langle v_2, q_1 \rangle q_1 = (1/2, -1/2, 1)^T \implies q_2 = \frac{1}{\sqrt{6}}(1, -1, 2)^T$.<br>
                    3. $u_3 = v_3 - \langle v_3, q_1 \rangle q_1 - \langle v_3, q_2 \rangle q_2 = (-2/3, 2/3, 2/3)^T \implies q_3 = \frac{1}{\sqrt{3}}(-1, 1, 1)^T$.<br>
                    <b>Важное замечание группы:</b> вычитание проекции производится строго на уже нормированные векторы $q_1, q_2$, а не на промежуточные ненормированные $u_i$.
                </div>
            </details>
        </div>
    </div>
    <!-- Фронтальные задачи -->
    <div class="card" style="margin-top:1rem;">
        <h3>Фронтальные задачи семинара (7 задач из программы)</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача 1:</b> Решить систему $x_1 - x_2 = 1, 2x_1 + x_2 = 8$ Гауссом и как пересечение прямых</summary>
                <div class="quiz-answer">Складывая уравнения: $3x_1 = 9 \implies x_1 = 3, x_2 = 2$. Прямые $y = x - 1$ и $y = 8 - 2x$ пересекаются строго в точке $(3, 2)$. Ответы совпадают.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 2:</b> Вычислить $\det \begin{pmatrix} 2 & 1 & 0 \\ 1 & 2 & 1 \\ 0 & 1 & 2 \end{pmatrix}$ по первой строке и первому столбцу</summary>
                <div class="quiz-answer">По первой строке: $2(4 - 1) - 1(2 - 0) + 0 = 6 - 2 = 4$. По первому столбцу: $2(4 - 1) - 1(2 - 0) = 4$. Трудоёмкость одинакова в силу симметрии трехдиагональной матрицы Теплица.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 3:</b> Обратная матрица к $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$</summary>
                <div class="quiz-answer">$\det = 4 - 6 = -2$. $A^{-1} = -\frac{1}{2} \begin{pmatrix} 4 & -2 \\ -3 & 1 \end{pmatrix} = \begin{pmatrix} -2 & 1 \\ 1.5 & -0.5 \end{pmatrix}$. Проверка умножением: $A A^{-1} = I$.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 4:</b> Проектор на плоскость $z = 0$ в $\mathbb{R}^3$</summary>
                <div class="quiz-answer">Матрица: $P = \operatorname{diag}(1, 1, 0)$. Ядро $\operatorname{Ker}(P) = \operatorname{Span}(e_3)$ (ось $Z$), образ $\operatorname{Im}(P) = \operatorname{Span}(e_1, e_2)$ (плоскость $XY$). Геометрически: вертикали схлопываются в ноль.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 5:</b> Спроецировать $(1, 2, 3)^T$ на $\operatorname{Span}((1, 1, 1)^T)$</summary>
                <div class="quiz-answer">По формуле одномерной проекции: $\hat{x} = \frac{\langle x, v \rangle}{\|v\|^2} v = \frac{1 + 2 + 3}{3} (1, 1, 1)^T = \frac{6}{3}(1, 1, 1)^T = (2, 2, 2)^T$.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 6:</b> Проверка теоремы о наилучшем приближении на числах</summary>
                <div class="quiz-answer">Для $x = (1, 2, 3)^T$ и $L = \operatorname{Span}(e_1, e_2)$: проекция $p = (1, 2, 0)^T$. Расстояние $\|x - p\| = \|(0, 0, 3)\| = 3$. Для точки $y = (1, 1, 0)^T \in L$: $\|x - y\| = \|(0, 1, 3)\| = \sqrt{10} \approx 3.162 > 3$. Теорема подтверждена!</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 7:</b> МНК для прямой $y = w_1 x + w_2$ по 4 точкам $(0, 1), (1, 2), (2, 2), (3, 4)$</summary>
                <div class="quiz-answer">$\sum x = 6, \sum x^2 = 14, \sum y = 9, \sum xy = 18$. Нормальное уравнение: $\begin{pmatrix} 14 & 6 \\ 6 & 4 \end{pmatrix} \begin{pmatrix} w_1 \\ w_2 \end{pmatrix} = \begin{pmatrix} 18 \\ 9 \end{pmatrix}$. Решение: $w_1 = 0.9, w_2 = 0.9$. Прямая: $y = 0.9x + 0.9$.</div>
            </details>
        </div>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР ВАРИАНТОВ СЕМИНАРА 2 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный калькулятор индивидуальных вариантов Семинара 2 (20 вариантов)</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите номер варианта (1..20). Система автоматически выполнит расчёт СЛАУ методом Гаусса, ортогонализацию Грама-Шмидта и регрессию МНК по данным Таблицы 5, 6 и 7 учебника:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Номер варианта (студента):</label>
                <select id="select-seminar2-variant">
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
        <div class="grid-2" style="margin-top:1.2rem;">
            <div class="card">
                <h4>Пункт 1–3: Матрица A и вектор b</h4>
                <div id="sem2-matrix-container" style="margin-top:0.5rem;"></div>
                <div id="sem2-sys-info" style="margin-top:0.8rem;"></div>
            </div>
            <div class="card">
                <h4>Пункт 4: Процесс Грама-Шмидта</h4>
                <div id="sem2-gs-info" style="margin-top:0.5rem;"></div>
            </div>
        </div>
        <div class="card" style="margin-top:1rem;">
            <h4>Пункт 5: МНК-регрессия по 4 точкам варианта</h4>
            <div id="sem2-lsq-info" style="margin-top:0.5rem;"></div>
        </div>
    </div>
</section>

<!-- sec-2-lab: Лабораторная работа 2 -->
<section id="sec-2-lab" class="content-section">
    <h1 class="section-title">Лабораторная работа 2. Линейная регрессия тремя способами</h1>
    <p class="section-subtitle">Сравнительное исследование точности: Нормальные уравнения vs QR vs SVD при росте числа обусловленности $\kappa(X)$</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-2-lab">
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
            <b>Цель работы:</b> экспериментально исследовать вычислительную устойчивость трёх различных методов решения задачи линейной регрессии при целенаправленном ухудшении обусловленности матрицы признаков $\kappa(X) \in [10^1, 10^{14}]$.
        </p>
        <div class="grid-3" style="margin-top:1rem;">
            <div class="metric-box">
                <div class="metric-label">Метод 1: Normal Equations</div>
                <div class="metric-val" style="font-size:1.05rem;">$(X^T X) w = X^T y$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Обращение матрицы Грама. Быстрый, но катастрофически неустойчивый при $\kappa > 10^7$.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Метод 2: QR-разложение</div>
                <div class="metric-val" style="font-size:1.05rem;">$R w = Q^T y$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Треугольная факторизация через MGS. Устойчив вплоть до $\kappa \approx 10^{14}$.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Метод 3: Псевдообратная матрица (SVD)</div>
                <div class="metric-val" style="font-size:1.05rem;">$w = X^+ y = V \Sigma^+ U^T y$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Сингулярное разложение. Золотой стандарт точности машинного обучения.</p>
            </div>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Ход выполнения лабораторной работы</h3>
        <ol style="margin-left:1.4rem; display:flex; flex-direction:column; gap:0.5rem;">
            <li><b>Шаг 1 (Генерация матрицы с управляемым спектром):</b> для своего варианта генерируется синтетическая матрица $X = U \Sigma V^T$ размера $N \times d$, сингулярные числа которой экспоненциально или линейно убывают от $\sigma_1 = 1$ до $\sigma_d = 1 / \kappa$.</li>
            <li><b>Шаг 2 (Синтез отклика):</b> задаётся точный вектор истинных весов $w^* = (1, \dots, 1)^T$. Формируется вектор откликов $y = X w^* + \varepsilon$, где $\varepsilon \sim \mathcal{N}(0, \sigma_{\text{шум}}^2)$.</li>
            <li><b>Шаг 3 (Решение тремя солверами):</b> для каждого значения $\kappa \in \{10^1, 10^2, \dots, 10^{14}\}$ находятся оценки $\hat{w}_{\text{norm}}, \hat{w}_{\text{QR}}, \hat{w}_{\text{SVD}}$.</li>
            <li><b>Шаг 4 (Оценка ошибки):</b> рассчитывается относительная погрешность восстановления вектора весов: $\frac{\|\hat{w} - w^*\|_2}{\|w^*\|_2}$.</li>
        </ol>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ СИМУЛЯТОР ЛАБОРАТОРНОЙ 2 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный симулятор Лабораторной работы 2 (20 индивидуальных вариантов)</h3>
        </div>
        <div class="controls-grid" style="align-items:flex-end;">
            <div class="control-group">
                <label>Вариант студента (Таблица 8):</label>
                <select id="lab2-student-id">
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
                <button class="btn btn-primary" id="btn-run-lab2">Запустить численный эксперимент</button>
            </div>
        </div>
        <div id="lab2-variant-header" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-lab2-error" class="plot-container"></div>
            <div id="plot-lab2-gram" class="plot-container"></div>
        </div>
        <div id="lab2-conclusion-box" class="callout callout-ml" style="margin-top:1.5rem;"></div>
    </div>
</section>

`);
