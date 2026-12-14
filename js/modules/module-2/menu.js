document.querySelector('.sidebar').insertAdjacentHTML('beforeend', `
<div id="nav-group-mod2" class="module-nav-group" style="display:none;">
    <div class="nav-group-title">Обзор</div>
    <a class="nav-item" data-target="sec-2-intro">Модуль 2</a>
    <div class="nav-group-title">Лекция 2: Теория и геометрия</div>
    <a class="nav-item" data-target="sec-2-1">2.1 Задача и абстракция</a>
    <a class="nav-item" data-target="sec-2-2">2.2 СЛАУ и метод Гаусса</a>
    <a class="nav-item" data-target="sec-2-3">2.3 Определитель и обратная матрица</a>
    <a class="nav-item" data-target="sec-2-4">2.4 Линейные операторы и матрицы</a>
    <a class="nav-item" data-target="sec-2-5">2.5 Ядро, образ и ранг-дефект</a>
    <a class="nav-item" data-target="sec-2-6">2.6 Ортогонализация и Грам-Шмидт</a>
    <a class="nav-item" data-target="sec-2-7">2.7 Ортогональная проекция на подпространство</a>
    <a class="nav-item" data-target="sec-2-8">2.8 МНК и нормальное уравнение</a>
    <a class="nav-item" data-target="sec-2-9">2.9 ML: Обусловленность и QR-решение</a>
    <a class="nav-item" data-target="sec-2-10">2.10 NN: Полносвязный слой как оператор</a>
    <div class="nav-group-title">Практика и контроль</div>
    <a class="nav-item" data-target="sec-2-quiz">Контрольные вопросы (7 вопросов)</a>
    <a class="nav-item" data-target="sec-2-seminar">Семинар 2: Задачи и 20 вариантов</a>
    <a class="nav-item" data-target="sec-2-lab">Лабораторная работа 2: Практикум</a>
</div>
`);
