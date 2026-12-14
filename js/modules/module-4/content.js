document.querySelector('.main-wrapper').insertAdjacentHTML('beforeend', String.raw`
<!-- ==================== МОДУЛЬ 4 ==================== -->
<!-- 4.0: Обзор модуля 4 -->
<section id="sec-4-intro" class="content-section">
    <h1 class="section-title">Прикладные методы алгебры и анализа</h1>
    <p class="section-subtitle">Модуль 4. Предел, производная, выпуклость на прямой</p>
    <div class="tts-player" data-section="sec-4-intro">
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
        Модули 1–3 сформировали геометрический и матричный фундамент: векторы, нормы, проекции, собственные числа и SVD. Модуль 4 открывает раздел <b>Математического анализа</b> и строит аппарат локального исследования функции одной переменной — от предела и касательной до выпуклости, функций активации и затухания градиентов. В Модуле 5 этот аппарат будет перенесён на многомерные функции многих параметров ($\nabla f, \; \nabla^2 f$).
    </div>
    <div class="interactive-card">
        <h3>Карта Модуля 4: Локальный анализ функции одной переменной</h3>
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
                    <td><b>Лекция 4</b></td>
                    <td>2 ч.</td>
                    <td>Темы 4.1–4.10: предел по Коши, непрерывность, теоремы Больцано–Коши и Вейерштрасса, производная и конечные разности, цепное правило, точки излома и субградиент, экстремумы, выпуклость и неравенство Йенсена, каталог функций активации, затухание градиента и выпуклость Log-Loss</td>
                    <td>Строгие определения, касательная геометрия, интерактивные стенды</td>
                </tr>
                <tr>
                    <td><b>Семинар 4</b></td>
                    <td>2 ч.</td>
                    <td>Опорные задачи A–C, 7 фронтальных задач, исследование кубической функции, дифференцирование активаций в точках излома и оценка затухания через 8 слоёв (20 вариантов)</td>
                    <td>Ручное дифференцирование и анализ знаков $f'$ и $f''$</td>
                </tr>
                <tr>
                    <td><b>Лабораторная 4</b></td>
                    <td>4 ч.</td>
                    <td>Библиотека активаций с защитой от переполнения, верификация производных центральными разностями при $h \in [10^{-10}, 10^{-1}]$, тождество $\operatorname{softplus}' = \sigma$ и эксперимент по затуханию/взрыву градиента на глубине до 64 слоёв</td>
                    <td>Python, NumPy, численная устойчивость, log-log графики</td>
                </tr>
            </tbody>
        </table>
    </div>
</section>

<!-- 4.1 -->
<section id="sec-4-1" class="content-section">
    <h1 class="section-title">4.1 Задача: как понять поведение функции, не решая уравнений точно</h1>
    <p class="section-subtitle">Зачем нужен локальный анализ при минимизации сложных функций потерь в ML</p>
    <div class="tts-player" data-section="sec-4-1">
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
        Функция потерь модели — сложное выражение, зависящее от данных и параметров, для которого явная формула минимума почти никогда не выписывается в замкнутом виде. Исключением была линейная регрессия из Модуля 2, где минимум найден точно именно потому, что функция квадратична.
    </p>
    <div class="callout callout-theory">
        <div class="callout-title">Принцип локального поиска минимума</div>
        Единственный практический способ находить минимум сложной нелинейной функции — <b>итеративный и локальный</b>: в текущей точке $w_t$ измерить направление убывания и крутизну склона, затем сделать шаг в сторону спуска и повторить процесс.
        <br><br>
        Весь аппарат этого модуля отвечает на два ключевых вопроса:
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Производная $f'(x)$:</b> «в какую сторону и насколько круто убывает функция прямо здесь, в малой окрестности текущей точки?»</li>
            <li><b>Выпуклость ($f''(x) \ge 0$):</b> «можно ли доверять локальной информации глобально, или локальный минимум может оказаться ложным?»</li>
        </ul>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">От одномерного анализа к оптимизации нейросетей</div>
        Все ключевые явления обучения глубоких моделей — насыщение сигмоиды, «мёртвые» нейроны ReLU, затухание градиента по цепочке слоёв и гарантии сходимости логистической регрессии — полностью видны уже на одномерном уровне. В следующем модуле этот же инструментарий обобщается на вектор параметров $w \in \mathbb{R}^d$.
    </div>
</section>

<!-- 4.2 -->
<section id="sec-4-2" class="content-section">
    <h1 class="section-title">4.2 Предел и непрерывность</h1>
    <p class="section-subtitle">Определение по Коши, теоремы Больцано–Коши и Вейерштрасса и проблема пороговой активации</p>
    <div class="tts-player" data-section="sec-4-2">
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
        <div class="callout-title">Определение предела функции по Коши и непрерывности</div>
        Число $L$ называется <b>пределом функции</b> $f(x)$ при $x \to a$ ($\lim_{x \to a} f(x) = L$), если для любого сколь угодно малого $\varepsilon > 0$ найдётся $\delta > 0$ такое, что:
        $$0 < |x - a| < \delta \implies |f(x) - L| < \varepsilon$$
        Функция $f$ называется <b>непрерывной в точке $a$</b>, если предел существует и совпадает со значением функции в этой точке:
        $$\lim_{x \to a} f(x) = f(a)$$
    </div>
    <div class="grid-2" style="margin-top:1rem;">
        <div class="callout callout-theorem" style="margin:0;">
            <div class="callout-title">Теорема Больцано–Коши (о промежуточном значении)</div>
            Если функция $f$ непрерывна на отрезке $[a, b]$, а значения $f(a)$ и $f(b)$ имеют <b>разные знаки</b>, то на интервале $(a, b)$ существует хотя бы одна точка $c$, в которой $f(c) = 0$.
            <br><br>
            <b>В ML:</b> гарантирует сходимость бинарного поиска корня (например, подбора порога классификации, обеспечивающего заданный баланс Precision/Recall).
        </div>
        <div class="callout callout-theorem" style="margin:0;">
            <div class="callout-title">Теорема Вейерштрасса</div>
            Всякая функция $f$, непрерывная на замкнутом ограниченном отрезке $[a, b]$, ограничена на нём и <b>достигает</b> своих наибольшего и наименьшего значений.
            <br><br>
            <b>В ML:</b> гарантирует, что задача минимизации непрерывной функции потерь на ограниченном множестве параметров имеет достижимое решение $\min$, а не только $\inf$.
        </div>
    </div>
    <div class="callout callout-trap" style="margin-top:1rem;">
        <div class="callout-title">Почему пороговая функция активации непригодна для градиентного обучения</div>
        Почти все элементарные функции курса (полиномы, экспонента, логарифм, их композиции) непрерывны на области определения. Существенное исключение — ступенчатая пороговая функция $\mathbb{I}[x \ge 0]$: она терпит разрыв в нуле, а вне нуля имеет нулевую производную. Небольшой сдвиг веса либо не меняет ошибку совсем, либо меняет её скачком. Именно поэтому ступенчатый порог заменили на гладкие приближения вроде сигмоиды $\sigma(x)$.
    </div>
    <!-- Интерактивная лаборатория 4.2 -->
    <div class="interactive-card" id="eps-delta-lab-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный $\varepsilon$-$\delta$ коридор и типы разрывов</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Проверьте определение предела по Коши: задайте допуск $\varepsilon$ (горизонтальный коридор) и попробуйте подобрать ширину $\delta$ (вертикальная полоса) так, чтобы внутри проколотой $\delta$-окрестности график не выходил за границы коридора.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Функция и точка $a$:</label>
                <select id="select-lim-func">
                    <option value="quad" selected>Непрерывная: 0.4x² + 0.5 (a = 1, L = 0.9)</option>
                    <option value="sinc">Устранимый разрыв: sin(2x)/x (a = 0, L = 2.0)</option>
                    <option value="step">Пороговая ступенька: I[x ≥ 0] (скачок в a = 0)</option>
                    <option value="inv">Полюс (разрыв 2-го рода): 0.5/x (a = 0)</option>
                </select>
            </div>
            <div class="control-group">
                <label>Допуск $\varepsilon$: <span id="val-lim-eps" style="font-weight:700; color:var(--primary);">0.40</span></label>
                <input type="range" id="slider-lim-eps" min="0.10" max="1.50" step="0.05" value="0.40">
            </div>
            <div class="control-group">
                <label>Ширина $\delta$: <span id="val-lim-delta" style="font-weight:700; color:var(--primary);">0.60</span></label>
                <input type="range" id="slider-lim-delta" min="0.05" max="1.50" step="0.05" value="0.60">
            </div>
        </div>
        <div id="plot-eps-delta" class="plot-container" style="min-height:440px; background:#ffffff; margin-top:1rem;"></div>
        <div id="eps-delta-info-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <!-- Тренажёр 4.2: подбор delta по заданному epsilon -->
    <div class="interactive-card" id="eps-trainer-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Тренажёр «Поймай предел»: подбери $\delta$</h3>
            <span class="badge" id="eps-trainer-score">Счёт: 0 / 0</span>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            В каждой задаче задан допуск $\varepsilon$ и кандидат на предел $L$. Двигайте $\delta$ и проверяйте,
            удержится ли график внутри $\varepsilon$-коридора на всей проколотой $\delta$-окрестности.
            Если предела не существует (скачок или полюс), выберите «Предела нет» — это тоже правильный ответ.
        </p>
        <div class="callout callout-example" id="eps-trainer-task" style="margin-bottom:1rem;"></div>
        <div class="controls-grid">
            <div class="control-group">
                <label>Ширина $\delta$: <span id="val-eps-trainer-delta" style="font-weight:700; color:var(--primary);">0.50</span></label>
                <input type="range" id="slider-eps-trainer-delta" min="0.02" max="1.50" step="0.01" value="0.50">
            </div>
            <div class="control-group" style="justify-content:flex-end;">
                <label style="visibility:hidden;">Действия</label>
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                    <button class="btn" id="btn-eps-trainer-check" type="button">Проверить $\delta$</button>
                    <button class="btn" id="btn-eps-trainer-none" type="button" style="background:#b34a3b;">Предела нет</button>
                    <button class="btn" id="btn-eps-trainer-new" type="button" style="background:#75523c;">Новая задача</button>
                </div>
            </div>
        </div>
        <div id="plot-eps-trainer" class="plot-container" style="min-height:420px; background:#ffffff; margin-top:1rem;"></div>
        <div id="eps-trainer-table" style="margin-top:1rem; overflow-x:auto;"></div>
        <div id="eps-trainer-feedback" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <!-- 4.2 Поверхность: предел в R² -->
    <div class="callout callout-theory" style="margin-top:1.5rem;">
        <div class="callout-title">Предел в $\mathbb{R}^2$: проверять нужно все пути</div>
        <p>
            Для функции двух переменных запись $\lim_{(x,y)\to(a,b)} f(x,y)=L$ означает,
            что $f(x,y)$ приближается к $L$ вдоль <b>любого</b> пути, ведущего в $(a,b)$.
            Если два пути дают разные пределы, предела в точке не существует.
        </p>
        <p style="margin-bottom:0;">
            Возьмём $f(x,y)=\dfrac{x^2-y^2}{x^2+y^2}$ и доопределим $f(0,0)=0$.
            Вдоль прямой $y=kx$:
        </p>
        $$f(x,kx)=\frac{x^2-k^2x^2}{x^2+k^2x^2}=\frac{1-k^2}{1+k^2}
        \quad (x\neq 0).$$
        <p style="margin-top:0.6rem; margin-bottom:0;">
            При $k=0$ получаем предел $1$, при $k=1$ — $0$, а при $k=2$ — $-3/5$.
            Результат зависит от направления, поэтому предела в нуле нет.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Поверхность $f(x,y)=\dfrac{x^2-y^2}{x^2+y^2}$ и луч $y=kx$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Вращайте поверхность и меняйте наклон луча $k$. Коричневая линия — след на поверхности
            вдоль $y=kx$; её высота при приближении к началу координат равна предельному значению
            $L(k)$. Разные $k$ дают разную высоту — единого предела нет.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Наклон луча $k$: <span id="val-limit-surface-k" style="font-weight:700; color:var(--primary);">0.0</span></label>
                <input type="range" id="slider-limit-surface-k" min="-2.0" max="2.0" step="0.1" value="0.0">
            </div>
        </div>
        <div id="plot-limit-surface" class="plot-container" style="min-height:470px; background:#ffffff; margin-top:1rem;"></div>
        <div id="limit-surface-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 4.3 -->
<section id="sec-4-3" class="content-section">
    <h1 class="section-title">4.3 Производная, касательная и численное дифференцирование</h1>
    <p class="section-subtitle">Предел разностного отношения, линейное приближение и баланс погрешностей конечных разностей</p>
    <div class="tts-player" data-section="sec-4-3">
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
        <div class="callout-title">Определение производной и линейное приближение</div>
        <b>Производной</b> функции $f$ в точке $x$ называется предел отношения приращений (если он конечен):
        $$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$
        Геометрически $f'(x)$ — это <b>угловой коэффициент касательной</b> к графику в точке $(x, f(x))$, к которому стремится секущая при $h \to 0$. Дифференцируемость означает возможность локально заменить кривую прямой линией:
        $$f(x + h) \approx f(x) + f'(x) \cdot h$$
        причём ошибка приближения убывает быстрее $h$ (имеет порядок $o(h)$).
    </div>
    <div class="callout callout-theory" style="margin-top:1rem;">
        <div class="callout-title">Численное дифференцирование: односторонняя vs центральная разность</div>
        Когда аналитическую производную проверяют в коде (например, в лабораторной работе), используют конечные разности:
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Правая разность</b> (ошибка порядка $O(h)$): $\dfrac{f(x+h) - f(x)}{h}$.</li>
            <li><b>Центральная разность</b> (ошибка порядка $O(h^2)$): $\dfrac{f(x+h) - f(x-h)}{2h}$ — нечётные члены разложения Тейлора сокращаются, давая на порядки более высокую точность.</li>
        </ul>
        <br>
        <b>Компромисс выбора шага $h$:</b> слишком большой шаг $h$ вносит ошибку метода (кривая заметно отклоняется от касательной), а слишком малый ($h \lesssim 10^{-9}$) вызывает катастрофическую потерю значащих разрядов <code>float64</code> при вычитании почти равных чисел $f(x+h)$ и $f(x-h)$.
    </div>
    <!-- Интерактивная лаборатория 4.3 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный стенд: Касательная, секущая и точность конечных разностей</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Двигайте точку $x_0$ и шаг $h$, чтобы увидеть, как секущая приближается к касательной при $h \to 0$, и сравните точность правой и центральной конечных разностей:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Функция $f(x)$:</label>
                <select id="select-deriv-func">
                    <option value="cubic" selected>Кубическая: f(x) = x³/3 - x² - 3x</option>
                    <option value="sigmoid">Сигмоида: f(x) = 1 / (1 + e⁻ˣ)</option>
                    <option value="sin">Тригонометрия: f(x) = sin(2x) + 0.3x</option>
                    <option value="quad">Парабола: f(x) = 0.5x² - 1</option>
                </select>
            </div>
            <div class="control-group">
                <label>Точка $x_0$: <span id="val-deriv-x0" style="font-weight:700; color:var(--primary);">1.0</span></label>
                <input type="range" id="slider-deriv-x0" min="-2.5" max="3.5" step="0.1" value="1.0">
            </div>
            <div class="control-group">
                <label>Шаг секущей $h$: <span id="val-deriv-h" style="font-weight:700; color:var(--primary);">1.20</span></label>
                <input type="range" id="slider-deriv-h" min="0.05" max="2.0" step="0.05" value="1.20">
            </div>
        </div>
        <div id="plot-deriv-tangent" class="plot-container" style="min-height:400px; background:#ffffff; margin-top:1rem;"></div>
        <div id="deriv-calc-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <!-- 4.3 Поверхность: касательная плоскость -->
    <div class="callout callout-theory" style="margin-top:1.5rem;">
        <div class="callout-title">От касательной к касательной плоскости</div>
        <p>
            Для функции двух переменных $f(x,y)$ роль производной играет градиент
            $\nabla f(x_0,y_0)=\bigl(f_x(x_0,y_0),\,f_y(x_0,y_0)\bigr)$.
            Вблизи точки поверхность можно заменить касательной плоскостью:
        </p>
        $$z=f(x_0,y_0)+f_x(x_0,y_0)(x-x_0)+f_y(x_0,y_0)(y-y_0).$$
        <p style="margin-bottom:0;">
            Это то же линейное приближение, что и в одномерном случае, только теперь
            у него два направления. Коэффициенты $f_x$ и $f_y$ показывают, как быстро
            растёт функция при движении вдоль осей $x$ и $y$.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Касательная плоскость к поверхности $f(x,y)$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Перемещайте точку касания $(x_0,y_0)$ и вращайте сцену. Золотистая плоскость —
            локальная линейная модель поверхности; вблизи точки она почти сливается с графиком.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Точка $x_0$: <span id="val-tangent-x" style="font-weight:700; color:var(--primary);">0.8</span></label>
                <input type="range" id="slider-tangent-x" min="-1.8" max="1.8" step="0.1" value="0.8">
            </div>
            <div class="control-group">
                <label>Точка $y_0$: <span id="val-tangent-y" style="font-weight:700; color:var(--primary);">-0.5</span></label>
                <input type="range" id="slider-tangent-y" min="-1.8" max="1.8" step="0.1" value="-0.5">
            </div>
        </div>
        <div id="plot-tangent-plane" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="tangent-plane-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 4.4 -->
<section id="sec-4-4" class="content-section">
    <h1 class="section-title">4.4 Правила дифференцирования и цепное правило</h1>
    <p class="section-subtitle">Таблица базовых производных, композиция функций и вывод $\sigma'(x) = \sigma(x)(1 - \sigma(x))$</p>
    <div class="tts-player" data-section="sec-4-4">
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
        <h3>Базовый набор правил дифференцирования</h3>
        <div class="grid-2" style="margin-top:0.8rem;">
            <div class="metric-box">
                <div class="metric-label">Линейность, произведение и частное</div>
                <div style="font-size:0.95rem; line-height:1.8; margin-top:0.3rem;">
                    $(f + g)' = f' + g'$<br>
                    $(f \cdot g)' = f' g + f g'$<br>
                    $\left(\dfrac{f}{g}\right)' = \dfrac{f' g - f g'}{g^2}, \quad g(x) \ne 0$
                </div>
            </div>
            <div class="metric-box">
                <div class="metric-label">Элементарные функции</div>
                <div style="font-size:0.95rem; line-height:1.8; margin-top:0.3rem;">
                    $(x^n)' = n x^{n-1}$<br>
                    $(e^x)' = e^x$<br>
                    $(\ln x)' = \dfrac{1}{x} \quad (x > 0)$
                </div>
            </div>
        </div>
    </div>
    <div class="callout callout-theorem" style="margin-top:1rem;">
        <div class="callout-title">Теорема (производная сложной функции, цепное правило / Chain Rule)</div>
        Если функция $g$ дифференцируема в точке $x$, а $f$ дифференцируема в точке $u = g(x)$, то композиция $(f \circ g)(x) = f(g(x))$ дифференцируема в точке $x$, и её производная равна произведению производных звеньев:
        $$(f \circ g)'(x) = f'(g(x)) \cdot g'(x)$$
        Это правило — сердце всего дальнейшего курса вплоть до обратного распространения ошибки (Backpropagation) в Модуле 6: любая нейронная сеть является композицией слоёв, и её градиент вычисляется многократным применением цепного правила.
    </div>
    <div class="callout callout-proof" style="margin-top:1rem;">
        <div class="callout-title">Пример вычислений: Производная логистической сигмоиды</div>
        Пусть $\sigma(x) = \dfrac{1}{1 + e^{-x}}$. Представим её как композицию $\sigma = f \circ g$, где $g(x) = 1 + e^{-x}$ и $f(u) = u^{-1}$. Тогда $f'(u) = -\dfrac{1}{u^2}$ и $g'(x) = -e^{-x}$. По цепному правилу:
        $$\sigma'(x) = -\frac{1}{(1 + e^{-x})^2} \cdot (-e^{-x}) = \frac{e^{-x}}{(1 + e^{-x})^2}$$
        Подставляя тождество $e^{-x} = \dfrac{1}{\sigma(x)} - 1 = \dfrac{1 - \sigma(x)}{\sigma(x)}$, получаем компактную формулу:
        $$\sigma'(x) = \sigma(x)\bigl(1 - \sigma(x)\bigr)$$
        <b>Вычислительная экономия:</b> производная выражается через уже посчитанное значение $\sigma(x)$ без повторного вычисления экспоненты — ровно так работают фреймворки автодифференцирования (PyTorch, JAX).
    </div>
    <!-- Интерактивная лаборатория 4.4 -->
    <div class="interactive-card" id="chain-lab-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Цепное правило на графике и по звеньям</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите композицию функций и переменную дифференцирования ($w$ или $x$). График показывает срез функции и касательную, наклон которой равен произведению производных промежуточных звеньев.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Композиция функций:</label>
                <select id="select-chain-expr">
                    <option value="sigmoid_loss" selected>Нейрон + MSE: L = (σ(wx + b) - 1)²</option>
                    <option value="comp_sin_quad">Трёхзвенная композиция: f = sin(wx² + b)</option>
                    <option value="softplus_chain">Softplus с параметрами: f = ln(1 + e^(wx + b))</option>
                    <option value="exp_gauss">Гауссово ядро (RBF): f = exp(-(wx + b)²)</option>
                </select>
            </div>
            <div class="control-group">
                <label>Переменная на графике:</label>
                <select id="select-chain-var">
                    <option value="w" selected>По весу w (при фиксированных x, b)</option>
                    <option value="x">По входу x (при фиксированных w, b)</option>
                </select>
            </div>
            <div class="control-group">
                <label>Вход $x$: <span id="val-chain-x" style="font-weight:700; color:var(--primary);">1.0</span></label>
                <input type="range" id="slider-chain-x" min="-2.5" max="2.5" step="0.1" value="1.0">
            </div>
            <div class="control-group">
                <label>Вес $w$: <span id="val-chain-w" style="font-weight:700; color:var(--primary);">1.2</span></label>
                <input type="range" id="slider-chain-w" min="-2.5" max="2.5" step="0.1" value="1.2">
            </div>
            <div class="control-group">
                <label>Сдвиг $b$: <span id="val-chain-b" style="font-weight:700; color:var(--primary);">-0.4</span></label>
                <input type="range" id="slider-chain-b" min="-2.0" max="2.0" step="0.1" value="-0.4">
            </div>
        </div>
        <div id="plot-chain-rule" class="plot-container" style="min-height:400px; background:#ffffff; margin-top:1rem;"></div>
        <div id="chain-breakdown-box" style="margin-top:1rem; overflow-x:auto;"></div>
    </div>
    <!-- Конструктор производной 4.4 -->
    <div class="interactive-card" id="deriv-constructor-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Конструктор производной: собери композицию $f(x) = g(u(x))$</h3>
            <span class="badge" id="deriv-constructor-badge">Цепное правило</span>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите внешнюю функцию $g(u)$ и внутреннюю $u(x)$ с параметрами $w$ и $b$.
            Приложение построит график $f$ и её производной, а ниже разберёт цепное правило по звеньям
            «внутренняя производная × внешняя производная».
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Внешняя функция $g(u)$:</label>
                <select id="select-deriv-outer">
                    <option value="square" selected>Квадрат: u²</option>
                    <option value="sin">Синус: sin u</option>
                    <option value="exp">Экспонента: e^u</option>
                    <option value="ln">Логарифм: ln u</option>
                    <option value="sigmoid">Сигмоида: σ(u)</option>
                    <option value="tanh">Гиперболический тангенс: tanh u</option>
                    <option value="softplus">Softplus: ln(1 + e^u)</option>
                </select>
            </div>
            <div class="control-group">
                <label>Внутренняя функция $u(x)$:</label>
                <select id="select-deriv-inner">
                    <option value="linear" selected>Линейная: w·x + b</option>
                    <option value="quad">Квадратичная: w·x² + b</option>
                    <option value="sin">Синус: w·sin x + b</option>
                    <option value="exp">Экспонента: w·e^x + b</option>
                </select>
            </div>
            <div class="control-group">
                <label>Вес $w$: <span id="val-deriv-ctor-w" style="font-weight:700; color:var(--primary);">1.20</span></label>
                <input type="range" id="slider-deriv-ctor-w" min="-1.50" max="1.50" step="0.05" value="1.20">
            </div>
            <div class="control-group">
                <label>Сдвиг $b$: <span id="val-deriv-ctor-b" style="font-weight:700; color:var(--primary);">0.30</span></label>
                <input type="range" id="slider-deriv-ctor-b" min="-2.00" max="2.00" step="0.05" value="0.30">
            </div>
            <div class="control-group">
                <label>Точка $x_0$: <span id="val-deriv-ctor-x0" style="font-weight:700; color:var(--primary);">1.00</span></label>
                <input type="range" id="slider-deriv-ctor-x0" min="-2.00" max="2.00" step="0.05" value="1.00">
            </div>
        </div>
        <div id="plot-deriv-constructor" class="plot-container" style="min-height:420px; background:#ffffff; margin-top:1rem;"></div>
        <div id="deriv-constructor-breakdown" style="margin-top:1rem; overflow-x:auto;"></div>
    </div>
</section>

<!-- 4.5 -->
<section id="sec-4-5" class="content-section">
    <h1 class="section-title">4.5 Односторонние производные и точки излома</h1>
    <p class="section-subtitle">Почему из непрерывности не следует дифференцируемость и как обучается ReLU в точке $x = 0$</p>
    <div class="tts-player" data-section="sec-4-5">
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
        <div class="callout-title">Левая и правая производные</div>
        <b>Правой</b> и <b>левой</b> производными функции $f$ в точке $x$ называются односторонние пределы:
        $$f'_+(x) = \lim_{h \to 0^+} \frac{f(x+h) - f(x)}{h}, \qquad f'_-(x) = \lim_{h \to 0^-} \frac{f(x+h) - f(x)}{h}$$
        Функция дифференцируема в точке $x$ <b>тогда и только тогда</b>, когда обе односторонние производные существуют, конечны и равны между собой: $f'_+(x) = f'_-(x)$.
    </div>
    <div class="callout callout-proof" style="margin-top:1rem;">
        <div class="callout-title">Классический контрпример: $f(x) = |x|$ в точке $x = 0$</div>
        Функция $f(x) = |x|$ непрерывна в нуле ($\lim_{x \to 0} |x| = 0 = |0|$). Однако односторонние производные не совпадают:
        $$f'_+(0) = \lim_{h \to 0^+} \frac{h - 0}{h} = +1, \qquad f'_-(0) = \lim_{h \to 0^-} \frac{-h - 0}{h} = -1$$
        Так как $+1 \ne -1$, производной в нуле не существует. Вывод: <b>дифференцируемость $\implies$ непрерывность</b>, но обратное неверно.
    </div>
    <div class="callout callout-ml" style="margin-top:1rem;">
        <div class="callout-title">Почему точка излома $\operatorname{ReLU}(x) = \max(0, x)$ не мешает обучению нейросетей</div>
        У функции $\operatorname{ReLU}(x) = \max(0, x)$ в нуле также есть излом: $\operatorname{ReLU}'_-(0) = 0$, а $\operatorname{ReLU}'_+(0) = 1$. Тем не менее ReLU — одна из главных активаций глубокого обучения по двум причинам:
        <ol style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Мера множества нуль:</b> вероятность того, что непрерывное вычисление в <code>float64</code> попадёт ровно в $0.0$, на практике пренебрежимо мала.</li>
            <li><b>Субградиент:</b> любое число $g \in [0, 1]$ является допустимым субградиентом выпуклой функции $\max(0, x)$ в нуле. Программные библиотеки по соглашению фиксируют $\operatorname{ReLU}'(0) = 0$ (иногда $1$), что корректно для сходимости.</li>
        </ol>
    </div>
</section>

<!-- 4.6 -->
<section id="sec-4-6" class="content-section">
    <h1 class="section-title">4.6 Монотонность и экстремумы</h1>
    <p class="section-subtitle">Теорема Ферма, достаточные условия первого и второго порядка и ловушка $f(x) = x^3$</p>
    <div class="tts-player" data-section="sec-4-6">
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
        <div class="callout-title">Критерий монотонности и необходимое условие экстремума (теорема Ферма)</div>
        <ul style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Если на интервале $f'(x) > 0$, то $f$ строго возрастает; если $f'(x) < 0$ — строго убывает.</li>
            <li><b>Теорема Ферма:</b> если $x_0$ — точка локального экстремума и $f$ <b>дифференцируема</b> в $x_0$, то обязательно $f'(x_0) = 0$.</li>
        </ul>
    </div>
    <div class="grid-2" style="margin-top:1rem;">
        <div class="card" style="margin:0;">
            <h4>Достаточное условие 1-го порядка</h4>
            <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.4rem;">
                Если в критической точке (или точке излома) $x_0$ производная $f'$ меняет знак:
            </p>
            <ul style="margin-left:1.3rem; margin-top:0.3rem; font-size:0.9rem;">
                <li>с <b>«$+$» на «$-$»</b> $\implies$ локальный максимум;</li>
                <li>с <b>«$-$» на «$+$»</b> $\implies$ локальный минимум;</li>
                <li>знак <b>не меняется</b> $\implies$ экстремума нет.</li>
            </ul>
        </div>
        <div class="card" style="margin:0;">
            <h4>Достаточное условие 2-го порядка</h4>
            <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.4rem;">
                Пусть $f'(x_0) = 0$ и существует $f''(x_0)$:
            </p>
            <ul style="margin-left:1.3rem; margin-top:0.3rem; font-size:0.9rem;">
                <li>$f''(x_0) > 0 \implies$ строгий локальный минимум;</li>
                <li>$f''(x_0) < 0 \implies$ строгий локальный максимум;</li>
                <li>$f''(x_0) = 0 \implies$ тест неинформативен (проверять знак $f'$).</li>
            </ul>
        </div>
    </div>
    <div class="callout callout-trap" style="margin-top:1rem;">
        <div class="callout-title">Две типичные ошибки при поиске экстремума</div>
        1. <b>Забытая точка недифференцируемости:</b> у $f(x) = |x|$ точка $x = 0$ — глобальный минимум, хотя $f'(0)$ не существует.<br>
        2. <b>Обращение теоремы Ферма неверно:</b> у $f(x) = x^3$ в нуле $f'(0) = 0$ и $f''(0) = 0$, но экстремума нет: справа и слева $f'(x) = 3x^2 > 0$, функция продолжает возрастать, проходя через точку перегиба.
    </div>
    <!-- Интерактивная лаборатория 4.6 -->
    <div class="interactive-card" id="opt1d-lab-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Шарик на 1D-ландшафте: градиентный спуск vs метод Ньютона</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Сравните шаг первого порядка $w_{t+1} = w_t - \eta f'(w_t)$ (по касательной) и шаг второго порядка $w_{t+1} = w_t - \dfrac{f'(w_t)}{f''(w_t)}$ (к вершине локальной квадратичной параболы). Чистый Ньютон решает уравнение $f'(w)=0$ и может сойтись к максимуму; в режимах «с защитой» при $f'' \le 0$ шаг заменяется на градиентный спуск, а из стационарного максимума метод выходит малым возмущением. Режим «Чистый Ньютон» оставлен, чтобы увидеть эту ловушку.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Ландшафт $f(x)$:</label>
                <select id="select-opt1d-func">
                    <option value="bimodal" selected>Бимодальная (ложный локальный минимум): 0.08x⁴ - 0.8x² + 0.3x + 2.2</option>
                    <option value="convex">Выпуклая парабола: 0.4(x - 1)² + 0.3</option>
                    <option value="plateau">Пологое плато (f''(0)=0): 0.15x⁴ + 0.2</option>
                    <option value="cubic">Ловушка перегиба: 0.2x³ + 0.8</option>
                </select>
            </div>
            <div class="control-group">
                <label>Режим оптимизации:</label>
                <select id="select-opt1d-method">
                    <option value="both" selected>Сравнение: GD + Ньютон (с защитой от максимума)</option>
                    <option value="gd">Только градиентный спуск (1-й порядок)</option>
                    <option value="newton">Только Ньютон (с защитой от максимума)</option>
                    <option value="newton_pure">Чистый Ньютон (демонстрация ловушки максимума)</option>
                </select>
            </div>
            <div class="control-group">
                <label>Стартовая точка $w_0$: <span id="val-opt1d-w0" style="font-weight:700; color:var(--primary);">2.2</span></label>
                <input type="range" id="slider-opt1d-w0" min="-3.2" max="3.2" step="0.1" value="2.2">
            </div>
            <div class="control-group">
                <label>Шаг обучения (GD) $\eta$: <span id="val-opt1d-lr" style="font-weight:700; color:var(--primary);">0.20</span></label>
                <input type="range" id="slider-opt1d-lr" min="0.02" max="2.60" step="0.02" value="0.20">
            </div>
        </div>
        <div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-top:0.8rem;">
            <button type="button" id="btn-opt1d-step" class="btn">Сделать 1 шаг</button>
            <button type="button" id="btn-opt1d-play" class="btn">Запустить анимацию</button>
            <button type="button" id="btn-opt1d-reset" class="btn btn-secondary">Сбросить</button>
        </div>
        <div id="plot-opt1d-landscape" class="plot-container" style="min-height:540px; background:#ffffff; margin-top:1rem;"></div>
        <div id="opt1d-info-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 4.7 -->
<section id="sec-4-7" class="content-section">
    <h1 class="section-title">4.7 Выпуклость, неравенство Йенсена и вторая производная</h1>
    <p class="section-subtitle">Хорды над графиком, критерий $f''(x) \ge 0$ и глобальная оптимальность в выпуклых задачах</p>
    <div class="tts-player" data-section="sec-4-7">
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
        <div class="callout-title">Определение выпуклости и неравенство Йенсена</div>
        Функция $f$ называется <b>выпуклой</b> на интервале, если для любых $x_1, x_2$ из этого интервала и любого $t \in [0, 1]$:
        $$f\bigl(t x_1 + (1 - t) x_2\bigr) \le t f(x_1) + (1 - t) f(x_2)$$
        Геометрически: хорда, соединяющая две точки графика, лежит <b>не ниже</b> самого графика. Если знак строгий ($<$) при $x_1 \ne x_2, \; t \in (0, 1)$ — функция строго выпукла. При противоположном знаке ($\ge$) функция вогнута.
    </div>
    <div class="callout callout-theorem" style="margin-top:1rem;">
        <div class="callout-title">Критерий выпуклости и главное следствие для оптимизации</div>
        Дважды дифференцируемая функция $f$ выпукла на интервале тогда и только тогда, когда $f''(x) \ge 0$ для всех $x$ интервала (касательная монотонно поворачивается против часовой стрелки, изгибая график вверх). Точка смены знака $f''(x)$ называется <b>точкой перегиба</b>.
        <br><br>
        <b>Главное свойство для ML:</b> у выпуклой функции <b>всякий локальный минимум является глобальным</b>, а у строго выпуклой — ещё и единственным. Это снимает главную опасность локального градиентного спуска: найденная стационарная точка $f'(x_0) = 0$ гарантированно оптимальна.
    </div>
    <!-- Интерактивная лаборатория 4.7 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Jensen-машина: хорда, разрыв и детектор $f''$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите функцию и перемещайте концы хорды $x_1, x_2$ и параметр $t \in [0, 1]$. Верхний график
            показывает разрыв Йенсена между хордой и кривой, нижний — автоматический детектор кривизны:
            зелёные участки выпуклы ($f'' \ge 0$), красные — вогнуты ($f'' < 0$).
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Исследуемая функция:</label>
                <select id="select-convex-func">
                    <option value="softplus" selected>Softplus (строго выпукла): ln(1 + eˣ)</option>
                    <option value="quad">Парабола (строго выпукла): 0.4x²</option>
                    <option value="exp">Экспонента (строго выпукла): e^(0.5x)</option>
                    <option value="cubic">Кубическая (перегиб в x=0): 0.25x³ - x</option>
                </select>
            </div>
            <div class="control-group">
                <label>Левая точка $x_1$: <span id="val-conv-x1" style="font-weight:700; color:var(--primary);">-2.0</span></label>
                <input type="range" id="slider-conv-x1" min="-3.0" max="1.0" step="0.1" value="-2.0">
            </div>
            <div class="control-group">
                <label>Правая точка $x_2$: <span id="val-conv-x2" style="font-weight:700; color:var(--primary);">2.0</span></label>
                <input type="range" id="slider-conv-x2" min="-1.0" max="3.0" step="0.1" value="2.0">
            </div>
            <div class="control-group">
                <label>Доля $t$: <span id="val-conv-t" style="font-weight:700; color:var(--primary);">0.50</span></label>
                <input type="range" id="slider-conv-t" min="0.0" max="1.0" step="0.05" value="0.50">
            </div>
        </div>
        <div id="plot-convexity-jensen" class="plot-container" style="min-height:400px; background:#ffffff; margin-top:1rem;"></div>
        <div id="convexity-calc-box" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div id="plot-convexity-detector" class="plot-container" style="height:260px; max-height:260px; background:#ffffff; margin-top:1rem;"></div>
        <div id="convexity-detector-note" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <!-- 4.7 Поверхность: выпуклость и матрица Гессе -->
    <div class="callout callout-theory" style="margin-top:1.5rem;">
        <div class="callout-title">Выпуклость в $\mathbb{R}^2$: матрица Гессе</div>
        <p>
            Для дважды дифференцируемой функции $f(x,y)$ аналогом второй производной служит
            матрица Гессе:
        </p>
        $$H(x,y)=\begin{pmatrix} f_{xx} & f_{xy} \\ f_{xy} & f_{yy} \end{pmatrix}.$$
        <p style="margin-bottom:0;">
            Если $H$ положительно полуопределена ($H\succeq 0$), поверхность выпукла:
            любая хорда лежит выше графика, а любая касательная плоскость — не выше поверхности.
            Если у $H$ есть отрицательное собственное значение, появляется седло и выпуклость
            нарушается.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Чаша или седло: геометрия матрицы Гессе</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Переключите поверхность и сравните знаки собственных значений $H$. У чаши оба
            собственных значения положительны, у седла — разные по знаку.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Поверхность:</label>
                <select id="select-convex-surface">
                    <option value="bowl" selected>Выпуклая чаша: f(x,y) = 0.6x² + 0.9y²</option>
                    <option value="saddle">Седло: f(x,y) = x² − y²</option>
                </select>
            </div>
        </div>
        <div id="plot-convex-surface" class="plot-container" style="min-height:490px; background:#ffffff; margin-top:1rem;"></div>
        <div id="convex-surface-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 4.8 -->
<section id="sec-4-8" class="content-section">
    <h1 class="section-title">4.8 NN-приложение: каталог функций активации</h1>
    <p class="section-subtitle">Sigmoid, Tanh, ReLU, Leaky ReLU, ELU, Softplus, GELU и тождество $\operatorname{softplus}'(x) = \sigma(x)$</p>
    <div class="tts-player" data-section="sec-4-8">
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
        <div class="callout-title">Определение функции активации</div>
        <p>
            <b>Функция активации</b> — скалярное нелинейное отображение $\mathbb{R} \to \mathbb{R}$, применяемое поэлементно к выходу линейного слоя. Без нелинейности композиция линейных слоёв оставалась бы линейным оператором (Модуль 2), и глубина нейросети не добавляла бы выразительности.
        </p>
    </div>
    <div class="callout callout-theory" style="margin-top:1rem;">
        <div class="callout-title">Почему без активации глубокая сеть схлопывается в один линейный слой</div>
        <p>
            Пусть слой считает аффинное преобразование
            $z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)}$, а активация тождественная:
            $a^{(l)} = z^{(l)}$. Тогда для двух слоёв
        </p>
        $$a^{(2)} = W^{(2)}\bigl(W^{(1)}x + b^{(1)}\bigr) + b^{(2)}
        = \underbrace{W^{(2)}W^{(1)}}_{W} x
        + \underbrace{W^{(2)}b^{(1)} + b^{(2)}}_{b}.$$
        <p>
            Произведение матриц снова матрица, линейная комбинация сдвигов — снова сдвиг.
            По индукции <b>любая глубина без нелинейности эквивалентна одному аффинному слою</b>
            $f(x) = Wx + b$. Отсюда три следствия:
        </p>
        <ol style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>100 линейных слоёв не богаче одного: новые веса можно перемножить заранее;</li>
            <li>граница решения в $\mathbb{R}^2$ — только прямая, в $\mathbb{R}^3$ — плоскость, в общем случае — гиперплоскость;</li>
            <li>XOR, «две луны», концентрические окружности и другие нелинейные зависимости линейная модель разделить не может.</li>
        </ol>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Что добавляет нелинейная активация</h3>
        <p>
            Теперь между слоями стоит поэлементная нелинейность
            $a^{(l)} = \varphi\bigl(z^{(l)}\bigr)$. Композиция перестаёт сворачиваться:
        </p>
        $$f(x) = W^{(3)}\varphi\!\left(
        W^{(2)}\varphi\!\left(W^{(1)}x + b^{(1)}\right) + b^{(2)}
        \right) + b^{(3)}.$$
        <p>
            Каждый нейрон с ReLU — это «шарнир»: он выключает одну половину пространства
            и оставляет линейную функцию в другой. Сумма многих таких шарниров даёт
            кусочно-линейную функцию, а глубокие слои — кусочно-линейные границы
            с большим числом изломов. Sigmoid и tanh дополнительно сжимают отклик,
            GELU плавно «приоткрывает» нейрон, но общий принцип один:
            <b>активация изгибает пространство и не даёт линейным слоям свернуться в один</b>.
        </p>
        <p>
            Поэтому нелинейность нужна не «для красоты», а чтобы сеть могла:
        </p>
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>строить непрямые границы и выделять области, а не только полуплоскости;</li>
            <li>учиться признакам составных объектов (края → текстуры → детали);</li>
            <li>использовать глубину как композицию всё более сложных нелинейных преобразований;</li>
            <li>аппроксимировать произвольную непрерывную функцию при достаточной ширине и глубине (теорема об универсальной аппроксимации).</li>
        </ul>
        <p style="margin-bottom:0;">
            Важно: теорема гарантирует <i>существование</i> подходящей сети, но не то, что её легко обучить.
            Именно поэтому выбор активации влияет на устойчивость градиента (раздел 4.9) и на итоговое качество.
        </p>
    </div>
    <div class="callout callout-ml" style="margin-top:1rem; background-color:#fbf7f0; border-left-color:var(--primary);">
        <div class="callout-title">Мини-доказательство: XOR не разделяется прямой, но разделяется ReLU</div>
        <p>
            В задаче XOR четыре точки: $(0,0)$ и $(1,1)$ относятся к классу 0,
            а $(0,1)$ и $(1,0)$ — к классу 1. Ни одна прямая не может отделить одну
            диагональ квадрата от другой.
        </p>
        <div style="overflow-x:auto; margin-top:0.7rem;">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>$s = x+y$</th>
                        <th>Истинный XOR</th>
                        <th>Линейная модель $f=s-0.25$</th>
                        <th>ReLU-сеть $f=\operatorname{ReLU}(s)-2\operatorname{ReLU}(s-1)$</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>$0$</td>
                        <td>$0$</td>
                        <td>$-0.25 \to$ класс 0</td>
                        <td>$0 \to$ класс 0</td>
                    </tr>
                    <tr>
                        <td>$1$</td>
                        <td>$1$</td>
                        <td>$0.75 \to$ класс 1</td>
                        <td>$1 \to$ класс 1</td>
                    </tr>
                    <tr>
                        <td>$2$</td>
                        <td>$0$</td>
                        <td>$1.75 \to$ класс 1 (ошибка)</td>
                        <td>$0 \to$ класс 0</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p style="margin-top:0.7rem; margin-bottom:0;">
            Порог классификации равен $0.5$. Линейная модель ошибается на уровне $s=2$
            и даёт максимум $3/4 = 75\%$. ReLU-сеть с двумя скрытыми нейронами
            строит «палатку»: $f(0)=0$, $f(1)=1$, $f(2)=0$. Вдоль диагонали появляются
            две границы $s=0.5$ и $s=1.5$, которые выделяют полосу положительного класса.
        </p>
    </div>
    <!-- Интерактивная демонстрация: зачем нужна нелинейность -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Демонстрация: одна прямая против ReLU-границы</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Слева показан выход модели на плоскости $(x,y)$: розовая область — предсказанный
            класс 1, кремовая — класс 0. Справа — тот же выход вдоль диагонали $s=x+y$.
            Точки — четыре примера XOR, их цвет соответствует истинному классу. Переключите
            модель и сравните границу решения и число ошибок.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label for="select-activation-why-mode">Модель:</label>
                <select id="select-activation-why-mode">
                    <option value="linear">Без активации: f(x,y)=x+y−0.25</option>
                    <option value="relu" selected>ReLU-сеть: h₁=ReLU(x+y), h₂=ReLU(x+y−1)</option>
                </select>
            </div>
        </div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-activation-why-boundary" class="plot-container" style="min-height:380px; background:#ffffff;"></div>
            <div id="plot-activation-why-profile" class="plot-container" style="min-height:380px; background:#ffffff;"></div>
        </div>
        <div id="activation-why-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="card" style="margin-top:1rem; overflow-x:auto;">
        <h3>Сводный каталог функций активации</h3>
        <table class="data-table" style="margin-top:0.6rem;">
            <thead>
                <tr>
                    <th>Функция</th>
                    <th>Формула $\phi(x)$</th>
                    <th>Производная $\phi'(x)$</th>
                    <th>Область значений</th>
                    <th>Гладкость</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><b>Sigmoid</b></td>
                    <td>$\sigma(x) = \dfrac{1}{1 + e^{-x}}$</td>
                    <td>$\sigma(x)(1 - \sigma(x))$</td>
                    <td>$(0, 1)$</td>
                    <td>Дифференцируема всюду</td>
                </tr>
                <tr>
                    <td><b>Tanh</b></td>
                    <td>$\tanh(x) = \dfrac{e^x - e^{-x}}{e^x + e^{-x}}$</td>
                    <td>$1 - \tanh^2(x)$</td>
                    <td>$(-1, 1)$</td>
                    <td>Дифференцируема всюду</td>
                </tr>
                <tr>
                    <td><b>ReLU</b></td>
                    <td>$\max(0, x)$</td>
                    <td>$1$ ($x>0$), $0$ ($x<0$)</td>
                    <td>$[0, +\infty)$</td>
                    <td>Излом в $x = 0$</td>
                </tr>
                <tr>
                    <td><b>Leaky ReLU</b></td>
                    <td>$\max(\alpha x, x), \; 0<\alpha<1$</td>
                    <td>$1$ ($x>0$), $\alpha$ ($x<0$)</td>
                    <td>$\mathbb{R}$</td>
                    <td>Излом в $x = 0$</td>
                </tr>
                <tr>
                    <td><b>ELU</b></td>
                    <td>$x$ ($x\ge 0$), $\alpha(e^x-1)$ ($x<0$)</td>
                    <td>$1$ ($x\ge 0$), $\alpha e^x$ ($x<0$)</td>
                    <td>$(-\alpha, +\infty)$</td>
                    <td>$C^1$ при $\alpha = 1$</td>
                </tr>
                <tr>
                    <td><b>Softplus</b></td>
                    <td>$\ln(1 + e^x)$</td>
                    <td>$\dfrac{e^x}{1 + e^x} = \sigma(x)$</td>
                    <td>$(0, +\infty)$</td>
                    <td>Дифференцируема всюду</td>
                </tr>
                <tr>
                    <td><b>GELU</b></td>
                    <td>$x \Phi(x)$</td>
                    <td>$\Phi(x) + x \varphi(x)$</td>
                    <td>$\mathbb{R}$ (не монотонна)</td>
                    <td>Дифференцируема всюду</td>
                </tr>
            </tbody>
        </table>
    </div>
    <div class="callout callout-theory" style="margin-top:1rem;">
        <div class="callout-title">Тождество $\operatorname{softplus}'(x) \equiv \sigma(x)$ как инструмент самопроверки</div>
        По цепному правилу $\bigl(\ln(1 + e^x)\bigr)' = \dfrac{e^x}{1 + e^x} = \dfrac{1}{1 + e^{-x}} = \sigma(x)$. В лабораторных работах это не просто красивое равенство, а строгий юнит-тест: если численно продифференцированный <code>softplus</code> не совпадает с <code>sigmoid</code> с точностью порядка $10^{-10}$, значит в одной из функций допущена ошибка реализации.
    </div>
    <!-- Интерактивная лаборатория 4.8 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная лаборатория функций активации и их производных</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Сравните профиль функции активации $\phi(x)$ и её производной $\phi'(x)$. Обратите внимание на пик производной сигмоиды ($0.25$ при $x=0$) и скачок производной в нуле у ReLU/Leaky ReLU:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Функция активации:</label>
                <select id="select-act-type">
                    <option value="sigmoid" selected>Sigmoid: σ(x)</option>
                    <option value="tanh">Tanh: tanh(x)</option>
                    <option value="relu">ReLU: max(0, x)</option>
                    <option value="leaky_relu">Leaky ReLU: max(αx, x)</option>
                    <option value="elu">ELU: x / α(eˣ - 1)</option>
                    <option value="softplus">Softplus: ln(1 + eˣ)</option>
                    <option value="gelu">GELU: x Φ(x) (приближение tanh)</option>
                </select>
            </div>
            <div class="control-group" id="group-act-alpha" style="display:none;">
                <label>Параметр наклона $\alpha$: <span id="val-act-alpha" style="font-weight:700; color:var(--primary);">0.10</span></label>
                <input type="range" id="slider-act-alpha" min="0.01" max="1.0" step="0.01" value="0.10">
            </div>
            <div class="control-group">
                <label>Тестовая точка $x$: <span id="val-act-x" style="font-weight:700; color:var(--primary);">0.0</span></label>
                <input type="range" id="slider-act-x" min="-4.0" max="4.0" step="0.1" value="0.0">
            </div>
        </div>
        <div id="plot-activations-catalog" class="plot-container" style="min-height:420px; background:#ffffff; margin-top:1rem;"></div>
        <div id="activations-info-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 4.9 -->
<section id="sec-4-9" class="content-section">
    <h1 class="section-title">4.9 Насыщение и затухание градиента</h1>
    <p class="section-subtitle">Почему в глубоких сетях с сигмоидой сигнал ошибки исчезает экспоненциально по глубине $L$</p>
    <div class="tts-player" data-section="sec-4-9">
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
        <div class="callout-title">Накопительный эффект цепного правила в глубокой сети</div>
        Явление <b>насыщения</b> состоит в том, что при удалении аргумента от нуля производная $\sigma'(x)$ и $\tanh'(x)$ стремится к $0$. Проблема возникает не в одном слое, а мультипликативно: по цепному правилу градиент функции потерь по весам первого слоя содержит произведение производных всех $L$ последующих слоёв:
        $$\frac{\partial \mathcal{L}}{\partial x_0} \propto \prod_{l=1}^{L} \phi'(z_l)$$
        У сигмоиды $\max_x \sigma'(x) = \sigma'(0) = 0.25$. Даже в идеальном случае произведение $L$ множителей убывает как $(0.25)^L$: уже при $L = 10$ множитель не превышает $10^{-6}$, а при $|z_l| \ge 3$ ($\sigma'(3) \approx 0.045$) затухание достигает $0.045^{10} \approx 3.4 \cdot 10^{-14}$ — сигнал полностью тонет в округлении <code>float64</code>.
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Численная таблица насыщения сигмоиды $\sigma(x)$ и $\sigma'(x)$</h3>
        <table class="data-table" style="margin-top:0.6rem;">
            <thead>
                <tr>
                    <th>Аргумент $x$</th>
                    <th>$-3$</th>
                    <th>$-1$</th>
                    <th>$0$</th>
                    <th>$1$</th>
                    <th>$2$</th>
                    <th>$3$</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td><b>$\sigma(x)$</b></td>
                    <td>$0.047$</td>
                    <td>$0.269$</td>
                    <td>$0.500$</td>
                    <td>$0.731$</td>
                    <td>$0.881$</td>
                    <td>$0.953$</td>
                </tr>
                <tr>
                    <td><b>$\sigma'(x) = \sigma(1-\sigma)$</b></td>
                    <td>$0.045$</td>
                    <td>$0.197$</td>
                    <td><b>$0.250$ (макс.)</b></td>
                    <td>$0.197$</td>
                    <td>$0.105$</td>
                    <td>$0.045$</td>
                </tr>
            </tbody>
        </table>
    </div>
    <!-- Интерактивная лаборатория 4.9 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Симулятор затухания градиента через $L$ последовательных слоёв</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Задайте глубину цепочки $L$ и характерный вход слоя $z$, чтобы увидеть логарифмическое падение остаточного множителя градиента $\prod_{l=1}^L |\phi'(z)|$ для разных активаций и для архитектуры с остаточной связью ($\text{ResNet}$):
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Глубина сети $L$ (слоёв): <span id="val-vg-depth" style="font-weight:700; color:var(--primary);">16</span></label>
                <input type="range" id="slider-vg-depth" min="2" max="40" step="1" value="16">
            </div>
            <div class="control-group">
                <label>Типичный вход слоя $z$: <span id="val-vg-z" style="font-weight:700; color:var(--primary);">1.5</span></label>
                <input type="range" id="slider-vg-z" min="-3.0" max="3.0" step="0.1" value="1.5">
            </div>
            <div class="control-group" style="display:flex; align-items:center; padding-top:1.2rem;">
                <label style="display:inline-flex; align-items:center; gap:0.45rem; cursor:pointer;">
                    <input type="checkbox" id="cb-vg-residual"> Добавить остаточную связь $1 + \phi'(z)$
                </label>
            </div>
        </div>
        <div id="plot-vanishing-grad" class="plot-container" style="min-height:400px; background:#ffffff; margin-top:1rem;"></div>
        <div id="vg-analysis-box" class="callout callout-ml" style="margin-top:1rem;"></div>
    </div>
    <!-- 4.9 Поверхность затухания -->
    <div class="callout callout-theory" style="margin-top:1.5rem;">
        <div class="callout-title">Поверхность затухания: глубина $L$ и насыщение $z$</div>
        <p>
            Остаточный множитель градиента после $L$ слоёв равен
            $R(L,z)=\bigl|\phi'(z)\bigr|^L$. Для сигмоиды это
            $\bigl(\sigma'(z)\bigr)^L$, и обе переменные работают против нас:
            глубина умножает потери, а насыщение уменьшает множитель каждого слоя.
        </p>
        <p style="margin-bottom:0;">
            Чтобы экспоненциально малые числа были видны, на графике отложена величина
            $-\log_{10} R(L,z)=-L\log_{10}\sigma'(z)$ — <b>число потерянных десятичных порядков</b>.
            Чем выше поверхность, тем слабее сигнал, дошедший до ранних слоёв.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Сколько порядков теряет градиент: $\sigma'(z)^L$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Вращайте поверхность. При $z=0$ производная максимальна и равна $0.25$,
            но с ростом $L$ даже этот лучший случай теряет порядки; при $|z|\approx 3$
            поверхность поднимается гораздо быстрее.
        </p>
        <div id="plot-vanishing-surface" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="vanishing-surface-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 4.10 -->
<section id="sec-4-10" class="content-section">
    <h1 class="section-title">4.10 ML-приложение: выпуклость логистической функции потерь</h1>
    <p class="section-subtitle">Почему логистическая регрессия имеет единственный глобальный минимум, а многослойная нейросеть — нет</p>
    <div class="tts-player" data-section="sec-4-10">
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
        <div class="callout-title">Логистическая функция потерь (Log-Loss)</div>
        Для объекта с истинной меткой $t \in \{-1, +1\}$ и предсказанным линейным отступом (margin) $z = w^T x \in \mathbb{R}$ логистическая потеря записывается как:
        $$\mathcal{L}(z) = \ln\bigl(1 + e^{-t z}\bigr)$$
        При правильной уверенной классификации $t z \to +\infty$ потеря $\mathcal{L}(z) \to 0$; при ошибке ($t z < 0$) потеря растёт почти линейно как $|t z|$.
    </div>
    <div class="callout callout-proof" style="margin-top:1rem;">
        <div class="callout-title">Доказательство строгой выпуклости $\mathcal{L}(z)$ через вторую производную</div>
        Обозначим $u = -t z$. Тогда $L(u) = \ln(1 + e^u) = \operatorname{softplus}(u)$.
        <br><br>
        <b>Шаг 1. Первая производная:</b> из тождества пункта 4.8:
        $$L'(u) = \sigma(u) = \frac{1}{1 + e^{-u}}$$
        <b>Шаг 2. Вторая производная:</b> применяя правило дифференцирования сигмоиды (4.4):
        $$L''(u) = \sigma'(u) = \sigma(u)\bigl(1 - \sigma(u)\bigr)$$
        <b>Шаг 3. Оценка знака:</b> при любом конечном $u \in \mathbb{R}$ выполнено строгое неравенство $0 < \sigma(u) < 1$, откуда:
        $$L''(u) > 0 \quad \forall u \in \mathbb{R}$$
        Так как линейная замена $z \mapsto -t z$ сохраняет знак второй производной ($\mathcal{L}''(z) = t^2 L''(-tz) = L''(-tz) > 0$), функция $\mathcal{L}(z)$ <b>строго выпукла на всей числовой прямой</b>.
    </div>
    <div class="callout callout-ml" style="margin-top:1rem;">
        <div class="callout-title">Граница применимости выпуклой интуиции</div>
        Сумма выпуклых функций также выпукла, поэтому логистическая регрессия (линейная модель + Log-Loss + $L_2$-регуляризация) обладает единственным глобальным минимумом: любой градиентный спуск сойдётся к оптимальному решению. Однако в <b>многослойной нейронной сети</b> та же логистическая потеря берётся от нелинейной композиции параметров $z(w)$, из-за чего выпуклость по весам $w$ теряется и появляются седловые точки и локальные минимумы (Модуль 6).
    </div>
    <!-- Интерактивная лаборатория 4.10 -->
    <div class="interactive-card" id="loss-convexity-lab-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Сравнение ландшафтов: Log-Loss (выпуклая) vs MSE со Sigmoid (невыпуклая)</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Сравните поведение двух функций потерь по весу $w$: бинарной кросс-энтропии $\ln(1 + e^{-tz})$ и квадратичной ошибки $(\sigma(wx) - y)^2$. Передвигайте вес $w_0$, чтобы увидеть разницу в знаке второй производной $\mathcal{L}''(w_0)$ и затухание градиента у MSE на плато ошибки.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Сценарий:</label>
                <select id="select-loss-mode">
                    <option value="single" selected>Один объект: класс y = 1 (x &gt; 0)</option>
                    <option value="dataset">Мини-выборка (4 объекта обоих классов)</option>
                </select>
            </div>
            <div class="control-group">
                <label>Вес $w_0$: <span id="val-loss-w" style="font-weight:700; color:var(--primary);">-2.0</span></label>
                <input type="range" id="slider-loss-w" min="-4.0" max="4.0" step="0.1" value="-2.0">
            </div>
            <div class="control-group">
                <label>Масштаб признака $x$: <span id="val-loss-x" style="font-weight:700; color:var(--primary);">1.5</span></label>
                <input type="range" id="slider-loss-x" min="0.5" max="2.5" step="0.1" value="1.5">
            </div>
            <div class="control-group">
                <label>$L_2$-регуляризация $\lambda$: <span id="val-loss-reg" style="font-weight:700; color:var(--primary);">0.04</span></label>
                <input type="range" id="slider-loss-reg" min="0.00" max="0.25" step="0.01" value="0.04">
            </div>
        </div>
        <div id="plot-loss-convexity" class="plot-container" style="min-height:440px; background:#ffffff; margin-top:1rem;"></div>
        <div id="loss-info-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <!-- 4.10 Поверхности потерь по двум параметрам -->
    <div class="callout callout-theory" style="margin-top:1.5rem;">
        <div class="callout-title">Функция потерь как поверхность над $(w,b)$</div>
        <p>
            Если модель зависит от двух параметров, например логит $z_i=w x_i+b$,
            то средняя потеря по выборке становится функцией двух переменных
            $\mathcal{L}(w,b)$. Для логистической регрессии:
        </p>
        $$\mathcal{L}_{\log}(w,b)=\frac{1}{n}\sum_{i=1}^{n}
        \ln\!\left(1+e^{-t_i(w x_i+b)}\right)+\frac{\lambda}{2}(w^2+b^2).$$
        <p style="margin-bottom:0;">
            Для MSE с сигмоидой та же идея даёт
            $\mathcal{L}_{\mathrm{MSE}}(w,b)=\frac{1}{n}\sum_i\bigl(\sigma(w x_i+b)-y_i\bigr)^2$,
            но её поверхность уже не является чашей: в некоторых областях кривизна отрицательна,
            поэтому появляются седла и локальные ловушки.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Ландшафт потерь: выпуклая чаша против невыпуклого рельефа</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Обе поверхности построены по одной выборке и одним осям $(w,b)$.
            Слева Log-Loss образует выпуклую чашу с единственным минимумом; справа
            MSE со сигмоидой имеет участки отрицательной кривизны и несколько направлений спуска.
        </p>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-loss-surface-logistic" class="plot-container" style="min-height:430px; background:#ffffff;"></div>
            <div id="plot-loss-surface-mse" class="plot-container" style="min-height:430px; background:#ffffff;"></div>
        </div>
        <div id="loss-surface-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- sec-4-quiz: Контрольные вопросы Модуля 4 -->
<section id="sec-4-quiz" class="content-section">
    <h1 class="section-title">Контрольные вопросы Модуля 4</h1>
    <p class="section-subtitle">7 вопросов программы на глубокое понимание локального анализа (нажмите для проверки ответа)</p>
    <div class="tts-player" data-section="sec-4-quiz">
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
        <div class="accordion-group">
            <details class="quiz-item">
                <summary><b>Вопрос 1:</b> Почему из непрерывности функции в точке не следует её дифференцируемость там же, а из дифференцируемости следует непрерывность? Приведите пример.</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b>
                    1. Если $f$ дифференцируема в точке $a$, то $f(a+h) - f(a) = \frac{f(a+h)-f(a)}{h} \cdot h \to f'(a)\cdot 0 = 0$ при $h \to 0$, откуда $\lim_{h \to 0} f(a+h) = f(a)$, то есть $f$ непрерывна.<br>
                    2. Обратное неверно, так как левый и правый пределы разностных отношений могут не совпадать при непрерывной стыковке ветвей графика.<br>
                    <b>Пример:</b> $f(x) = |x|$ (или $\operatorname{ReLU}(x) = \max(0, x)$) непрерывна на всей прямой, но в $x = 0$ имеет излом: $f'_-(0) = -1 \ne +1 = f'_+(0)$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 2:</b> Функция имеет $f'(x_0) = 0$ и $f''(x_0) = 0$. Можно ли сделать вывод о наличии экстремума в $x_0$? Приведите два примера с разным ответом.</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Нет, при $f'(x_0) = 0$ и $f''(x_0) = 0$ критерий второго порядка неинформативен; необходимо проверять смену знака первой производной.<br>
                    • <b>Экстремум есть:</b> $f(x) = x^4$ в $x_0 = 0$: $f'(0)=0$, $f''(0)=0$, но $f'(x) = 4x^3$ меняет знак с $-$ на $+$ $\implies$ строгий минимум.<br>
                    • <b>Экстремума нет:</b> $f(x) = x^3$ в $x_0 = 0$: $f'(0)=0$, $f''(0)=0$, но $f'(x) = 3x^2 \ge 0$ по обе стороны от нуля $\implies$ точка перегиба.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 3:</b> Почему тождество $\operatorname{softplus}'(x) = \sigma(x)$ полезно не только теоретически, но и как инструмент отладки кода?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Оно связывает две разные функции из каталога активаций точным дифференциальным равенством. В библиотеке без символьных подсказок можно взять численную центральную производную от <code>softplus(x)</code> на широкой сетке и сравнить её с выходом <code>sigmoid(x)</code>: любое расхождение больше порядка $10^{-10}$ сразу сигнализирует о баге в реализации формул или численной защите от переполнения.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 4:</b> $\operatorname{ReLU}$ не дифференцируема в одной точке $x = 0$ из континуума точек области определения. Почему это не мешает градиентному спуску на практике?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Во-первых, вероятность точного попадания активации в $0.0$ при вычислениях с плавающей точкой на непрерывных данных близка к нулю. Во-вторых, в $x=0$ $\operatorname{ReLU}$ является выпуклой функцией с корректно определённым множеством субградиентов $[0, 1]$, поэтому выбор библиотекой конкретного значения $0$ или $1$ в этой точке полностью согласуется с субградиентным спуском.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 5:</b> Дайте геометрическое объяснение, почему выпуклая функция не может иметь локального минимума, не являющегося глобальным.</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Пусть $x_0$ — точка локального минимума, а в некоторой далёкой точке $x_1$ значение ещё меньше: $f(x_1) < f(x_0)$. Проведём хорду от $(x_0, f(x_0))$ к $(x_1, f(x_1))$. По определению выпуклости график функции лежит не выше этой хорды. Значит, на сколь угодно малом расстоянии от $x_0$ в сторону $x_1$ значения функции будут строго меньше $f(x_0)$, что противоречит тому, что $x_0$ — локальный минимум.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 6:</b> Как связаны знак $tz$ (правильность классификации по отступу) и величина $\mathcal{L}(z) = \ln(1 + e^{-tz})$? Что происходит при $tz \to +\infty$ и $tz \to -\infty$?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Произведение $tz$ — это <b>отступ (margin)</b>: при $tz > 0$ модель предсказывает правильный знак класса, при $tz < 0$ — ошибается.<br>
                    • При $tz \to +\infty$: $e^{-tz} \to 0 \implies \mathcal{L}(z) \to 0$ (нулевой штраф за уверенное верное предсказание).<br>
                    • При $tz \to -\infty$: $e^{-tz}$ доминирует над единицей, $\mathcal{L}(z) \approx \ln(e^{-tz}) = -tz = |tz|$ — штраф растёт линейно, обеспечивая стабильный ненулевой градиент для исправления ошибки.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 7:</b> Почему затухание градиента формулируется как утверждение о произведении многих чисел меньше единицы, а не о свойстве одного слоя?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> В одном слое производная сигмоиды $\sigma'(0) = 0.25$ вполне ощутима и сама по себе не обнуляет шаг обучения. Проблема порождается цепным правилом: градиент до ранних слоёв глубокой сети проходит через произведение $L$ сомножителей $\prod_{l=1}^L \phi'(z_l)$. При $L = 20..50$ перемножение чисел меньше $0.25$ даёт экспоненциальное убывание $(0.25)^L \to 0$, которое невозможно компенсировать локально в одном слое без изменения самой активации или архитектуры (например, остаточных связей ResNet).
                </div>
            </details>
        </div>
    </div>
</section>

<!-- sec-4-seminar: Семинар 4 -->
<section id="sec-4-seminar" class="content-section">
    <h1 class="section-title">Семинар 4. Дифференцирование и исследование функций вручную</h1>
    <p class="section-subtitle">Опорные задачи A–C, 7 фронтальных задач и интерактивный калькулятор всех 20 индивидуальных вариантов</p>
    <div class="tts-player" data-section="sec-4-seminar">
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
        <div class="callout-title">Методические указания к Семинару 4</div>
        Все вычисления выполняются <b>вручную</b> на функциях одной переменной: проверка условий экстремума через $f'$ и $f''$, нахождение точек перегиба, явный подсчёт производных активаций и оценка экспоненциального ослабления градиента в многослойной цепочке.
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Опорные задачи с подробным разбором</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача A (у доски полностью):</b> Продифференцировать $\sigma(x) = \frac{1}{1 + e^{-x}}$ по цепному правилу, вычислить $\sigma(0), \sigma'(0), \sigma(2), \sigma'(2)$</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b> $\sigma'(x) = \frac{e^{-x}}{(1 + e^{-x})^2} = \sigma(x)(1 - \sigma(x))$.<br>
                    • В $x = 0$: $\sigma(0) = 0.5$, $\sigma'(0) = 0.5 \cdot 0.5 = 0.25$.<br>
                    • В $x = 2$: $\sigma(2) = \frac{1}{1 + e^{-2}} \approx 0.8808$, $\sigma'(2) \approx 0.8808 \cdot 0.1192 \approx 0.1050$ (падение более чем в 2.3 раза относительно нуля).
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача B:</b> Исследовать на монотонность, экстремумы и выпуклость функцию $f(x) = \frac{x^3}{3} - x^2 - 3x$</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b><br>
                    1. $f'(x) = x^2 - 2x - 3 = (x - 3)(x + 1) = 0 \implies$ критические точки $x_1 = -1, \; x_2 = 3$.<br>
                    2. Знак $f'(x)$: на $(-\infty, -1)$ положителен, на $(-1, 3)$ отрицателен, на $(3, +\infty)$ положителен. Следовательно, $x = -1$ — локальный максимум, $x = 3$ — локальный минимум.<br>
                    3. $f''(x) = 2x - 2 = 0 \implies x = 1$ (точка перегиба, ровно посередине между $-1$ и $3$). При $x < 1$ функция вогнута ($f'' < 0$), при $x > 1$ — выпукла ($f'' > 0$).
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача C:</b> Показать строгую выпуклость $\operatorname{softplus}(x) = \ln(1 + e^x)$ на всей прямой</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b> $\operatorname{softplus}'(x) = \frac{e^x}{1 + e^x} = \sigma(x)$. Вторая производная: $\operatorname{softplus}''(x) = \sigma'(x) = \sigma(x)(1 - \sigma(x))$. Поскольку $\sigma(x) \in (0, 1)$ для любого $x \in \mathbb{R}$, $\operatorname{softplus}''(x) > 0$ всюду $\implies$ строгая выпуклость доказана.
                </div>
            </details>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Фронтальные задачи (для самостоятельной проверки)</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача 1:</b> Вычислить $\tanh'(x)$ через $\tanh(x) = 2\sigma(2x) - 1$</summary>
                <div class="quiz-answer">$\tanh'(x) = 2 \cdot 2\sigma'(2x) = 4\sigma(2x)(1 - \sigma(2x)) = 1 - (2\sigma(2x) - 1)^2 = 1 - \tanh^2(x)$.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 2:</b> Leaky ReLU ($\alpha = 0.1$) в точках $x = -2, -0.5, 0.5, 2$ vs ReLU</summary>
                <div class="quiz-answer">В $x = -2, -0.5$: значения $-0.2, -0.05$, производная равна $0.1$ (у ReLU: $0$). В $x = 0.5, 2$: значения $0.5, 2$, производная $1$ (совпадает с ReLU).</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 3:</b> Экстремумы и точки перегиба $f(x) = x^4 - 4x^2$</summary>
                <div class="quiz-answer">$f'(x) = 4x(x^2 - 2) = 0 \implies x = 0, \pm\sqrt{2}$. $f''(x) = 12x^2 - 8$: $f''(0) = -8 < 0$ (максимум), $f''(\pm\sqrt{2}) = 16 > 0$ (минимумы). Перегибы: $f''(x) = 0 \implies x = \pm\sqrt{2/3}$.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 4:</b> Неравенство Йенсена $e^{tx_1 + (1-t)x_2} \le t e^{x_1} + (1-t)e^{x_2}$</summary>
                <div class="quiz-answer">Для $f(x) = e^x$ вторая производная $f''(x) = e^x > 0$ на всей прямой $\implies e^x$ строго выпукла, следовательно неравенство Йенсена выполнено для всех $x_1, x_2 \in \mathbb{R}$ и $t \in [0, 1]$.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 5:</b> Три шага градиентного спуска для $L(w) = (w - 2)^2$, $\eta = 0.1$, $w_0 = 0$</summary>
                <div class="quiz-answer">$L'(w) = 2(w-2)$. $w_1 = 0 - 0.1(-4) = 0.4$; $w_2 = 0.4 - 0.1(-3.2) = 0.72$; $w_3 = 0.72 - 0.1(-2.56) = 0.976$ (расстояние до $w^*=2$ на каждом шаге умножается на $0.8$).</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 6:</b> Показать на $f(x) = x^3$, что $f'(0) = 0$ недостаточно для экстремума</summary>
                <div class="quiz-answer">$f'(x) = 3x^2$. При $x < 0$ $f'(x) > 0$, при $x > 0$ $f'(x) > 0$ — знак не меняется, функция возрастает на всей прямой.</div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 7:</b> Ослабление градиента через 5 слоёв с $\sigma$ при входе $z = 2$</summary>
                <div class="quiz-answer">Из таблицы: $\sigma'(2) \approx 0.105$. Через 5 слоёв множитель равен $(0.105)^5 \approx 1.28 \cdot 10^{-5}$ — ослабление почти в $78\,000$ раз.</div>
            </details>
        </div>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР ВАРИАНТОВ СЕМИНАРА 4 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный калькулятор индивидуальных вариантов Семинара 4 (20 вариантов)</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите номер варианта (1..20). Система выполнит полный разбор кубической функции $f(x) = \frac{x^3}{3} + bx^2 + cx$, вычислит значения и односторонние производные активации варианта и оценит затухание градиента через 8 слоёв:
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Номер варианта (студента):</label>
                <select id="select-seminar4-variant" style="font-weight:700; font-size:1.05rem;">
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
            <div class="card">
                <h4>Пункт 1: Исследование кубической функции $f(x)$</h4>
                <div id="sem4-t1-content" style="margin-top:0.6rem;"></div>
            </div>
            <div class="card">
                <h4>Пункт 2: Активация и производные в 3 точках</h4>
                <div id="sem4-t2-content" style="margin-top:0.6rem;"></div>
            </div>
        </div>
        <div class="card" style="margin-top:1rem;">
            <h4>Пункт 3: Ослабление градиента через 8 последовательных слоёв</h4>
            <div id="sem4-t3-content" style="margin-top:0.6rem;"></div>
        </div>
    </div>
</section>

<!-- sec-4-lab: Лабораторная работа 4 -->
<section id="sec-4-lab" class="content-section">
    <h1 class="section-title">Лабораторная работа 4. Библиотека активаций и эффект затухания градиента</h1>
    <p class="section-subtitle">Продолжительность: 4 ак. часа. Численно устойчивые активации, верификация центральными разностями и глубокие цепочки до $L = 64$</p>
    <div class="tts-player" data-section="sec-4-lab">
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
            <b>Цель работы:</b> реализовать собственную библиотеку функций активации и их аналитических производных, верифицировать производные конечными разностями (с исследованием баланса ошибки метода и округления), подтвердить тождество $\operatorname{softplus}'(x) \equiv \sigma(x)$ и воспроизвести затухание градиента в глубокой сети из $L$ слоёв $x_{k+1} = \phi(W_k x_k)$.
        </p>
        <div class="grid-3" style="margin-top:1rem;">
            <div class="metric-box">
                <div class="metric-label">Этап 1–2: Численная защита &amp; Разности</div>
                <div class="metric-val" style="font-size:1.0rem;">$\dfrac{\phi(x+h) - \phi(x-h)}{2h}$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Устойчивый расчёт $\sigma(x)$ и $\ln(1+e^x)$ без <code>NaN</code>; поиск оптимального шага $h \approx 10^{-5}$.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Этап 3: Встроенный тест тождества</div>
                <div class="metric-val" style="font-size:1.0rem;">$\|\operatorname{softplus}' - \sigma\|_\infty < 10^{-10}$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Перекрёстная проверка корректности обеих функций на всей проверочной сетке.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Этап 4–5: Глубокая цепь слоёв</div>
                <div class="metric-val" style="font-size:1.0rem;">$x_{k+1} = \phi(W_k x_k), \; L \le 64$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Ручное произведение якобианов по цепному правилу и сравнение с ReLU / ResNet.</p>
            </div>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Ключевые требования к реализации на Python / NumPy</h3>
        <ol style="margin-left:1.4rem; display:flex; flex-direction:column; gap:0.45rem;">
            <li><b>Устойчивая сигмоида и softplus:</b> ветвление по знаку $x \ge 0$ (<code>np.where</code>), чтобы избежать <code>overflow</code> в <code>np.exp</code> при больших $|x|$.</li>
            <li><b>График верификации:</b> зависимость $\max_x |\phi'(x) - \phi'_{\text{num}}(x, h)|$ от $h \in \{10^{-2}, 10^{-4}, 10^{-6}, 10^{-8}, 10^{-10}\}$ в log-log шкале.</li>
            <li><b>График затухания:</b> норма градиента по входу первого слоя $\|\nabla_{x_0} y\|_2$ на глубинах $L \in \{1, 2, 4, 8, 16, 32, 64\}$ для активации вашего варианта и для ReLU на одних осях.</li>
        </ol>
    </div>
    <!-- ИНТЕРАКТИВНЫЙ СИМУЛЯТОР ЛАБОРАТОРНОЙ 4 -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный симулятор Лабораторной работы 4 (20 индивидуальных вариантов)</h3>
        </div>
        <div class="controls-grid" style="align-items:flex-end;">
            <div class="control-group">
                <label>Вариант студента (1..20):</label>
                <select id="lab4-student-id" style="font-weight:700; font-size:1.05rem;">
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
                <button class="btn btn-primary" id="btn-run-lab4">Запустить численный эксперимент</button>
            </div>
        </div>
        <div id="lab4-variant-header" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-lab4-finitediff" class="plot-container"></div>
            <div id="plot-lab4-gradient-flow" class="plot-container"></div>
        </div>
        <div id="lab4-conclusion-box" class="callout callout-ml" style="margin-top:1.5rem;"></div>
    </div>
</section>

`);
