document.querySelector('.main-wrapper').insertAdjacentHTML('beforeend', String.raw`
<!-- ===================== МОДУЛЬ 6 ===================== -->
<section id="sec-6-intro" class="content-section">
    <h1 class="section-title">Прикладные методы алгебры и анализа</h1>
    <p class="section-subtitle">Модуль 6. Матричное дифференцирование и автодифференцирование</p>
    <div class="tts-player" data-section="sec-6-intro">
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
        Модуль 5 ввёл градиент как вектор частных производных и показал, как он используется
        в оптимизации. Остался вычислительный вопрос: как для функции, заданной вычислительным
        графом нейросети, этот градиент действительно получить, если параметров миллионы,
        а функция — глубокая композиция линейных слоёв и активаций. Ответ состоит из двух
        частей: <b>каталог формул матричного дифференцирования</b> для типовых выражений
        и <b>систематическое применение цепного правила</b> вдоль графа вычислений —
        обратное распространение ошибки.
    </div>
    <div class="interactive-card">
        <h3>Карта Модуля 6: от градиента к backpropagation</h3>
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
                    <td><b>Лекция 6</b></td>
                    <td>2 ч.</td>
                    <td>Темы 6.1–6.11: соглашения и базовые формулы, линейный слой, матричное цепное правило, вычислительный граф, прямой и обратный режимы автодифференцирования, backpropagation, softmax и кросс-энтропия, выпуклость многих переменных, невыпуклый ландшафт потерь</td>
                    <td>Формы матриц, порядок обхода графа, стоимость одного обратного прохода</td>
                </tr>
                <tr>
                    <td><b>Семинар 6</b></td>
                    <td>2 ч.</td>
                    <td>Опорные задачи A–C, 7 фронтальных задач, вывод градиентов вручную и обход вычислительного графа, 20 вариантов</td>
                    <td>Покомпонентная проверка формул, прямой и обратный проход по узлам</td>
                </tr>
                <tr>
                    <td><b>Лабораторная 6</b></td>
                    <td>4 ч.</td>
                    <td>Мини-фреймворк автодифференцирования на NumPy: класс Tensor, операции, верификация против PyTorch, обучение однослойной и двухслойной сети</td>
                    <td>Python, NumPy, обратный проход, кривые обучения</td>
                </tr>
            </tbody>
        </table>
    </div>
</section>

<!-- 6.1 -->
<section id="sec-6-1" class="content-section">
    <h1 class="section-title">6.1 Задача: как продифференцировать функцию с миллионом параметров</h1>
    <p class="section-subtitle">Аналитические формулы для слоя и систематическое цепное правило для всего графа</p>
    <div class="tts-player" data-section="sec-6-1">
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
        $\mathcal{L}(\theta)$ по вектору параметров $\theta \in \mathbb{R}^n$,
        где $n$ может достигать миллионов и миллиардов. Модуль 5 дал геометрическую
        картину: нужно двигаться против градиента. Но как вычислить сам градиент,
        если функция задана не формулой, которую можно раскрыть, а вычислительным
        графом из десятков слоёв?
    </p>
    <div class="callout callout-definition">
        <div class="callout-title">Две подзадачи</div>
        <p style="margin:0.3rem 0;">
            <b>1. Локальная.</b> Продифференцировать один типовой слой — матричное
            выражение вида $XW+b$, $\|XW-Y\|_F^2$, $\sigma(z)$ — не расписывая его
            покомпонентно по всем параметрам.
        </p>
        <p style="margin:0.3rem 0 0;">
            <b>2. Глобальная.</b> Скомпоновать локальные производные вдоль всего
            вычислительного графа по цепному правилу. Именно это и называется
            <b>обратным распространением ошибки</b> (backpropagation).
        </p>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Почему численные разности не подходят</div>
        Для функции $f:\mathbb{R}^n\to\mathbb{R}$ приближение
        $\partial f/\partial x_i \approx \bigl(f(x+h e_i)-f(x)\bigr)/h$
        требует как минимум двух вычислений функции на каждую координату.
        При $n=10^6$ это два миллиона прямых проходов на один градиент.
        Автоматическое дифференцирование в обратном режиме даёт все $n$
        производных за <b>один</b> обратный проход, сохраняя при этом точность
        машинной арифметики, а не ошибку шага $h$.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример на маленькой функции</div>
        <p style="margin:0.3rem 0;">
            Возьмём $f(x,y,z)=xy+z^2$ в точке $(x,y,z)=(2,3,1)$.
            Прямой проход: $u_1=xy=6$, $u_2=z^2=1$, $f=u_1+u_2=7$.
            Аналитический градиент: $\nabla f=(y,\,x,\,2z)=(3,\,2,\,2)$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Обратный проход по графу даёт все три компоненты сразу:
            $\bar u_1=\bar u_2=1$, $\bar x=\bar u_1y=3$, $\bar y=\bar u_1x=2$, $\bar z=\bar u_2\cdot 2z=2$.
            Численные разности при $h=10^{-3}$ потребовали бы $2n=6$ вычислений функции,
            а обратный режим — одно. Уже на $n=3$ экономия заметна, а при $n=10^6$
            обратный режим в миллион раз дешевле прямого.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Стоимость градиента: численные разности, прямой и обратный режимы</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Ползунок задаёт число параметров $n$ по логарифмической шкале. Столбцы
            показывают, сколько вычислений функции нужно для одного полного градиента.
            Обратите внимание: высота третьего столбца не зависит от $n$.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Параметров $n = 10^{k}$: <span id="val-m6-cost-n" style="font-weight:700; color:var(--primary);">3</span></label>
                <input type="range" id="slider-m6-cost-n" min="1" max="6" step="1" value="3">
            </div>
        </div>
        <div id="plot-m6-cost" class="plot-container" style="min-height:420px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-cost-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Ключевой тезис</div>
        Backpropagation — это не «ещё один метод оптимизации» и не приближение.
        Это точное вычисление градиента составной функции, организованное так,
        чтобы повторно использовать уже посчитанные промежуточные величины.
        Вся математика модуля — это матричные формулы производных и цепное правило.
    </div>
</section>

<!-- 6.2 -->
<section id="sec-6-2" class="content-section">
    <h1 class="section-title">6.2 Соглашения матричного дифференцирования</h1>
    <p class="section-subtitle">Форма производной, denominator layout и проверка размерностей на каждом шаге</p>
    <div class="tts-player" data-section="sec-6-2">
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
        <div class="callout-title">Производная скаляра по вектору</div>
        Для $f:\mathbb{R}^n\to\mathbb{R}$ производная по вектору $x$ — это градиент
        той же формы, что и $x$:
        $$\nabla_x f = \left(\frac{\partial f}{\partial x_1},\ldots,\frac{\partial f}{\partial x_n}\right)^{T}\in\mathbb{R}^{n}.$$
        В курсе используется соглашение вектора-столбца. Разные источники читают
        «denominator layout» по-разному, поэтому фиксация соглашения обязательна.
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Производная скаляра по матрице</div>
        Для $W\in\mathbb{R}^{m\times n}$ производная $\partial f/\partial W$ — матрица
        той же формы $m\times n$ с элементами
        $$\left(\frac{\partial f}{\partial W}\right)_{ij}=\frac{\partial f}{\partial W_{ij}}.$$
        Это честно покомпонентное определение; компактные формулы ниже — лишь запись
        результата такого дифференцирования.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Правило формы</div>
        Производная скаляра по объекту всегда имеет форму этого объекта.
        Если градиент по матрице $W$ формы $m\times n$ получился формы $n\times m$,
        то где-то потеряно или добавлено лишнее транспонирование. Это самая частая
        ошибка при матричном дифференцировании, и явное отслеживание форм на каждом
        шаге — содержательный инструмент поиска ошибок, а не формальность.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример проверки форм</div>
        <p style="margin:0.3rem 0;">
            Для $f(x)=a^{T}x$ при $a,x\in\mathbb{R}^{n}$ градиент
            $\nabla_x f=a$ имеет форму $n\times 1$ — совпадает с $x$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Для $f(W)=\operatorname{tr}(A^{T}W)$ при $A,W\in\mathbb{R}^{m\times n}$
            производная $\partial f/\partial W=A$ имеет форму $m\times n$ — совпадает с $W$.
        </p>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример: проверка формы на конкретных числах</div>
        <p style="margin:0.3rem 0;">
            Для $f(x)=a^{T}x$ с $a=(1,2,3)^{T}$ и $x=(4,5,6)^{T}$:
            $f=1\cdot4+2\cdot5+3\cdot6=32$, а $\nabla_x f=a=(1,2,3)^{T}$ — форма $3\times1$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Для $f(W)=\operatorname{tr}(A^{T}W)$ с
            $A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$ и
            $W=\begin{pmatrix}0.5&-1\\2&0.5\end{pmatrix}$:
            $f=1\cdot0.5+2\cdot(-1)+3\cdot2+4\cdot0.5=6.5$, а
            $\partial f/\partial W=A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$ —
            форма $2\times2$, совпадает с $W$.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Контролёр форм: производная и её матрица</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите форму матрицы $W$ и проверьте, как выглядит $\partial f/\partial W$.
            Переключатель «транспонировать» показывает типичную ошибку: производная
            перестаёт совпадать по форме с $W$, и дальше цепное правило ломается.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Строк $m$: <span id="val-m6-shape-m" style="font-weight:700; color:var(--primary);">3</span></label>
                <input type="range" id="slider-m6-shape-m" min="2" max="6" step="1" value="3">
            </div>
            <div class="control-group">
                <label>Столбцов $n$: <span id="val-m6-shape-n" style="font-weight:700; color:var(--primary);">4</span></label>
                <input type="range" id="slider-m6-shape-n" min="2" max="6" step="1" value="4">
            </div>
            <div class="control-group">
                <label style="display:flex; align-items:center; gap:0.5rem; margin-top:1.6rem;">
                    <input type="checkbox" id="chk-m6-shape-transpose">
                    Транспонировать результат
                </label>
            </div>
        </div>
        <div id="plot-m6-shape" class="plot-container" style="min-height:420px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-shape-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Почему это важно в коде</div>
        В PyTorch градиент параметра всегда имеет ту же форму, что и параметр.
        Если вручную реализовать слой и вернуть градиент транспонированной формы,
        ошибка проявится не сразу: broadcast может молча растянуть неверный тензор,
        и обучение просто перестанет сходиться. Явная проверка
        <code>grad.shape == param.shape</code> ловит такие ошибки раньше.
    </div>
</section>

<!-- 6.3 -->
<section id="sec-6-3" class="content-section">
    <h1 class="section-title">6.3 Базовые формулы матричного дифференцирования</h1>
    <p class="section-subtitle">Линейная и квадратичная формы, норма невязки и формулы со следом</p>
    <div class="tts-player" data-section="sec-6-3">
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
        <div class="callout-title">Каталог формул</div>
        <p style="margin:0.3rem 0;">Для фиксированного $a\in\mathbb{R}^{n}$:
        $$\nabla_x\, a^{T}x = a.$$</p>
        <p style="margin:0.3rem 0;">Для симметричной $A\in\mathbb{R}^{n\times n}$:
        $$\nabla_x\, x^{T}Ax = 2Ax.$$</p>
        <p style="margin:0.3rem 0;">Для $A\in\mathbb{R}^{m\times n}$, $b\in\mathbb{R}^{m}$:
        $$\nabla_x\,\|Ax-b\|_2^2 = 2A^{T}(Ax-b).$$</p>
        <p style="margin:0.3rem 0 0;">Для матриц подходящих форм:
        $$\nabla_A\,\operatorname{tr}(A^{T}B)=B,\qquad
          \nabla_A\, a^{T}Ab=ab^{T}.$$</p>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Покомпонентная проверка линейной формы</div>
        Если $f(x)=a^{T}x=\sum_i a_i x_i$, то $\partial f/\partial x_i=a_i$.
        Следовательно, $\nabla_x f=(a_1,\ldots,a_n)^{T}=a$ — ровно та же форма,
        что и $x$. Для квадратичной формы
        $f(x)=x^{T}Ax=\sum_{i,j}A_{ij}x_ix_j$ дифференцирование по $x_k$ даёт
        $\sum_j A_{kj}x_j+\sum_i A_{ik}x_i=2\sum_j A_{kj}x_j$ при $A=A^{T}$,
        то есть $2Ax$.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Норма невязки и нормальное уравнение</div>
        Раскрывая $\|Ax-b\|_2^2=x^{T}A^{T}Ax-2b^{T}Ax+b^{T}b$ и применяя две
        предыдущие формулы, получаем
        $\nabla_x\|Ax-b\|_2^2=2A^{T}Ax-2A^{T}b=2A^{T}(Ax-b)$.
        Приравнивание к нулю даёт нормальное уравнение $A^{T}Ax=A^{T}b$ —
        тот же результат, который в Модуле 2 был получен геометрически через
        ортогональную проекцию.
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Формулы со следом</div>
        Для квадратной матрицы $M$ величина $\operatorname{tr}(M)=\sum_i M_{ii}$,
        а $\|M\|_F^2=\operatorname{tr}(M^{T}M)$. Линейность следа и правило
        $\nabla_A\operatorname{tr}(A^{T}B)=B$ позволяют дифференцировать матричные
        выражения, не расписывая сумму по всем элементам.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример по каталогу формул</div>
        <p style="margin:0.3rem 0;">
            Линейная форма: $a=(1,-2,2)^{T}$, $x=(3,1,-1)^{T}$,
            $a^{T}x=3-2-2=-1$, $\nabla_x a^{T}x=a=(1,-2,2)^{T}$.
        </p>
        <p style="margin:0.3rem 0;">
            Квадратичная форма: $A=\begin{pmatrix}2&1\\1&3\end{pmatrix}$, $x=(1,-2)^{T}$.
            Тогда $Ax=(0,-5)^{T}$, $x^{T}Ax=10$, а $\nabla_x x^{T}Ax=2Ax=(0,-10)^{T}$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Норма невязки: $A=\begin{pmatrix}1&0\\0&2\end{pmatrix}$, $b=(1,1)^{T}$, $x=(2,1)^{T}$.
            $Ax=(2,2)^{T}$, $Ax-b=(1,1)^{T}$, поэтому
            $\nabla_x\|Ax-b\|_2^2=2A^{T}(Ax-b)=2(1,2)^{T}=(2,4)^{T}$.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Три формы в 3D: плоскость, чаша и норма невязки</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите выражение и точку. Поверхность показывает функцию, красная точка —
            выбранную точку, зелёная стрелка — направление градиента $\nabla f$ в плоскости $xy$.
            Для линейной формы поверхность плоская, для квадратичной — чаша,
            для нормы невязки — вытянутая чаша с минимумом в решении МНК.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Выражение:</label>
                <select id="select-m6-forms">
                    <option value="linear">aᵀx — линейная форма</option>
                    <option value="quadratic" selected>xᵀAx — квадратичная форма</option>
                    <option value="norm">‖Ax − b‖₂² — норма невязки</option>
                </select>
            </div>
            <div class="control-group">
                <label>Точка $x_0$: <span id="val-m6-forms-x" style="font-weight:700; color:var(--primary);">0.6</span></label>
                <input type="range" id="slider-m6-forms-x" min="-2" max="2" step="0.1" value="0.6">
            </div>
            <div class="control-group">
                <label>Точка $y_0$: <span id="val-m6-forms-y" style="font-weight:700; color:var(--primary);">-0.5</span></label>
                <input type="range" id="slider-m6-forms-y" min="-2" max="2" step="0.1" value="-0.5">
            </div>
        </div>
        <div id="plot-m6-forms" class="plot-container" style="min-height:520px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-forms-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 6.4 -->
<section id="sec-6-4" class="content-section">
    <h1 class="section-title">6.4 Дифференцирование по матрице: линейный слой</h1>
    <p class="section-subtitle">Норма Фробениуса, след и градиент $\partial L/\partial W=2X^{T}(XW-Y)$</p>
    <div class="tts-player" data-section="sec-6-4">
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
        <div class="callout-title">Постановка задачи</div>
        Даны $X\in\mathbb{R}^{N\times d}$, $W\in\mathbb{R}^{d\times k}$,
        $Y\in\mathbb{R}^{N\times k}$ и
        $$L(W)=\|XW-Y\|_F^2=\sum_{i=1}^{N}\sum_{j=1}^{k}\bigl((XW)_{ij}-Y_{ij}\bigr)^2.$$
        Нужно найти $\partial L/\partial W$ — матрицу той же формы $d\times k$, что и $W$.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Вывод через след</div>
        Для любой матрицы $M$ выполнено $\|M\|_F^2=\operatorname{tr}(M^{T}M)$.
        Поэтому
        $$L(W)=\operatorname{tr}\bigl((XW-Y)^{T}(XW-Y)\bigr).$$
        Раскрывая и используя линейность следа, получаем
        $$L(W)=\operatorname{tr}(W^{T}X^{T}XW)-2\operatorname{tr}(Y^{T}XW)+\operatorname{tr}(Y^{T}Y).$$
        Применяя $\nabla_A\operatorname{tr}(A^{T}B)=B$ и правило произведения
        с контролем порядка множителей, приходим к
        $$\frac{\partial L}{\partial W}=2X^{T}(XW-Y).$$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Проверка размерностей</div>
        $X^{T}$ имеет форму $d\times N$, матрица $XW-Y$ — форму $N\times k$,
        их произведение — форму $d\times k$, совпадающую с формой $W$.
        Это прямое подтверждение правила 6.2. При $k=1$ формула превращается
        в знакомый градиент $\nabla_w\|Xw-y\|_2^2=2X^{T}(Xw-y)$.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример</div>
        Пусть
        $X=\begin{pmatrix}1&0\\0&1\\1&1\end{pmatrix}$,
        $W=\begin{pmatrix}1&0.5\\-0.5&1\end{pmatrix}$,
        $Y=\begin{pmatrix}0.5&1\\1&0.5\\1&2\end{pmatrix}$.
        Тогда $XW=\begin{pmatrix}1&0.5\\-0.5&1\\0.5&1.5\end{pmatrix}$,
        $XW-Y=\begin{pmatrix}0.5&-0.5\\-1.5&0.5\\-0.5&-0.5\end{pmatrix}$,
        а
        $$\frac{\partial L}{\partial W}=2X^{T}(XW-Y)
          =\begin{pmatrix}-4&-1\\-2&-1\end{pmatrix}.$$
        Обратите внимание: градиент имеет форму $2\times2$, как и $W$.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Градиентный спуск по двум весам линейного слоя</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Два диагональных веса $w_{11},w_{22}$ меняются, остальные фиксированы.
            Линии уровня — значения $L(W)$; траектория показывает шаги
            $W\leftarrow W-\eta\,\partial L/\partial W$. Меняйте шаг и смотрите,
            как меняется сходимость.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Шаг обучения $\eta$: <span id="val-m6-linear-lr" style="font-weight:700; color:var(--primary);">0.08</span></label>
                <input type="range" id="slider-m6-linear-lr" min="0.01" max="0.25" step="0.01" value="0.08">
            </div>
            <div class="control-group">
                <label>Число шагов: <span id="val-m6-linear-steps" style="font-weight:700; color:var(--primary);">18</span></label>
                <input type="range" id="slider-m6-linear-steps" min="1" max="40" step="1" value="18">
            </div>
        </div>
        <div id="plot-m6-linear-layer" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-linear-layer-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Связь с фреймворками</div>
        Именно эту формулу использует любой фреймворк при обучении полносвязного
        слоя без активации. В коде она выглядит как <code>grad_W = X.T @ (X @ W - Y) * 2</code>.
        Для батча из $N$ объектов это одно матричное умножение, а не цикл по $Ndk$
        элементам — в этом и состоит выигрыш матричного дифференцирования.
    </div>
</section>

<!-- 6.5 -->
<section id="sec-6-5" class="content-section">
    <h1 class="section-title">6.5 Правило цепочки в матричной форме</h1>
    <p class="section-subtitle">Матрица Якоби, композиция отображений и происхождение backpropagation</p>
    <div class="tts-player" data-section="sec-6-5">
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
        <div class="callout-title">Теорема: цепное правило для составных функций</div>
        Пусть $y=f(x)$, где $x\in\mathbb{R}^{n}$, $y\in\mathbb{R}^{m}$,
        и $z=g(y)$, где $z\in\mathbb{R}^{p}$. Если $f$ и $g$ дифференцируемы,
        то матрица Якоби композиции $z=g(f(x))$ равна произведению матриц Якоби:
        $$J_{z,x}=J_{z,y}\,J_{y,x},$$
        где $J_{z,y}\in\mathbb{R}^{p\times m}$,
        $J_{y,x}\in\mathbb{R}^{m\times n}$, а результат имеет форму $p\times n$.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Скалярная потеря и обратный проход</div>
        Для скалярной функции потерь $L$ на конце цепочки $p=1$ якобиан $J_{L,y}$
        — это градиент $\nabla_y L$, записанный строкой. Тогда
        $$\nabla_x L=J_{y,x}^{T}\,\nabla_y L.$$
        Градиент по входу слоя получается умножением <b>транспонированного</b>
        якобиана слоя на градиент, пришедший с последующего слоя. Именно эта формула,
        применённая последовательно от последнего слоя к первому, и есть backpropagation.
        Ничего сверх многомерного цепного правила в ней не содержится.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: два линейных слоя без активации</div>
        Пусть $h=Wx$ и $L=\|h-y\|_2^2$. Тогда $\nabla_h L=2(h-y)$,
        а якобиан $h$ по $x$ равен самой матрице $W$, поскольку отображение линейно.
        По цепному правилу
        $$\nabla_x L=W^{T}\nabla_h L=2W^{T}(Wx-y).$$
        Это совпадает с прямым дифференцированием $\|Wx-y\|_2^2$ по $x$
        по формуле 6.3 — одна и та же функция, два способа вычисления.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример композиции</div>
        <p style="margin:0.3rem 0;">
            Пусть $W=\begin{pmatrix}1&2\\0&1\end{pmatrix}$, $x=(2,1)^{T}$,
            тогда $h=Wx=(4,1)^{T}$. При цели $y=(3,1)^{T}$ имеем
            $h-y=(1,0)^{T}$ и $L=\|h-y\|_2^2=1$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Прямой градиент по $h$: $\nabla_h L=2(h-y)=(2,0)^{T}$.
            По цепному правилу
            $\nabla_x L=W^{T}\nabla_h L
            =\begin{pmatrix}1&0\\2&1\end{pmatrix}(2,0)^{T}=(2,4)^{T}$.
            Прямое дифференцирование $L=(x_1+2x_2-3)^2+(x_2-1)^2$
            по $x=(2,1)$ даёт тот же результат.
        </p>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Матрица Якоби</div>
        Для $f:\mathbb{R}^{n}\to\mathbb{R}^{m}$ матрица Якоби имеет форму $m\times n$:
        $$(J_f)_{ij}=\frac{\partial f_i}{\partial x_j}.$$
        Для линейного отображения $f(x)=Ax$ она постоянна и равна $A$.
        Для покомпонентной активации $\phi(z)=(\varphi(z_1),\ldots,\varphi(z_m))$
        она диагональна: $J_\phi=\operatorname{diag}(\varphi'(z_1),\ldots,\varphi'(z_m))$.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Композиция линейных отображений: квадрат под действием $A$, затем $B$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Единичный квадрат сначала растягивается и сдвигается матрицей $A$,
            затем поворачивается и сжимается матрицей $B(\theta)$. Итоговое
            отображение имеет якобиан $J=BA$; его определитель показывает,
            во сколько раз изменилась площадь.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Угол поворота $\theta$: <span id="val-m6-chain-theta" style="font-weight:700; color:var(--primary);">35°</span></label>
                <input type="range" id="slider-m6-chain-theta" min="0" max="180" step="1" value="35">
            </div>
        </div>
        <div id="plot-m6-chain" class="plot-container" style="min-height:500px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-chain-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Почему порядок множителей важен</div>
        Матричное умножение некоммутативно: $J_{z,y}J_{y,x}\ne J_{y,x}J_{z,y}$
        в общем случае. Поэтому при обратном проходе градиент всегда умножается
        на транспонированный якобиан <b>слева</b>. Перестановка множителей —
        вторая по частоте ошибка после потери транспонирования.
    </div>
</section>

<!-- 6.6 -->
<section id="sec-6-6" class="content-section">
    <h1 class="section-title">6.6 Вычислительный граф</h1>
    <p class="section-subtitle">Узлы-операции, листья-параметры и корень-потеря; что сохранять для обратного прохода</p>
    <div class="tts-player" data-section="sec-6-6">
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
        <div class="callout-title">Определение вычислительного графа</div>
        Вычислительным графом называется ориентированный ациклический граф,
        узлы которого — элементарные операции (сложение, умножение, применение
        функции активации и так далее) или входные переменные, а рёбра указывают,
        какие значения передаются от одной операции к другой в качестве аргументов.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Структура графа нейросети</div>
        Любое выражение, задающее нейросеть, раскладывается в такой граф: каждый
        линейный слой, каждая активация и финальная функция потерь становятся узлом,
        входные данные и параметры — листьями, значение функции потерь — единственным
        корневым узлом (стоком). Граф фиксирует порядок вычислений и то, какие
        промежуточные значения нужно сохранить для последующего дифференцирования.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример графа для скалярной сети</div>
        Для $L=\bigl(\sigma(wx+b)-y\bigr)^2$ при скалярных $w,x,b,y$:
        $$u_1=wx,\qquad u_2=u_1+b,\qquad u_3=\sigma(u_2),\qquad u_4=u_3-y,\qquad L=u_4^2.$$
        Узлы $u_1,\ldots,u_4$ — промежуточные операции; листья — $w,x,b,y$;
        корень — $L$. В обратном проходе понадобятся значения $u_1,u_2,u_3,u_4$,
        поэтому прямой проход их сохраняет.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример: прямой и обратный проход</div>
        <p style="margin:0.3rem 0;">
            Возьмём $w=1.5$, $x=1$, $b=-0.5$, $y=0.8$. Прямой проход:
            $u_1=wx=1.5$, $u_2=u_1+b=1$, $a=\sigma(1)\approx0.7311$,
            $u_4=a-y\approx-0.0689$, $L=u_4^2\approx0.004753$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Обратный проход: $\bar u_4=2u_4\approx-0.1379$,
            $\bar u_2=\bar u_4\,a(1-a)\approx-0.02711$, $\bar u_1=\bar u_2$.
            Отсюда $\partial L/\partial w=\bar u_1x\approx-0.02711$,
            $\partial L/\partial x=\bar u_1w\approx-0.04066$,
            $\partial L/\partial b=\bar u_2\approx-0.02711$,
            $\partial L/\partial y=-\bar u_4\approx0.1379$.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Граф и обратный проход: значения узлов и сопряжённые величины</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Меняйте входы $w,x,b,y$. Слева — граф с текущими значениями узлов,
            справа — градиенты по листьям. Сопряжённые величины
            $\bar u_i=\partial L/\partial u_i$ вычисляются от корня к листьям.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>$w$: <span id="val-m6-graph-w" style="font-weight:700; color:var(--primary);">1.5</span></label>
                <input type="range" id="slider-m6-graph-w" min="-2.5" max="2.5" step="0.1" value="1.5">
            </div>
            <div class="control-group">
                <label>$x$: <span id="val-m6-graph-x" style="font-weight:700; color:var(--primary);">1.0</span></label>
                <input type="range" id="slider-m6-graph-x" min="-2.5" max="2.5" step="0.1" value="1.0">
            </div>
            <div class="control-group">
                <label>$b$: <span id="val-m6-graph-b" style="font-weight:700; color:var(--primary);">-0.5</span></label>
                <input type="range" id="slider-m6-graph-b" min="-2.5" max="2.5" step="0.1" value="-0.5">
            </div>
            <div class="control-group">
                <label>$y$: <span id="val-m6-graph-y" style="font-weight:700; color:var(--primary);">0.8</span></label>
                <input type="range" id="slider-m6-graph-y" min="-2.5" max="2.5" step="0.1" value="0.8">
            </div>
        </div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-m6-graph" class="plot-container" style="min-height:460px; background:#ffffff;"></div>
            <div id="plot-m6-graph-grad" class="plot-container" style="min-height:460px; background:#ffffff;"></div>
        </div>
        <div id="m6-graph-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Память и повторное использование</div>
        Прямой проход сохраняет значения всех узлов, потому что производные
        элементарных операций выражаются через них: для $u_4^2$ нужен $u_4$,
        для $\sigma(u_2)$ — $u_2$, для произведения — оба множителя.
        Именно этот сохранённый граф (в PyTorch — <code>grad_fn</code> и
        сохранённые тензоры) и обходится в обратном порядке.
    </div>
</section>

<!-- 6.7 -->
<section id="sec-6-7" class="content-section">
    <h1 class="section-title">6.7 Прямой и обратный режимы автоматического дифференцирования</h1>
    <p class="section-subtitle">Два порядка обхода графа, одинаковый результат и разная стоимость</p>
    <div class="tts-player" data-section="sec-6-7">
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
        <div class="callout-title">Автоматическое дифференцирование</div>
        Это механическая процедура вычисления точных (не приближённых, в отличие
        от численного дифференцирования) производных функции, заданной вычислительным
        графом, путём применения цепного правила к каждому узлу графа. Существуют
        два порядка обхода: прямой и обратный.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Прямой режим (forward mode)</div>
        Вместе со значением каждого узла $u_i$ вычисляется его производная по одной
        заранее выбранной входной переменной $x_j$:
        $\dot u_i=\partial u_i/\partial x_j$. Для узла $u_k=f(u_i,u_l)$
        производная считается по правилу суммы, произведения или композиции,
        применённому к уже известным $\dot u_i,\dot u_l$. Например, для
        $u_k=u_i u_l$:
        $$\dot u_k=\dot u_i\,u_l+u_i\,\dot u_l.$$
        Один проход даёт производную выхода по одной входной переменной;
        для градиента по $n$ входам нужно $n$ проходов.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Обратный режим (reverse mode)</div>
        Сначала выполняется полный прямой проход, вычисляющий и сохраняющий значения
        всех узлов. Затем в обратном порядке, от выхода к входам, вычисляются
        сопряжённые величины $\bar u_i=\partial L/\partial u_i$ по формуле,
        суммирующей вклад узла через все узлы, в вычислении которых он участвовал:
        $$\bar u_i=\sum_{s:\;u_i\in\mathrm{args}(u_s)}\bar u_s\,\frac{\partial u_s}{\partial u_i}.$$
        Это прямое обобщение цепного правила 6.5 на граф произвольной структуры.
        Один полный обратный проход даёт производные выхода по всем входам одновременно.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Сравнение стоимости</div>
        Для функции $f:\mathbb{R}^{n}\to\mathbb{R}^{m}$ прямой режим требует порядка
        $n$ проходов (по одному на каждую входную переменную, если нужен полный
        якобиан), обратный — порядка $m$ проходов. Функция потерь нейросети — это
        отображение из пространства параметров размерности $n$ (миллионы) в
        $\mathbb{R}$ ($m=1$): обратный режим даёт градиент по всем $n$ параметрам
        за один проход, тогда как прямой потребовал бы $n$ отдельных проходов.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример стоимости режимов</div>
        <p style="margin:0.3rem 0;">
            Для $f(x,y,z)=xy+\sin z$ ($n=3$, $m=1$) прямой режим требует трёх проходов
            — по одному на каждую входную переменную, — а обратный — одного.
            Отношение стоимостей $3:1$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Для функции потерь с $n=10^6$ параметрами и одним скалярным выходом
            ($m=1$) обратный режим по-прежнему требует одного прохода, а прямой — $10^6$.
            Именно эта асимметрия формы и делает backpropagation стандартом обучения.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Стоимость прямого и обратного режимов при разных $n$ и $m$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Задайте число входов $n$ (степень десяти) и число выходов $m$.
            По оси $y$ — число проходов по графу в логарифмической шкале.
            Для нейросети $m=1$, поэтому обратный режим резко выигрывает.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Входов $n=10^{k}$: <span id="val-m6-modes-n" style="font-weight:700; color:var(--primary);">6</span></label>
                <input type="range" id="slider-m6-modes-n" min="1" max="6" step="1" value="6">
            </div>
            <div class="control-group">
                <label>Выходов $m$: <span id="val-m6-modes-m" style="font-weight:700; color:var(--primary);">1</span></label>
                <input type="range" id="slider-m6-modes-m" min="1" max="100" step="1" value="1">
            </div>
        </div>
        <div id="plot-m6-modes" class="plot-container" style="min-height:480px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-modes-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Живой autograd-граф</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Собирайте выражение из узлов слева направо: каждая операция применяется
            к текущему результату. Приложение строит DAG, выполняет прямой проход,
            а затем анимирует обратный: по рёбрам «текут» градиенты, у каждого узла
            видны локальная производная и произведение. Переключатель режима
            показывает, сколько проходов нужно прямому и обратному режимам.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Добавить операцию:</label>
                <select id="select-autograd-op">
                    <option value="sin">sin(·)</option>
                    <option value="exp">exp(·)</option>
                    <option value="log">log(·)</option>
                    <option value="sq">(·)²</option>
                    <option value="addx">(·) + x</option>
                    <option value="mulx">(·) × x</option>
                    <option value="mulsq">(·) × x²</option>
                    <option value="addc">(·) + c</option>
                    <option value="mulc">(·) × c</option>
                </select>
            </div>
            <div class="control-group">
                <label>Вход $x$: <span id="val-autograd-x" style="font-weight:700; color:var(--primary);">0.70</span></label>
                <input type="range" id="slider-autograd-x" min="-2" max="2" step="0.05" value="0.7">
            </div>
            <div class="control-group">
                <label>Константа $c$: <span id="val-autograd-c" style="font-weight:700; color:var(--primary);">1.00</span></label>
                <input type="range" id="slider-autograd-c" min="-2" max="2" step="0.05" value="1">
            </div>
            <div class="control-group">
                <label>&nbsp;</label>
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                    <button class="btn" id="btn-autograd-add">Добавить узел</button>
                    <button class="btn btn-secondary" id="btn-autograd-undo">Убрать</button>
                    <button class="btn btn-secondary" id="btn-autograd-clear">Сброс</button>
                </div>
            </div>
        </div>
        <div class="controls-grid" style="margin-top:0.6rem;">
            <div class="control-group">
                <label>Режим:</label>
                <select id="select-autograd-mode">
                    <option value="reverse" selected>Обратный (reverse)</option>
                    <option value="forward">Прямой (forward)</option>
                </select>
            </div>
            <div class="control-group">
                <label>&nbsp;</label>
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                    <button class="btn" id="btn-autograd-play">Запустить</button>
                    <button class="btn btn-secondary" id="btn-autograd-step">Шаг</button>
                    <button class="btn btn-secondary" id="btn-autograd-preset1">Пример: x·sin x</button>
                    <button class="btn btn-secondary" id="btn-autograd-preset2">Пример: exp(x)·x²</button>
                </div>
            </div>
            <div class="control-group">
                <label>Проходов:</label>
                <span id="autograd-passes" class="badge badge-theory" style="font-size:0.9rem;">1</span>
            </div>
        </div>
        <div id="autograd-expression" class="callout callout-definition" style="margin-top:0.8rem;"></div>
        <div id="autograd-graph" class="autograd-graph" style="margin-top:1rem;"></div>
        <div id="autograd-log" class="callout callout-theory" style="margin-top:1rem; max-height:360px; overflow:auto;"></div>
        <div id="autograd-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Не «лучше по построению», а лучше для данной формы</div>
        Обратный режим не является универсально эффективнее. Если функция имеет
        один вход и миллион выходов, выгоднее прямой режим. Глубокое обучение
        целиком построено на обратном режиме из-за односторонней асимметрии формы
        функции потерь: много параметров на входе, один скаляр на выходе.
    </div>
</section>

<!-- 6.8 -->
<section id="sec-6-8" class="content-section">
    <h1 class="section-title">6.8 NN-приложение: обратное распространение ошибки как частный случай</h1>
    <p class="section-subtitle">Слоистая структура графа, дельта слоя и формулы для $\partial L/\partial W_l$, $\partial L/\partial b_l$</p>
    <div class="tts-player" data-section="sec-6-8">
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
        <div class="callout-title">Формализация сети из $K$ слоёв</div>
        <p style="margin:0.3rem 0;">Вход $a_0=x$; для $l=1,\ldots,K$:
        $$z_l=W_l a_{l-1}+b_l,\qquad a_l=\phi(z_l),$$
        функция потерь $L(a_K,y)$.</p>
        <p style="margin:0.3rem 0 0;">Обратный проход начинается с $\delta_K=\partial L/\partial z_K$
        и идёт к первому слою.</p>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Формулы обратного прохода</div>
        <p style="margin:0.3rem 0;">Для покомпонентной активации:
        $$\delta_l=\frac{\partial L}{\partial z_l}
          =\frac{\partial L}{\partial a_l}\odot\varphi'(z_l),$$
        где $\odot$ — поэлементное произведение.</p>
        <p style="margin:0.3rem 0;">Градиент передаётся на предыдущий слой:
        $$\frac{\partial L}{\partial a_{l-1}}=W_l^{T}\delta_l.$$</p>
        <p style="margin:0.3rem 0 0;">Градиенты параметров текущего слоя:
        $$\frac{\partial L}{\partial W_l}=\delta_l a_{l-1}^{T},\qquad
          \frac{\partial L}{\partial b_l}=\delta_l.$$</p>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Почему появляется поэлементное произведение</div>
        Якобиан покомпонентной активации диагонален:
        $J_\phi=\operatorname{diag}(\varphi'(z_1),\ldots,\varphi'(z_m))$.
        Умножение вектора на диагональную матрицу равносильно поэлементному
        произведению, поэтому матричное цепное правило 6.5 превращается в
        $\delta_l=\partial L/\partial a_l\odot\varphi'(z_l)$.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример обратного прохода</div>
        <p style="margin:0.3rem 0;">
            Сеть $a=\tanh(w_1x)$, $\hat y=w_2a$, $L=\tfrac12(\hat y-y)^2$ при
            $x=1$, $w_1=0.8$, $w_2=1.2$, $y=0.7$. Тогда
            $a=\tanh(0.8)\approx0.6640$, $\hat y\approx0.7968$, $L\approx0.004689$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Обратный проход: $\delta_{\text{out}}=\hat y-y\approx0.09684$,
            $\partial L/\partial w_2=\delta_{\text{out}}a\approx0.06431$,
            $\delta_z=\delta_{\text{out}}w_2\approx0.11621$,
            $\partial L/\partial w_1=\delta_z(1-a^2)x\approx0.06497$.
        </p>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Полный алгоритм</div>
        Вычислить $\delta_K$ из функции потерь, затем для
        $l=K,K-1,\ldots,1$ вычислить градиенты по $W_l$ и $b_l$ по приведённым
        формулам и передать $\delta_{l-1}=W_l^{T}\delta_l$ на предыдущий слой.
        Это в точности то, что выполняет любой современный фреймворк при вызове
        обратного прохода.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Ландшафт потерь двухслойной скалярной сети</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Сеть $a=\tanh(w_1x)$, $\hat y=w_2a$, потеря
            $L=\tfrac12(\hat y-y)^2$. Поверхность показывает $L(w_1,w_2)$
            при фиксированных $x,y$; точка и стрелка — текущие веса и
            направление $-\nabla L$, вычисленное обратным проходом.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>$w_1$: <span id="val-m6-backprop-w1" style="font-weight:700; color:var(--primary);">0.8</span></label>
                <input type="range" id="slider-m6-backprop-w1" min="-3" max="3" step="0.1" value="0.8">
            </div>
            <div class="control-group">
                <label>$w_2$: <span id="val-m6-backprop-w2" style="font-weight:700; color:var(--primary);">1.2</span></label>
                <input type="range" id="slider-m6-backprop-w2" min="-3" max="3" step="0.1" value="1.2">
            </div>
            <div class="control-group">
                <label>$x$: <span id="val-m6-backprop-x" style="font-weight:700; color:var(--primary);">1.0</span></label>
                <input type="range" id="slider-m6-backprop-x" min="-2" max="2" step="0.1" value="1.0">
            </div>
            <div class="control-group">
                <label>$y$: <span id="val-m6-backprop-y" style="font-weight:700; color:var(--primary);">0.7</span></label>
                <input type="range" id="slider-m6-backprop-y" min="-2" max="2" step="0.1" value="0.7">
            </div>
        </div>
        <div id="plot-m6-backprop" class="plot-container" style="min-height:520px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-backprop-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Нейро-песочница на canvas</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Нарисуйте кликами точки двух или трёх классов, выберите число скрытых слоёв,
            активацию и скорость обучения. Крошечная MLP обучается прямо в браузере:
            граница решения и кривая потерь перерисовываются в реальном времени.
            Кнопка «Показать градиенты» сравнивает аналитический градиент из обратного
            прохода с численной производной той же потери.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Класс для клика:</label>
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                    <button class="btn btn-primary nn-class-btn" data-class="0">класс 0</button>
                    <button class="btn btn-secondary nn-class-btn" data-class="1">класс 1</button>
                    <button class="btn btn-secondary nn-class-btn" data-class="2">класс 2</button>
                </div>
            </div>
            <div class="control-group">
                <label>Скрытых слоёв:</label>
                <select id="select-nn-layers">
                    <option value="1">1</option>
                    <option value="2" selected>2</option>
                </select>
            </div>
            <div class="control-group">
                <label>Активация:</label>
                <select id="select-nn-act">
                    <option value="tanh" selected>tanh</option>
                    <option value="relu">ReLU</option>
                    <option value="sigmoid">sigmoid</option>
                </select>
            </div>
            <div class="control-group">
                <label>Скорость $\eta$: <span id="val-nn-lr" style="font-weight:700; color:var(--primary);">0.079</span></label>
                <input type="range" id="slider-nn-lr" min="-2" max="0" step="0.05" value="-1.1">
            </div>
            <div class="control-group">
                <label>Классов:</label>
                <select id="select-nn-classes">
                    <option value="2" selected>2</option>
                    <option value="3">3</option>
                </select>
            </div>
        </div>
        <div class="controls-grid" style="margin-top:0.6rem;">
            <div class="control-group">
                <label>Действия:</label>
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                    <button class="btn" id="btn-nn-train">Обучить</button>
                    <button class="btn btn-secondary" id="btn-nn-reset">Сброс весов</button>
                    <button class="btn btn-secondary" id="btn-nn-grads">Показать градиенты</button>
                </div>
            </div>
            <div class="control-group">
                <label>Данные:</label>
                <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                    <button class="btn btn-secondary nn-preset" data-preset="moons">Две луны</button>
                    <button class="btn btn-secondary nn-preset" data-preset="three">Три облака</button>
                    <button class="btn btn-secondary nn-preset" data-preset="ring">Кольцо</button>
                    <button class="btn btn-secondary nn-preset" data-preset="xor">XOR</button>
                    <button class="btn btn-secondary" id="btn-nn-clear">Очистить</button>
                </div>
            </div>
        </div>
        <div class="grid-2 nn-sandbox-grid" style="margin-top:1rem;">
            <div style="min-width:0;">
                <canvas id="canvas-nn-boundary" class="nn-canvas" role="img" aria-label="Точки данных и граница решения обученной сети" style="width:100%; display:block; background:#ffffff; cursor:crosshair;"></canvas>
            </div>
            <div style="min-width:0;">
                <canvas id="canvas-nn-loss" class="nn-canvas" role="img" aria-label="Кривая потерь по шагам обучения" style="width:100%; display:block; background:#ffffff;"></canvas>
            </div>
        </div>
        <div id="nn-stats" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div id="nn-grads" class="callout callout-theory" style="margin-top:1rem; display:none;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Вся математика обратного прохода</div>
        Цепное правило 6.5, формула градиента линейного слоя 6.4 и поэлементное
        произведение для покомпонентных активаций — ничего сверх этого в
        backpropagation не требуется. Сложность реализации — не в математике,
        а в аккуратном отслеживании форм и накоплении градиентов при broadcast.
    </div>
</section>

<!-- 6.9 -->
<section id="sec-6-9" class="content-section">
    <h1 class="section-title">6.9 Softmax и кросс-энтропия: полный вывод градиента</h1>
    <p class="section-subtitle">Почему $\nabla_z L=p-y$ — без экспонент и логарифмов в ответе</p>
    <div class="tts-player" data-section="sec-6-9">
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
        <div class="callout-title">Softmax и кросс-энтропия</div>
        Для задачи классификации на $K$ классов выход сети — вектор логитов
        $z\in\mathbb{R}^{K}$. Softmax превращает его в распределение вероятностей:
        $$p_i=\frac{e^{z_i}}{\sum_{j=1}^{K}e^{z_j}}.$$
        Для истинного класса $c$ кросс-энтропия равна
        $$L=-\ln p_c=-z_c+\ln\sum_{j=1}^{K}e^{z_j}.$$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Градиент по логитам</div>
        Дифференцируя $L$ по $z_k$, получаем
        $$\frac{\partial L}{\partial z_k}=p_k-\mathbb{1}[k=c],$$
        то есть в векторной форме
        $$\nabla_z L=p-y,$$
        где $y$ — one-hot вектор истинного класса.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Вывод</div>
        Слагаемое $-z_c$ даёт $-1$ при $k=c$ и $0$ иначе; это индикатор
        $-\mathbb{1}[k=c]$. Слагаемое $\ln\sum_j e^{z_j}$ по цепному правилу
        даёт
        $$\frac{e^{z_k}}{\sum_j e^{z_j}}=p_k.$$
        Складывая, получаем $p_k-\mathbb{1}[k=c]$. В векторной записи это
        «предсказанное распределение минус истинное».
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример</div>
        Для $z=(1,2,0)$ и истинного класса $c=1$ (нумерация с нуля):
        $$p=\frac{(e^1,e^2,e^0)}{e^1+e^2+e^0}\approx(0.245,0.665,0.090),$$
        $$y=(0,1,0),\qquad \nabla_z L\approx(0.245,-0.335,0.090).$$
        Градиент по истинному классу отрицателен: чтобы уменьшить потерю,
        его логит нужно увеличивать.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Поверхность кросс-энтропии над двумя логитами</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Третий логит зафиксирован равным нулю. Меняйте $z_1,z_2$ и истинный
            класс; поверхность — значение $L$, стрелка в плоскости — градиент
            $p-y$. Видно, что минимум достигается при большом логите истинного
            класса.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>$z_1$: <span id="val-m6-softmax-z1" style="font-weight:700; color:var(--primary);">1.0</span></label>
                <input type="range" id="slider-m6-softmax-z1" min="-3" max="4" step="0.1" value="1.0">
            </div>
            <div class="control-group">
                <label>$z_2$: <span id="val-m6-softmax-z2" style="font-weight:700; color:var(--primary);">2.0</span></label>
                <input type="range" id="slider-m6-softmax-z2" min="-3" max="4" step="0.1" value="2.0">
            </div>
            <div class="control-group">
                <label>Истинный класс $c$:</label>
                <select id="select-m6-softmax-class">
                    <option value="0">0</option>
                    <option value="1" selected>1</option>
                    <option value="2">2</option>
                </select>
            </div>
        </div>
        <div id="plot-m6-softmax" class="plot-container" style="min-height:520px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-softmax-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Почему это стандарт классификации</div>
        Несмотря на то что softmax и логарифм по отдельности нелинейны, их
        композиция даёт простой градиент «предсказание минус истина». Это не
        случайность: softmax и кросс-энтропия образуют сопряжённую пару в смысле
        экспоненциального семейства распределений. Промышленные фреймворки часто
        реализуют их одним устойчивым узлом, чтобы не вычислять $e^{z_i}$ и
        логарифм по отдельности при больших логитах.
    </div>
</section>

<!-- 6.10 -->
<section id="sec-6-10" class="content-section">
    <h1 class="section-title">6.10 Выпуклые множества и функции многих переменных</h1>
    <p class="section-subtitle">Определения, критерий второго порядка и неравенство Йенсена в $\mathbb{R}^n$</p>
    <div class="tts-player" data-section="sec-6-10">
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
        <div class="callout-title">Выпуклое множество</div>
        Множество $C\subseteq\mathbb{R}^{n}$ называется выпуклым, если для любых
        $x,y\in C$ и любого $t\in[0,1]$ отрезок целиком лежит в $C$:
        $$tx+(1-t)y\in C.$$
        Это дословный перенос геометрической интуиции «множество содержит вместе
        с любыми двумя точками весь соединяющий их отрезок» без изменений в размерности.
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Выпуклая функция</div>
        Функция $f:\mathbb{R}^{n}\to\mathbb{R}$ выпукла, если её надграфик
        $\{(x,t):t\ge f(x)\}$ — выпуклое множество в $\mathbb{R}^{n+1}$.
        Эквивалентное и более практичное определение: для любых $x,y$ и
        $t\in[0,1]$
        $$f\bigl(tx+(1-t)y\bigr)\le t f(x)+(1-t)f(y).$$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Критерий второго порядка</div>
        Дважды дифференцируемая функция выпукла на выпуклом множестве тогда и
        только тогда, когда матрица Гессе положительно полуопределена:
        $$H(x)\succeq 0\quad\text{для всех }x.$$
        Строгая выпуклость, гарантирующая единственность минимума, обеспечивается
        условием $H(x)\succ0$.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Почему это объясняет знакомые задачи</div>
        Квадратичная функция $f(w)=\tfrac12w^{T}Aw-b^{T}w$ имеет постоянный
        Гессиан $A$; она выпукла тогда и только тогда, когда $A\succeq0$.
        Логистическая функция потерь одной переменной выпукла, а её сумма по
        объектам выборки остаётся выпуклой, поскольку сумма выпуклых функций
        выпукла. Линейная замена переменной (отступ $z_i=w^{T}x_i$ линеен по $w$)
        сохраняет выпуклость — отсюда точное утверждение: логистическая регрессия
        является выпуклой задачей по вектору весов любой размерности.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример: Гессиан и Йенсен</div>
        <p style="margin:0.3rem 0;">
            Для $f(x,y)=x^2+2y^2+xy$ Гессиан постоянен:
            $H=\begin{pmatrix}2&1\\1&4\end{pmatrix}$.
            Главные миноры $2>0$ и $\det H=7>0$, значит $H\succ0$ и функция строго выпукла.
            В точке $(1,-1)$: $f=2$, $\nabla f=(2x+y,\,x+4y)=(1,-3)$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Проверка Йенсена при $x=(0,0)$, $y=(2,2)$, $t=\tfrac12$:
            середина $(1,1)$ даёт $f=4$, а полусумма значений
            $\tfrac12 f(0,0)+\tfrac12 f(2,2)=8$. Неравенство $4\le8$ выполнено.
        </p>
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Неравенство Йенсена: хорда над графиком или под ним</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите функцию и положение точки на отрезке. Для выпуклой функции
            график лежит ниже хорды, для вогнутой — выше, для невыпуклой
            неравенство Йенсена нарушается на части отрезка.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Функция:</label>
                <select id="select-m6-convex-fn">
                    <option value="convex" selected>f(x) = x² — выпуклая</option>
                    <option value="concave">f(x) = −x² — вогнутая</option>
                    <option value="nonconvex">f(x) = x⁴ − 2x² — невыпуклая</option>
                </select>
            </div>
            <div class="control-group">
                <label>Параметр $t$: <span id="val-m6-convex-t" style="font-weight:700; color:var(--primary);">0.50</span></label>
                <input type="range" id="slider-m6-convex-t" min="0" max="1" step="0.01" value="0.5">
            </div>
        </div>
        <div id="plot-m6-convex" class="plot-container" style="min-height:480px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-convex-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Что даёт выпуклость на практике</div>
        Для выпуклой функции любой локальный минимум глобален, а градиентный спуск
        с подходящим шагом сходится к глобальному решению. Логистическая регрессия
        и SVM с выпуклой потерей попадают в этот класс. Многослойная сеть — нет:
        композиция линейных слоёв и нелинейностей разрушает выпуклость по
        совокупности параметров, и это предмет следующего пункта.
    </div>
</section>

<!-- 6.11 -->
<section id="sec-6-11" class="content-section">
    <h1 class="section-title">6.11 Ландшафт потерь нейросети: почему невыпуклость не фатальна</h1>
    <p class="section-subtitle">Произведение весов двух слоёв, гиперболические линии уровня и два глобальных минимума</p>
    <div class="tts-player" data-section="sec-6-11">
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
        <div class="callout-title">Невыпуклость функции потерь многослойной сети</div>
        <p>
            Функция потерь многослойной сети, в отличие от логистической регрессии,
            как правило невыпукла по совокупности параметров всех слоёв: композиция
            линейного слоя с нелинейной активацией и ещё одним линейным слоем в общем
            случае разрушает выпуклость по параметрам обоих слоёв одновременно.
            Простейший наглядный пример возникает даже без нелинейности.
        </p>
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Два слоя без активации: $L(u,v)=(uv-1)^2$</div>
        Для двух скалярных весов $u,v$ и цели $1$ потеря равна
        $$L(u,v)=(uv-1)^2.$$
        Её линии уровня $uv=\text{const}$ — гиперболы, а не эллипсы.
        Вдоль диагонали $u=v$ функция $L(t,t)=(t^2-1)^2$ имеет два симметричных
        глобальных минимума при $t=\pm1$ и локальный максимум между ними при $t=0$.
        Невыпуклость возникает уже из-за перемножения параметров двух слоёв,
        задолго до появления какой-либо нелинейной активации.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Численный пример: градиент и Гессиан</div>
        <p style="margin:0.3rem 0;">
            В точке $(u,v)=(1.4,\,0.6)$: $uv=0.84$, $L=(0.84-1)^2=0.0256$.
            Градиент $\nabla L=2(uv-1)(v,u)=2(-0.16)(0.6,1.4)=(-0.192,\,-0.448)$.
        </p>
        <p style="margin:0.3rem 0 0;">
            Гессиан
            $H=2\begin{pmatrix}v^2&2uv-1\\2uv-1&u^2\end{pmatrix}
            =\begin{pmatrix}0.72&1.36\\1.36&3.92\end{pmatrix}$;
            его определитель $0.9728>0$, след положителен, поэтому в этой точке он положительно определён.
            В точке $(0,0)$ тот же Гессиан равен $2\begin{pmatrix}0&-1\\-1&0\end{pmatrix}$
            с собственными значениями $\pm2$ — это седло, а не минимум.
        </p>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Следствие для оптимизации</div>
        Гарантии сходимости градиентного спуска к глобальному минимуму, доказанные
        для выпуклых функций, не переносятся на обучение сети автоматически.
        Тем не менее эмпирический и отчасти теоретически изученный факт состоит в
        том, что для достаточно широких и глубоких сетей многие локальные минимумы
        дают близкое по качеству решение, а типичные стационарные точки высокой
        размерности — сёдла, а не плохие локальные минимумы.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Граница доказанного и эмпирического</div>
        Важно честно разделять: для выпуклого случая доказано, что любой локальный
        минимум глобален; для невыпуклого обучения глубоких сетей полная строгая
        теория, объясняющая успех на практике, остаётся предметом активных
        исследований. В рамках курса фиксируем точную границу: что доказано,
        а что является эмпирическим наблюдением.
    </div>
    <div class="interactive-card" style="margin-top:1rem;">
        <div class="card-title-row">
            <h3>Невыпуклый ландшафт $L(u,v)=(uv-1)^2$: два минимума и седло</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Поверхность и её проекция на плоскость. Две синие точки — глобальные
            минимумы $(1,1)$ и $(-1,-1)$; красная точка — седло $(0,0)$.
            Сдвигайте текущую точку и смотрите, куда направлен антиградиент.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>$u$: <span id="val-m6-nonconvex-u" style="font-weight:700; color:var(--primary);">1.4</span></label>
                <input type="range" id="slider-m6-nonconvex-u" min="-2.5" max="2.5" step="0.05" value="1.4">
            </div>
            <div class="control-group">
                <label>$v$: <span id="val-m6-nonconvex-v" style="font-weight:700; color:var(--primary);">0.6</span></label>
                <input type="range" id="slider-m6-nonconvex-v" min="-2.5" max="2.5" step="0.05" value="0.6">
            </div>
        </div>
        <div id="plot-m6-nonconvex3d" class="plot-container" style="min-height:520px; background:#ffffff; margin-top:1rem;"></div>
        <div id="plot-m6-nonconvex1d" class="plot-container" style="min-height:360px; background:#ffffff; margin-top:1rem;"></div>
        <div id="m6-nonconvex-info" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 6 quiz -->
<section id="sec-6-quiz" class="content-section">
    <h1 class="section-title">Контрольные вопросы Модуля 6</h1>
    <p class="section-subtitle">7 вопросов на понимание матричного дифференцирования и обратного прохода</p>
    <div class="tts-player" data-section="sec-6-quiz">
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
                <summary><b>Вопрос 1:</b> Почему проверка размерностей на каждом шаге матричного вывода — содержательный инструмент, а не формальность?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Производная скаляра по объекту обязана иметь форму этого объекта. Если градиент по матрице $W$ формы $m\times n$ получился формы $n\times m$, то потеряно или добавлено транспонирование. Такая ошибка не всегда сразу приводит к падению программы: broadcast может молча растянуть неверный тензор, и обучение просто перестанет сходиться. Проверка формы ловит ошибку в момент вывода.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 2:</b> В чём разница между численным и автоматическим дифференцированием?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Численное дифференцирование приближает производную конечной разностью $(f(x+h)-f(x))/h$ и вносит ошибку шага и округления. Автоматическое дифференцирование применяет точные правила дифференцирования к каждому узлу вычислительного графа и возвращает производную с точностью машинной арифметики. Это не символьное раскрытие формулы: граф обходится численно, но по точным локальным правилам.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 3:</b> Функция имеет 1000 входов и 1 выход. Почему обратный режим эффективнее прямого именно для такой формы?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Прямой режим даёт производную по одной входной переменной за проход, поэтому для градиента по 1000 входам нужно 1000 проходов. Обратный режим за один проход от выхода к входам накапливает производные по всем входам. Выигрыш определяется формой функции «много входов — один выход», а не тем, что обратный режим «лучше по построению»: при одном входе и тысяче выходов выгоднее был бы прямой.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 4:</b> Почему для покомпонентной активации $\phi$ формула $\delta_l=\partial L/\partial a_l\odot\phi'(z_l)$ содержит поэлементное, а не матричное произведение?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Якобиан покомпонентной активации диагонален: $J_\phi=\operatorname{diag}(\phi'(z_1),\ldots,\phi'(z_m))$. Умножение вектора на диагональную матрицу даёт вектор, координаты которого равны произведениям соответствующих координат, то есть поэлементное произведение. Матричное умножение здесь не нужно, потому что компоненты активации не перемешиваются.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 5:</b> Почему градиент кросс-энтропии по логитам $p-y$ не содержит явно ни экспоненты, ни логарифма?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> При дифференцировании $L=-z_c+\ln\sum_j e^{z_j}$ слагаемое с логарифмом даёт $\frac{e^{z_k}}{\sum_j e^{z_j}}=p_k$, а слагаемое $-z_c$ даёт индикатор $-\mathbb{1}[k=c]$. Экспоненты сокращаются в определении softmax, логарифм исчезает при дифференцировании, и остаётся разность предсказанного распределения и one-hot вектора истинного класса.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 6:</b> Приведите пример функции двух переменных, выпуклой по каждой переменной отдельно, но невыпуклой по совокупности.</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Классический пример — $f(x,y)=xy$. При фиксированном $y$ это линейная функция по $x$, она выпукла; при фиксированном $x$ линейна по $y$, тоже выпукла. Но по совокупности $f$ невыпукла: вдоль диагонали $x=t,y=-t$ имеем $f=-t^2$, а это вогнутая парабола. Другой пример из модуля — $L(u,v)=(uv-1)^2$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Вопрос 7:</b> Что доказано про сходимость градиентного спуска для логистической регрессии и что не переносится на двухслойную сеть?</summary>
                <div class="quiz-answer">
                    <b>Ответ:</b> Логистическая потеря выпукла по весам, поэтому задача имеет единственный глобальный минимум (с точностью до вырожденных направлений), и градиентный спуск с подходящим шагом сходится к нему. В двухслойной сети с нелинейной активацией потеря по совокупности параметров уже невыпукла: появляются локальные минимумы и сёдла, и гарантия глобальной сходимости теряется. Остаются эмпирические наблюдения о качестве типичных стационарных точек.
                </div>
            </details>
        </div>
    </div>
</section>

<!-- 6 seminar -->
<section id="sec-6-seminar" class="content-section">
    <h1 class="section-title">Семинар 6. Вывод градиентов и обход вычислительного графа вручную</h1>
    <p class="section-subtitle">Опорные задачи A–C, 7 фронтальных задач, 3 индивидуальных задания и калькулятор 20 вариантов</p>
    <div class="tts-player" data-section="sec-6-seminar">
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
        <div class="callout-title">Методические указания к Семинару 6</div>
        Все вычисления выполняются вручную: матричные производные по формулам 6.3–6.5,
        явная проверка форм на каждом шаге, прямой и обратный проход по вычислительному
        графу, softmax и кросс-энтропия. В конце каждого вывода полезно отдельно
        проговорить, какая формула модуля использована и почему порядок множителей
        именно такой.
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Опорные задачи с подробным разбором</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача A (у доски полностью):</b> Вывести $\nabla_x\|Ax-b\|_2^2$ прямым дифференцированием раскрытого выражения</summary>
                <div class="quiz-answer">
                    Раскрываем:
                    $\|Ax-b\|_2^2=x^{T}A^{T}Ax-2b^{T}Ax+b^{T}b$.
                    Первое слагаемое — квадратичная форма с симметричной матрицей $A^{T}A$,
                    его градиент равен $2A^{T}Ax$. Второе слагаемое линейно по $x$
                    с вектором $A^{T}b$, его градиент равен $-2A^{T}b$; третье от $x$
                    не зависит. Итог:
                    $\nabla_x\|Ax-b\|_2^2=2A^{T}Ax-2A^{T}b=2A^{T}(Ax-b)$.
                    Проверка форм: $A^{T}$ — $n\times m$, $Ax-b$ — $m\times1$,
                    произведение — $n\times1$, как и $x$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача B:</b> Для $a=\sigma(Wx+b)$ и $L=\tfrac12(a-y)^2$ вывести $\partial L/\partial W$ и $\partial L/\partial b$ через промежуточные величины</summary>
                <div class="quiz-answer">
                    Обозначим $z=Wx+b$, $a=\sigma(z)$. Тогда
                    $\partial L/\partial a=a-y$,
                    $\partial a/\partial z=\sigma'(z)=a(1-a)$ для сигмоиды,
                    поэтому $\delta=\partial L/\partial z=(a-y)a(1-a)$.
                    Далее $\partial z/\partial W=x$ и $\partial z/\partial b=1$, откуда
                    $\partial L/\partial W=\delta x$ и $\partial L/\partial b=\delta$.
                    В скалярном случае $W\in\mathbb{R}$ это в точности формулы 6.8
                    при размерности слоя 1.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача C:</b> Для трёхклассовой задачи с логитами $z=(1,2,0)$ и истинным классом $c=1$ вычислить softmax, кросс-энтропию и $\nabla_z L$</summary>
                <div class="quiz-answer">
                    $p=\dfrac{(e^1,e^2,e^0)}{e^1+e^2+e^0}\approx(0.245,0.665,0.090)$.
                    Кросс-энтропия $L=-\ln p_1\approx-\ln0.665\approx0.408$.
                    One-hot вектор $y=(0,1,0)$, поэтому
                    $\nabla_z L=p-y\approx(0.245,-0.335,0.090)$.
                    Наибольший по модулю компонент — у истинного класса; он отрицателен,
                    то есть для уменьшения потери логит $z_1$ нужно увеличивать.
                </div>
            </details>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Фронтальные задачи</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Задача 1:</b> Вывести $\nabla_A a^{T}Ab=ab^{T}$ покомпонентно для матрицы $A$ размера $2\times2$</summary>
                <div class="quiz-answer">
                    $a^{T}Ab=\sum_{i,j}a_iA_{ij}b_j$. Дифференцируя по $A_{ij}$,
                    получаем $a_ib_j$, то есть $\partial(a^{T}Ab)/\partial A=ab^{T}$.
                    Форма $ab^{T}$ — $m\times n$, совпадает с формой $A$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 2:</b> Для графа $u_1=xy$, $u_2=u_1+z$, $L=u_2^2$ при $x=2,y=3,z=1$ выполнить прямой и обратный проход</summary>
                <div class="quiz-answer">
                    Прямой проход: $u_1=6$, $u_2=7$, $L=49$.
                    Обратный: $\bar u_2=2u_2=14$;
                    $\bar u_1=\bar u_2\cdot1=14$;
                    $\bar x=\bar u_1\cdot y=42$;
                    $\bar y=\bar u_1\cdot x=28$;
                    $\bar z=\bar u_2\cdot1=14$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 3:</b> Проверить результат задачи 2 прямым дифференцированием $L=(xy+z)^2$</summary>
                <div class="quiz-answer">
                    $\partial L/\partial x=2(xy+z)y=2\cdot7\cdot3=42$;
                    $\partial L/\partial y=2(xy+z)x=2\cdot7\cdot2=28$;
                    $\partial L/\partial z=2(xy+z)=14$. Результаты совпадают с обратным проходом.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 4:</b> Для $h=W_1x$, $y=W_2h$, $L=\|y-t\|_2^2$ вывести $\partial L/\partial W_1$ и $\partial L/\partial W_2$</summary>
                <div class="quiz-answer">
                    $\partial L/\partial y=2(y-t)$.
                    Тогда $\partial L/\partial W_2=2(y-t)h^{T}$,
                    а $\partial L/\partial h=W_2^{T}\cdot2(y-t)$,
                    откуда $\partial L/\partial W_1=W_2^{T}\cdot2(y-t)\,x^{T}$.
                    Формы: $W_2$ — $k\times m$, $y-t$ — $k\times1$, $h^{T}$ — $1\times m$,
                    произведение — $k\times m$, как и $W_2$; аналогично для $W_1$.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 5:</b> Показать, что $f(u,v)=uv$ невыпукла, предъявив точки, нарушающие неравенство Йенсена</summary>
                <div class="quiz-answer">
                    Возьмём $x=(1,1)$, $y=(-1,-1)$, $t=\tfrac12$.
                    Тогда $f(tx+(1-t)y)=f(0,0)=0$, а
                    $tf(x)+(1-t)f(y)=\tfrac12\cdot1+\tfrac12\cdot1=1$.
                    Требуемое неравенство $0\le1$ выполнено, поэтому эти точки
                    ничего не нарушают. Нужен другой выбор: возьмём
                    $x=(1,-1)$, $y=(-1,1)$, $t=\tfrac12$.
                    Тогда $f(tx+(1-t)y)=f(0,0)=0$, а
                    $tf(x)+(1-t)f(y)=\tfrac12(-1)+\tfrac12(-1)=-1$.
                    Нарушено $0\le-1$. Значит, $f$ невыпукла.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 6:</b> Для однослойной сети с ReLU повторить вывод задачи B и обсудить $\delta$ при $z<0$</summary>
                <div class="quiz-answer">
                    Для ReLU $\varphi(z)=\max(0,z)$, поэтому
                    $\varphi'(z)=1$ при $z>0$ и $0$ при $z<0$.
                    Формулы $\delta=(a-y)\varphi'(z)$, $\partial L/\partial W=\delta x$,
                    $\partial L/\partial b=\delta$ сохраняются. При $z<0$ имеем $\delta=0$:
                    нейрон не получает градиента и не обновляется — это и есть
                    «мёртвый» ReLU, если такие предактивации устойчивы.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Задача 7:</b> Оценить число умножений прямого и обратного режимов для $f:\mathbb{R}^{100}\to\mathbb{R}$, заданной цепочкой из 10 скалярных операций на каждый вход</summary>
                <div class="quiz-answer">
                    Прямой режим для полного градиента требует порядка $n=100$ проходов,
                    каждый — порядка $10n=1000$ операций, итого около $10^5$ умножений.
                    Обратный режим делает один прямой и один обратный проход,
                    то есть порядка $10n$ операций, около $10^3$ умножений.
                    Выигрыш примерно в $n=100$ раз — ровно по числу входов.
                </div>
            </details>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Индивидуальное задание</h3>
        <div class="accordion-group" style="margin-top:0.8rem;">
            <details class="quiz-item">
                <summary><b>Пункт 1:</b> Для линейного слоя с активацией своего варианта и потерей $L=\tfrac12(a-y)^2$ вывести полную цепочку $\partial L/\partial W$, $\partial L/\partial b$</summary>
                <div class="quiz-answer">
                    Используйте шаблон задачи B: $z=Wx+b$, $a=\varphi(z)$,
                    $\delta=(a-y)\varphi'(z)$, затем $\partial L/\partial W=\delta x$
                    и $\partial L/\partial b=\delta$. Производную активации берите
                    из каталога Модуля 4 для своего варианта.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Пункт 2:</b> Для вычислительного графа своего варианта построить граф, выполнить прямой и обратный проход при заданных значениях</summary>
                <div class="quiz-answer">
                    Сначала выпишите все промежуточные узлы и их значения, затем
                    двигайтесь от корня к листьям, суммируя вклады по каждому ребру.
                    В конце проверьте результат прямым дифференцированием явной формулы.
                </div>
            </details>
            <details class="quiz-item">
                <summary><b>Пункт 3:</b> Для логитов и истинного класса своего варианта вычислить softmax, кросс-энтропию и $\nabla_z L=p-y$</summary>
                <div class="quiz-answer">
                    Вычислите $e^{z_i}$, нормируйте, возьмите $-\ln p_c$, затем
                    выпишите $p-y$. Проверьте, что сумма компонент градиента равна нулю:
                    $\sum_k(p_k-y_k)=1-1=0$.
                </div>
            </details>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Варианты семинара 6</h3>
        <p style="font-size:0.92rem; color:var(--text-muted);">
            Пункт 1: линейный слой $a=\varphi(wx+b)$ с потерей $L=\tfrac12(a-y)^2$.
            Пункт 2: граф общей структуры $u_1=\mathrm{op}_1(a,b)$,
            $u_2=\mathrm{op}_2(u_1,c)$, $L=\mathrm{op}_3(u_2)$.
            Пункт 3: трёхклассовая классификация.
        </p>
        <h4 style="margin-top:1rem;">Пункт 1. Активации и входные значения</h4>
        <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.82rem;">
                <thead><tr><th>№</th><th>Активация</th><th>$x$</th><th>$y$ (нач.)</th><th>$b$</th><th>$y$ (цель)</th></tr></thead>
                <tbody>
                    <tr><td>1</td><td>Sigmoid</td><td>1</td><td>0.5</td><td>0</td><td>1</td></tr>
                    <tr><td>2</td><td>Tanh</td><td>2</td><td>0.3</td><td>-0.5</td><td>0.5</td></tr>
                    <tr><td>3</td><td>ReLU</td><td>-1</td><td>1</td><td>0.5</td><td>1</td></tr>
                    <tr><td>4</td><td>Sigmoid</td><td>0.5</td><td>1</td><td>0</td><td>0</td></tr>
                    <tr><td>5</td><td>Leaky ReLU (0.1)</td><td>-2</td><td>0.5</td><td>0</td><td>1</td></tr>
                    <tr><td>6</td><td>Tanh</td><td>-1</td><td>0.5</td><td>0.2</td><td>-0.5</td></tr>
                    <tr><td>7</td><td>Sigmoid</td><td>2</td><td>-0.5</td><td>0</td><td>1</td></tr>
                    <tr><td>8</td><td>ReLU</td><td>2</td><td>0.5</td><td>-1</td><td>2</td></tr>
                    <tr><td>9</td><td>Softplus</td><td>1</td><td>1</td><td>0</td><td>1</td></tr>
                    <tr><td>10</td><td>Sigmoid</td><td>-1</td><td>1</td><td>1</td><td>0</td></tr>
                    <tr><td>11</td><td>Tanh</td><td>1</td><td>1</td><td>0</td><td>0</td></tr>
                    <tr><td>12</td><td>ReLU</td><td>3</td><td>-0.5</td><td>0</td><td>1</td></tr>
                    <tr><td>13</td><td>Leaky ReLU (0.2)</td><td>-1</td><td>1</td><td>0</td><td>0.5</td></tr>
                    <tr><td>14</td><td>Sigmoid</td><td>0</td><td>2</td><td>-1</td><td>1</td></tr>
                    <tr><td>15</td><td>Tanh</td><td>2</td><td>-1</td><td>0.5</td><td>0</td></tr>
                    <tr><td>16</td><td>ReLU</td><td>-2</td><td>2</td><td>1</td><td>1</td></tr>
                    <tr><td>17</td><td>Softplus</td><td>-1</td><td>1</td><td>0</td><td>0.5</td></tr>
                    <tr><td>18</td><td>Sigmoid</td><td>3</td><td>0.2</td><td>0</td><td>1</td></tr>
                    <tr><td>19</td><td>Tanh</td><td>-2</td><td>0.5</td><td>0</td><td>-1</td></tr>
                    <tr><td>20</td><td>ReLU</td><td>1</td><td>1</td><td>-0.5</td><td>1</td></tr>
                </tbody>
            </table>
        </div>
        <h4 style="margin-top:1.2rem;">Пункт 2. Вычислительные графы</h4>
        <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.82rem;">
                <thead><tr><th>№</th><th>Граф</th><th>Значения</th></tr></thead>
                <tbody>
                    <tr><td>1</td><td>$u_1=a\cdot b$, $u_2=u_1+c$, $L=u_2^2$</td><td>a=2, b=3, c=1</td></tr>
                    <tr><td>2</td><td>$u_1=a+b$, $u_2=u_1\cdot c$, $L=u_2^2$</td><td>a=1, b=2, c=3</td></tr>
                    <tr><td>3</td><td>$u_1=a^2$, $u_2=u_1+b\cdot c$, $L=u_2^2$</td><td>a=2, b=1, c=-1</td></tr>
                    <tr><td>4</td><td>$u_1=a\cdot b+c$, $L=\sin u_1$</td><td>a=1, b=2, c=0.5</td></tr>
                    <tr><td>5</td><td>$u_1=a\cdot b$, $u_2=u_1-c$, $L=u_2^3$</td><td>a=2, b=2, c=1</td></tr>
                    <tr><td>6</td><td>$u_1=a+b$, $u_2=u_1^2$, $L=u_2\cdot c$</td><td>a=1, b=2, c=3</td></tr>
                    <tr><td>7</td><td>$u_1=a\cdot b$, $u_2=u_1+c^2$, $L=u_2^2$</td><td>a=1, b=-2, c=2</td></tr>
                    <tr><td>8</td><td>$u_1=a-b$, $u_2=u_1\cdot c$, $L=\ln(1+e^{u_2})$</td><td>a=3, b=1, c=2</td></tr>
                    <tr><td>9</td><td>$u_1=a\cdot b\cdot c$, $L=(u_1-1)^2$</td><td>a=2, b=1, c=0.5</td></tr>
                    <tr><td>10</td><td>$u_1=a^2+b^2$, $u_2=u_1\cdot c$, $L=u_2^2$</td><td>a=1, b=2, c=1</td></tr>
                    <tr><td>11</td><td>$u_1=a\cdot b$, $u_2=u_1+c$, $L=u_2^2$</td><td>a=-1, b=3, c=2</td></tr>
                    <tr><td>12</td><td>$u_1=a+b$, $u_2=u_1\cdot c$, $L=u_2^2$</td><td>a=2, b=-1, c=0.5</td></tr>
                    <tr><td>13</td><td>$u_1=a^2$, $u_2=u_1+b\cdot c$, $L=u_2^2$</td><td>a=-2, b=3, c=1</td></tr>
                    <tr><td>14</td><td>$u_1=a\cdot b+c$, $L=\sin u_1$</td><td>a=2, b=1, c=-1</td></tr>
                    <tr><td>15</td><td>$u_1=a\cdot b$, $u_2=u_1-c$, $L=u_2^3$</td><td>a=1, b=4, c=2</td></tr>
                    <tr><td>16</td><td>$u_1=a+b$, $u_2=u_1^2$, $L=u_2\cdot c$</td><td>a=-1, b=2, c=1.5</td></tr>
                    <tr><td>17</td><td>$u_1=a\cdot b$, $u_2=u_1+c^2$, $L=u_2^2$</td><td>a=2, b=2, c=-1</td></tr>
                    <tr><td>18</td><td>$u_1=a-b$, $u_2=u_1\cdot c$, $L=\ln(1+e^{u_2})$</td><td>a=1, b=2, c=-2</td></tr>
                    <tr><td>19</td><td>$u_1=a\cdot b\cdot c$, $L=(u_1-1)^2$</td><td>a=1, b=2, c=3</td></tr>
                    <tr><td>20</td><td>$u_1=a^2+b^2$, $u_2=u_1\cdot c$, $L=u_2^2$</td><td>a=-1, b=1, c=2</td></tr>
                </tbody>
            </table>
        </div>
        <h4 style="margin-top:1.2rem;">Пункт 3. Логиты и истинный класс</h4>
        <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.82rem;">
                <thead><tr><th>№</th><th>Логиты $z$</th><th>Класс $c$</th></tr></thead>
                <tbody>
                    <tr><td>1</td><td>(1, 2, 0)</td><td>1</td></tr>
                    <tr><td>2</td><td>(0, 1, 2)</td><td>2</td></tr>
                    <tr><td>3</td><td>(2, 0, 1)</td><td>0</td></tr>
                    <tr><td>4</td><td>(1, -1, 0)</td><td>0</td></tr>
                    <tr><td>5</td><td>(0, 0, 1)</td><td>2</td></tr>
                    <tr><td>6</td><td>(3, 1, 0)</td><td>0</td></tr>
                    <tr><td>7</td><td>(-1, 2, 1)</td><td>1</td></tr>
                    <tr><td>8</td><td>(1, 1, 1)</td><td>0</td></tr>
                    <tr><td>9</td><td>(2, -1, -1)</td><td>0</td></tr>
                    <tr><td>10</td><td>(0, 2, -1)</td><td>1</td></tr>
                    <tr><td>11</td><td>(1, 0, -1)</td><td>2</td></tr>
                    <tr><td>12</td><td>(-1, 0, 1)</td><td>2</td></tr>
                    <tr><td>13</td><td>(2, 2, 0)</td><td>2</td></tr>
                    <tr><td>14</td><td>(0, -1, 1)</td><td>1</td></tr>
                    <tr><td>15</td><td>(1, 3, 0)</td><td>1</td></tr>
                    <tr><td>16</td><td>(-2, 1, 0)</td><td>0</td></tr>
                    <tr><td>17</td><td>(0, 1, -2)</td><td>2</td></tr>
                    <tr><td>18</td><td>(2, 1, 3)</td><td>0</td></tr>
                    <tr><td>19</td><td>(1, 0, 0)</td><td>1</td></tr>
                    <tr><td>20</td><td>(0, 0, 0)</td><td>0</td></tr>
                </tbody>
            </table>
        </div>
    </div>
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный калькулятор Семинара 6</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Выберите вариант. Калькулятор последовательно выводит все три пункта:
            градиенты слоя с активацией, обратный проход по графу и softmax
            с кросс-энтропией. Справа показаны вероятности и градиент $p-y$.
        </p>
        <div class="controls-grid">
            <div class="control-group">
                <label>Вариант студента (1..20):</label>
                <select id="select-seminar6-variant" style="font-weight:700; font-size:1.05rem;">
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
        <div class="grid-2" style="margin-top:1rem; align-items:start;">
            <div>
                <div id="sem6-t1-content" class="callout callout-theory"></div>
                <div id="sem6-t2-content" class="callout callout-theory" style="margin-top:1rem;"></div>
            </div>
            <div>
                <div id="sem6-t3-content" class="callout callout-theory"></div>
                <div id="plot-sem6-softmax" class="plot-container" style="min-height:360px; background:#ffffff; margin-top:1rem;"></div>
            </div>
        </div>
    </div>
</section>

<!-- 6 lab -->
<section id="sec-6-lab" class="content-section">
    <h1 class="section-title">Лабораторная работа 6. Мини-фреймворк автодифференцирования</h1>
    <p class="section-subtitle">Продолжительность: 4 ак. часа. Python 3.11+, NumPy, PyTorch для верификации</p>
    <div class="tts-player" data-section="sec-6-lab">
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
            <b>Цель:</b> реализовать минимальный фреймворк обратного автоматического
            дифференцирования — упрощённый аналог ядра PyTorch/autograd — поддерживающий
            скалярные и векторные/матричные узлы, обучить на нём однослойную и
            двухслойную сеть и сверить градиенты с PyTorch.
        </p>
        <p style="margin-bottom:0;">
            <b>Формальная постановка.</b> Реализовать класс <code>Tensor</code>,
            хранящий значение и накапливающий градиент через метод <code>backward()</code>,
            который выполняет обратный обход вычислительного графа (6.6–6.7) для
            сложения, умножения (поэлементного и матричного), степени, экспоненты,
            активаций и функций потерь, нужных для варианта.
        </p>
        <div class="grid-3" style="margin-top:1rem;">
            <div class="metric-box">
                <div class="metric-label">Этап 1: ядро</div>
                <div class="metric-val" style="font-size:1.0rem;">Tensor + backward()</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Топологическая сортировка и накопление градиентов.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Этап 2: операции</div>
                <div class="metric-val" style="font-size:1.0rem;">relu, sigmoid, MSE</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Локальные производные из каталога Модуля 4.</p>
            </div>
            <div class="metric-box">
                <div class="metric-label">Этапы 3–5</div>
                <div class="metric-val" style="font-size:1.0rem;">PyTorch + обучение</div>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.3rem;">Сверка градиентов и кривые потерь двух архитектур.</p>
            </div>
        </div>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Ход выполнения</h3>
        <p><b>Этап 1. Ядро автодифференцирования.</b></p>
        <pre class="code-block" style="overflow-x:auto; background:#2a1d17; color:#f4ece4; padding:1rem; border-radius:10px; font-size:0.8rem;"><code>import numpy as np


class Tensor:
    """Узел вычислительного графа для обратного автодифференцирования."""

    def __init__(self, data, _parents=()):
        self.data = np.asarray(data, dtype=float)
        self.grad = None
        self._backward = lambda: None
        self._parents = _parents

    def __add__(self, other):
        other = other if isinstance(other, Tensor) else Tensor(other)
        out = Tensor(self.data + other.data, (self, other))

        def _backward():
            self._accumulate(self.data.shape, out.grad)
            other._accumulate(other.data.shape, out.grad)
        out._backward = _backward
        return out

    def __mul__(self, other):
        """Поэлементное умножение (не матричное -- см. matmul)."""
        other = other if isinstance(other, Tensor) else Tensor(other)
        out = Tensor(self.data * other.data, (self, other))

        def _backward():
            self._accumulate(self.data.shape, out.grad * other.data)
            other._accumulate(other.data.shape, out.grad * self.data)
        out._backward = _backward
        return out

    def matmul(self, other):
        """Матричное умножение self @ other."""
        out = Tensor(self.data @ other.data, (self, other))

        def _backward():
            self._accumulate(self.data.shape, out.grad @ other.data.T)
            other._accumulate(other.data.shape, self.data.T @ out.grad)
        out._backward = _backward
        return out

    def _accumulate(self, shape, grad_contribution):
        """Накапливает вклад, суммируя по осям broadcast."""
        if self.grad is None:
            self.grad = np.zeros(shape)
        g = grad_contribution
        while g.ndim &gt; len(shape):
            g = g.sum(axis=0)
        for axis, dim in enumerate(shape):
            if dim == 1 and g.shape[axis] != 1:
                g = g.sum(axis=axis, keepdims=True)
        self.grad += g

    def backward(self, grad_output=None):
        """Запускает обратный проход от этого узла."""
        if grad_output is None:
            grad_output = np.ones_like(self.data)
        self.grad = grad_output
        topo, visited = [], set()

        def build(v):
            if id(v) not in visited:
                visited.add(id(v))
                for p in v._parents:
                    build(p)
                topo.append(v)
        build(self)
        for node in reversed(topo):
            node._backward()</code></pre>
        <p style="margin-top:0.8rem;"><b>Этап 2. Активации и потери.</b> Добавить <code>relu(t)</code>, <code>sigmoid(t)</code> и другие активации варианта, реализованные аналогично <code>__mul__</code>: с сохранением родителя и функции <code>_backward</code>, вычисляющей вклад через производную активации из каталога Модуля 4. Реализовать <code>mse_loss(pred, target)</code> и, для классификации, <code>softmax_cross_entropy(logits, target_idx)</code> с градиентом $p-y$ напрямую, не дифференцируя softmax и логарифм по отдельности. Это численно устойчивее и обычно для промышленных фреймворков.</p>
        <p><b>Этап 3. Верификация против PyTorch.</b> Собрать эквивалентную последовательность операций с <code>requires_grad=True</code>, вызвать <code>.backward()</code> и сравнить <code>.grad</code> каждого параметра с собственной реализацией; расхождение не должно превышать $10^{-6}$. Обязательно протестировать случай с broadcast (смещение $b$, добавляемое к каждой строке батча): это типичное место расхождения при неверной реализации <code>_accumulate</code>.</p>
        <p><b>Этап 4. Обучение однослойной и двухслойной сети.</b> Используя только собственный фреймворк, обучить однослойную сеть (линейный слой плюс активация) на задаче варианта, затем двухслойную. Цикл: прямой проход, <code>backward()</code>, обновление <code>param.data -= lr * param.grad</code>, обнуление <code>param.grad</code> перед следующей итерацией. Построить график функции потерь от итерации для обеих архитектур.</p>
        <p><b>Этап 5. Эксперимент по варианту.</b> Ответить на содержательный вопрос своего варианта из таблицы ниже.</p>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Требования к отчёту</h3>
        <p>Обязательные разделы: реализация ядра <code>Tensor</code> с докстрингами; верификация против PyTorch на трёх различных выражениях, включая случай с broadcast; графики обучения однослойной и двухслойной сети; выводы по вопросу варианта.</p>
        <p style="margin-bottom:0;"><b>Типичная ошибка:</b> забыть обнулять <code>grad</code> между итерациями обучения. Градиенты накапливаются через все предыдущие шаги, и обучение расходится необъяснимым образом — если это произошло, стоит явно разобрать причину в отчёте, а не просто исправить код.</p>
    </div>
    <div class="card" style="margin-top:1rem;">
        <h3>Варианты лабораторной работы 6</h3>
        <div style="overflow-x:auto;">
            <table class="data-table" style="font-size:0.8rem;">
                <thead><tr><th>№</th><th>Задача</th><th>Активация скрытого слоя</th><th>Функция потерь</th><th>Содержательный вопрос</th></tr></thead>
                <tbody>
                    <tr><td>1</td><td>регрессия на синтетических данных</td><td>Sigmoid</td><td>MSE</td><td>Совпадает ли обучение двухслойной сети собственным фреймворком и PyTorch с той же инициализацией</td></tr>
                    <tr><td>2</td><td>регрессия</td><td>Tanh</td><td>MSE</td><td>Сравнить скорость сходимости с ReLU при одинаковой архитектуре</td></tr>
                    <tr><td>3</td><td>регрессия</td><td>ReLU</td><td>MSE</td><td>Влияет ли инициализация весов на попадание в область «мёртвых» ReLU</td></tr>
                    <tr><td>4</td><td>бинарная классификация (2 гауссовых кластера)</td><td>Sigmoid</td><td>MSE от вероятности</td><td>Сравнить с логистической функцией потерь по скорости сходимости</td></tr>
                    <tr><td>5</td><td>бинарная классификация</td><td>Sigmoid</td><td>логистическая (бинарная кросс-энтропия)</td><td>Как отличается градиент в сравнении с MSE-версией варианта 4</td></tr>
                    <tr><td>6</td><td>классификация на 3 класса (синтетические гауссианы)</td><td>ReLU</td><td>softmax + кросс-энтропия</td><td>Проверить численно тождество градиента p−y на обученной модели</td></tr>
                    <tr><td>7</td><td>XOR-подобная задача (нелинейно разделимая)</td><td>Tanh</td><td>MSE</td><td>Способна ли однослойная сеть решить эту задачу; сравнить с двухслойной</td></tr>
                    <tr><td>8</td><td>XOR-подобная задача</td><td>ReLU</td><td>MSE</td><td>Тот же вопрос с ReLU</td></tr>
                    <tr><td>9</td><td>регрессия</td><td>ELU (реализовать аналогично ReLU)</td><td>MSE</td><td>Отличается ли скорость сходимости от ReLU и Sigmoid</td></tr>
                    <tr><td>10</td><td>регрессия с зашумлёнными данными</td><td>Sigmoid</td><td>MSE</td><td>Как переобучение проявляется на кривой обучения при малом числе примеров</td></tr>
                    <tr><td>11</td><td>классификация на 3 класса</td><td>Sigmoid (для скрытого слоя)</td><td>softmax + кросс-энтропия</td><td>Насколько хуже сходится сеть с сигмоидой в скрытом слое против ReLU при одинаковой глубине</td></tr>
                    <tr><td>12</td><td>регрессия, глубина 3 слоя вместо 2</td><td>ReLU</td><td>MSE</td><td>Проявляется ли затухание градиента (Модуль 4) уже на такой небольшой глубине</td></tr>
                    <tr><td>13</td><td>регрессия</td><td>Tanh</td><td>MSE</td><td>Сравнить норму градиента первого слоя между однослойной и трёхслойной сетью</td></tr>
                    <tr><td>14</td><td>бинарная классификация</td><td>ReLU</td><td>логистическая</td><td>Как влияет ширина скрытого слоя на итоговую точность</td></tr>
                    <tr><td>15</td><td>регрессия</td><td>Sigmoid</td><td>MSE</td><td>Реализовать и сравнить обычный градиентный спуск и версию с моментом (аналогично лабораторной 5)</td></tr>
                    <tr><td>16</td><td>классификация на 3 класса</td><td>ReLU</td><td>softmax + кросс-энтропия</td><td>Сравнить необъединённую реализацию (raw softmax + log) с объединённым узлом по численной устойчивости при больших логитах</td></tr>
                    <tr><td>17</td><td>регрессия</td><td>GELU (использовать tanh-приближение из модуля 4)</td><td>MSE</td><td>Сравнить с ReLU по кривой обучения</td></tr>
                    <tr><td>18</td><td>классификация на 3 класса</td><td>Tanh</td><td>softmax + кросс-энтропия</td><td>Влияет ли выбор активации скрытого слоя на итоговую точность при равном числе эпох</td></tr>
                    <tr><td>19</td><td>регрессия</td><td>Leaky ReLU (0.1)</td><td>MSE</td><td>Отличается ли обучение от чистого ReLU при инициализации, дающей много отрицательных предактиваций</td></tr>
                    <tr><td>20</td><td>бинарная классификация</td><td>ReLU</td><td>логистическая</td><td>Построить границу решения двухслойной сети и сравнить с однослойной на нелинейно разделимых данных</td></tr>
                </tbody>
            </table>
        </div>
    </div>
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивный симулятор Лабораторной работы 6</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Симулятор повторяет схему этапа 4: обучает однослойную и двухслойную
            сеть на синтетической регрессии и строит кривые потерь и предсказания.
            Выберите вариант — архитектура, активация, ширина скрытого слоя и
            скорость обучения соответствуют варианту.
        </p>
        <div class="controls-grid" style="align-items:flex-end;">
            <div class="control-group">
                <label>Вариант студента (1..20):</label>
                <select id="lab6-student-id" style="font-weight:700; font-size:1.05rem;">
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
                <button class="btn btn-primary" id="btn-run-lab6">Запустить обучение</button>
            </div>
        </div>
        <div id="lab6-variant-header" class="callout callout-theory" style="margin-top:1rem;"></div>
        <div class="grid-2" style="margin-top:1rem;">
            <div id="plot-lab6-loss" class="plot-container" style="min-height:420px; background:#ffffff;"></div>
            <div id="plot-lab6-fit" class="plot-container" style="min-height:420px; background:#ffffff;"></div>
        </div>
        <div id="lab6-conclusion-box" class="callout callout-ml" style="margin-top:1rem;"></div>
    </div>
</section>

`);
