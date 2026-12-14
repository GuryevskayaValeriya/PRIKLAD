document.querySelector('.sidebar').insertAdjacentHTML('beforeend', `
<div id="nav-group-mod1" class="module-nav-group">
    <div class="nav-group-title">Обзор</div>
    <a class="nav-item active" data-target="sec-intro">Назначение курса и модуль 1</a>
    <div class="nav-group-title">Лекция 1: Теория и геометрия</div>
    <a class="nav-item" data-target="sec-1-1">1.1 Задача и абстракция</a>
    <a class="nav-item" data-target="sec-1-2">1.2 Аксиоматика и подпространства</a>
    <a class="nav-item" data-target="sec-1-3">1.3 Линейная комбинация и Span</a>
    <a class="nav-item" data-target="sec-1-4">1.4 Линейная зависимость</a>
    <a class="nav-item" data-target="sec-1-5">1.5 Базис, размерность, координаты</a>
    <a class="nav-item" data-target="sec-1-6">1.6 Ранг матрицы и метод Гаусса</a>
    <a class="nav-item" data-target="sec-1-7">1.7 Скалярное произведение и евклидова геометрия</a>
    <a class="nav-item" data-target="sec-1-8">1.8 Нормы и единичные шары</a>
    <a class="nav-item" data-target="sec-1-9">1.9 ML: Коллинеарность и регуляризация</a>
    <a class="nav-item" data-target="sec-1-10">1.10 NN: Эмбеддинги и Attention</a>
    <div class="nav-group-title">Практика и контроль</div>
    <a class="nav-item" data-target="sec-quiz">Контрольные вопросы (7 вопросов)</a>
    <a class="nav-item" data-target="sec-seminar">Семинар 1: Задачи и 20 вариантов</a>
    <a class="nav-item" data-target="sec-lab">Лабораторная работа 1: Практикум</a>
</div>
`);
