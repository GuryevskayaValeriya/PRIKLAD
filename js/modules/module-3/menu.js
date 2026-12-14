document.querySelector('.sidebar').insertAdjacentHTML('beforeend', `
<div id="nav-group-mod3" class="module-nav-group" style="display:none;">
    <div class="nav-group-title">Обзор</div>
    <a class="nav-item" data-target="sec-3-intro">Модуль 3</a>
    <div class="nav-group-title">Лекция 3: Теория и геометрия</div>
    <a class="nav-item" data-target="sec-3-1">3.1 Действие оператора на направления</a>
    <a class="nav-item" data-target="sec-3-2">3.2 Собственные значения и векторы</a>
    <a class="nav-item" data-target="sec-3-3">3.3 Диагонализация матрицы</a>
    <a class="nav-item" data-target="sec-3-4">3.4 Спектральная теорема</a>
    <a class="nav-item" data-target="sec-3-5">3.5 Квадратичные формы и Гессиан</a>
    <a class="nav-item" data-target="sec-3-6">3.6 Сингулярное разложение (SVD)</a>
    <a class="nav-item" data-target="sec-3-7">3.7 Псевдообратная матрица и обусловленность</a>
    <a class="nav-item" data-target="sec-3-8">3.8 Теорема Эккарта-Юнга и усечённое SVD</a>
    <a class="nav-item" data-target="sec-3-9">3.9 ML: Пошаговый пайплайн PCA</a>
    <a class="nav-item" data-target="sec-3-10">3.10 Тензоры, broadcast и einsum</a>
    <a class="nav-item" data-target="sec-3-11">3.11 NN: Сжатие моделей и LoRA</a>
    <div class="nav-group-title">Практика и контроль</div>
    <a class="nav-item" data-target="sec-3-quiz">Контрольные вопросы (7 вопросов)</a>
    <a class="nav-item" data-target="sec-3-seminar">Семинар 3: Задачи и 20 вариантов</a>
    <a class="nav-item" data-target="sec-3-lab">Лабораторная работа 3: Практикум</a>
</div>
`);
