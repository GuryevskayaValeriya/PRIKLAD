document.querySelector('.main-wrapper').insertAdjacentHTML('beforebegin', `
<!-- Затемняющий фон-оверлей при открытой боковой панели -->
<div id="sidebar-backdrop" class="sidebar-backdrop"></div>
<!-- Плавающая кнопка разворачивания боковой панели -->
<button id="btn-expand-sidebar" class="btn-sidebar-expand" title="Показать содержание (Ctrl+B)" aria-label="Показать содержание">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="9" y1="3" x2="9" y2="21"></line>
        <path d="M13 9l3 3-3 3"></path>
    </svg>
    <span>Содержание</span>
</button>
<nav class="sidebar">
    <div class="brand">
        <div class="brand-header-row">
            <h2>PRIKLAD</h2>
            <button id="btn-toggle-sidebar" class="btn-sidebar-toggle" title="Скрыть содержание (Ctrl+B)" aria-label="Скрыть содержание">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="9" y1="3" x2="9" y2="21"></line>
                    <path d="M15 9l-3 3 3 3"></path>
                </svg>
            </button>
        </div>
        <p>Прикладные методы алгебры и анализа</p>
        <p id="course-section-indicator" style="color:var(--primary); font-weight:600; font-size:0.78rem;">Раздел 1: Векторные пространства и нормы</p>
    </div>
    <div class="module-switcher">
        <button class="btn-module-tab active" data-module="1">Модуль 1</button>
        <button class="btn-module-tab" data-module="2">Модуль 2</button>
        <button class="btn-module-tab" data-module="3">Модуль 3</button>
        <button class="btn-module-tab" data-module="4">Модуль 4</button>
        <button class="btn-module-tab" data-module="5">Модуль 5</button>
        <button class="btn-module-tab" data-module="6">Модуль 6</button>
    </div>
</nav>
`);
