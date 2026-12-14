/**
 * Навигация курса и состояние оболочки приложения.
 * Подключается до app.js: функции стендов вызываются только при переходе
 * пользователя в раздел и остаются доступными из глобального пространства.
 */

function safeRenderMath(el) {
    if (!el || !window.renderMathInElement) return;
    try {
        window.renderMathInElement(el, {
            delimiters: [
                { left: "$$", right: "$$", display: true },
                { left: "$", right: "$", display: false },
                { left: "\\[", right: "\\]", display: true },
                { left: "\\(", right: "\\)", display: false }
            ],
            throwOnError: false
        });
    } catch (e) {
        console.warn("KaTeX render notice:", e);
    }
}

function stopAllAnimations() {
    if (typeof stopOpt1dAnimation === 'function') stopOpt1dAnimation();
    if (typeof stopOptRace === 'function') stopOptRace();
    if (typeof autoGradStop === 'function') autoGradStop();
    if (typeof nnStopTraining === 'function') nnStopTraining();
}

function switchModule(modId) {
    document.querySelectorAll('.btn-module-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-module') === String(modId));
    });

    if (window.TTSController) window.TTSController.stop();
    stopAllAnimations();
    document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.module-nav-group').forEach(group => group.style.display = 'none');

    const titles = {
        1: 'Раздел 1: Векторные пространства и нормы',
        2: 'Раздел 2: Системы, операторы, проекции',
        3: 'Раздел 3: Спектр, SVD, тензоры',
        4: 'Раздел 4: Предел, производная, выпуклость на прямой',
        5: 'Раздел 5: Градиент, Гессе, условный экстремум',
        6: 'Раздел 6: Матричное дифференцирование и автодифференцирование'
    };
    const introIds = { 1: 'sec-intro', 2: 'sec-2-intro', 3: 'sec-3-intro', 4: 'sec-4-intro', 5: 'sec-5-intro', 6: 'sec-6-intro' };
    const group = document.getElementById(`nav-group-mod${modId}`);
    const introId = introIds[modId];
    const targetId = introId || group?.querySelector('.nav-item')?.getAttribute('data-target');
    const indicator = document.getElementById('course-section-indicator');
    const badge = document.getElementById('mobile-current-mod-badge');

    if (group) group.style.display = 'block';
    if (indicator) indicator.textContent = titles[modId] || `Раздел ${modId}`;
    if (badge) badge.textContent = `М${modId}`;

    const navItem = group?.querySelector(`.nav-item[data-target="${targetId}"]`) || group?.querySelector('.nav-item');
    const section = targetId && document.getElementById(targetId);
    navItem?.classList.add('active');
    section?.classList.add('active');
    if (targetId && typeof triggerRenderForSection === 'function') triggerRenderForSection(targetId);
    safeRenderMath(section);
}
window.switchModule = switchModule;

function setupSidebarToggle() {
    const btnToggle = document.getElementById('btn-toggle-sidebar');
    const btnExpand = document.getElementById('btn-expand-sidebar');

    function toggleSidebar(forceState) {
        const isCollapsed = forceState !== undefined
            ? forceState
            : !document.body.classList.contains('sidebar-collapsed');
        document.body.classList.toggle('sidebar-collapsed', isCollapsed);
        try { localStorage.setItem('priklad_sidebar_collapsed', isCollapsed ? 'true' : 'false'); } catch (e) {}
        setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
    }

    try {
        if (localStorage.getItem('priklad_sidebar_collapsed') === 'true') {
            document.body.classList.add('sidebar-collapsed');
        }
    } catch (e) {}

    btnToggle?.addEventListener('click', () => toggleSidebar(true));
    btnExpand?.addEventListener('click', () => toggleSidebar(false));
    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
            const tag = document.activeElement?.tagName?.toLowerCase();
            if (tag === 'input' || tag === 'textarea') return;
            e.preventDefault();
            toggleSidebar();
        }
    });
    window.toggleSidebar = toggleSidebar;
}

function setupNavigation() {
    setupSidebarToggle();
    document.addEventListener('click', e => {
        const tab = e.target.closest('.btn-module-tab');
        if (tab) {
            const modId = tab.getAttribute('data-module');
            if (modId) switchModule(modId);
            return;
        }

        const navItem = e.target.closest('.nav-item');
        if (!navItem) return;
        document.body.classList.remove('sidebar-open');
        const mobileIndicator = document.getElementById('mobile-section-indicator');
        if (mobileIndicator) mobileIndicator.textContent = navItem.textContent.trim();
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        navItem.classList.add('active');
        const targetId = navItem.getAttribute('data-target');
        if (window.TTSController) window.TTSController.stop();
        stopAllAnimations();
        document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
        const section = document.getElementById(targetId);
        if (!section) return;
        section.classList.add('active');
        if (typeof triggerRenderForSection === 'function') triggerRenderForSection(targetId);
        safeRenderMath(section);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function rafThrottle(fn) {
    let rafId = null;
    return function (...args) {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            rafId = null;
            fn.apply(this, args);
        });
    };
}

function setupMobileNav() {
    const mobileToggle = document.getElementById('btn-mobile-sidebar-toggle');
    const backdrop = document.getElementById('sidebar-backdrop');
    const mobileModule = document.getElementById('btn-mobile-module-toggle');
    mobileToggle?.addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
    backdrop?.addEventListener('click', () => document.body.classList.remove('sidebar-open'));
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') document.body.classList.remove('sidebar-open');
    });
    mobileModule?.addEventListener('click', () => {
        const tabs = Array.from(document.querySelectorAll('.btn-module-tab'));
        const activeIndex = tabs.findIndex(tab => tab.classList.contains('active'));
        const nextTab = tabs[(activeIndex + 1) % tabs.length];
        if (nextTab) switchModule(nextTab.getAttribute('data-module'));
    });
    window.addEventListener('resize', rafThrottle(() => {
        document.querySelectorAll('.plot-container').forEach(el => {
            if (el?.data && window.Plotly) {
                try { Plotly.Plots.resize(el); } catch (e) {}
            }
        });
    }));
}
