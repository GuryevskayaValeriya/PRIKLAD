document.querySelector('.sidebar').insertAdjacentHTML('beforeend', `
<div id="nav-group-mod6" class="module-nav-group" style="display:none;">
    <div class="nav-group-title">Обзор</div>
    <a class="nav-item" data-target="sec-6-intro">Модуль 6</a>
    <div class="nav-group-title">Лекция 6: Матричное дифференцирование</div>
    <a class="nav-item" data-target="sec-6-1">6.1 Задача: миллион параметров</a>
    <a class="nav-item" data-target="sec-6-2">6.2 Соглашения матричного дифференцирования</a>
    <a class="nav-item" data-target="sec-6-3">6.3 Базовые формулы</a>
    <a class="nav-item" data-target="sec-6-4">6.4 Дифференцирование по матрице: линейный слой</a>
    <a class="nav-item" data-target="sec-6-5">6.5 Матричное цепное правило</a>
    <a class="nav-item" data-target="sec-6-6">6.6 Вычислительный граф</a>
    <a class="nav-item" data-target="sec-6-7">6.7 Прямой и обратный режимы автодифференцирования</a>
    <a class="nav-item" data-target="sec-6-8">6.8 NN: backpropagation</a>
    <a class="nav-item" data-target="sec-6-9">6.9 Softmax и кросс-энтропия</a>
    <a class="nav-item" data-target="sec-6-10">6.10 Выпуклость многих переменных</a>
    <a class="nav-item" data-target="sec-6-11">6.11 Невыпуклый ландшафт</a>
    <div class="nav-group-title">Практика и контроль</div>
    <a class="nav-item" data-target="sec-6-quiz">Контрольные вопросы (7 вопросов)</a>
    <a class="nav-item" data-target="sec-6-seminar">Семинар 6: Задачи и 20 вариантов</a>
    <a class="nav-item" data-target="sec-6-lab">Лабораторная работа 6: Практикум</a>
</div>
`);
