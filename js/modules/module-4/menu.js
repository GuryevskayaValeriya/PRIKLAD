document.querySelector('.sidebar').insertAdjacentHTML('beforeend', `
<div id="nav-group-mod4" class="module-nav-group" style="display:none;">
    <div class="nav-group-title">Обзор</div>
    <a class="nav-item" data-target="sec-4-intro">Модуль 4</a>
    <div class="nav-group-title">Лекция 4: Анализ на прямой</div>
    <a class="nav-item" data-target="sec-4-1">4.1 Задача: локальный анализ</a>
    <a class="nav-item" data-target="sec-4-2">4.2 Предел и непрерывность</a>
    <a class="nav-item" data-target="sec-4-3">4.3 Производная и касательная</a>
    <a class="nav-item" data-target="sec-4-4">4.4 Правила и цепное правило</a>
    <a class="nav-item" data-target="sec-4-5">4.5 Односторонние производные</a>
    <a class="nav-item" data-target="sec-4-6">4.6 Монотонность и экстремумы</a>
    <a class="nav-item" data-target="sec-4-7">4.7 Выпуклость и йенсеновский изгиб</a>
    <a class="nav-item" data-target="sec-4-8">4.8 NN: Каталог активаций</a>
    <a class="nav-item" data-target="sec-4-9">4.9 Насыщение и затухание градиента</a>
    <a class="nav-item" data-target="sec-4-10">4.10 ML: Выпуклость логистической потери</a>
    <div class="nav-group-title">Практика и контроль</div>
    <a class="nav-item" data-target="sec-4-quiz">Контрольные вопросы (7 вопросов)</a>
    <a class="nav-item" data-target="sec-4-seminar">Семинар 4: Задачи и 20 вариантов</a>
    <a class="nav-item" data-target="sec-4-lab">Лабораторная работа 4: Практикум</a>
</div>
`);
