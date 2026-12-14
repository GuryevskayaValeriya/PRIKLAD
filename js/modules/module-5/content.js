document.querySelector('.main-wrapper').insertAdjacentHTML('beforeend', String.raw`
<!-- ================= МОДУЛЬ 5 ================= -->
<!-- 5. Введение -->
<section id="sec-5-intro" class="content-section">
    <h1 class="section-title">Прикладные методы алгебры и анализа</h1>
    <p class="section-subtitle">Модуль 5. Градиент, Гессе, условный экстремум</p>
    <div class="tts-player" data-section="sec-5-intro">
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
        Модуль 4 построил локальный анализ функции одной переменной: предел, производную,
        касательную, выпуклость и критерии экстремума. Модуль 5 переносит этот аппарат
        на функции многих переменных. Появляются два новых объекта: <b>градиент</b>
        $\nabla f \in \mathbb{R}^d$, который указывает направление наибыстрейшего роста,
        и <b>матрица Гессе</b> $H = \nabla^2 f \in \mathbb{R}^{d \times d}$, которая
        описывает кривизну поверхности вдоль каждого направления.
    </div>
    <div class="interactive-card">
        <h3>Карта Модуля 5: анализ функций многих переменных</h3>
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
                    <td><b>Лекция 5</b></td>
                    <td>2 ч.</td>
                    <td>Темы 5.1–5.9: частные производные и полный дифференциал, градиент и производная по направлению, матрица Гессе и формула Тейлора, классификация стационарных точек, градиентный спуск и обусловленность, множители Лагранжа, SVM и квадратичная аппроксимация ландшафта потерь</td>
                    <td>Геометрия поверхностей, линии уровня, собственные значения Гессе</td>
                </tr>
                <tr>
                    <td><b>Семинар 5</b></td>
                    <td>2 ч.</td>
                    <td>Опорные задачи A–C, 7 фронтальных задач, 20 вариантов квадратичных функций и задач на условный экстремум на окружности</td>
                    <td>Ручное вычисление градиентов, гессианов и множителей Лагранжа</td>
                </tr>
                <tr>
                    <td><b>Лабораторная 5</b></td>
                    <td>4 ч.</td>
                    <td>Градиентный спуск и метод Ньютона на квадратичных функциях с разным числом обусловленности, визуализация траекторий и проверка теоретических оценок скорости сходимости</td>
                    <td>Python, NumPy, линии уровня, log-графики ошибки</td>
                </tr>
            </tbody>
        </table>
    </div>
</section>

<!-- 5.1 -->
<section id="sec-5-1" class="content-section">
    <h1 class="section-title">5.1 Задача: обучение как минимизация функции многих параметров</h1>
    <p class="section-subtitle">Почему одного «влево-вправо» недостаточно, когда параметров миллиарды</p>
    <div class="tts-player" data-section="sec-5-1">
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
        Обучение почти любой модели — это минимизация функции потерь
        $\mathcal{L}(w)$ по вектору параметров $w \in \mathbb{R}^d$, где $d$ может
        достигать миллиардов. Аппарат Модуля 4 работал для функции одной переменной.
        Здесь та же программа выполняется для функции многих переменных, но появляется
        принципиальная трудность: «направление убывания» — это уже не выбор между
        «влево» и «вправо», а выбор из континуума направлений.
    </p>
    <div class="callout callout-theory">
        <div class="callout-title">Что нужно от локального анализа в $\mathbb{R}^d$</div>
        <ul style="margin-left:1.4rem; margin-top:0.4rem; display:flex; flex-direction:column; gap:0.35rem;">
            <li><b>Градиент $\nabla \mathcal{L}(w)$</b> — вектор, который сразу указывает направление наибыстрейшего локального роста, а значит, $-\nabla \mathcal{L}(w)$ задаёт направление спуска.</li>
            <li><b>Матрица Гессе $H(w) = \nabla^2 \mathcal{L}(w)$</b> — многомерный аналог второй производной. Она отвечает на вопрос, является ли текущая точка минимумом, максимумом или седлом и насколько вытянута «яма».</li>
            <li><b>Шаг градиентного спуска</b> $w_{t+1} = w_t - \eta \nabla \mathcal{L}(w_t)$ — простейший алгоритм, который использует только первую информацию.</li>
        </ul>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Ландшафт потерь над двумя параметрами</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Квадратичная функция $\mathcal{L}(w) = \frac{1}{2}w^{T}Aw - b^{T}w$
            с $A = \begin{pmatrix}5&2\\2&2\end{pmatrix}$, $b = (1,-2)$.
            Вращайте поверхность: это типичный «овраг» с единственным минимумом
            $w^{*} = (1,-2)$. Именно такие поверхности мы будем исследовать градиентом
            и матрицей Гессе.
        </p>
        <div id="plot-module5-landscape" class="plot-container" style="min-height:470px; background:#ffffff;"></div>
    </div>
    <div class="callout callout-ml" style="margin-top:1rem;">
        <div class="callout-title">Где это встречается в ML</div>
        Функция потерь глубокой сети зависит от миллионов и миллиардов весов.
        Аналитически найти её минимум невозможно, поэтому обучение всегда итеративно:
        вычислить градиент на батче, сделать шаг, повторить. Вопросы «насколько большой
        шаг допустим», «почему обучение зигзагует» и «не попали ли мы в седло» — это
        в точности вопросы про градиент и Гессе.
    </div>
</section>

<!-- 5.2 -->
<section id="sec-5-2" class="content-section">
    <h1 class="section-title">5.2 Частные производные и полный дифференциал</h1>
    <p class="section-subtitle">Сечения поверхности, линейное приближение и разница между «по осям» и «во всех направлениях»</p>
    <div class="tts-player" data-section="sec-5-2">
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
        <div class="callout-title">Определение частной производной</div>
        <p>
            Частной производной функции $f:\mathbb{R}^n \to \mathbb{R}$
            по $x_i$ в точке $x$ называется производная функции одной переменной, полученной
            фиксированием всех координат, кроме $i$-й:
        </p>
        $$\frac{\partial f}{\partial x_i}(x)
          = \lim_{h\to 0}\frac{f(x_1,\ldots,x_i+h,\ldots,x_n)-f(x)}{h}.$$
        <p style="margin-top:0.6rem;">
            Вычисляется по обычным правилам дифференцирования Модуля 4, где все переменные,
            кроме $x_i$, считаются константами.
        </p>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Полный дифференциал</div>
        Функция $f$ дифференцируема в точке $x$, если существует линейная функция
        $L(h) = \sum_i a_i h_i$ такая, что
        $$f(x+h) = f(x) + L(h) + o(\|h\|), \qquad \|h\| \to 0.$$
        Величина $L(h)$ называется <b>полным дифференциалом</b>, а коэффициенты
        $a_i$ совпадают с частными производными $\partial f/\partial x_i$.
        Существования всех частных производных само по себе недостаточно: функция может
        быть разрывной вдоль некоторых направлений. Достаточное условие для функций курса —
        непрерывность частных производных в окрестности точки.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: частные производные и полный дифференциал</div>
        <p>
            Для $f(x,y)=x^2y+3xy^2-2x+y$ в точке $(1,2)$:
        </p>
        $$f_x = 2xy+3y^2-2, \qquad f_y = x^2+6xy+1.$$
        <p>
            Подставляем $x=1$, $y=2$:
            $f_x(1,2)=2\cdot1\cdot2+3\cdot4-2=14$,
            $f_y(1,2)=1+12+1=14$. Значение функции $f(1,2)=14$.
        </p>
        <p>
            Полный дифференциал в этой точке:
            $df = 14\,dx+14\,dy$.
            При $dx=0.1$, $dy=-0.05$ линейная оценка приращения равна
            $14\cdot0.1+14\cdot(-0.05)=0.7$.
            Точное значение $f(1.1,\,1.95)=14.65775$, то есть
            $\Delta f=0.65775$: разница $0.04225$ — это вклад квадратичных членов,
            которые линейная часть не учитывает.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Частные производные как сечения поверхности</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Точка $(x_0,y_0)$ задаёт два сечения: коричневая кривая — зависимость от $x$
            при фиксированном $y=y_0$, зелёная — зависимость от $y$ при fixed $x=x_0$.
            Наклоны этих кривых в точке и есть $f_x(x_0,y_0)$ и $f_y(x_0,y_0)$.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Точка $x_0$: <span id="val-partial-x" style="font-weight:700; color:var(--primary);">0.8</span></label>
                <input type="range" id="slider-partial-x" min="-1.7" max="1.7" step="0.1" value="0.8">
            </div>
            <div class="control-group">
                <label>Точка $y_0$: <span id="val-partial-y" style="font-weight:700; color:var(--primary);">-0.6</span></label>
                <input type="range" id="slider-partial-y" min="-1.7" max="1.7" step="0.1" value="-0.6">
            </div>
        </div>
        <div id="plot-partial-surface" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="partial-surface-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5.3 -->
<section id="sec-5-3" class="content-section">
    <h1 class="section-title">5.3 Градиент и направление наибыстрейшего роста</h1>
    <p class="section-subtitle">Производная по направлению, неравенство Коши–Буняковского и геометрия линий уровня</p>
    <div class="tts-player" data-section="sec-5-3">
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
        <div class="callout-title">Определение градиента</div>
        <p>
            Градиентом дифференцируемой функции $f:\mathbb{R}^n\to\mathbb{R}$
            в точке $x$ называется вектор частных производных
        </p>
        $$\nabla f(x) = \left(\frac{\partial f}{\partial x_1},\ldots,\frac{\partial f}{\partial x_n}\right)^{T}.$$
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Градиент и полный дифференциал</div>
        <p>
            Полный дифференциал переписывается через градиент как
            $L(h) = \nabla f(x)^{T}h$ — скалярное произведение. Это не совпадение обозначений:
            линейная часть приращения всегда представима скалярным произведением с некоторым
            вектором (теорема Рисса), а градиент — координатная запись этого вектора.
        </p>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о направлении наибыстрейшего роста</div>
        Для единичного вектора $u$ производная по направлению равна
        $D_u f(x) = \nabla f(x)^{T}u$. Она максимальна, когда $u$ сонаправлен
        с $\nabla f(x)$, и максимальное значение равно $\|\nabla f(x)\|_2$.
        Доказательство мгновенно следует из неравенства Коши–Буняковского:
        $$\nabla f(x)^{T}u \le \|\nabla f(x)\|\,\|u\| = \|\nabla f(x)\|,$$
        с равенством тогда и только тогда, когда $u$ и $\nabla f$ коллинеарны и сонаправлены.
        Поэтому $-\nabla f(x)$ — направление наибыстрейшего локального убывания.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: градиент и производная по направлению</div>
        <p>
            Для $f(x,y)=x^2+xy+y^2$ в точке $(1,1)$:
        </p>
        $$\nabla f = (2x+y,\; x+2y), \qquad \nabla f(1,1)=(3,3).$$
        <p>
            Норма $\|\nabla f(1,1)\|_2=3\sqrt{2}\approx4.243$ — это максимальная
            производная по направлению; она достигается при
            $u=\frac{1}{\sqrt{2}}(1,1)$ (угол $45^\circ$).
        </p>
        <p>
            Возьмём $u=(\cos30^\circ,\sin30^\circ)\approx(0.866,0.5)$:
        </p>
        $$D_u f(1,1)=\nabla f^{T}u
          =3\cdot0.866+3\cdot0.5\approx4.098.$$
        <p>
            Это меньше $4.243$, как и должно быть. Для перпендикулярного направления
            $u_\perp=\frac{1}{\sqrt{2}}(-1,1)$ получаем
            $D_{u_\perp}f=(-3+3)/\sqrt{2}=0$: вдоль линии уровня функция не меняется.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Компас градиента: куда убывает функция быстрее всего</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Меняйте точку и угол $\theta$ единичного направления $u$.
            Тёмная стрелка — градиент $\nabla f$, зелёная — выбранное направление $u$.
            Справа внизу видно, как $D_u f = \nabla f^{T}u$ достигает максимума,
            когда $u$ совпадает с градиентом. Линии уровня всегда перпендикулярны градиенту.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Точка $x_0$: <span id="val-graddir-x" style="font-weight:700; color:var(--primary);">0.9</span></label>
                <input type="range" id="slider-graddir-x" min="-1.6" max="1.6" step="0.1" value="0.9">
            </div>
            <div class="control-group">
                <label>Точка $y_0$: <span id="val-graddir-y" style="font-weight:700; color:var(--primary);">0.7</span></label>
                <input type="range" id="slider-graddir-y" min="-1.6" max="1.6" step="0.1" value="0.7">
            </div>
            <div class="control-group">
                <label>Угол $u$: <span id="val-graddir-angle" style="font-weight:700; color:var(--primary);">45°</span></label>
                <input type="range" id="slider-graddir-angle" min="0" max="360" step="1" value="45">
            </div>
        </div>
        <div id="plot-gradient-direction" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="gradient-direction-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение линии уровня</div>
        <p>
            Множество $\{x: f(x)=c\}$ называется линией уровня.
        </p>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Градиент ортогонален линии уровня</div>
        <p>
            Вдоль любой кривой $\gamma(t)$ на линии уровня $f(\gamma(t))\equiv c$, поэтому
            по цепному правилу $\nabla f(\gamma(t))^{T}\gamma'(t)=0$: градиент ортогонален
            линии уровня. На «круглых» линиях уровня спуск идёт прямо к минимуму, а на
            вытянутых эллипсах направление, перпендикулярное линии уровня, почти никогда
            не смотрит в центр — отсюда зигзаги, которые мы измерим в 5.6.
        </p>
    </div>
</section>

<!-- 5.4 -->
<section id="sec-5-4" class="content-section">
    <h1 class="section-title">5.4 Матрица Гессе и формула Тейлора второго порядка</h1>
    <p class="section-subtitle">Кривизна поверхности, смешанные производные и квадратичная модель</p>
    <div class="tts-player" data-section="sec-5-4">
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
        <div class="callout-title">Определение матрицы Гессе</div>
        <p>
            Матрицей Гессе функции $f$, дважды дифференцируемой в точке $x$,
            называется матрица вторых частных производных
        </p>
        $$H_{ij} = \frac{\partial^2 f}{\partial x_i \partial x_j}(x).$$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема Шварца о смешанных производных</div>
        <p>
            Если смешанные производные
            $\partial^2 f/\partial x_i\partial x_j$ и $\partial^2 f/\partial x_j\partial x_i$
            непрерывны в окрестности точки, они равны.
        </p>
        <p>
            Поэтому для всех функций курса матрица
            Гессе симметрична, и к ней применим спектральный аппарат Модуля 3: собственные
            значения вещественны, собственные векторы ортогональны, знакоопределённость
            проверяется по знакам собственных значений.
        </p>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Формула Тейлора второго порядка</div>
        При достаточной гладкости $f$ вблизи точки $x_0$:
        $$f(x_0+h) = f(x_0) + \nabla f(x_0)^{T}h
          + \frac{1}{2}h^{T}H(x_0)h + o(\|h\|^2).$$
        Это прямое многомерное обобщение одномерной формулы
        $f(x_0+h)\approx f(x_0)+f'(x_0)h+\frac{1}{2}f''(x_0)h^2$.
        Линейный член задаётся градиентом, квадратичный — квадратичной формой от
        матрицы Гессе. Вся локальная геометрия поверхности читается из тройки
        $(f(x_0), \nabla f(x_0), H(x_0))$.
    </div>
    <div class="callout callout-ml" style="margin-top:1rem;">
        <div class="callout-title">Матрица Якоби</div>
        Для векторнозначной функции $F:\mathbb{R}^n\to\mathbb{R}^m$ матрица Якоби
        имеет элементы $J_{ij}=\partial F_i/\partial x_j$ и размер $m\times n$.
        Для скалярной функции ($m=1$) матрица Якоби — это градиент, записанный строкой.
        Она станет основным объектом Модуля 6 при формулировке цепного правила в матричной форме.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: Гессе и формула Тейлора</div>
        <p>
            Для $f(x,y)=x^2+2xy+3y^2-4x-6y$:
        </p>
        $$\nabla f=(2x+2y-4,\;2x+6y-6), \qquad
          H=\begin{pmatrix}2&2\\2&6\end{pmatrix}.$$
        <p>
            Градиент обращается в нуль в точке $(1.5,0.5)$:
            $2\cdot1.5+2\cdot0.5-4=0$ и $2\cdot1.5+6\cdot0.5-6=0$.
            Собственные значения $H$:
            $\lambda_{1,2}=4\pm2\sqrt{2}\approx6.83,\;1.17$ — оба положительны,
            поэтому $H\succ0$, и точка является строгим минимумом
            (для квадратичной функции — глобальным).
        </p>
        <p>
            Формула Тейлора в точке $(1.5,0.5)$:
        </p>
        $$f(1.5+h,\,0.5+k)=-4.5+h^2+2hk+3k^2+o(h^2+k^2).$$
        <p>
            Для квадратичной функции остаток нулевой. Проверка:
            при $h=0.1$, $k=-0.02$ приращение равно
            $0.01+2\cdot0.1\cdot(-0.02)+3\cdot0.0004=0.0072$;
            прямое вычисление даёт
            $f(1.6,\,0.48)=-4.4928$, то есть то же приращение $0.0072$.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Локальная квадратичная модель поверхности</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Золотистая поверхность — квадратичная модель Тейлора в точке $(x_0,y_0)$,
            построенная по $f$, $\nabla f$ и $H$. Вблизи точки она почти сливается
            с исходной поверхностью, а вдали расходится с ней — именно поэтому
            локальный анализ работает только в малой окрестности.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Точка $x_0$: <span id="val-taylor-x" style="font-weight:700; color:var(--primary);">0.7</span></label>
                <input type="range" id="slider-taylor-x" min="-1.6" max="1.6" step="0.1" value="0.7">
            </div>
            <div class="control-group">
                <label>Точка $y_0$: <span id="val-taylor-y" style="font-weight:700; color:var(--primary);">-0.5</span></label>
                <input type="range" id="slider-taylor-y" min="-1.6" max="1.6" step="0.1" value="-0.5">
            </div>
        </div>
        <div id="plot-taylor-quadratic" class="plot-container" style="min-height:510px; background:#ffffff; margin-top:1rem;"></div>
        <div id="taylor-quadratic-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5.5 -->
<section id="sec-5-5" class="content-section">
    <h1 class="section-title">5.5 Классификация стационарных точек</h1>
    <p class="section-subtitle">Минимум, максимум, седло и вырожденный случай через знаки собственных значений Гессе</p>
    <div class="tts-player" data-section="sec-5-5">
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
        <div class="callout-title">Определение стационарной точки</div>
        <p>
            Точка $x_0$ называется стационарной, если
            $\nabla f(x_0)=0$.
        </p>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Необходимое условие экстремума (теорема Ферма)</div>
        <p>
            Если $x_0$ — точка локального экстремума дифференцируемой функции,
            то она стационарна.
        </p>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Достаточное условие второго порядка</div>
        Пусть $x_0$ стационарна. Тогда:
        <ul style="margin-left:1.4rem; margin-top:0.4rem; display:flex; flex-direction:column; gap:0.3rem;">
            <li>если $H(x_0)\succ 0$ (все собственные значения положительны) — <b>строгий локальный минимум</b>;</li>
            <li>если $H(x_0)\prec 0$ (все собственные значения отрицательны) — <b>строгий локальный максимум</b>;</li>
            <li>если $H(x_0)$ знаконеопределена (есть и положительные, и отрицательные $\lambda$) — <b>седловая точка</b>;</li>
            <li>если $H(x_0)$ полуопределена и есть нулевые $\lambda$ — тест неинформативен вдоль соответствующих направлений.</li>
        </ul>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: классификация точки по матрице Гессе</div>
        <p>
            Для
            $f(x,y)=\frac{1}{2}(5x^2+4xy+2y^2)-x+2y$
            матрица Гессе постоянна:
            $H = A = \begin{pmatrix}5&2\\2&2\end{pmatrix}$.
            Её собственные значения равны $6$ и $1$, оба положительны.
            Стационарная точка $w^{*}=A^{-1}b=(1,-2)$ — строгий глобальный минимум.
        </p>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: седловая точка по знакам собственных значений</div>
        <p>
            Для $f(x,y)=x^2+4xy+y^2$ матрица Гессе постоянна:
        </p>
        $$H=\begin{pmatrix}2&4\\4&2\end{pmatrix}, \qquad
          \operatorname{tr}H=4,\quad \det H=4-16=-12.$$
        <p>
            Собственные значения находим из характеристического уравнения:
        </p>
        $$\lambda_{1,2}=\frac{4\pm\sqrt{16+48}}{2}=\frac{4\pm8}{2},$$
        <p>
            то есть $\lambda_1=6$, $\lambda_2=-2$. Знаки разные:
            $H$ знаконеопределена, точка $(0,0)$ — <b>седло</b>.
        </p>
        <p>
            Это видно и напрямую: вдоль направления $(1,1)$ имеем
            $f(t,t)=t^2+4t^2+t^2=6t^2>0$ при $t\ne0$,
            а вдоль $(1,-1)$ — $f(t,-t)=t^2-4t^2+t^2=-2t^2<0$.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Зоопарк Гессе: чаша, купол, седло и вырожденный случай</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Переключайте поверхность и сравнивайте знаки собственных значений.
            Зелёная ось — направление роста, красная — убывания, серая — нулевая кривизна.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Тип стационарной точки:</label>
                <select id="select-stationary-case">
                    <option value="min" selected>Минимум: f(x,y) = 0.6x² + 1.1y²</option>
                    <option value="max">Максимум: f(x,y) = −0.6x² − 1.1y²</option>
                    <option value="saddle">Седло: f(x,y) = 0.9x² − 0.7y²</option>
                    <option value="degenerate">Вырожденный случай: f(x,y) = 0.9x²</option>
                </select>
            </div>
        </div>
        <div id="plot-stationary-classify" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="stationary-classify-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5.6 -->
<section id="sec-5-6" class="content-section">
    <h1 class="section-title">5.6 ML-приложение: градиентный спуск и роль обусловленности</h1>
    <p class="section-subtitle">Зигзаги на вытянутых линиях уровня, дробление шага, сопряжённые градиенты и Ньютон</p>
    <div class="tts-player" data-section="sec-5-6">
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
        <div class="callout-title">Квадратичная функция и её градиент</div>
        <p>
            Для квадратичной функции
            $f(w)=\frac{1}{2}w^{T}Aw-b^{T}w$ с симметричной $A\succ 0$
            градиент вычисляется явно: $\nabla f(w)=Aw-b$. Приравнивание градиента нулю
            даёт $w^{*}=A^{-1}b$ — это в точности нормальное уравнение МНК из Модуля 2
            при $A=X^{T}X$, $b=X^{T}y$.
        </p>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Почему возникает зигзаг</div>
        Шаг градиентного спуска:
        $$w_{t+1}=w_t-\eta(Aw_t-b).$$
        Обозначим ошибку $e_t=w_t-w^{*}$. Поскольку $Aw^{*}=b$,
        $$e_{t+1}=(I-\eta A)e_t.$$
        Разложим $A=Q\Lambda Q^{T}$ и перейдём к координатам $z_t=Q^{T}e_t$.
        Рекурсия распадается покомпонентно:
        $$z_{t+1,i}=(1-\eta\lambda_i)z_{t,i}.$$
        Для сходимости по всем направлениям нужно $|1-\eta\lambda_i|<1$, то есть
        $\eta<2/\lambda_{\max}$. При этом вдоль наименьшего $\lambda_{\min}$ множитель
        $1-\eta\lambda_{\min}$ близок к единице, и сходимость там медленная.
        Отношение $\kappa(A)=\lambda_{\max}/\lambda_{\min}$ — число обусловленности —
        показывает, во сколько раз один и тот же шаг неоптимален по разным направлениям.
    </div>
    <div class="callout callout-theory" style="margin-top:1rem;">
        <div class="callout-title">Метод Ньютона</div>
        Вместо линейной модели спуск Ньютона минимизирует квадратичную модель Тейлора:
        $$w_{t+1}=w_t-H(w_t)^{-1}\nabla f(w_t).$$
        Для квадратичной функции $H=A$ постоянна, поэтому
        $w_1=w_0-A^{-1}(Aw_0-b)=A^{-1}b=w^{*}$: точный минимум за один шаг
        независимо от обусловленности. Цена — вычисление и обращение матрицы
        $d\times d$ на каждом шаге, что для миллиардов параметров неприемлемо.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Гонка методов: градиентный спуск против Ньютона</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Увеличивайте число обусловленности $\kappa$ и смотрите, как траектория
            градиентного спуска превращается в зигзаг, а метод Ньютона по-прежнему
            приходит в минимум за один шаг.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Число обусловленности $\kappa$: <span id="val-gd-kappa" style="font-weight:700; color:var(--primary);">50</span></label>
                <input type="range" id="slider-gd-kappa" min="1" max="200" step="1" value="50">
            </div>
            <div class="control-group">
                <label>Доля от максимального шага: <span id="val-gd-lr" style="font-weight:700; color:var(--primary);">0.90</span></label>
                <input type="range" id="slider-gd-lr" min="0.1" max="0.98" step="0.01" value="0.9">
            </div>
        </div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-gd-contour" class="plot-container" style="min-height:430px; background:#ffffff;"></div>
            <div id="plot-gd-error" class="plot-container" style="min-height:430px; background:#ffffff;"></div>
        </div>
        <div id="gd-condition-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-theory" style="margin-top:1rem;">
        <div class="callout-title">Четыре способа выбрать направление и шаг</div>
        <p>
            <b>GD с дроблением шага.</b> Направление — антиградиент
            $h_k=-\nabla f(x_k)$. Шаг начинается с $\alpha=1$ и делится пополам,
            пока значение функции не уменьшится:
            $x_{k+1}=x_k+\alpha_k h_k$. Это простая страховка от расходимости,
            но много пробных вычислений.
        </p>
        <p>
            <b>Наискорейший спуск.</b> Направление то же, но длина шага выбирается
            точно из одномерной минимизации вдоль луча. Для квадратичной функции
            $f(x)=\frac12x^{T}Qx+r^{T}x$:
            $$\alpha_k=\frac{\|\nabla f(x_k)\|^2}{\nabla f(x_k)^{T}Q\,\nabla f(x_k)}.$$
        </p>
        <p>
            <b>Сопряжённые градиенты.</b> Новое направление корректируется предыдущим:
            $h_0=-\nabla f(x_0)$,
            $h_k=-\nabla f(x_k)+\beta_k h_{k-1}$,
            $\beta_k=\dfrac{\|\nabla f(x_k)\|^2}{\|\nabla f(x_{k-1})\|^2}$.
            Направления сопряжены: $h_i^{T}Qh_j=0$ при $i\ne j$, поэтому для
            квадратичной функции в $\mathbb R^n$ метод точен за $n$ шагов.
        </p>
        <p>
            <b>Ньютон.</b> Использует кривизну и описан выше:
            $x_{k+1}=x_k-H(x_k)^{-1}\nabla f(x_k)$; на квадратичной функции —
            один шаг до минимума.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Четыре метода на одном квадратичном примере</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Пример: $f(x_1,x_2)=x_1^2+x_1x_2+2x_2^2-7x_1-7x_2$,
            старт $x_0=(0,0)$, минимум $x^*=(3,1)$. Выберите метод и сравните
            траектории на одних и тех же линиях уровня.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Метод:</label>
                <select id="select-grad-method">
                    <option value="all" selected>Все методы</option>
                    <option value="gd">GD с дроблением шага</option>
                    <option value="steepest">Наискорейший спуск</option>
                    <option value="cg">Сопряжённые градиенты</option>
                    <option value="newton">Ньютон</option>
                </select>
            </div>
        </div>
        <div id="plot-grad-methods" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="grad-methods-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Гонка оптимизаторов с бюджетом вычислений</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            GD, Momentum, RMSprop, Adam и Ньютон стартуют из одной точки и получают
            одинаковый бюджет обращений к производной: шаг GD, Momentum, RMSprop и Adam
            стоит одно обращение, шаг Ньютона — два (градиент и Гессиан). Смотрите, кто
            первым добирается до дна, и проверьте гипотезу «Adam всегда выигрывает».
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Ландшафт:</label>
                <select id="select-optrace-func">
                    <option value="valley" selected>Овражная долина: κ = 40</option>
                    <option value="bowl">Круглая чаша: κ = 2</option>
                </select>
            </div>
            <div class="control-group">
                <label>Бюджет обращений: <span id="val-optrace-budget" style="font-weight:700; color:var(--primary);">80</span></label>
                <input type="range" id="slider-optrace-budget" min="10" max="150" step="5" value="80">
            </div>
            <div class="control-group">
                <label>Старт $x_0$: <span id="val-optrace-x0" style="font-weight:700; color:var(--primary);">1.7</span></label>
                <input type="range" id="slider-optrace-x0" min="-2.5" max="2.5" step="0.1" value="1.7">
            </div>
            <div class="control-group">
                <label>Старт $y_0$: <span id="val-optrace-y0" style="font-weight:700; color:var(--primary);">-1.3</span></label>
                <input type="range" id="slider-optrace-y0" min="-2.5" max="2.5" step="0.1" value="-1.3">
            </div>
        </div>
        <div class="controls-grid" style="margin-top:0.6rem;">
            <div class="control-group">
                <button class="btn btn-primary" id="btn-optrace-play">Запустить гонку</button>
            </div>
            <div class="control-group">
                <button class="btn btn-secondary" id="btn-optrace-step">Один шаг</button>
            </div>
            <div class="control-group">
                <button class="btn btn-secondary" id="btn-optrace-reset">Сброс</button>
            </div>
        </div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-optrace-landscape" class="plot-container" style="min-height:440px; background:#ffffff;"></div>
            <div id="plot-optrace-loss" class="plot-container" style="min-height:440px; background:#ffffff;"></div>
        </div>
        <div id="optrace-podium" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div id="optrace-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5.7 -->
<section id="sec-5-7" class="content-section">
    <h1 class="section-title">5.7 Условный экстремум и множители Лагранжа</h1>
    <p class="section-subtitle">Касание линий уровня, параллельность градиентов и ограничение g(x)=0</p>
    <div class="tts-player" data-section="sec-5-7">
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
    <div class="callout callout-example">
        <div class="callout-title">Задача: условный экстремум</div>
        <p>
            Найти экстремум $f(x)$ при условии $g(x)=0$.
            В точке условного экстремума линия уровня $f$ должна касаться поверхности
            ограничения: если бы они пересекались трансверсально, вдоль ограничения нашлось
            бы направление, по которому $f$ ещё убывает или растёт.
        </p>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Метод множителей Лагранжа</div>
        Касание линий уровня означает параллельность нормалей:
        $$\nabla f(x^{*}) = \lambda \nabla g(x^{*}).$$
        Точки условного экстремума находятся среди стационарных точек функции Лагранжа
        $$\mathcal{L}(x,\lambda)=f(x)-\lambda g(x)$$
        по совокупности переменных $(x,\lambda)$. Система
        $\nabla_x\mathcal{L}=0$, $\nabla_\lambda\mathcal{L}=0$ равносильна
        $\nabla f(x)=\lambda\nabla g(x)$, $g(x)=0$: второе уравнение автоматически
        восстанавливает исходное ограничение.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: экстремумы на окружности</div>
        <p>
            Найти экстремумы $f(x,y)=x+y$ на окружности
            $g(x,y)=x^2+y^2-1=0$. Функция Лагранжа
            $\mathcal{L}=x+y-\lambda(x^2+y^2-1)$. Уравнения:
            $1=2\lambda x$, $1=2\lambda y$, $x^2+y^2=1$.
            Отсюда $x=y=\frac{1}{2\lambda}$ и $\lambda=\pm\frac{1}{\sqrt{2}}$.
            При $\lambda=\frac{1}{\sqrt{2}}$ получаем точку
            $\left(\frac{1}{\sqrt{2}},\frac{1}{\sqrt{2}}\right)$ и максимум $\sqrt{2}$;
            при $\lambda=-\frac{1}{\sqrt{2}}$ — минимум $-\sqrt{2}$.
        </p>
    </div>
    <div class="callout callout-ml" style="margin-top:1rem;">
        <div class="callout-title">От равенств к неравенствам</div>
        Для нескольких ограничений-равенств
        $g_1=\ldots=g_k=0$ функция Лагранжа имеет вид
        $\mathcal{L}=f-\sum_j\lambda_j g_j$, а условие стационарности —
        $\nabla f(x^{*})=\sum_j\lambda_j\nabla g_j(x^{*})$: градиент цели лежит
        в линейной оболочке градиентов ограничений. Для неравенств $g(x)\le 0$
        появляются условия Каруша–Куна–Таккера: $\lambda\ge 0$ и дополняющая
        нежёсткость $\lambda g(x^{*})=0$. Именно так работают опорные векторы SVM в 5.8.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Касание линии уровня и окружности</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Целевая функция $f(x,y)=\cos\alpha\,x+\sin\alpha\,y$, ограничение
            $x^2+y^2=1$. Меняйте угол $\alpha$: точки условного экстремума всегда
            лежат на направлении $(\cos\alpha,\sin\alpha)$, а градиенты цели и
            ограничения в этих точках параллельны.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Направление цели $\alpha$: <span id="val-lagrange-angle" style="font-weight:700; color:var(--primary);">45°</span></label>
                <input type="range" id="slider-lagrange-angle" min="0" max="360" step="1" value="45">
            </div>
        </div>
        <div id="plot-lagrange-circle" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="lagrange-circle-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Ещё примеры: разные цели на той же окружности</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Одно и то же ограничение $x^2+y^2=1$, но разные целевые функции. Сравните,
            как меняются линии уровня и в каких точках они касаются окружности: условие
            $\nabla f=\lambda\nabla g$ работает одинаково, а геометрия решения — разная.
        </p>
        <div class="grid-2">
            <div style="min-width:0;">
                <div id="plot-lagrange-product" class="plot-container" style="min-height:430px; background:#ffffff;"></div>
                <div id="lagrange-product-info" class="callout callout-theory" style="margin-top:1rem;"></div>
            </div>
            <div style="min-width:0;">
                <div id="plot-lagrange-quadratic" class="plot-container" style="min-height:430px; background:#ffffff;"></div>
                <div id="lagrange-quadratic-info" class="callout callout-theory" style="margin-top:1rem;"></div>
            </div>
        </div>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>KKT-конструктор: тяни цель и ограничение</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Зелёная точка — цель $f(x,y)=(x-c_x)^2+(y-c_y)^2$: тяните её мышью.
            Золотой маркер двигает прямую или меняет радиус окружности. Для неравенства
            закрашена допустимая область: пока цель внутри неё, ограничение неактивно
            и множитель $\lambda=0$; как только цель выходит наружу, ограничение
            становится активным, а градиент цели уравновешивается силой $\lambda\nabla g$.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Тип ограничения:</label>
                <select id="select-kkt-type">
                    <option value="line-ineq" selected>Прямая: n·x ≤ d</option>
                    <option value="line-eq">Прямая: n·x = d</option>
                    <option value="circle-ineq">Окружность: x² + y² ≤ R²</option>
                    <option value="circle-eq">Окружность: x² + y² = R²</option>
                </select>
            </div>
            <div class="control-group" id="kkt-angle-group">
                <label>Угол нормали $\alpha$: <span id="val-kkt-angle" style="font-weight:700; color:var(--primary);">35°</span></label>
                <input type="range" id="slider-kkt-angle" min="0" max="180" step="1" value="35">
            </div>
            <div class="control-group" id="kkt-offset-group">
                <label>Смещение $d$: <span id="val-kkt-offset" style="font-weight:700; color:var(--primary);">1.0</span></label>
                <input type="range" id="slider-kkt-offset" min="-3.6" max="3.6" step="0.1" value="1.0">
            </div>
            <div class="control-group" id="kkt-radius-group" style="display:none;">
                <label>Радиус $R$: <span id="val-kkt-radius" style="font-weight:700; color:var(--primary);">2.0</span></label>
                <input type="range" id="slider-kkt-radius" min="0.8" max="3.6" step="0.1" value="2.0">
            </div>
            <div class="control-group" style="align-self:end;">
                <button class="btn btn-secondary" id="btn-kkt-reset">Сброс</button>
            </div>
        </div>
        <div id="plot-kkt" class="plot-container" style="height:540px; max-height:540px; background:#ffffff; margin-top:1rem; touch-action:none; cursor:grab;"></div>
        <div id="kkt-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5.8 -->
<section id="sec-5-8" class="content-section">
    <h1 class="section-title">5.8 ML-приложение: геометрический отступ SVM</h1>
    <p class="section-subtitle">Максимальный зазор, опорные векторы и условия дополняющей нежёсткости</p>
    <div class="tts-player" data-section="sec-5-8">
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
    <div class="callout callout-example">
        <div class="callout-title">Задача: гиперплоскость с максимальным зазором</div>
        <p>
            Задача метода опорных векторов в разделимом случае: найти гиперплоскость
            $w^{T}x+b=0$, разделяющую два класса с максимальным зазором.
            Для класса $+1$ требуется $w^{T}x_i+b\ge 1$, для класса $-1$ —
            $w^{T}x_i+b\le -1$. Обе записи объединяются в
            $y_i(w^{T}x_i+b)\ge 1$, где $y_i\in\{-1,+1\}$.
        </p>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">От геометрии к задаче оптимизации</div>
        Расстояние от точки на границе зазора до разделяющей гиперплоскости равно
        $1/\|w\|_2$ (следствие формулы проекции Модуля 2). Полная ширина зазора —
        $2/\|w\|_2$. Максимизировать зазор равносильно минимизировать
        $\|w\|_2^2$:
        $$\min_{w,b}\ \frac{1}{2}\|w\|_2^2
          \quad\text{при}\quad y_i(w^{T}x_i+b)\ge 1\ \ \forall i.$$
    </div>
    <div class="callout callout-theory" style="margin-top:1rem;">
        <div class="callout-title">Лагранжиан и опорные векторы</div>
        С множителями $\alpha_i\ge 0$:
        $$\mathcal{L}(w,b,\alpha)
          =\frac{1}{2}\|w\|^2-\sum_i\alpha_i\bigl(y_i(w^{T}x_i+b)-1\bigr).$$
        Стационарность по $w$ даёт
        $w^{*}=\sum_i\alpha_i y_i x_i$: вектор весов — линейная комбинация обучающих
        объектов. По условию дополняющей нежёсткости $\alpha_i>0$ только для объектов,
        лежащих ровно на границе зазора. Это и есть <b>опорные векторы</b>; остальные
        точки на решение не влияют.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Максимальный зазор: выберите направление разделяющей прямой</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Вращайте нормаль $w=(\cos\theta,\sin\theta)$. Система проецирует точки
            на это направление, выбирает середину зазора и показывает опорные векторы.
            Кнопка «оптимальный угол» находит направление с максимальным зазором.
        </p>
        <div class="controls-grid" style="align-items:flex-end;">
            <div class="control-group">
                <label>Угол нормали $\theta$: <span id="val-svm-angle" style="font-weight:700; color:var(--primary);">35°</span></label>
                <input type="range" id="slider-svm-angle" min="0" max="180" step="1" value="35">
            </div>
            <div class="control-group">
                <button class="btn btn-secondary" id="btn-svm-optimal">Найти оптимальный угол</button>
            </div>
        </div>
        <div id="plot-svm-margin" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="svm-margin-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>SVM-песочница: кликай, тяни и добавляй точки</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Клик по пустому месту добавляет точку выбранного класса, перетаскивание двигает
            существующую точку, правый клик по точке удаляет её. Разделяющая прямая, зазор
            и опорные векторы пересчитываются сразу. Ползунок $C$ отвечает за мягкий зазор,
            $\gamma$ — за ширину RBF-ядра: маленькая $\gamma$ даёт почти линейную границу,
            большая — обвивает каждую точку и переобучается.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Класс для клика:</label>
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                    <button class="btn btn-primary" id="btn-svm-class-pos">класс +1</button>
                    <button class="btn btn-secondary" id="btn-svm-class-neg">класс −1</button>
                </div>
            </div>
            <div class="control-group">
                <label>Ядро:</label>
                <select id="select-svm-kernel">
                    <option value="rbf" selected>RBF: exp(−γ‖x−z‖²)</option>
                    <option value="linear">Линейное: xᵀz</option>
                </select>
            </div>
            <div class="control-group">
                <label>Мягкий зазор $C$: <span id="val-svm-C" style="font-weight:700; color:var(--primary);">1.00</span></label>
                <input type="range" id="slider-svm-C" min="-2" max="2" step="0.05" value="0">
            </div>
            <div class="control-group">
                <label>Ширина RBF $\gamma$: <span id="val-svm-gamma" style="font-weight:700; color:var(--primary);">1.00</span></label>
                <input type="range" id="slider-svm-gamma" min="-1.5" max="1.5" step="0.05" value="0">
            </div>
        </div>
        <div class="controls-grid" style="margin-top:0.6rem;">
            <div class="control-group">
                <button class="btn btn-secondary" id="btn-svm-preset-linear">Линейные классы</button>
            </div>
            <div class="control-group">
                <button class="btn btn-secondary" id="btn-svm-preset-rings">Кольца</button>
            </div>
            <div class="control-group">
                <button class="btn btn-secondary" id="btn-svm-preset-xor">XOR</button>
            </div>
            <div class="control-group">
                <button class="btn btn-secondary" id="btn-svm-clear">Очистить</button>
            </div>
        </div>
        <div id="plot-svm-sandbox" class="plot-container" style="height:560px; max-height:560px; background:#ffffff; margin-top:1rem; touch-action:none; cursor:crosshair;"></div>
        <div id="svm-sandbox-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5.9 -->
<section id="sec-5-9" class="content-section">
    <h1 class="section-title">5.9 NN-приложение: квадратичная аппроксимация ландшафта потерь</h1>
    <p class="section-subtitle">Почему седла полезны, а плохая обусловленность Гессе мешает обучению</p>
    <div class="tts-player" data-section="sec-5-9">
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
        <div class="callout-title">Квадратичная модель ландшафта потерь</div>
        <p>
            Функция потерь глубокой сети $\mathcal{L}(w)$, $w\in\mathbb{R}^d$ при больших $d$,
            не поддаётся полному изображению или исследованию. Формула Тейлора второго порядка
            даёт единственный практически доступный инструмент локального анализа: в окрестности
            текущей точки обучения $w_t$ поведение $\mathcal{L}$ приближается квадратичной
            моделью с матрицей Гессе $H(w_t)$.
        </p>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Два наблюдения о спектре Гессе</div>
        <ul style="margin-left:1.4rem; margin-top:0.4rem; display:flex; flex-direction:column; gap:0.4rem;">
            <li><b>Сильная неоднородность.</b> Большинство собственных значений близки к нулю или отрицательны, и лишь немногие положительны и велики. Ландшафт локально похож не на круглую чашу, а на узкий овраг с почти плоским дном. Это многомерное обобщение плохой обусловленности из 5.6.</li>
            <li><b>Сёдла вместо ловушек.</b> Отрицательные собственные значения в критических точках означают, что типичная стационарная точка высокоразмерного ландшафта — седло. Шум стохастического градиента обычно выталкивает процесс из такого седла дальше, поэтому обучение глубоких сетей застревает реже, чем можно было ожидать.</li>
        </ul>
    </div>
    <div class="callout callout-ml" style="margin-top:1rem;">
        <div class="callout-title">Почему Adam и RMSprop работают</div>
        Адаптивные оптимизаторы не строят Гессе явно, но эффективно подбирают разный
        эффективный шаг вдоль разных направлений. Это дешёвая альтернатива обращению
        $H$: вместо одного шага $\eta$ по всем координатам они масштабируют шаг
        по накопленной статистике градиента.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Локальная квадратичная модель невыпуклого ландшафта</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите точку на волнистой поверхности потерь. Золотистая поверхность —
            локальная квадратичная модель Тейлора. Если у $H$ есть отрицательное
            собственное значение, модель изгибается вниз и точка находится в седловой
            области, а не в чаше.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Точка $w_x$: <span id="val-lossh-x" style="font-weight:700; color:var(--primary);">-0.4</span></label>
                <input type="range" id="slider-lossh-x" min="-1.8" max="1.8" step="0.1" value="-0.4">
            </div>
            <div class="control-group">
                <label>Точка $w_y$: <span id="val-lossh-y" style="font-weight:700; color:var(--primary);">0.6</span></label>
                <input type="range" id="slider-lossh-y" min="-1.8" max="1.8" step="0.1" value="0.6">
            </div>
        </div>
        <div id="plot-loss-quadratic" class="plot-container" style="min-height:510px; background:#ffffff; margin-top:1rem;"></div>
        <div id="loss-quadratic-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5 quiz -->
<section id="sec-5-quiz" class="content-section">
    <h1 class="section-title">Контрольные вопросы Модуля 5</h1>
    <p class="section-subtitle">7 вопросов на понимание градиента, Гессе и условного экстремума</p>
    <div class="tts-player" data-section="sec-5-quiz">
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
                <summary><b>Вопрос 1:</b> Почему из существования всех частных производных в точке не следует дифференцируемость функции там же?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Частные производные описывают поведение только вдоль координатных осей. Функция может иметь конечные производные по $x$ и $y$, но быть разрывной или вести себя плохо вдоль диагонального направления. Дифференцируемость требует единого линейного приближения
                    $f(x+h)=f(x)+\nabla f(x)^{T}h+o(\|h\|)$ сразу по всем направлениям, а не только по осям.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 2:</b> В стационарной точке у Гессе одно собственное значение равно нулю, а другое положительно. Что можно и что нельзя сказать о характере точки?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Нельзя утверждать, что это строгий минимум: вдоль нулевого направления квадратичная модель ничего не говорит, и нужен анализ членов более высокого порядка. Можно сказать, что вдоль положительного направления функция локально растёт. Типичные примеры — «жёлоб» или вырожденная точка, где минимум достигается на целой прямой.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 3:</b> Почему качество сходимости градиентного спуска определяется числом обусловленности $\kappa(H)$, а не только наибольшим собственным значением?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Максимальное собственное значение задаёт верхнюю границу допустимого шага: $\eta<2/\lambda_{\max}$. Но скорость вдоль каждого направления определяется множителем $1-\eta\lambda_i$. При большом отношении $\lambda_{\max}/\lambda_{\min}$ шаг, оптимальный для крутого направления, оказывается очень мал для пологого, и ошибка вдоль него убывает медленно. Именно $\kappa$ измеряет этот разрыв.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 4:</b> В чём разница между сходимостью метода Ньютона за один шаг на квадратичной функции и его неприменимостью к большим сетям?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> На квадратичной функции Гессе постоянна, и шаг $w_1=w_0-A^{-1}\nabla f(w_0)$ сразу попадает в точный минимум. Но для сети с $d$ параметрами нужно хранить и обращать матрицу $d\times d$; при $d$ в миллионы это невозможно по памяти и времени. Поэтому используют градиентные и квазиньютоновские методы, приближающие обратный Гессе дёшево.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 5:</b> Почему в SVM множитель Лагранжа объекта, лежащего далеко от границы зазора, равен нулю?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> По условию дополняющей нежёсткости $\alpha_i\bigl(y_i(w^{T}x_i+b)-1\bigr)=0$. Если объект лежит строго за пределами зазора, ограничение неактивно, скобка положительна, значит $\alpha_i=0$. Такой объект не входит в $w^{*}=\sum_i\alpha_i y_i x_i$ и не влияет на решение. Ненулевые $\alpha_i$ остаются только у опорных векторов на границе.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 6:</b> Почему условие $g(x^{*})=0$ появляется в методе Лагранжа автоматически, а не добавляется отдельно?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Функция Лагранжа включает множитель $\lambda$ как независимую переменную: $\mathcal{L}(x,\lambda)=f(x)-\lambda g(x)$. Условие стационарности по $\lambda$ имеет вид $\partial\mathcal{L}/\partial\lambda=-g(x)=0$, то есть в точности исходное ограничение. Оно является одним из уравнений системы, а не внешним дополнением.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 7:</b> Что означает утверждение «типичная критическая точка ландшафта потерь — седло» и почему это хорошая новость для оптимизации?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Это значит, что в критической точке у Гессе есть и положительные, и отрицательные собственные значения. Вдоль отрицательных направлений функция ещё убывает, поэтому точка не является локальным минимумом. Шум стохастического градиента выталкивает процесс из седла, и обучение продолжается, вместо того чтобы навсегда застрять в плохом локальном минимуме.
                </div>
            </details>
        </div>
    </div>
</section>

<!-- 5 seminar -->
<section id="sec-5-seminar" class="content-section">
    <h1 class="section-title">Семинар 5. Градиенты, гессианы и условная оптимизация вручную</h1>
    <p class="section-subtitle">Опорные задачи A–C, 7 фронтальных задач и интерактивный калькулятор 20 вариантов</p>
    <div class="tts-player" data-section="sec-5-seminar">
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
        <div class="callout-title">Методические указания к Семинару 5</div>
        Все вычисления выполняются вручную: градиент, стационарная точка, матрица Гессе,
        её собственные значения и классификация точки; условный экстремум на окружности
        через множители Лагранжа; оценка допустимого шага градиентного спуска по
        $\lambda_{\max}$ и числа итераций по $\lambda_{\min}$.
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Опорные задачи с подробным разбором</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача A (у доски полностью):</b> Для $f(w)=\frac{1}{2}w^{T}Aw-b^{T}w$ с $A=\begin{pmatrix}5&2\\2&2\end{pmatrix}$, $b=(1,-2)$ найти градиент, стационарную точку и классифицировать её</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b> $\nabla f(w)=Aw-b$.
                    Решаем $Aw=b$:
                    $\begin{pmatrix}5&2\\2&2\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}
                    =\begin{pmatrix}1\\-2\end{pmatrix}$.
                    Из второго уравнения $x+y=-1$, из первого $5x+2y=1$.
                    Подстановка $y=-1-x$ даёт $5x-2-2x=1$, откуда $x=1$, $y=-2$.
                    Значит $w^{*}=(1,-2)$.
                    $H=A$, собственные значения $6$ и $1$ положительны, поэтому это строгий минимум (и глобальный, так как функция квадратичная и выпуклая).
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача B:</b> Найти условные экстремумы $f(x,y)=x+y$ на окружности $x^2+y^2=1$</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b> $\mathcal{L}=x+y-\lambda(x^2+y^2-1)$.
                    Уравнения: $1=2\lambda x$, $1=2\lambda y$, $x^2+y^2=1$.
                    Отсюда $x=y$ и $2x^2=1$, то есть
                    $x=y=\pm\frac{1}{\sqrt{2}}$.
                    В точке $\left(\frac{1}{\sqrt{2}},\frac{1}{\sqrt{2}}\right)$ значение $\sqrt{2}$ — максимум;
                    в точке $\left(-\frac{1}{\sqrt{2}},-\frac{1}{\sqrt{2}}\right)$ значение $-\sqrt{2}$ — минимум.
                    Множители: $\lambda=\pm\frac{1}{\sqrt{2}}$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача C:</b> Вывести $w^{*}=\sum_i\alpha_i y_i x_i$ для SVM и объяснить смысл опорных векторов</summary>
                <div class="quiz-answer">
                    <b>Разбор:</b> Лагранжиан
                    $\mathcal{L}=\frac{1}{2}\|w\|^2-\sum_i\alpha_i(y_i(w^{T}x_i+b)-1)$.
                    Условие стационарности по $w$:
                    $\nabla_w\mathcal{L}=w-\sum_i\alpha_i y_i x_i=0$,
                    откуда $w^{*}=\sum_i\alpha_i y_i x_i$.
                    По дополняющей нежёсткости $\alpha_i(y_i(w^{T}x_i+b)-1)=0$,
                    поэтому $\alpha_i>0$ только для точек на границе зазора.
                    Остальные точки имеют $\alpha_i=0$ и не входят в сумму — решение
                    определяется только опорными векторами.
                </div>
            </details>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Фронтальные задачи (для самостоятельной проверки)</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача 1:</b> Найти градиент и Гессиан $f(x,y)=x^2y+y^3-3x$ в точке $(1,1)$</summary>
                <div class="quiz-answer">
                    $f_x=2xy-3$, $f_y=x^2+3y^2$; в $(1,1)$: $\nabla f=(-1,4)$.
                    $f_{xx}=2y$, $f_{xy}=2x$, $f_{yy}=6y$; в $(1,1)$:
                    $H=\begin{pmatrix}2&2\\2&6\end{pmatrix}$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 2:</b> Найти стационарные точки $f(x,y)=x^2-y^2$ и классифицировать их</summary>
                <div class="quiz-answer">
                    $\nabla f=(2x,-2y)=0 \Rightarrow (0,0)$.
                    $H=\begin{pmatrix}2&0\\0&-2\end{pmatrix}$, собственные значения $2$ и $-2$ разных знаков — седло.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 3:</b> Для $f(x,y)=\frac{1}{2}(3x^2+3y^2)-x-y$ найти стационарную точку и объяснить сходимость за один шаг</summary>
                <div class="quiz-answer">
                    $\nabla f=(3x-1,3y-1)=0 \Rightarrow w^{*}=(1/3,1/3)$.
                    $H=3I$, все собственные значения равны $3$, линии уровня — окружности.
                    При шаге $\eta=1/3$ множитель $1-\eta\lambda=0$, и ошибка обнуляется за один шаг.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 4:</b> Найти экстремум $f(x,y)=xy$ при $x+y=10$</summary>
                <div class="quiz-answer">
                    $g=x+y-10$. $\mathcal{L}=xy-\lambda(x+y-10)$.
                    $y=\lambda$, $x=\lambda$, значит $x=y=5$. Значение $25$ — максимум
                    (при $x\to\pm\infty$, $y=10-x$ функция $xy\to-\infty$).
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 5:</b> Проверить расстояние от $(4,4)$ до прямой $2x+y-3=0$ двумя способами</summary>
                <div class="quiz-answer">
                    По формуле: $|2\cdot4+4-3|/\sqrt{2^2+1^2}=9/\sqrt{5}$.
                    Через проекцию: нормаль $n=(2,1)$, точка прямой, например $(0,3)$;
                    вектор $(4,1)$; проекция на $n$ равна $(4\cdot2+1\cdot1)/\sqrt5=9/\sqrt5$.
                    Значения совпадают.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 6:</b> Для $\lambda_{\max}=100$, $\lambda_{\min}=1$ оценить допустимый шаг и число итераций для уменьшения ошибки вдвое</summary>
                <div class="quiz-answer">
                    $\eta<2/100=0.02$. При $\eta=0.02$ множитель вдоль пологого направления
                    $1-\eta\lambda_{\min}=0.98$. Чтобы ошибка уменьшилась вдвое,
                    нужно $0.98^t\le0.5$, то есть $t\ge\ln0.5/\ln0.98\approx34.3$,
                    около $35$ итераций.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 7:</b> Показать, что лагранжиан SVM выражается только через скалярные произведения $x_i^{T}x_j$</summary>
                <div class="quiz-answer">
                    После подстановки $w=\sum_i\alpha_i y_i x_i$:
                    $\frac{1}{2}\|w\|^2=\frac{1}{2}\sum_{i,j}\alpha_i\alpha_j y_i y_j x_i^{T}x_j$,
                    а $\sum_i\alpha_i y_i w^{T}x_i=\sum_{i,j}\alpha_i\alpha_j y_i y_j x_i^{T}x_j$.
                    Поэтому двойственная функция зависит от данных только через матрицу
                    $K_{ij}=x_i^{T}x_j$ — ядро. Это открывает путь к kernel-SVM.
                </div>
            </details>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Индивидуальное задание</h3>
        <ol style="margin-left:1.4rem; display:flex; flex-direction:column; gap:0.4rem;">
            <li>Для квадратичной функции $f(w)=\frac{1}{2}w^{T}Aw-b^{T}w$ своего варианта найти градиент, стационарную точку и классифицировать её через собственные значения $A$.</li>
            <li>Для $f(x,y)=px+qy$ своего варианта найти условный экстремум на окружности $x^2+y^2=1$ методом Лагранжа, указать оба значения и точки.</li>
            <li>Оценить максимально допустимый шаг градиентного спуска для $A$ своего варианта и число итераций для уменьшения ошибки по самому пологому направлению в 10 раз при шаге, равном половине максимального.</li>
        </ol>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Варианты семинара 5: квадратичные функции</h3>
        <p style="font-size:0.9rem; color:var(--text-muted);">
            Матрицы $A$ переиспользуются из семинара 3; собственные значения даны для самопроверки классификации.
        </p>
        <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.82rem;">
                <thead>
                    <tr><th>№</th><th>$A$</th><th>$b$</th><th>$w^{*}$</th><th>Тип стационарной точки</th></tr>
                </thead>
                <tbody>
                    <tr><td>1</td><td>$\begin{pmatrix}0&3\\3&0\end{pmatrix}$</td><td>$(9,-3)$</td><td>$(-1,3)$</td><td>седло (eig $-3,3$)</td></tr>
                    <tr><td>2</td><td>$\begin{pmatrix}1&2\\2&-2\end{pmatrix}$</td><td>$(1,8)$</td><td>$(3,-1)$</td><td>седло (eig $-3,2$)</td></tr>
                    <tr><td>3</td><td>$\begin{pmatrix}2&2\\2&5\end{pmatrix}$</td><td>$(-4,-1)$</td><td>$(-3,1)$</td><td>минимум (eig $1,6$)</td></tr>
                    <tr><td>4</td><td>$\begin{pmatrix}-3&5\\5&-3\end{pmatrix}$</td><td>$(7,-1)$</td><td>$(1,2)$</td><td>седло (eig $-8,2$)</td></tr>
                    <tr><td>5</td><td>$\begin{pmatrix}5&5\\5&5\end{pmatrix}$</td><td>$(15,15)$</td><td>прямая решений</td><td>вырожден (eig $0,10$)</td></tr>
                    <tr><td>6</td><td>$\begin{pmatrix}-4&1\\1&-4\end{pmatrix}$</td><td>$(-9,-9)$</td><td>$(3,3)$</td><td>максимум (eig $-5,-3$)</td></tr>
                    <tr><td>7</td><td>$\begin{pmatrix}1&4\\4&1\end{pmatrix}$</td><td>$(15,15)$</td><td>$(3,3)$</td><td>седло (eig $-3,5$)</td></tr>
                    <tr><td>8</td><td>$\begin{pmatrix}3&4\\4&-3\end{pmatrix}$</td><td>$(18,-1)$</td><td>$(2,3)$</td><td>седло (eig $-5,5$)</td></tr>
                    <tr><td>9</td><td>$\begin{pmatrix}-1&2\\2&-1\end{pmatrix}$</td><td>$(-3,-3)$</td><td>$(-3,-3)$</td><td>седло (eig $-3,1$)</td></tr>
                    <tr><td>10</td><td>$\begin{pmatrix}-3&1\\1&-3\end{pmatrix}$</td><td>$(-6,2)$</td><td>$(2,0)$</td><td>максимум (eig $-4,-2$)</td></tr>
                    <tr><td>11</td><td>$\begin{pmatrix}5&3\\3&5\end{pmatrix}$</td><td>$(10,6)$</td><td>$(2,0)$</td><td>минимум (eig $2,8$)</td></tr>
                    <tr><td>12</td><td>$\begin{pmatrix}-1&2\\2&2\end{pmatrix}$</td><td>$(-9,0)$</td><td>$(3,-3)$</td><td>седло (eig $-2,3$)</td></tr>
                    <tr><td>13</td><td>$\begin{pmatrix}0&5\\5&0\end{pmatrix}$</td><td>$(-15,5)$</td><td>$(1,-3)$</td><td>седло (eig $-5,5$)</td></tr>
                    <tr><td>14</td><td>$\begin{pmatrix}-4&4\\4&2\end{pmatrix}$</td><td>$(16,-4)$</td><td>$(-2,2)$</td><td>седло (eig $-6,4$)</td></tr>
                    <tr><td>15</td><td>$\begin{pmatrix}3&1\\1&3\end{pmatrix}$</td><td>$(0,8)$</td><td>$(-1,3)$</td><td>минимум (eig $2,4$)</td></tr>
                    <tr><td>16</td><td>$\begin{pmatrix}-5&4\\4&1\end{pmatrix}$</td><td>$(13,-2)$</td><td>$(-1,2)$</td><td>седло (eig $-7,3$)</td></tr>
                    <tr><td>17</td><td>$\begin{pmatrix}-1&3\\3&-1\end{pmatrix}$</td><td>$(-6,10)$</td><td>$(3,-1)$</td><td>седло (eig $-4,2$)</td></tr>
                    <tr><td>18</td><td>$\begin{pmatrix}1&4\\4&-5\end{pmatrix}$</td><td>$(7,7)$</td><td>$(3,1)$</td><td>седло (eig $-7,3$)</td></tr>
                    <tr><td>19</td><td>$\begin{pmatrix}-3&2\\2&-3\end{pmatrix}$</td><td>$(-11,9)$</td><td>$(3,-1)$</td><td>максимум (eig $-5,-1$)</td></tr>
                    <tr><td>20</td><td>$\begin{pmatrix}-4&3\\3&4\end{pmatrix}$</td><td>$(6,8)$</td><td>$(0,2)$</td><td>седло (eig $-5,5$)</td></tr>
                </tbody>
            </table>
        </div>
        <p style="font-size:0.85rem; color:var(--text-muted); margin-top:0.6rem;">
            Вариант 5 — специальный: матрица вырождена, стационарные точки образуют прямую вдоль ядра.
        </p>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Варианты семинара 5: условный экстремум на окружности</h3>
        <p style="font-size:0.9rem; color:var(--text-muted);">
            Для $f(x,y)=px+qy$ на $x^2+y^2=1$ экстремальные значения равны $\pm\sqrt{p^2+q^2}$.
        </p>
        <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.84rem;">
                <thead><tr><th>№</th><th>$p$</th><th>$q$</th><th>Экстремальные значения</th></tr></thead>
                <tbody>
                    <tr><td>1</td><td>3</td><td>4</td><td>$\pm5$</td></tr>
                    <tr><td>2</td><td>1</td><td>2</td><td>$\pm\sqrt{5}$</td></tr>
                    <tr><td>3</td><td>2</td><td>2</td><td>$\pm2\sqrt{2}$</td></tr>
                    <tr><td>4</td><td>5</td><td>12</td><td>$\pm13$</td></tr>
                    <tr><td>5</td><td>1</td><td>1</td><td>$\pm\sqrt{2}$</td></tr>
                    <tr><td>6</td><td>3</td><td>0</td><td>$\pm3$</td></tr>
                    <tr><td>7</td><td>0</td><td>4</td><td>$\pm4$</td></tr>
                    <tr><td>8</td><td>6</td><td>8</td><td>$\pm10$</td></tr>
                    <tr><td>9</td><td>2</td><td>$-1$</td><td>$\pm\sqrt{5}$</td></tr>
                    <tr><td>10</td><td>$-3$</td><td>4</td><td>$\pm5$</td></tr>
                    <tr><td>11</td><td>1</td><td>$-1$</td><td>$\pm\sqrt{2}$</td></tr>
                    <tr><td>12</td><td>4</td><td>3</td><td>$\pm5$</td></tr>
                    <tr><td>13</td><td>$-1$</td><td>$-2$</td><td>$\pm\sqrt{5}$</td></tr>
                    <tr><td>14</td><td>2</td><td>4</td><td>$\pm2\sqrt{5}$</td></tr>
                    <tr><td>15</td><td>$-5$</td><td>0</td><td>$\pm5$</td></tr>
                    <tr><td>16</td><td>7</td><td>24</td><td>$\pm25$</td></tr>
                    <tr><td>17</td><td>2</td><td>$-3$</td><td>$\pm\sqrt{13}$</td></tr>
                    <tr><td>18</td><td>$-4$</td><td>$-3$</td><td>$\pm5$</td></tr>
                    <tr><td>19</td><td>1</td><td>3</td><td>$\pm\sqrt{10}$</td></tr>
                    <tr><td>20</td><td>$-2$</td><td>2</td><td>$\pm2\sqrt{2}$</td></tr>
                </tbody>
            </table>
        </div>
    </div>
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный калькулятор вариантов Семинара 5</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите номер варианта. Система проверит стационарную точку, вычислит
            собственные значения $A$, классифицирует её и найдёт условные экстремумы
            на окружности. Ниже показаны линии уровня квадратичной функции и найденная точка.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Номер варианта:</label>
                <select id="select-seminar5-variant" style="font-weight:700; font-size:1.05rem;">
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
                <h4>Пункт 1: квадратичная функция и Гессе</h4>
                <div id="sem5-t1-content" style="margin-top:0.6rem;"></div>
            </div>
            <div class="card">
                <h4>Пункт 2: условный экстремум на окружности</h4>
                <div id="sem5-t2-content" style="margin-top:0.6rem;"></div>
            </div>
        </div>
        <div id="plot-seminar5-contour" class="plot-container" style="min-height:440px; background:#ffffff; margin-top:1rem;"></div>
        <div id="sem5-t3-content" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 5 lab -->
<section id="sec-5-lab" class="content-section">
    <h1 class="section-title">Лабораторная работа 5. Градиентный спуск и метод Ньютона на овражных функциях</h1>
    <p class="section-subtitle">Продолжительность: 4 ак. часа. Python 3.11+, NumPy, Matplotlib</p>
    <div class="tts-player" data-section="sec-5-lab">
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
        <h3>Цель и постановка задачи</h3>
        <p>
            <b>Цель:</b> реализовать градиентный спуск и метод Ньютона для квадратичных
            функций произвольной размерности, визуализировать траектории на функциях
            с разным числом обусловленности $H$ и экспериментально подтвердить
            теоретические оценки скорости сходимости из 5.6.
        </p>
        <p style="margin-bottom:0;">
            <b>Формальная постановка.</b> Дана квадратичная функция
            $f(w)=\frac{1}{2}w^{T}Aw-b^{T}w$ с симметричной положительно определённой
            $A$. Требуется реализовать оба метода, сравнить число итераций до заданной
            точности при разных $\kappa(A)$ и визуализировать траектории для $n=2$.
        </p>
        <div class="grid-3" style="margin-top:1rem;">
            <div class="metric-box">
                <div class="metric-label">Этап 1: методы</div>
                <div class="metric-val" style="font-size:1.0rem;">$w_{t+1}=w_t-\eta\nabla f(w_t)$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Градиентный спуск и шаг Ньютона $w-H^{-1}\nabla f$.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Этап 2: верификация</div>
                <div class="metric-val" style="font-size:1.0rem;">$w_1=w^{*}$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">На квадратичной функции Ньютон сходится за один шаг.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Этап 3–5: эксперимент</div>
                <div class="metric-val" style="font-size:1.0rem;">$\kappa=1\ldots1000$</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Траектории на линиях уровня и число итераций от $\kappa$.</p>
            </div>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Ход выполнения</h3>
        <p><b>Этап 1. Реализация методов.</b></p>
        <pre class="code-block" style="overflow-x:auto; background:#2a1d17; color:#f4ece4; padding:1rem; border-radius:10px; font-size:0.82rem;"><code>import numpy as np


def gradient_descent(A, b, w0, lr, n_iters):
    """Градиентный спуск для f(w)=0.5 w^T A w - b^T w."""
    w = w0.copy().astype(float)
    trajectory = [w.copy()]
    for _ in range(n_iters):
        grad = A @ w - b
        w = w - lr * grad
        trajectory.append(w.copy())
    return np.array(trajectory)


def newton_method(A, b, w0, n_iters):
    """Метод Ньютона для той же квадратичной функции."""
    w = w0.copy().astype(float)
    trajectory = [w.copy()]
    for _ in range(n_iters):
        grad = A @ w - b
        w = w - np.linalg.solve(A, grad)
        trajectory.append(w.copy())
    return np.array(trajectory)</code></pre>
        <p style="margin-top:0.8rem;"><b>Этап 2. Верификация.</b> Проверить, что метод Ньютона достигает решения за одну итерацию независимо от $\kappa$; что при $\eta\ge2/\lambda_{\max}$ градиентный спуск расходится, а при $\eta$ чуть меньше границы — сходится, но медленно колеблясь.</p>
        <p><b>Этап 3. Визуализация траекторий.</b> Для $n=2$ построить линии уровня $f$ и траектории обоих методов при разных $\kappa$ (сконструировать $A=Q\,\mathrm{diag}(\lambda_1,\lambda_2)\,Q^{T}$ со случайной ортогональной $Q$).</p>
        <p><b>Этап 4. Количественная зависимость.</b> Для логарифмической сетки $\kappa$ при оптимальном шаге посчитать число итераций до $\|w_t-w^{*}\|<10^{-6}$ и сравнить с оценкой $O(\kappa\log(1/\varepsilon))$.</p>
        <p><b>Этап 5. Эксперимент по варианту.</b> Ответить на содержательный вопрос своего варианта из таблицы ниже.</p>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Требования к отчёту</h3>
        <p>Обязательные разделы: реализации методов с докстрингами; подтверждение сходимости Ньютона за одну итерацию; графики траекторий на линиях уровня для трёх значений $\kappa$; график числа итераций от $\kappa$ с сопоставлением теоретической оценке; выводы по вопросу варианта.</p>
        <p style="margin-bottom:0;"><b>Типичная ошибка:</b> выбрать шаг заведомо меньше допустимого «на всякий случай» и сделать вывод о медленной сходимости метода, не связав это с собственным выбором неоптимального шага.</p>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Варианты лабораторной работы 5</h3>
        <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.82rem;">
                <thead><tr><th>№</th><th>Дополнительное условие</th><th>Содержательный вопрос</th></tr></thead>
                <tbody>
                    <tr><td>1</td><td>Стандартная схема</td><td>При каком $\kappa$ число итераций превышает 1000?</td></tr>
                    <tr><td>2</td><td>Шаг вдвое больше и вдвое меньше оптимального</td><td>Как чувствительность к шагу растёт с $\kappa$?</td></tr>
                    <tr><td>3</td><td>Фиксированный и убывающий шаг</td><td>Помогает ли убывающий шаг при плохой обусловленности?</td></tr>
                    <tr><td>4</td><td>Импульс (momentum)</td><td>Насколько импульс ускоряет сходимость при большом $\kappa$?</td></tr>
                    <tr><td>5</td><td>$n=3$ без визуализации линий уровня</td><td>Сохраняется ли оценка при размерности больше 2?</td></tr>
                    <tr><td>6</td><td>Шум в градиенте</td><td>Как шум влияет на Ньютон и градиентный спуск?</td></tr>
                    <tr><td>7</td><td>Сравнение по времени работы</td><td>При каком $n$ Ньютон становится медленнее?</td></tr>
                    <tr><td>8</td><td>Несимметричный спектр</td><td>Влияет ли средний $\lambda$, или только отношение крайних?</td></tr>
                    <tr><td>9</td><td>Начальная точка далеко от минимума</td><td>Зависит ли число итераций от начальной точки?</td></tr>
                    <tr><td>10</td><td>Критерий останова по норме градиента</td><td>Совпадают ли оценки для двух критериев?</td></tr>
                    <tr><td>11</td><td>Разные $\kappa$ по осям</td><td>Зависит ли число итераций от ориентации эллипса?</td></tr>
                    <tr><td>12</td><td>Сравнение с BFGS</td><td>Насколько BFGS близок к точному Ньютону?</td></tr>
                    <tr><td>13</td><td>Точность останова $10^{-10}$</td><td>Как меняется число итераций при ужесточении точности?</td></tr>
                    <tr><td>14</td><td>График значения функции от итерации</td><td>Совпадает ли скорость убывания $f$ и расстояния до минимума?</td></tr>
                    <tr><td>15</td><td>$\kappa$ до $10^6$</td><td>При каком $\kappa$ спуск перестаёт быть практичным?</td></tr>
                    <tr><td>16</td><td>Нормализованный градиент</td><td>Устраняет ли нормализация зависимость от $\kappa$?</td></tr>
                    <tr><td>17</td><td>Предобуславливание</td><td>Совпадает ли предобусловленный спуск с Ньютоном на квадратичной функции?</td></tr>
                    <tr><td>18</td><td>Старт вдоль пологого направления</td><td>Ускоряется ли сходимость?</td></tr>
                    <tr><td>19</td><td>Старт вдоль крутого направления</td><td>Тот же вопрос для большой кривизны</td></tr>
                    <tr><td>20</td><td>Логарифмическая шкала осей</td><td>Как шкала меняет визуальное впечатление о зигзаге?</td></tr>
                </tbody>
            </table>
        </div>
    </div>
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный симулятор Лабораторной работы 5</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите вариант и запустите эксперимент. Слева — траектории на линиях уровня,
            справа — убывание ошибки в логарифмической шкале. Сравните зигзаг градиентного
            спуска с одним шагом Ньютона.
        </p>
        <div class="controls-grid" style="align-items:flex-end;">
            <div class="control-group">
                <label>Вариант студента (1..20):</label>
                <select id="lab5-student-id" style="font-weight:700; font-size:1.05rem;">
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
            <div class="control-group">
                <button class="btn btn-primary" id="btn-run-lab5">Запустить численный эксперимент</button>
            </div>
        </div>
        <div id="lab5-variant-header" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-lab5-contour" class="plot-container" style="min-height:440px; background:#ffffff;"></div>
            <div id="plot-lab5-error" class="plot-container" style="min-height:440px; background:#ffffff;"></div>
        </div>
        <div id="lab5-conclusion-box" class="callout callout-ml" style="margin-top:1rem;"></div>
    </div>
</section>

`);
