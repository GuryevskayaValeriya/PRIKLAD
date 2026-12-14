document.querySelector('.main-wrapper').insertAdjacentHTML('beforeend', String.raw`
<!-- Введение -->
<section id="sec-intro" class="content-section active">
    <h1 class="section-title">Прикладные методы алгебры и анализа</h1>
    <p class="section-subtitle">Модуль 1. Векторные пространства, ранг, нормы</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-intro">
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
        <div class="callout-title">Назначение курса и методический принцип</div>
        Курс собирает три классические математические дисциплины (линейная алгебра, математический анализ, теория вероятностей) в один инструментальный набор, которым пользуются при построении и отладке моделей машинного обучения.
        <br><br>
        <b>Основной методический принцип — три прохода по каждой теме:</b>
        <ol style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Лекция:</b> даёт определение, геометрическую картинку и место математической конструкции в реальной модели ML/NN.</li>
            <li><b>Семинар:</b> требует провести те же вычисления руками на числах малой размерности ($2$ и $3$), чтобы понимать, что именно считает библиотека.</li>
            <li><b>Лабораторная:</b> переносит это в код на данных в NumPy, где ручной счёт невозможен, и добавляет строгую верификацию собственной реализации с эталонной библиотечной.</li>
        </ol>
    </div>
    <div class="interactive-card">
        <h3>Карта Модуля 1: Векторные пространства, ранг, нормы</h3>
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
                    <td><b>Лекция 1</b></td>
                    <td>2 ч.</td>
                    <td>Темы 1.1–1.10: Аксиомы, Span, ранг, нормы $L_1, L_2, L_\infty$, Lasso/Ridge, Scaled Attention</td>
                    <td>Формулы, теоремы с доказательствами, геометрическая интуиция</td>
                </tr>
                <tr>
                    <td><b>Семинар 1</b></td>
                    <td>2 ч.</td>
                    <td>Метод Гаусса вручную, проверка ЛНЗ, вычисление трёх норм и косинуса, 20 вариантов</td>
                    <td>Точные ручные вычисления обыкновенными дробями</td>
                </tr>
                <tr>
                    <td><b>Лабораторная 1</b></td>
                    <td>4 ч.</td>
                    <td>Реализация $L_p$ без &#96;linalg&#96;, единичные шары, зашумленный ранг, поиск k-NN и проклятие размерности</td>
                    <td>Python, NumPy, векторизация, сравнение точности, отчёт</td>
                </tr>
            </tbody>
        </table>
    </div>
</section>

<!-- 1.1 -->
<section id="sec-1-1" class="content-section">
    <h1 class="section-title">1.1 Задача, ради которой вводится абстракция</h1>
    <p class="section-subtitle">От таблицы чисел к алгебраической структуре признакового пространства</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-1">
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
        Объект, с которым работает модель машинного обучения, почти всегда описан набором чисел: рост и вес пациента, яркости пикселей изображения, частоты слов в тексте, координаты точки в пространстве представлений нейросети.
        Такой набор из $n$ чисел удобно записать как элемент множества $\mathbb{R}^n$, но само по себе это ещё ничего не даёт: множество наборов чисел — просто таблица.
    </p>
    <div class="callout callout-theory">
        <div class="callout-title">Две фундаментальные операции</div>
        Содержательными такие описания становятся, когда с ними разрешено выполнять две операции:
        <ol style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Складывать два объекта:</b> $u + v$</li>
            <li><b>Умножать объект на число:</b> $\alpha \cdot u$</li>
        </ol>
        Как только эти операции есть, появляется всё остальное: можно говорить о <b>среднем объекте выборки</b> (сумма, делённая на количество), о <b>направлении</b>, в котором объекты различаются, о том, что один признак — это линейная комбинация других и потому <i>лишний</i>, о расстоянии и об угле. Вся линейная алгебра в приложениях — это извлечение следствий из наличия этих двух операций.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Зачем нужна абстракция? 4 пространства курса</div>
        Абстракция векторного пространства нужна затем, чтобы одни и те же рассуждения работали не только для строк таблицы. В курсе встречаются как минимум четыре разных пространства:
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Строки признаков в $\mathbb{R}^n$:</b> табличные данные, эмбеддинги.</li>
            <li><b>Пространство матриц весов $\mathbb{R}^{m \times n}$:</b> веса полносвязного слоя. Регуляризация весов слоя или матричная норма — это норма вектора в данном пространстве.</li>
            <li><b>Пространство многочленов $\mathcal{P}_k$:</b> модель признакового расширения в полиномиальной регрессии. Подбор коэффициентов многочлена — поиск вектора в $\mathcal{P}_k$.</li>
            <li><b>Пространство функций $C[a, b]$:</b> объект, к которому применяется скалярное произведение при работе с ядрами (SVM Kernel Trick).</li>
        </ul>
        <i>Доказав утверждение для абстрактного пространства один раз, его не приходится доказывать четыре раза!</i>
    </div>
</section>

<!-- 1.2 -->
<section id="sec-1-2" class="content-section">
    <h1 class="section-title">1.2 Аксиоматика векторного пространства</h1>
    <p class="section-subtitle">Определение, 8 аксиом, примеры и геометрический смысл подпространства</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-2">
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
        <div class="callout-title">Определение векторного пространства</div>
        Пусть $V$ — непустое множество, на котором заданы операция сложения $+ : V \times V \to V$ и операция умножения на число $\cdot : \mathbb{R} \times V \to V$.
        Множество $V$ называется <b>векторным (линейным) пространством</b> над $\mathbb{R}$, если для любых $x, y, z \in V$ и любых $\alpha, \beta \in \mathbb{R}$ выполнены восемь условий:
        <ol style="margin-left:1.4rem; margin-top:0.5rem; display:flex; flex-direction:column; gap:0.25rem;">
            <li>$x + y = y + x$ (коммутативность сложения);</li>
            <li>$(x + y) + z = x + (y + z)$ (ассоциативность сложения);</li>
            <li>существует $0 \in V$ такой, что $x + 0 = x$ (нейтральный элемент);</li>
            <li>для каждого $x$ существует $-x$ такой, что $x + (-x) = 0$ (противоположный элемент);</li>
            <li>$\alpha(\beta x) = (\alpha\beta)x$;</li>
            <li>$1 \cdot x = x$;</li>
            <li>$(\alpha + \beta)x = \alpha x + \beta x$;</li>
            <li>$\alpha(x + y) = \alpha x + \alpha y$.</li>
        </ol>
    </div>
    <p style="font-size:0.92rem; color:var(--text-muted);">
        Первые четыре аксиомы говорят, что относительно сложения $V$ — коммутативная группа; последние четыре согласуют умножение на число со сложением. Элементы $V$ называются векторами, элементы $\mathbb{R}$ — скалярами.
    </p>
    <div class="callout callout-trap">
        <div class="callout-title">Проверка, что множество НЕ является пространством: неотрицательный квадрант</div>
        Множество векторов из $\mathbb{R}^2$ с неотрицательными координатами (первый квадрант) <b>не является векторным пространством</b>: для ненулевого вектора нет противоположного элемента (аксиома 4 нарушена, так как при умножении на -1 вектор выходит из квадранта).
        <br><br>
        <b>Почему это критично для ML:</b> Именно поэтому <b>неотрицательное матричное разложение (NMF)</b> — принципиально более сложная задача оптимизации, чем PCA: множество допустимых решений там — конус, а не подпространство, и техника линейной алгебры напрямую к нему не применяется.
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение подпространства</div>
        Непустое подмножество $L \subseteq V$ называется <b>подпространством</b>, если оно само замкнуто относительно обеих операций:
        $$x, y \in L \implies x + y \in L, \qquad \alpha \in \mathbb{R}, x \in L \implies \alpha x \in L$$
        Проверять все восемь аксиом не нужно: они наследуются от $V$.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Геометрия подпространства и свободный член (bias)</div>
        Геометрически подпространство $\mathbb{R}^3$ — это либо нулевая точка, либо прямая через начало координат, либо плоскость через начало координат, либо всё пространство.
        <br><br>
        <b>Плоскость, не проходящая через ноль, подпространством не является!</b>
        И это ровно та причина, по которой в линейной модели отдельно вводят свободный член: множество значений $x \mapsto w^T x$ всегда проходит через ноль, а разделяющая поверхность $x \mapsto w^T x + b$ должна уметь сдвигаться в произвольную точку пространства.
    </div>
</section>

<!-- 1.3 -->
<section id="sec-1-3" class="content-section">
    <h1 class="section-title">1.3 Линейная комбинация и линейная оболочка</h1>
    <p class="section-subtitle">Определения, геометрия Span в $\mathbb{R}^3$ и прикладное прочтение избыточности</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-3">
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
        <div class="callout-title">Определения</div>
        <b>Линейной комбинацией</b> векторов $v_1, \dots, v_k \in V$ с коэффициентами $\alpha_1, \dots, \alpha_k \in \mathbb{R}$ называется вектор:
        $$\alpha_1 v_1 + \alpha_2 v_2 + \dots + \alpha_k v_k$$
        <b>Линейной оболочкой</b> $\operatorname{Span}(v_1, \dots, v_k)$ называется множество <i>всех</i> линейных комбинаций этих векторов:
        $$\operatorname{Span}(v_1, \dots, v_k) = \left\{ \sum_{i=1}^k \alpha_i v_i \;\middle|\; \alpha_i \in \mathbb{R} \right\}$$
        Линейная оболочка всегда является подпространством: сумма двух комбинаций — снова комбинация, умножение на скаляр не выводит за пределы множества.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Геометрия в $\mathbb{R}^3$</div>
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>Оболочка одного ненулевого вектора — <b>прямая</b> через ноль.</li>
            <li>Оболочка двух неколлинеарных векторов — <b>плоскость</b> через ноль.</li>
            <li>Если же два вектора коллинеарны, их оболочка снова прямая, и второй вектор <i>ничего не добавил</i>. Последнее наблюдение и есть содержательная суть линейной зависимости.</li>
        </ul>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Прикладное прочтение: коллинеарность признаков в таблице</div>
        Пусть в таблице данных есть три признака: <i>Цена в рублях</i>, <i>Цена в тысячах рублей</i> и <i>НДС (20% от цены)</i>.
        Как векторы-столбцы в пространстве объектов $\mathbb{R}^N$ все три лежат на одной прямой:
        $$x^{(2)} = 0.001 \cdot x^{(1)}, \qquad x^{(3)} = 0.2 \cdot x^{(1)}$$
        Оболочка этих трёх столбцов одномерна: информации в них ровно столько же, сколько в одном столбце. Модель машинного обучения не получит из них новой информации, а матрица признаков потеряет полный ранг, порождая вычислительную неустойчивость.
    </div>
    <div class="interactive-card">
        <h3>Интерактивная 3D-модель: Span(v₁, v₂) и вектор v₃</h3>
        <div class="controls-row">
            <button class="btn" id="btn-span-dep">Показать v₃ линейно зависимым (лежит в плоскости)</button>
            <button class="btn btn-secondary" id="btn-span-indep">Показать v₃ линейно независимым (выходит из плоскости)</button>
        </div>
        <div id="plot-span-3d" class="plot-container"></div>
    </div>
</section>

<!-- 1.4 -->
<section id="sec-1-4" class="content-section">
    <h1 class="section-title">1.4 Линейная зависимость</h1>
    <p class="section-subtitle">Определение, теорема об эквивалентности с полным доказательством и связь с СЛАУ</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-4">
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
        <div class="callout-title">Определение линейной зависимости</div>
        Система векторов $v_1, \dots, v_k$ называется <b>линейно зависимой</b>, если существуют числа $\alpha_1, \dots, \alpha_k$, <i>не все равные нулю</i>, такие что:
        $$\alpha_1 v_1 + \dots + \alpha_k v_k = 0$$
        Если же такое равенство возможно <b>только</b> при $\alpha_1 = \dots = \alpha_k = 0$, система называется <b>линейно независимой</b>.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о критерии линейной зависимости</div>
        Система векторов линейно зависима тогда и только тогда, когда хотя бы один её вектор является линейной комбинацией остальных.
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Доказательство</div>
        <b>Необходимость ($\implies$):</b> Пусть система зависима. Тогда в равенстве $\sum_{i=1}^k \alpha_i v_i = 0$ найдется ненулевой коэффициент $\alpha_j \ne 0$. Поделив равенство на $\alpha_j$ и перенеся остальные слагаемые вправо, получаем вектор $v_j$ как комбинацию остальных:
        $$v_j = \sum_{i \ne j} \left(-\frac{\alpha_i}{\alpha_j}\right) v_i$$
        <b>Достаточность ($\impliedby$):</b> Пусть один из векторов выражается через остальные: $v_j = \sum_{i \ne j} \beta_i v_i$. Перенося $v_j$ вправо:
        $$\sum_{i \ne j} \beta_i v_i - 1 \cdot v_j = 0$$
        Это нетривиальная линейная комбинация, равная нулю, поскольку коэффициент при $v_j$ равен $-1 \ne 0$. Значит, система зависима.
        <span class="proof-end"></span>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Связь с однородной СЛАУ и два фундаментальных факта</div>
        Проверять линейную независимость на практике удобно сведением к СЛАУ: векторное равенство $\sum \alpha_i v_i = 0$ — это однородная система уравнений относительно неизвестных $\alpha$. Система линейно независима $\iff$ СЛАУ имеет <i>только тривиальное</i> нулевое решение.
        <br><br>
        <b>Два свойства:</b>
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li>Любая система векторов, содержащая нулевой вектор $0$, автоматически линейно зависима (берём коэффициент $1$ при нулевом векторе и $0$ при остальных).</li>
            <li>Любая система из более чем $n$ векторов в $\mathbb{R}^n$ гарантированно линейно зависима (следствие основной леммы о линейной зависимости).</li>
        </ol>
    </div>
    <!-- Интерактивная лаборатория: Линейная зависимость и СЛАУ -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная лаборатория: Линейная зависимость, СЛАУ и геометрия</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте критерий линейной зависимости векторов, геометрическую интерпретацию (коллинеарность в $\mathbb{R}^2$ и компланарность в $\mathbb{R}^3$), а также связь с нетривиальным решением однородной системы $\sum \alpha_i v_i = \mathbf{0}$:
        </p>
        <!-- Переключатель режимов стенда -->
        <div class="controls-grid" style="align-items:center; margin-bottom: 0.8rem;">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                <span style="font-size:0.88rem; font-weight:600; color:var(--text-main);">Размерность пространства:</span>
                <button class="btn btn-primary" id="btn-dep-mode-2d">2D Плоскость (Коллинеарность и правило n+1 векторов)</button>
                <button class="btn btn-secondary" id="btn-dep-mode-3d">3D Пространство (Компланарность и объем параллелепипеда)</button>
            </div>
        </div>
        <!-- РЕЖИМ 1: 2D Плоскость -->
        <div id="dep-2d-container-view">
            <!-- Пресеты 2D -->
            <div style="margin-bottom:0.8rem; display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
                <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Пресеты:</span>
                <button class="btn btn-secondary btn-xs" id="btn-dep-preset-2d-indep">2 вектора: ЛНЗ (неколлинеарны, det ≠ 0)</button>
                <button class="btn btn-secondary btn-xs" id="btn-dep-preset-2d-collinear">2 вектора: ЛЗ (коллинеарны, det = 0)</button>
                <button class="btn btn-primary btn-xs active" id="btn-dep-preset-2d-3vec">3 вектора в ℝ²: всегда ЛЗ (правило > n)</button>
                <button class="btn btn-secondary btn-xs" id="btn-dep-preset-2d-zero">Система с нулевым вектором v₂ = 0 (ЛЗ)</button>
            </div>
            <!-- Переключатель числа векторов в 2D (2 или 3) -->
            <div style="margin-bottom:0.8rem; display:flex; gap:0.5rem; align-items:center;">
                <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Число векторов:</span>
                <label style="font-size:0.85rem; cursor:pointer; display:inline-flex; align-items:center; gap:0.3rem;">
                    <input type="radio" name="dep-2d-vec-count" value="2" id="radio-dep-2vec"> 2 вектора (критерий det)
                </label>
                <label style="font-size:0.85rem; cursor:pointer; display:inline-flex; align-items:center; gap:0.3rem; margin-left:0.8rem;">
                    <input type="radio" name="dep-2d-vec-count" value="3" id="radio-dep-3vec" checked> 3 вектора (замкнутый цикл)
                </label>
            </div>
            <!-- Сетка ползунков 2D -->
            <div class="controls-grid" style="grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));">
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Вектор $v_1$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--primary);">(<span id="val-dep-v1x">2</span>, <span id="val-dep-v1y">1</span>)</span>
                    </label>
                    <div style="display:grid; grid-template-columns: 24px 1fr; gap:0.35rem 0.6rem; align-items:center; margin-top:0.3rem;">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₁:</span>
                        <input type="range" id="slider-dep-v1x" min="-4" max="4" step="0.5" value="2" title="v1_x">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₂:</span>
                        <input type="range" id="slider-dep-v1y" min="-4" max="4" step="0.5" value="1" title="v1_y">
                    </div>
                </div>
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Вектор $v_2$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--success);">(<span id="val-dep-v2x">-1</span>, <span id="val-dep-v2y">2</span>)</span>
                    </label>
                    <div style="display:grid; grid-template-columns: 24px 1fr; gap:0.35rem 0.6rem; align-items:center; margin-top:0.3rem;">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₁:</span>
                        <input type="range" id="slider-dep-v2x" min="-4" max="4" step="0.5" value="-1" title="v2_x">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₂:</span>
                        <input type="range" id="slider-dep-v2y" min="-4" max="4" step="0.5" value="2" title="v2_y">
                    </div>
                </div>
                <div class="control-group" id="group-dep-v3">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Вектор $v_3$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--danger);">(<span id="val-dep-v3x">1</span>, <span id="val-dep-v3y">3</span>)</span>
                    </label>
                    <div style="display:grid; grid-template-columns: 24px 1fr; gap:0.35rem 0.6rem; align-items:center; margin-top:0.3rem;">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₁:</span>
                        <input type="range" id="slider-dep-v3x" min="-4" max="4" step="0.5" value="1" title="v3_x">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₂:</span>
                        <input type="range" id="slider-dep-v3y" min="-4" max="4" step="0.5" value="3" title="v3_y">
                    </div>
                </div>
            </div>
            <!-- График Plotly 2D -->
            <div id="plot-dep-2d" class="plot-container" style="margin:1rem auto 0 auto; max-width:760px; min-height:480px; height:500px; background:#ffffff;"></div>
            <!-- Аналитический блок 2D -->
            <div id="dep-2d-calc-box" class="callout callout-theory" style="margin-top:1rem;"></div>
        </div>
        <!-- РЕЖИМ 2: 3D Пространство -->
        <div id="dep-3d-container-view" style="display:none;">
            <!-- Пресеты 3D -->
            <div style="margin-bottom:0.8rem; display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
                <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Пресеты 3D:</span>
                <button class="btn btn-primary btn-xs active" id="btn-dep-preset-3d-coplanar">ЛЗ: v₃ в плоскости Span(v₁, v₂) (det = 0, Объем = 0)</button>
                <button class="btn btn-secondary btn-xs" id="btn-dep-preset-3d-indep">ЛНЗ: v₃ выходит из плоскости (det ≠ 0, Объем > 0)</button>
                <button class="btn btn-secondary btn-xs" id="btn-dep-preset-3d-collinear">ЛЗ: v₁ и v₂ коллинеарны (ранг = 2)</button>
            </div>
            <!-- Ползунки управления высотой и положением в 3D -->
            <div class="controls-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Коэффициент $c_1$ в $\operatorname{Span}$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700;" id="val-dep-3d-c1">1.2</span>
                    </label>
                    <input type="range" id="slider-dep-3d-c1" min="-2" max="2" step="0.2" value="1.2">
                </div>
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Коэффициент $c_2$ в $\operatorname{Span}$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700;" id="val-dep-3d-c2">-0.8</span>
                    </label>
                    <input type="range" id="slider-dep-3d-c2" min="-2" max="2" step="0.2" value="-0.8">
                </div>
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Смещение по нормали $h$ (высота над плоскостью)</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--danger);" id="val-dep-3d-h">0.0</span>
                    </label>
                    <input type="range" id="slider-dep-3d-h" min="-2" max="2" step="0.2" value="0.0">
                </div>
            </div>
            <!-- График Plotly 3D -->
            <div id="plot-dep-3d" class="plot-container" style="margin:1rem auto 0 auto; max-width:850px; min-height:480px; height:500px; background:#ffffff;"></div>
            <!-- Аналитический блок 3D -->
            <div id="dep-3d-calc-box" class="callout callout-theory" style="margin-top:1rem;"></div>
        </div>
    </div>
</section>

<!-- 1.5 -->
<section id="sec-1-5" class="content-section">
    <h1 class="section-title">1.5 Базис, размерность, координаты</h1>
    <p class="section-subtitle">Теорема о единственности разложения, стандартный базис и One-Hot кодирование</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-5">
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
        <div class="callout-title">Определение базиса</div>
        Система векторов $e_1, \dots, e_n$ пространства $V$ называется <b>базисом</b>, если она линейно независима и её линейная оболочка совпадает со всем пространством:
        $$\operatorname{Span}(e_1, \dots, e_n) = V$$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о единственности разложения по базису</div>
        Если $e_1, \dots, e_n$ — базис, то каждый вектор $x \in V$ представим в виде:
        $$x = \sum_{i=1}^n x_i e_i$$
        и притом <b>единственным</b> образом. Числа $(x_1, \dots, x_n)$ называются координатами вектора $x$ в базисе $e$.
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Доказательство</div>
        <b>Существование:</b> следует прямо из определения базиса ($\operatorname{Span}(e) = V$).
        <br>
        <b>Единственность:</b> пусть вектор допускает два разложения: $x = \sum x_i e_i$ и $x = \sum x'_i e_i$. Вычитая одно равенство из другого:
        $$\sum_{i=1}^n (x_i - x'_i) e_i = 0$$
        В силу линейной независимости базисных векторов $e_i$ все коэффициенты обязаны быть равны нулю:
        $$x_i - x'_i = 0 \implies x_i = x'_i \quad \forall i \in \{1, \dots, n\}$$
        <span class="proof-end"></span>
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о размерности</div>
        Все базисы конечномерного векторного пространства состоят из одного и того же числа векторов. Это число называется <b>размерностью</b> пространства: $\dim V$.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">One-Hot кодирование как стандартный базис $\mathbb{R}^n$</div>
        <b>Стандартный базис $\mathbb{R}^n$:</b> векторы $e_i = (0, \dots, 0, 1, 0, \dots, 0)^T$ с единицей на $i$-м месте.
        <br><br>
        One-hot кодирование категориального признака — это в точности запись категории вектором стандартного базиса:
        $$\text{Кот} = e_1 = (1, 0, 0)^T, \quad \text{Собака} = e_2 = (0, 1, 0)^T, \quad \text{Птица} = e_3 = (0, 0, 1)^T$$
        Все свойства такого кодирования прямо следуют из геометрии базиса:
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>Все категории равноудалены: $\|e_i - e_j\|_2 = \sqrt{2}$ при $i \ne j$;</li>
            <li>Любые две категории ортогональны: $\langle e_i, e_j \rangle = 0$;</li>
            <li>Никакого искусственного порядка между категориями не навязывается.</li>
        </ul>
    </div>
    <!-- Интерактивная лаборатория: Базис, размерность и координаты -->
    <div class="interactive-card" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная лаборатория: Базис, координаты и One-Hot геометрия</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Исследуйте теорему о единственности разложения вектора по произвольному базису в $\mathbb{R}^2$ или изучите геометрию стандартного базиса и One-Hot кодирования в $\mathbb{R}^3$:
        </p>
        <!-- Переключатель режимов стенда -->
        <div class="controls-grid" style="align-items:center; margin-bottom: 0.8rem;">
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                <span style="font-size:0.88rem; font-weight:600; color:var(--text-main);">Режим стенда:</span>
                <button class="btn btn-primary" id="btn-basis-mode-2d">Разложение вектора в произвольном базисе 2D</button>
                <button class="btn btn-secondary" id="btn-basis-mode-onehot">Стандартный базис и One-Hot симплекс 3D</button>
            </div>
        </div>
        <!-- РЕЖИМ 1: Произвольный базис в 2D -->
        <div id="basis-2d-container-view">
            <!-- Пресеты базиса -->
            <div style="margin-bottom:0.8rem; display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center;">
                <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted);">Пресеты базиса:</span>
                <button class="btn btn-primary btn-xs active" id="btn-basis-preset-std">Ортонормированный (1,0) и (0,1)</button>
                <button class="btn btn-secondary btn-xs" id="btn-basis-preset-skew">Косоугольный (2, 0.5) и (1, 2)</button>
                <button class="btn btn-secondary btn-xs" id="btn-basis-preset-scaled">Масштабированный (2, 1) и (-1, 2)</button>
                <button class="btn btn-secondary btn-xs" id="btn-basis-preset-degen">Вырожденный случай (2, 1) и (4, 2)</button>
            </div>
            <div class="controls-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Базисный вектор $e_1$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--primary-hover);">(<span id="val-basis-e1x">1</span>, <span id="val-basis-e1y">0</span>)</span>
                    </label>
                    <div style="display:grid; grid-template-columns: 24px 1fr; gap:0.35rem 0.6rem; align-items:center; margin-top:0.3rem;">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₁:</span>
                        <input type="range" id="slider-basis-e1x" min="-4" max="4" step="0.5" value="1" title="e1_x">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₂:</span>
                        <input type="range" id="slider-basis-e1y" min="-4" max="4" step="0.5" value="0" title="e1_y">
                    </div>
                </div>
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Базисный вектор $e_2$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--success);">(<span id="val-basis-e2x">0</span>, <span id="val-basis-e2y">1</span>)</span>
                    </label>
                    <div style="display:grid; grid-template-columns: 24px 1fr; gap:0.35rem 0.6rem; align-items:center; margin-top:0.3rem;">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₁:</span>
                        <input type="range" id="slider-basis-e2x" min="-4" max="4" step="0.5" value="0" title="e2_x">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₂:</span>
                        <input type="range" id="slider-basis-e2y" min="-4" max="4" step="0.5" value="1" title="e2_y">
                    </div>
                </div>
                <div class="control-group">
                    <label style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Целевой вектор $x$</span>
                        <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700; color:var(--primary);">(<span id="val-basis-x1">3</span>, <span id="val-basis-x2">2</span>)</span>
                    </label>
                    <div style="display:grid; grid-template-columns: 24px 1fr; gap:0.35rem 0.6rem; align-items:center; margin-top:0.3rem;">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₁:</span>
                        <input type="range" id="slider-basis-x1" min="-5" max="5" step="0.5" value="3" title="x_1">
                        <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted);">x₂:</span>
                        <input type="range" id="slider-basis-x2" min="-5" max="5" step="0.5" value="2" title="x_2">
                    </div>
                </div>
            </div>
            <!-- График Plotly 2D -->
            <div id="plot-basis-2d" class="plot-container" style="margin:1rem auto 0 auto; max-width:760px; min-height:480px; height:500px; background:#ffffff;"></div>
            <!-- Аналитический блок координат и теоремы о единственности -->
            <div id="basis-2d-calc-box" class="callout callout-theory" style="margin-top:1rem;"></div>
        </div>
        <!-- РЕЖИМ 2: Стандартный базис и One-Hot в 3D -->
        <div id="basis-onehot-container-view" style="display:none;">
            <p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:0.8rem;">
                Векторы стандартного базиса $e_1, e_2, e_3$ образуют вершины 2-симплекса в $\mathbb{R}^3$. Любая точка на симплексе соответствует вероятностному распределению (вектору Softmax), координаты которого суть коэффициенты разложения $\sum p_i e_i = 1$:
            </p>
            <div class="controls-grid">
                <div class="control-group">
                    <label>Вероятность $p_1$ (Кот, $e_1$): <span id="val-onehot-p1">0.60</span></label>
                    <input type="range" id="slider-onehot-p1" min="0" max="1" step="0.05" value="0.6">
                </div>
                <div class="control-group">
                    <label>Вероятность $p_2$ (Собака, $e_2$): <span id="val-onehot-p2">0.25</span></label>
                    <input type="range" id="slider-onehot-p2" min="0" max="1" step="0.05" value="0.25">
                </div>
                <div class="control-group">
                    <label>Вероятность $p_3$ (Птица, $e_3 = 1 - p_1 - p_2$): <span id="val-onehot-p3" style="font-weight:700; color:var(--primary);">0.15</span></label>
                    <div style="height:20px; margin-top:0.4rem; background:#f0ece6; border-radius:4px; overflow:hidden; display:flex;">
                        <div id="bar-onehot-p1" style="width:60%; background:#2a1d17;" title="Кот"></div>
                        <div id="bar-onehot-p2" style="width:25%; background:#75523c;" title="Собака"></div>
                        <div id="bar-onehot-p3" style="width:15%; background:#5f7a4e;" title="Птица"></div>
                    </div>
                </div>
            </div>
            <!-- График Plotly 3D -->
            <div id="plot-onehot-3d" class="plot-container" style="margin-top:1rem; min-height:420px; height:460px; background:#ffffff;"></div>
            <!-- Аналитический блок One-Hot геометрии -->
            <div id="onehot-stats-box" class="callout callout-theory" style="margin-top:1rem;"></div>
        </div>
    </div>
</section>

<!-- 1.6 -->
<section id="sec-1-6" class="content-section">
    <h1 class="section-title">1.6 Ранг матрицы</h1>
    <p class="section-subtitle">Столбцовый и строчный ранг, метод Гаусса, числовой пример и разрывность ранга</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-6">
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
        <div class="callout-title">Определение ранга</div>
        <b>Рангом матрицы</b> $A \in \mathbb{R}^{m \times n}$ называется размерность линейной оболочки её столбцов (столбцовый ранг).
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о совпадении рангов</div>
        Столбцовый ранг матрицы всегда равен её строчному рангу:
        $$\operatorname{rank}_{col}(A) = \operatorname{rank}_{row}(A) = \operatorname{rank}(A)$$
        <i>Утверждение нетривиально:</i> столбцы живут в $\mathbb{R}^m$, а строки — в $\mathbb{R}^n$, это пространства разных размерностей. Тем не менее число независимых столбцов и строк в любой матрице строго совпадает!
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Числовой пример: приведение матрицы к ступенчатому виду</div>
        Приведём к ступенчатому виду матрицу $A$:
        $$A = \begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 7 \\ 1 & 2 & 4 \end{pmatrix}$$
        <b>Шаг 1:</b> Вычитаем из 2-й строки удвоенную 1-ю строку, а из 3-й строки — 1-ю строку:
        $$\begin{pmatrix} 1 & 2 & 3 \\ 0 & 0 & 1 \\ 0 & 0 & 1 \end{pmatrix}$$
        <b>Шаг 2:</b> Вычитаем из 3-й строки 2-ю строку:
        $$\begin{pmatrix} 1 & 2 & 3 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{pmatrix}$$
        Ненулевых строк две, значит $\operatorname{rank}(A) = 2$.
        <br>
        <b>Проверка по столбцам:</b> второй столбец равен первому, умноженному на 2, поэтому независимых столбцов не больше двух, а первый и третий независимы — полный консенсус.
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Фундаментальные свойства ранга</div>
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li>$\operatorname{rank}(A) \le \min(m, n)$; матрица называется <i>полноранговой</i>, если равенство достигается;</li>
            <li>$\operatorname{rank}(A B) \le \min(\operatorname{rank} A, \operatorname{rank} B)$;</li>
            <li>Квадратная матрица $n \times n$ обратима $\iff \operatorname{rank}(A) = n$ ($\det A \ne 0$).</li>
        </ul>
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Мост к ML: Решение нормального уравнения МНК</div>
        В линейной регрессии аналитическое решение нормального уравнения имеет вид:
        $$w^* = (X^T X)^{-1} X^T y$$
        Решение существует и единственно тогда и только тогда, когда матрица $X^T X$ обратима. Для этого столбцы матрицы объектов $X$ обязаны быть линейно независимы ($\operatorname{rank} X = d$). Линейно зависимые признаки означают вырожденность $X^T X$, деление на 0 и невозможность найти однозначные веса без регуляризации.
    </div>
    <div class="callout callout-trap">
        <div class="callout-title">Численный аспект: разрывность ранга</div>
        Ранг — <b>разрывная функция элементов матрицы</b>: сколь угодно малое возмущение (например, погрешность округления $10^{-16}$ или шум данных $10^{-4}$) превращает вырожденную матрицу в полноранговую!
        Поэтому на реальных данных вопрос «равен ли ранг двум» некорректен без указания порога отсечения <code>tol</code>.
    </div>
    <div class="interactive-card">
        <h3>Интерактивный калькулятор метода Гаусса (настраиваемая матрица)</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Задайте размерность матрицы $M \times N$, введите произвольные коэффициенты в ячейки или выберите готовый пресет из лекции/семинара:
        </p>
        <div class="controls-row" style="align-items:flex-end; gap:1.2rem;">
            <div class="control-group" style="min-width:140px;">
                <label>Строк (M):</label>
                <select id="gauss-select-rows">
                    <option value="2">2 строки</option>
                    <option value="3" selected>3 строки</option>
                    <option value="4">4 строки</option>
                    <option value="5">5 строк</option>
                </select>
            </div>
            <div class="control-group" style="min-width:140px;">
                <label>Столбцов (N):</label>
                <select id="gauss-select-cols">
                    <option value="2">2 столбца</option>
                    <option value="3" selected>3 столбца</option>
                    <option value="4">4 столбца</option>
                    <option value="5">5 столбцов</option>
                    <option value="6">6 столбцов</option>
                </select>
            </div>
            <button class="btn" id="btn-run-dynamic-gauss" style="height:38px;">Вычислить ступенчатый вид и ранг</button>
        </div>
        <div style="margin-top:0.8rem; margin-bottom:1rem;">
            <span style="font-size:0.85rem; color:var(--text-muted); margin-right:0.5rem;">Пресеты:</span>
            <button class="btn-chip" id="preset-gauss-lecture">Пример из лекции (3×3, ранг 2)</button>
            <button class="btn-chip" id="preset-gauss-sem1">Семинар Вар 1 (3×4, ранг 3)</button>
            <button class="btn-chip" id="preset-gauss-sem13">Семинар Вар 13 (3×4, ранг 2)</button>
            <button class="btn-chip" id="preset-gauss-ident">Единичная E (3×3, ранг 3)</button>
            <button class="btn-chip" id="preset-gauss-rank1">Вырожденная (3×3, ранг 1)</button>
        </div>
        <div id="gauss-grid-container" style="overflow-x:auto; padding:0.5rem 0;"></div>
        <div id="gauss-result-container" style="margin-top:1.2rem;"></div>
    </div>
    <div class="interactive-card">
        <h3>Интерактивная 3D-геометрия: Коллапс единичной сферы рангом rank(A) = 2</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Матрица $A \in \mathbb{R}^{3 \times 3}$ ранга $2$ отображает трёхмерное пространство в двумерную плоскость образа $\operatorname{Im}(A)$. При этом одномерное ядро $\ker A$ (красный отрезок) схлопывается в точку $0$, а трёхмерная сфера превращается в плоский эллипс без толщины.
        </p>
        <div class="controls-row">
            <button class="btn" id="btn-collapse-before">1. Исходная 3D-сфера S² и ядро ker(A)</button>
            <button class="btn btn-secondary" id="btn-collapse-after">2. Образ Im(A) — схлопывание в 2D-эллипс</button>
        </div>
        <div id="plot-rank-collapse" class="plot-container"></div>
    </div>
</section>

<!-- 1.7 -->
<section id="sec-1-7" class="content-section">
    <h1 class="section-title">1.7 Скалярное произведение и евклидова геометрия</h1>
    <p class="section-subtitle">Аксиомы, неравенство Коши-Буняковского с доказательством, косинусное сходство</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-7">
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
        <div class="callout-title">Определение скалярного произведения</div>
        Скалярным произведением на вещественном пространстве $V$ называется функция $\langle \cdot, \cdot \rangle : V \times V \to \mathbb{R}$, удовлетворяющая условиям:
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Симметричность:</b> $\langle x, y \rangle = \langle y, x \rangle$;</li>
            <li><b>Линейность по первому аргументу:</b> $\langle \alpha x + \beta y, z \rangle = \alpha \langle x, z \rangle + \beta \langle y, z \rangle$;</li>
            <li><b>Положительная определённость:</b> $\langle x, x \rangle \ge 0$, причём $\langle x, x \rangle = 0 \iff x = 0$.</li>
        </ol>
        Стандартное скалярное произведение в $\mathbb{R}^n$:
        $$\langle x, y \rangle = x^T y = \sum_{i=1}^n x_i y_i$$
        Евклидова норма (длина) вектора: $\|x\|_2 = \sqrt{\langle x, x \rangle} = \sqrt{\sum x_i^2}$.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема (неравенство Коши-Буняковского)</div>
        Для любых векторов $x, y \in V$ выполнено неравенство:
        $$|\langle x, y \rangle| \le \|x\|_2 \cdot \|y\|_2$$
        причём равенство достигается тогда и только тогда, когда векторы коллинеарны ($x = c y$).
    </div>
    <div class="callout callout-proof">
        <div class="callout-title">Доказательство</div>
        Рассмотрим вспомогательную функцию от вещественной переменной $t \in \mathbb{R}$:
        $$f(t) = \|x + t y\|_2^2 = \langle x + t y, x + t y \rangle = \|x\|_2^2 + 2t \langle x, y \rangle + t^2 \|y\|_2^2$$
        По аксиоме положительной определенности норма всегда неотрицательна: $f(t) \ge 0$ для всех $t \in \mathbb{R}$.
        <br>
        При $y \ne 0$ функция $f(t)$ представляет собой квадратный трехчлен $A t^2 + B t + C$ с $A = \|y\|_2^2 > 0$. Квадратный трехчлен, принимающий неотрицательные значения на всей вещественной прямой, имеет неположительный дискриминант:
        $$D = B^2 - 4AC = 4 \langle x, y \rangle^2 - 4 \|x\|_2^2 \|y\|_2^2 \le 0$$
        Деля на 4 и извлекая корень:
        $$\langle x, y \rangle^2 \le \|x\|_2^2 \|y\|_2^2 \implies |\langle x, y \rangle| \le \|x\|_2 \|y\|_2$$
        Равенство означает, что дискриминант равен нулю, то есть трехчлен имеет вещественный корень $t_0$, для которого $\|x + t_0 y\|_2^2 = 0 \implies x = -t_0 y$ (векторы коллинеарны).
        <span class="proof-end"></span>
    </div>
    <div class="callout callout-definition">
        <div class="callout-title">Определение угла и косинусного сходства</div>
        Неравенство Коши-Буняковского гарантирует, что отношение $\frac{\langle x, y \rangle}{\|x\|_2 \|y\|_2} \in [-1, 1]$. Поэтому оно корректно объявляется <b>косинусом угла</b>:
        $$\cos(x, y) = \frac{\langle x, y \rangle}{\|x\|_2 \cdot \|y\|_2}$$
        Векторы ортогональны, если $\langle x, y \rangle = 0 \iff \cos(x, y) = 0$.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Пример: разделение длины и направления</div>
        Пусть $x = (3, 4)$ и $y = (4, 3)$.
        <br>
        Тогда $\langle x, y \rangle = 3\cdot 4 + 4\cdot 3 = 24$, $\|x\|_2 = \|y\|_2 = \sqrt{9+16} = 5$.
        Косинусное сходство: $\cos(x, y) = \frac{24}{25} = 0.96$ (угол около $16^\circ$).
        <br><br>
        Возьмем вектор $y'$, увеличенный в 10 раз: $y' = (40, 30)$.
        Скалярное произведение подскочило в десять раз: $\langle x, y' \rangle = 240$.
        А косинусное сходство <b>не изменилось</b>: $\cos(x, y') = 0.96$.
    </div>
    <div class="interactive-card">
        <h3>Интерактивный эксперимент масштабирования векторов</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Посмотрите, как ведет себя косинус (зеленая линия) при масштабировании вектора $s \cdot v$ по сравнению со скалярным произведением и евклидовым расстоянием:
        </p>
        <div class="controls-row">
            <div class="control-group">
                <label>Коэффициент масштаба s: <span id="val-scale-max">20</span></label>
                <input type="range" id="slider-scale-max" min="5" max="50" step="5" value="20">
            </div>
        </div>
        <div id="plot-scale-invariance" class="plot-container"></div>
    </div>
    <div class="interactive-card">
        <h3>Интерактивный эксперимент: Центрирование эмбеддингов и «раскрытие конуса»</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            В неотрицательных признаках (TF-IDF, BoW, выходы ReLU) все векторы зажаты в первом квадранте, из-за чего косинусное сходство между любыми парами искусственно завышено ($[0.7, 1.0]$). Центрирование данных ($\tilde{x} = x - \mu$) смещает среднее в ноль, раскрывая весь косинусный спектр $[-1.0, 1.0]$ и восстанавливая дифференцирующую способность метрики.
        </p>
        <div class="controls-row">
            <button class="btn" id="btn-center-before">До центрирования: сжатый конус [0.7, 1.0]</button>
            <button class="btn btn-secondary" id="btn-center-after">После вычитания среднего: разлёт в [-1.0, 1.0]</button>
        </div>
        <div id="plot-cosine-centering" class="plot-container"></div>
    </div>
</section>

<!-- 1.8 -->
<section id="sec-1-8" class="content-section">
    <h1 class="section-title">1.8 Нормы и их единичные шары</h1>
    <p class="section-subtitle">Аксиомы нормы, нормы $L_1, L_2, L_\infty$, вложенность шаров и чувствительность к выбросам</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-8">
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
        <div class="callout-title">Определение нормы в $\mathbb{R}^n$</div>
        Нормой на векторном пространстве $V$ называется функция $\|\cdot\| : V \to \mathbb{R}$, удовлетворяющая трем условиям:
        <ol style="margin-left:1.4rem; margin-top:0.3rem;">
            <li><b>Неотрицательность и невырожденность:</b> $\|x\| \ge 0$, причём $\|x\| = 0 \iff x = 0$;</li>
            <li><b>Однородность:</b> $\|\alpha x\| = |\alpha| \cdot \|x\|$;</li>
            <li><b>Неравенство треугольника:</b> $\|x + y\| \le \|x\| + \|y\|$.</li>
        </ol>
    </div>
    <div class="callout callout-theory">
        <div class="callout-title">Семейство норм $L_p$</div>
        Для любого $p \ge 1$:
        $$\|x\|_p = \left( \sum_{i=1}^n |x_i|^p \right)^{1/p}$$
        Три фундаментальные нормы курса:
        $$L_1: \|x\|_1 = \sum_{i=1}^n |x_i|, \qquad L_2: \|x\|_2 = \sqrt{\sum_{i=1}^n x_i^2}, \qquad L_\infty: \|x\|_\infty = \max_{1 \le i \le n} |x_i|$$
    </div>
    <div class="callout callout-trap">
        <div class="callout-title">Почему p < 1 не является нормой?</div>
        При $p < 1$ (например, $p = 0.5$) <b>нарушается неравенство треугольника</b>.
        Единичный шар $\{x \mid \|x\|_{0.5} \le 1\}$ перестает быть выпуклым множеством (имеет вогнутые границы — астроиду).
        Также псевдонорма $L_0$ (число ненулевых компонент) не удовлетворяет однородности и нормой не является.
        <br><br>
        <b>Важно:</b> Из скалярного произведения порождается <i>только норма $L_2$</i>!
        Нормы $L_1$ и $L_\infty$ не порождаются скалярным произведением (нарушается тождество параллелограмма $\|x+y\|^2 + \|x-y\|^2 = 2\|x\|^2 + 2\|y\|^2$).
        Поэтому понятие угла и ортогональности определено <b>только в евклидовой геометрии $L_2$</b>.
    </div>
    <div class="callout callout-example">
        <div class="callout-title">Вложенность шаров и числовой пример</div>
        Для любого вектора всегда выполнено неравенство:
        $$\|x\|_\infty \le \|x\|_2 \le \|x\|_1$$
        Геометрически шар $L_1$ вписан в шар $L_2$, а тот вписан в шар $L_\infty$.
        <br><br>
        <b>Пример: $x = (3, -4, 0, 1)$:</b>
        $$\|x\|_1 = |3| + |-4| + |0| + |1| = 8$$
        $$\|x\|_2 = \sqrt{9 + 16 + 0 + 1} = \sqrt{26} \approx 5.10$$
        $$\|x\|_\infty = \max(3, 4, 0, 1) = 4$$
        Порядок соблюдён: $4 \le 5.10 \le 8$.
    </div>
    <div class="interactive-card">
        <h3>Интерактивное исследование единичных сфер в 2D и 3D</h3>
        <div class="controls-row">
            <label><input type="checkbox" id="cb-p05" checked> p = 0.5 (вогнутая область)</label>
            <label><input type="checkbox" id="cb-p1" checked> L1 (ромб)</label>
            <label><input type="checkbox" id="cb-p2" checked> L2 (круг)</label>
            <label><input type="checkbox" id="cb-pinf" checked> L_inf (квадрат)</label>
        </div>
        <div id="plot-unit-balls-2d" class="plot-container"></div>
        <hr style="margin:1.5rem 0; border:none; border-top:1px solid var(--border-color);">
        <div class="controls-row">
            <div class="control-group">
                <label>Единичное тело в 3D:</label>
                <select id="select-3d-norm">
                    <option value="L2">L2: Сфера (x² + y² + z² ≤ 1)</option>
                    <option value="L1">L1: Октаэдр (|x| + |y| + |z| ≤ 1)</option>
                    <option value="Linf">L_inf: Куб (max(|x|,|y|,|z|) ≤ 1)</option>
                </select>
            </div>
        </div>
        <div id="plot-unit-balls-3d" class="plot-container"></div>
    </div>
    <div class="interactive-card">
        <h3>Интерактивные разделяющие границы Вороного для метрик L₁, L₂, L∞</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Диаграмма Вороного делит плоскость на области притяжения к центрам классов. В евклидовой метрике $L_2$ границы между точками — строго прямые отрезки. В метрике $L_1$ границы становятся ортогонально-ступенчатыми, а в $L_\infty$ — диагонально-кусочными.
        </p>
        <div class="controls-row">
            <div class="control-group">
                <label>Метрика расстояния Вороного:</label>
                <select id="select-voronoi-metric">
                    <option value="l2" selected>Евклидова L2: Гладкие прямолинейные границы</option>
                    <option value="l1">Манхэттенская L1: Ортогонально-ступенчатые границы</option>
                    <option value="linf">Чебышёвская L_inf: Диагонально-кусочные границы</option>
                </select>
            </div>
        </div>
        <div id="plot-voronoi" class="plot-container"></div>
    </div>
    <!-- Интерактивная лаборатория: Классификатор рукописных цифр k-NN в R^784 -->
    <div class="interactive-card" id="knn-digit-lab" style="margin-top:1.5rem;">
        <div class="card-title-row">
            <h3>Интерактивная лаборатория: Классификатор рукописных цифр k-NN в $\mathbb{R}^{784}$</h3>
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Нарисуйте цифру на холсте или выберите готовый пресет. Изображение векторизуется в пространство признаков $\mathbb{R}^{784}$ ($28 \times 28$ пикселей), где алгоритм $k$-NN находит ближайшие эталоны по метрикам $L_1$ (Манхэттен), $L_2$ (Евклид) и $L_\infty$ (Чебышёв):
        </p>
        <!-- Верхняя панель: пресеты и инструменты холста -->
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:1rem; padding-bottom:0.8rem; border-bottom:1px solid var(--border-color);">
            <div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap;">
                <span style="font-size:0.85rem; font-weight:600; color:var(--text-muted); margin-right:0.2rem;">Быстрый пресет:</span>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="0">0</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="1">1</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="2">2</button>
                <button class="btn btn-primary btn-xs active btn-knn-preset" data-digit="3">3</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="4">4</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="5">5</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="6">6</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="7">7</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="8">8</button>
                <button class="btn btn-secondary btn-xs btn-knn-preset" data-digit="9">9</button>
            </div>
            <div style="display:flex; gap:0.4rem; align-items:center;">
                <button class="btn btn-secondary btn-xs" id="btn-knn-noise" title="Добавить точечные выбросы">Добавить шум / кляксу</button>
                <button class="btn btn-secondary btn-xs" id="btn-knn-clear">Очистить холст</button>
            </div>
        </div>
        <!-- Баннер результата распознавания k-NN -->
        <div id="knn-prediction-banner" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:1rem; padding:0.6rem 0.9rem; background:#faf8f5; border:1px solid var(--border-color); border-radius:6px;">
            <!-- Заполняется динамически через JS -->
        </div>
        <!-- Основная рабочая область: сетка 2 колонки -->
        <div class="grid-2" style="gap:1.2rem; align-items:start;">
            <!-- Левая колонка: интерактивный холст 224x224 + мини-превью 28x28 + свойства вектора -->
            <div style="display:flex; flex-direction:column; gap:0.8rem; align-items:center;">
                <div style="position:relative; width:224px; height:224px; background:#1a1412; border-radius:8px; box-shadow:inset 0 2px 6px rgba(0,0,0,0.5); border:2px solid var(--border-color); cursor:crosshair; user-select:none; touch-action:none;">
                    <canvas id="canvas-knn-draw" width="224" height="224" style="width:224px; height:224px; border-radius:6px; display:block;"></canvas>
                </div>
                <div style="display:flex; align-items:center; gap:1.2rem; width:100%; justify-content:center; background:#faf8f5; padding:0.6rem; border-radius:6px; border:1px solid var(--border-color);">
                    <div style="display:flex; flex-direction:column; align-items:center;">
                        <span style="font-size:0.75rem; font-weight:600; color:var(--text-muted); margin-bottom:0.2rem;">Сетка 28x28:</span>
                        <canvas id="canvas-knn-preview" width="28" height="28" style="width:56px; height:56px; image-rendering:pixelated; background:#1a1412; border-radius:4px; border:1px solid var(--border-color);"></canvas>
                    </div>
                    <div style="font-size:0.82rem; line-height:1.45; color:var(--text-main); font-family:var(--font-mono);">
                        <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); margin-bottom:0.2rem; text-transform:uppercase;">Нормы вектора $x \in \mathbb{R}^{784}$:</div>
                        <div>$\|x\|_1 =$ <span id="val-knn-norm-l1" style="font-weight:700; color:var(--primary);">0.0</span></div>
                        <div>$\|x\|_2 =$ <span id="val-knn-norm-l2" style="font-weight:700; color:var(--success);">0.0</span></div>
                        <div>$\|x\|_\infty =$ <span id="val-knn-norm-linf" style="font-weight:700; color:var(--text-main);">0.0</span></div>
                    </div>
                </div>
            </div>
            <!-- Правая колонка: настройки k-NN + топ соседи + диаграмма расстояний -->
            <div style="display:flex; flex-direction:column; gap:0.8rem;">
                <!-- Контролы: метрика и число соседей k -->
                <div style="display:flex; gap:1rem; flex-wrap:wrap; align-items:center; justify-content:space-between; background:#faf8f5; padding:0.6rem 0.8rem; border-radius:6px; border:1px solid var(--border-color);">
                    <div style="flex:1; min-width:160px;">
                        <label style="font-size:0.8rem; font-weight:600; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Метрика расстояния:</label>
                        <select id="select-knn-metric" style="font-size:0.85rem; padding:0.35rem 0.6rem; border-radius:4px; border:1px solid var(--border-color); background:#ffffff; width:100%;">
                            <option value="l1">Манхэттенская L1 (сумма модулей)</option>
                            <option value="l2" selected>Евклидова L2 (корень из квадратов)</option>
                            <option value="linf">Чебышёвская L_inf (максимум модуля)</option>
                        </select>
                    </div>
                    <div>
                        <label style="font-size:0.8rem; font-weight:600; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Число соседей k: <span id="val-knn-k" style="font-weight:700; color:var(--primary);">3</span></label>
                        <input type="range" id="slider-knn-k" min="1" max="5" step="1" value="3" style="width:110px;">
                    </div>
                </div>
                <!-- Карточки k ближайших эталонов -->
                <div>
                    <div style="font-size:0.8rem; font-weight:600; color:var(--text-muted); margin-bottom:0.4rem;">Ближайшие эталоны-соседи в $\mathbb{R}^{784}$:</div>
                    <div id="knn-top-neighbors" style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                        <!-- Динамически генерируется в JS -->
                    </div>
                </div>
                <!-- Столбчатая диаграмма расстояний Plotly -->
                <div>
                    <div id="plot-knn-distances" class="plot-container" style="min-height:200px; height:210px; background:#ffffff;"></div>
                </div>
            </div>
        </div>
        <!-- Аналитический блок теории норм: сравнение L1, L2, Linf и влияние выбросов -->
        <div id="knn-analysis-box" class="callout callout-theory" style="margin-top:1rem;"></div>
    </div>
</section>

<!-- 1.9 -->
<section id="sec-1-9" class="content-section">
    <h1 class="section-title">1.9 ML-приложение: коллинеарность и регуляризация</h1>
    <p class="section-subtitle">Почему Lasso обнуляет часть весов (разреженность), а Ridge сжимает веса гладко</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-9">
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
        <div class="callout-title">Мультиколлинеарность и бесконечные веса</div>
        Линейная регрессия минимизирует функционал квадратичной ошибки:
        $$\mathcal{L}(w) = \|Xw - y\|_2^2$$
        Если столбцы матрицы объектов $X$ линейно зависимы, то существует ненулевой вектор $v \ne 0$ такой, что $Xv = 0$.
        Тогда для любого решения $w^*$ вектор $w^* + t v$ дает <i>точно такое же</i> значение ошибки при любом скаляре $t \in \mathbb{R}$:
        $$\|X(w^* + tv) - y\|_2^2 = \|Xw^* + t(Xv) - y\|_2^2 = \|Xw^* - y\|_2^2$$
        Норма весов может быть сделана сколь угодно большой. На реальных данных это проявляется в виде огромных компенсирующих весов противоположных знаков, приводя к катастрофическому переобучению.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Два регуляризатора: Ridge и Lasso</div>
        Добавление штрафа за величину весов:
        $$\mathcal{L}_{\text{ridge}}(w) = \|Xw - y\|_2^2 + \lambda \|w\|_2^2, \qquad \mathcal{L}_{\text{lasso}}(w) = \|Xw - y\|_2^2 + \lambda \|w\|_1$$
        Эквивалентная задача условной оптимизации:
        $$\min_w \|Xw - y\|_2^2 \quad \text{при условии} \quad \|w\|_p \le C$$
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Геометрическое доказательство разреженности Lasso</div>
        Линии уровня квадратичной ошибки $\mathcal{L}(w)$ — это концентрические эллипсы с центром в несмещенном МНК-решении $w^*$. Оптимум при ограничении достигается в точке, где расширяющийся эллипс <b>впервые касается границы допустимой области $\|w\| \le C$</b>.
        <ul style="margin-left:1.4rem; margin-top:0.4rem;">
            <li><b>Для Ridge ($L_2$):</b> допустимая область — гладкий круг. Касание в общем случае происходит в точке общего положения, где обе координаты $w_1 \ne 0$ и $w_2 \ne 0$. Веса сжимаются, но не зануляются.</li>
            <li><b>Для Lasso ($L_1$):</b> допустимая область — ромб с четырьмя заостренными вершинами, лежащими строго на координатных осях: $(\pm C, 0)$ и $(0, \pm C)$. Углы «выступают» навстречу эллипсу, поэтому вероятность коснуться именно вершины крайне высока. А вершина — это точка, где <b>одна из координат строго равна нулю</b>. Отсюда свойство отбора признаков (sparsity).</li>
        </ul>
    </div>
    <div class="interactive-card">
        <h3>Интерактивная геометрия касания линий уровня</h3>
        <div class="controls-row">
            <div class="control-group">
                <label>Вытянутость эллипса ошибки: <span id="val-reg-cond">2.0</span></label>
                <input type="range" id="slider-reg-cond" min="1.0" max="4.0" step="0.5" value="2.0">
            </div>
        </div>
        <div id="plot-regularization" class="plot-container"></div>
    </div>
    <div class="interactive-card">
        <h3>Траектории весов: Lasso vs Ridge (Regularization Paths)</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Сравнение эволюции весов модели $w_i(\lambda)$ при увеличении силы штрафа $\lambda$. В отличие от Ridge ($L_2$), где веса лишь плавно затухают, Lasso ($L_1$) строго зануляет неинформативные веса при конечных значениях $\lambda$, производя автоматический отбор признаков.
        </p>
        <div id="plot-reg-path" class="plot-container"></div>
    </div>
</section>

<!-- 1.10 -->
<section id="sec-1-10" class="content-section">
    <h1 class="section-title">1.10 NN-приложение: эмбеддинги и attention</h1>
    <p class="section-subtitle">Геометрия представлений, тождество на единичной сфере и масштабирование внимания</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-1-10">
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
        <div class="callout-title">Эмбеддинг как смена базиса</div>
        Эмбеддинг — это отображение дискретного объекта (слова, товара, пользователя) в компактный вектор $\mathbb{R}^d$.
        Смысл конструкции ровно в переходе от базиса One-Hot (где размерность равна размеру словаря $V$ и любые два слова ортогональны и равноудалены) к пространству меньшей размерности $d \ll V$, где расстояние между векторами отражает содержательную близость.
        <br><br>
        Слой эмбеддингов — это обучаемая матрица $E \in \mathbb{R}^{V \times d}$, а извлечение эмбеддинга по индексу есть умножение $e_i^T E$, то есть просто выбор строки матрицы.
    </div>
    <div class="callout callout-theorem">
        <div class="callout-title">Теорема о связи евклидова расстояния и косинуса на единичной сфере</div>
        Пусть векторы $u$ и $v$ предварительно $L_2$-нормализованы: $\|u\|_2 = \|v\|_2 = 1$. Тогда:
        $$\|u - v\|_2^2 = \|u\|_2^2 - 2\langle u, v \rangle + \|v\|_2^2 = 1 - 2\cos(u, v) + 1 = 2 - 2\cos(u, v)$$
        <b>Следствие:</b> После $L_2$-нормализации евклидово расстояние и косинусное сходство ранжируют ближайших соседей <b>абсолютно одинаково</b>!
        До нормализации это не так: норма эмбеддинга часто отражает частотность слова в корпусе, поэтому поиск по $L_2$ без нормализации систематически выдает редкие или частые слова с искажениями.
    </div>
    <div class="callout callout-ml">
        <div class="callout-title">Scaled Dot-Product Attention: зачем делить на $\sqrt{d_k}$?</div>
        В архитектуре Transformer для вектора запроса $q$ и матрицы ключей $K$ веса внимания вычисляются как:
        $$\alpha_j = \operatorname{softmax}_j \left( \frac{\langle q, k_j \rangle}{\sqrt{d_k}} \right)$$
        <b>Вероятностное обоснование деления на $\sqrt{d_k}$ (из модуля 8):</b><br>
        Пусть компоненты векторов $q_i$ и $k_i$ независимы со средним $0$ и единичной дисперсией $\mathbb{D}[q_i] = \mathbb{D}[k_i] = 1$.
        Тогда дисперсия скалярного произведения равна:
        $$\mathbb{D}[\langle q, k \rangle] = \mathbb{D}\left[\sum_{i=1}^{d_k} q_i k_i\right] = \sum_{i=1}^{d_k} \mathbb{D}[q_i k_i] = d_k$$
        А стандартное отклонение величины равно $\sqrt{d_k}$.
        <br><br>
        Если не делить на $\sqrt{d_k}$, то при размерностях $d_k = 64$ или $128$ значения скалярного произведения уходят в область сотен, функция $\operatorname{softmax}$ уходит в насыщение (становится похожей на резкий One-Hot пик), и производные затухают ($\nabla \to 0$), останавливая градиентное обучение!
    </div>
    <div class="interactive-card">
        <h3>Интерактивный механизм Scaled Attention: затухание градиента без 1/√d_k</h3>
        <p style="font-size:0.92rem; color:var(--text-muted); margin-bottom:1rem;">
            Дисперсия скалярного произведения $\langle q, k \rangle$ равна размерности ключа $d_k$. Без деления на $\sqrt{d_k}$ вход Softmax разрастается, вероятности внимания превращаются в жесткий вырожденный пик, а производная $\nabla \operatorname{softmax} \to 0$ (градиент затухает). Деление на $\sqrt{d_k}$ нормализует масштаб и восстанавливает обучение.
        </p>
        <div class="controls-row">
            <div class="control-group">
                <label>Размерность вектора ключа d_k:</label>
                <select id="select-dk-attention">
                    <option value="8">d_k = 8 (малая размерность)</option>
                    <option value="32">d_k = 32 (средняя размерность)</option>
                    <option value="64" selected>d_k = 64 (базовый стандарт Transformer)</option>
                    <option value="128">d_k = 128 (большая размерность)</option>
                    <option value="512">d_k = 512 (экстремальная размерность)</option>
                </select>
            </div>
        </div>
        <div id="plot-attention-grad" class="plot-container"></div>
    </div>
</section>

<!-- Контрольные вопросы -->
<section id="sec-quiz" class="content-section">
    <h1 class="section-title">Контрольные вопросы к Лекции 1</h1>
    <p class="section-subtitle">Все 7 концептуальных вопросов лекции из учебного плана с подробными разборами</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-quiz">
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
    <div class="accordion-item">
        <div class="accordion-header">
            <span>1. Является ли множество решений системы Ax = b подпространством при b ≠ 0? А при b = 0? Как это связано со свободным членом?</span>
            <span class="accordion-icon">▼</span>
        </div>
        <div class="accordion-body">
            <b>При $b = 0$:</b> Является. Если $x_1, x_2$ — решения ($Ax_1 = 0, Ax_2 = 0$), то $A(x_1 + x_2) = 0$ и $A(\alpha x_1) = 0$. Нулевой вектор $0$ является решением. Это ядро матрицы $\ker A$.
            <br><br>
            <b>При $b \ne 0$:</b> <b>Не является!</b> Нулевой вектор не удовлетворяет системе ($A \cdot 0 = 0 \ne b$). Кроме того, сумма решений не дает решение: $A(x_1 + x_2) = b + b = 2b \ne b$. Множество решений образует <i>аффинное подмногообразие</i> $x_0 + \ker A$.
            <br><br>
            <b>Связь с ML:</b> В линейной регрессии $y = w^T x + b$ разделяющая гиперплоскость $w^T x + b = 0$ не обязана проходить через ноль, поэтому параметр $b$ (свободный член / bias) абсолютно необходим.
        </div>
    </div>
    <div class="accordion-item">
        <div class="accordion-header">
            <span>2. В таблице 10 признаков, ранг матрицы объектов равен 7. Что это означает содержательно и что произойдёт с нормальным уравнением?</span>
            <span class="accordion-icon">▼</span>
        </div>
        <div class="accordion-body">
            <b>Содержательно:</b> 3 признака из 10 являются точными линейными комбинациями остальных 7 (абсолютно избыточны). Информационная размерность признакового описания равна 7.
            <br><br>
            <b>С нормальным уравнением:</b> Матрица Грама признаков $X^T X$ имеет размерность $10 \times 10$, но её ранг равен $\operatorname{rank}(X) = 7 < 10$. Следовательно, матрица $X^T X$ <b>вырождена</b> ($\det(X^T X) = 0$) и необратима. Нормальное уравнение МНК $(X^T X) w = X^T y$ имеет бесконечно много решений. Без регуляризации аналитический МНК применить нельзя.
        </div>
    </div>
    <div class="accordion-item">
        <div class="accordion-header">
            <span>3. Почему из того, что ||x||₂ > ||y||₂, ничего не следует о соотношении ||x||₁ и ||y||₁? Приведите контрпример.</span>
            <span class="accordion-icon">▼</span>
        </div>
        <div class="accordion-body">
            Норма $L_1$ чувствительна к тому, насколько «равномерно» распределена масса вектора по координатам, а норма $L_2$ измеряет евклидову длину радиус-вектора.
            <br><br>
            <b>Контрпример:</b>
            Возьмем $x = (2.0, 0)$ и $y = (1.4, 1.4)$.
            <br>
            $\|x\|_2 = 2.0$. Для $y$: $\|y\|_2 = \sqrt{1.4^2 + 1.4^2} = \sqrt{3.92} \approx 1.98$. Видим, что $\|x\|_2 > \|y\|_2$.
            <br>
            Однако для $L_1$: $\|x\|_1 = 2.0 + 0 = 2.0$, а $\|y\|_1 = 1.4 + 1.4 = 2.8$. То есть $\|x\|_1 < \|y\|_1$! Неравенство развернулось в противоположную сторону.
        </div>
    </div>
    <div class="accordion-item">
        <div class="accordion-header">
            <span>4. Два эмбеддинга имеют косинусное сходство 0.9 и евклидово расстояние 12. Противоречиво ли это?</span>
            <span class="accordion-icon">▼</span>
        </div>
        <div class="accordion-body">
            <b>Абсолютно непротиворечиво!</b>
            Косинусное сходство измеряет только угол между векторами, полностью игнорируя их длины.
            Если векторы сонаправлены под углом около $25^\circ$ ($\cos \theta = 0.9$), но имеют достаточно большую длину (например, $\|u\|_2 = 20, \|v\|_2 = 20$), то по теореме косинусов:
            $$\|u - v\|_2^2 = 20^2 + 20^2 - 2 \cdot 20 \cdot 20 \cdot 0.9 = 800 - 720 = 80 \implies \|u - v\|_2 \approx 8.94$$
            А при длинах векторов около 27 евклидово расстояние в точности достигнет 12.
        </div>
    </div>
    <div class="accordion-item">
        <div class="accordion-header">
            <span>5. Почему нельзя определить угол между векторами через норму L1?</span>
            <span class="accordion-icon">▼</span>
        </div>
        <div class="accordion-body">
            Понятие угла между векторами строго порождается скалярным произведением через тождество $\cos \theta = \frac{\langle u, v \rangle}{\|u\| \|v\|}$.
            Однако норма $L_1$ <b>не может быть порождена никаким скалярным произведением</b>, поскольку для нее нарушается фундаментальное <i>тождество параллелограмма</i>:
            $$\|u + v\|_1^2 + \|u - v\|_1^2 \ne 2 \|u\|_1^2 + 2 \|v\|_1^2$$
            Поэтому в норме $L_1$ понятий «угла» и «ортогональности» математически не существует.
        </div>
    </div>
    <div class="accordion-item">
        <div class="accordion-header">
            <span>6. Приведите пример трёх векторов в R³, попарно неколлинеарных, но линейно зависимых. Какова размерность их оболочки?</span>
            <span class="accordion-icon">▼</span>
        </div>
        <div class="accordion-body">
            <b>Пример:</b>
            $$v_1 = (1, 0, 0), \qquad v_2 = (0, 1, 0), \qquad v_3 = (1, 1, 0)$$
            Никакие два вектора не пропорциональны друг другу (попарно неколлинеарны). Однако $v_3 = v_1 + v_2$, то есть они линейно зависимы и лежат в координатной плоскости $xy$.
            <br><br>
            <b>Размерность оболочки:</b> $\dim \operatorname{Span}(v_1, v_2, v_3) = 2$ (двумерная плоскость).
        </div>
    </div>
    <div class="accordion-item">
        <div class="accordion-header">
            <span>7. Как изменится ранг матрицы, если ко всем её элементам прибавить 10⁻⁹? Как это согласуется с идеей «данные почти лежат в плоскости»?</span>
            <span class="accordion-icon">▼</span>
        </div>
        <div class="accordion-body">
            <b>Изменение ранга:</b> В точной вещественной арифметике ранг матрицы мгновенно станет <b>полным</b> (например, подскочит с 2 до $\min(m, n)$), так как вероятность того, что строки останутся точно линейно зависимыми после случайного или систематического шевеления, равна нулю.
            <br><br>
            <b>Связь с идеей «почти лежат в плоскости»:</b> Это демонстрирует разрывность ранга. На практике точный ранг всегда максимален из-за погрешностей и шума. Однако сингулярные числа (SVD) покажут, что одно из направлений имеет сингулярное число порядка $10^{-9}$ (эффективная размерность равна 2). Поэтому в ML используют порог отсечения <code>tol</code> или усеченное SVD.
        </div>
    </div>
</section>

<!-- Семинар 1 -->
<section id="sec-seminar" class="content-section">
    <h1 class="section-title">Семинар 1. Ручные вычисления с векторами и рангом</h1>
    <p class="section-subtitle">Опорные задачи с полным разбором и интерактивный калькулятор 20 вариантов</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-seminar">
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
    <div class="interactive-card">
        <h3>Опорные задачи семинара (с пошаговыми решениями)</h3>
        <div class="accordion-item">
            <div class="accordion-header">
                <span>Задача 1. Выяснить линейную независимость и выразить зависимый вектор: v₁=(1,2,3), v₂=(2,1,0), v₃=(4,5,6)</span>
                <span class="accordion-icon">▼</span>
            </div>
            <div class="accordion-body">
                Составляем матрицу из строк и приводим к ступенчатому виду:
                $$\begin{pmatrix} 1 & 2 & 3 \\ 2 & 1 & 0 \\ 4 & 5 & 6 \end{pmatrix} \xrightarrow{R_2 - 2R_1,\; R_3 - 4R_1} \begin{pmatrix} 1 & 2 & 3 \\ 0 & -3 & -6 \\ 0 & -3 & -6 \end{pmatrix} \xrightarrow{R_3 - R_2} \begin{pmatrix} 1 & 2 & 3 \\ 0 & -3 & -6 \\ 0 & 0 & 0 \end{pmatrix}$$
                Ранг равен 2 $\implies$ система зависима, оболочка двумерна (векторы лежат в одной плоскости).
                <br><br>
                <b>Поиск явной зависимости:</b> ищем $v_3 = \alpha v_1 + \beta v_2$:
                $$\begin{cases} \alpha + 2\beta = 4 \\ 2\alpha + \beta = 5 \\ 3\alpha + 0\beta = 6 \end{cases} \implies \alpha = 2, \; \beta = 1$$
                Проверка: $2 \cdot 3 + 1 \cdot 0 = 6$ (совпадает).
                <b>Ответ:</b> $v_3 = 2v_1 + v_2$.
            </div>
        </div>
        <div class="accordion-item">
            <div class="accordion-header">
                <span>Задача 2. Нормы, косинус и масштабирование: x=(1,-2,2), y=(2,0,-1) и y'=(10,0,-5)</span>
                <span class="accordion-icon">▼</span>
            </div>
            <div class="accordion-body">
                <b>Для $x$ и $y$:</b>
                $$\|x\|_1 = 1 + |-2| + 2 = 5, \quad \|x\|_2 = \sqrt{1+4+4} = 3, \quad \|x\|_\infty = \max(1, 2, 2) = 2$$
                $$\|y\|_1 = 2 + 0 + |-1| = 3, \quad \|y\|_2 = \sqrt{4+0+1} = \sqrt{5} \approx 2.236, \quad \|y\|_\infty = 2$$
                Скалярное произведение: $\langle x, y \rangle = 1\cdot 2 + (-2)\cdot 0 + 2\cdot(-1) = 0 \implies$ векторы ортогональны, $\cos(x, y) = 0$.
                Расстояние: $\|x - y\|_2 = \|(-1, -2, 3)\|_2 = \sqrt{1 + 4 + 9} = \sqrt{14} \approx 3.742$.
                <br><br>
                <b>Для $y' = 5y = (10, 0, -5)$:</b>
                Нормы выросли ровно в 5 раз ($\|y'\|_2 = 5\sqrt{5}$).
                Скалярное произведение осталось нулевым, косинус остался нулём ($\cos = 0$).
                Расстояние возросло: $\|x - y'\|_2 = \|(-9, -2, 7)\|_2 = \sqrt{81 + 4 + 49} = \sqrt{134} \approx 11.58$.
                <b>Вывод:</b> Косинус инвариантен к масштабу, евклидово расстояние — нет.
            </div>
        </div>
        <div class="accordion-item">
            <div class="accordion-header">
                <span>Задача 3. Доказать двойное неравенство: ||x||₂ ≤ ||x||₁ ≤ √n ||x||₂ для любого x ∈ ℝⁿ</span>
                <span class="accordion-icon">▼</span>
            </div>
            <div class="accordion-body">
                <b>Левое неравенство:</b> Возведём в квадрат:
                $$\|x\|_1^2 = \left( \sum_{i=1}^n |x_i| \right)^2 = \sum_{i=1}^n x_i^2 + \sum_{i \ne j} |x_i||x_j| \ge \sum_{i=1}^n x_i^2 = \|x\|_2^2$$
                поскольку сумма попарных произведений неотрицательна. Извлекая корень, получаем $\|x\|_2 \le \|x\|_1$.
                <i>Равенство:</i> достигается тогда, когда все попарные произведения равны нулю, то есть вектор имеет не более одной ненулевой координаты: $x = (0, \dots, c, \dots, 0)$.
                <br><br>
                <b>Правое неравенство:</b> Применим неравенство Коши-Буняковского к векторам $(|x_1|, \dots, |x_n|)$ и $(1, \dots, 1)$:
                $$\|x\|_1 = \sum_{i=1}^n |x_i| \cdot 1 \le \sqrt{\sum_{i=1}^n x_i^2} \cdot \sqrt{\sum_{i=1}^n 1^2} = \|x\|_2 \cdot \sqrt{n}$$
                <i>Равенство:</i> достигается при коллинеарности векторов, то есть когда все координаты по модулю равны: $|x_1| = |x_2| = \dots = |x_n|$.
            </div>
        </div>
    </div>
    <!-- Индивидуальный вариант -->
    <div class="interactive-card">
        <h3>Индивидуальное задание: Интерактивный решатель 20 вариантов</h3>
        <div class="controls-row">
            <div class="control-group">
                <label>Выберите номер варианта:</label>
                <select id="select-seminar-variant">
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
        <div class="grid-2">
            <div>
                <h4>Матрица A (3×4):</h4>
                <div id="sem-matrix-container"></div>
                <div id="sem-rank-result" style="margin-top:0.8rem;"></div>
            </div>
            <div>
                <h4>Векторы u и v:</h4>
                <div id="sem-vectors-info"></div>
                <div id="sem-norms-table" style="margin-top:0.8rem;"></div>
            </div>
        </div>
        <div id="sem-cos-result" class="callout callout-theory" style="margin-top:1.5rem;"></div>
    </div>
</section>

<!-- Лабораторная работа 1 -->
<section id="sec-lab" class="content-section">
    <h1 class="section-title">Лабораторная работа 1. Метрики в пространстве признаков</h1>
    <p class="section-subtitle">Продолжительность: 4 ак. часа. Реализация, верификация, k-NN поиск и проклятие размерности</p>
    <!-- Панель озвучивания раздела (TTS) -->
    <div class="tts-player" data-section="sec-lab">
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
    <div class="interactive-card">
        <h3>Постановка задачи и методические требования</h3>
        <p style="font-size:0.94rem;">
            <b>Цель:</b> реализовать базовые операции линейной алгебры на векторах и матрицах, разобраться в поведении разных норм и увидеть, как выбор метрики и предобработки меняет результат поиска ближайших соседей в пространстве признаков.
        </p>
        <div class="callout callout-trap" style="margin:1rem 0;">
            <b>СТРОГО ЗАПРЕЩЕНО:</b> использовать в основной реализации <code>numpy.linalg.norm</code>, <code>numpy.linalg.matrix_rank</code>, <code>scipy.spatial.distance</code>, <code>sklearn.neighbors</code>. Все перечисленные функции допускаются только на этапе верификации!
        </div>
        <p style="font-size:0.92rem; color:var(--text-muted);">
            Параметры варианта генерируются функцией <code>variant_params(student_id)</code> с зерном <code>seed = 1000 + student_id</code>, числом объектов $N = 500 + 25 \cdot \text{id}$ и размерностями $D \in [2, 4, 8, 16, 32, 64, 128, 256]$.
        </p>
    </div>
    <!-- Интерактивный запуск -->
    <div class="interactive-card">
        <div class="controls-row">
            <div class="control-group">
                <label>Номер студента (1..20):</label>
                <input type="number" id="lab-student-id" min="1" max="20" value="1" style="width:120px;">
            </div>
            <button class="btn" id="btn-run-lab">Запустить вычисления k-NN для D = [2..256]</button>
        </div>
        <div id="lab-variant-header" class="callout callout-theory"></div>
    </div>
    <div class="interactive-card">
        <div class="tabs-header">
            <button class="tab-btn active" data-tab="tab-lab-verif">Этапы 1–2: Верификация и защита от переполнения</button>
            <button class="tab-btn" data-tab="tab-lab-exp">Этап 5: Эксперимент k-NN и проклятие размерности</button>
        </div>
        <div id="tab-lab-verif" class="tab-pane active">
            <h4>Сравнение собственной реализации с эталоном и тест на переполнение ($10^{154}$)</h4>
            <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:0.8rem;">
                Прямое возведение компонент порядка $10^{154}$ в квадрат дает $10^{308}$, что приводит к переполнению в <code>inf</code> в 64-битной арифметике. Безопасная реализация использует масштабирование на максимум модуля:
            </p>
            <div id="lab-verification-res"></div>
        </div>
        <div id="tab-lab-exp" class="tab-pane">
            <div class="grid-2">
                <div id="plot-lab-curse" class="plot-container"></div>
                <div id="plot-lab-overlap" class="plot-container"></div>
            </div>
            <div id="lab-conclusion-box" class="callout callout-ml" style="margin-top:1.5rem;"></div>
        </div>
    </div>
</section>

`);
