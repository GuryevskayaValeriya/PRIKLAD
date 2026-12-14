document.querySelector('.main-wrapper').insertAdjacentHTML('beforebegin', `
<header class="mobile-topbar" id="mobile-topbar">
    <button id="btn-mobile-sidebar-toggle" class="btn-mobile-menu" aria-label="Открыть оглавление" title="Оглавление курса">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
    </button>
    <div class="mobile-topbar-title">
        <span class="mobile-brand-name">PRIKLAD</span>
        <span id="mobile-section-indicator" class="mobile-section-indicator">Раздел 1: Векторные пространства</span>
    </div>
    <div class="mobile-topbar-actions">
        <button id="btn-mobile-module-toggle" class="btn-mobile-mod" title="Быстрая смена модуля (1–6)">
            <span id="mobile-current-mod-badge">М1</span>
        </button>
    </div>
</header>
`);
