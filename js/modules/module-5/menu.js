document.querySelector('.sidebar').insertAdjacentHTML('beforeend', `
<div id="nav-group-mod5" class="module-nav-group" style="display:none;">
    <div class="nav-group-title">Обзор</div>
    <a class="nav-item" data-target="sec-5-intro">Модуль 5</a>
    <div class="nav-group-title">Лекция 5: Функции многих переменных</div>
    <a class="nav-item" data-target="sec-5-1">5.1 Задача: минимизация функции</a>
    <a class="nav-item" data-target="sec-5-2">5.2 Частные производные и полный дифференциал</a>
    <a class="nav-item" data-target="sec-5-3">5.3 Градиент и линии уровня</a>
    <a class="nav-item" data-target="sec-5-4">5.4 Матрица Гессе и формула Тейлора</a>
    <a class="nav-item" data-target="sec-5-5">5.5 Классификация стационарных точек</a>
    <a class="nav-item" data-target="sec-5-6">5.6 Градиентный спуск</a>
    <a class="nav-item" data-target="sec-5-7">5.7 Множители Лагранжа</a>
    <a class="nav-item" data-target="sec-5-8">5.8 ML: Геометрический отступ SVM</a>
    <a class="nav-item" data-target="sec-5-9">5.9 NN: Гессиан потерь</a>
    <div class="nav-group-title">Практика и контроль</div>
    <a class="nav-item" data-target="sec-5-quiz">Контрольные вопросы (7 вопросов)</a>
    <a class="nav-item" data-target="sec-5-seminar">Семинар 5: Задачи и 20 вариантов</a>
    <a class="nav-item" data-target="sec-5-lab">Лабораторная работа 5: Практикум</a>
</div>
`);
