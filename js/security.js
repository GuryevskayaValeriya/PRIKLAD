/**
 * Content Protection & Anti-Copy System (Levels 1, 2, 3)
 * Palette: Coffee & Porcelain
 */
(function() {
    'use strict';

    // --- DOM Elements Initialization ---
    function initSecurityDOM() {
        // 1. Toast Notification
        if (!document.getElementById('security-toast')) {
            const toast = document.createElement('div');
            toast.id = 'security-toast';
            toast.className = 'security-toast';
            toast.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#75523c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <span id="security-toast-text">Действие ограничено: контент защищён</span>
            `;
            document.body.appendChild(toast);
        }

        // 2. Screen Shield (Curtain on blur / PrintScreen)
        if (!document.getElementById('screen-shield')) {
            const shield = document.createElement('div');
            shield.id = 'screen-shield';
            shield.innerHTML = `
                <div class="screen-shield-box">
                    <div class="screen-shield-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                    </div>
                    <div class="screen-shield-title">Защита контента курса</div>
                    <div class="screen-shield-desc">
                        Окно курса стало неактивным или обнаружена попытка создания снимка экрана. Материалы курса защищены от копирования и распространения.
                    </div>
                    <div class="screen-shield-hint">Нажмите на окно для возврата к материалам</div>
                </div>
            `;
            shield.addEventListener('click', () => {
                document.body.classList.remove('screen-shield-active');
            });
            document.body.appendChild(shield);
        }

        // 3. DevTools Detected Shield
        if (!document.getElementById('devtools-shield')) {
            const dtShield = document.createElement('div');
            dtShield.id = 'devtools-shield';
            dtShield.innerHTML = `
                <div class="screen-shield-box">
                    <div class="screen-shield-icon" style="background:#fce8e6; border-color:#f5c6cb; color:#b34a3b;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                            <line x1="12" y1="9" x2="12" y2="13"></line>
                            <line x1="12" y1="17" x2="12.01" y2="17"></line>
                        </svg>
                    </div>
                    <div class="screen-shield-title">Инструменты разработчика обнаружены</div>
                    <div class="screen-shield-desc">
                        Режим инспектирования и отладки страницы ограничен правилами курса. Для продолжения работы закройте панель разработчика (DevTools).
                    </div>
                    <div class="screen-shield-hint">Закройте панель DevTools (F12)</div>
                </div>
            `;
            document.body.appendChild(dtShield);
        }
    }

    // --- Toast Helper ---
    let toastTimeout = null;
    function showSecurityToast(msg) {
        const toast = document.getElementById('security-toast');
        const text = document.getElementById('security-toast-text');
        if (!toast || !text) return;
        text.innerText = msg;
        toast.classList.add('visible');
        if (toastTimeout) clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('visible');
        }, 2200);
    }

    // --- Level 1: Anti-Copy & Text Selection Protections ---
    function isEditableElement(el) {
        if (!el || typeof el.closest !== 'function') return false;
        const tag = el.tagName ? el.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'code' || tag === 'pre') return true;
        if (el.isContentEditable) return true;
        return !!el.closest('input, textarea, select, pre, code, .formula-box, .security-input-allowed');
    }

    // Disable context menu on non-input elements
    window.addEventListener('contextmenu', function(e) {
        if (!isEditableElement(e.target)) {
            e.preventDefault();
            showSecurityToast('Контекстное меню отключено');
        }
    }, true);

    // Disable selectstart on non-input elements
    window.addEventListener('selectstart', function(e) {
        if (!isEditableElement(e.target)) {
            e.preventDefault();
        }
    }, true);

    // Disable drag start
    window.addEventListener('dragstart', function(e) {
        if (!isEditableElement(e.target)) {
            e.preventDefault();
        }
    }, true);

    // Overwrite copy event
    window.addEventListener('copy', function(e) {
        if (!isEditableElement(e.target)) {
            e.preventDefault();
            if (e.clipboardData) {
                e.clipboardData.setData('text/plain', '');
            }
            showSecurityToast('Копирование материалов курса защищено');
        }
    }, true);

    // Overwrite cut event
    window.addEventListener('cut', function(e) {
        if (!isEditableElement(e.target)) {
            e.preventDefault();
        }
    }, true);

    // Keyboard shortcut interception (Capture phase on window)
    window.addEventListener('keydown', function(e) {
        const isCtrl = e.ctrlKey || e.metaKey;
        const key = e.key ? e.key.toLowerCase() : '';
        const inInput = isEditableElement(e.target);

        // Level 3: DevTools Keys (F12, Ctrl+Shift+I, etc.)
        if (
            e.key === 'F12' ||
            e.keyCode === 123 ||
            (isCtrl && e.shiftKey && (key === 'i' || key === 'j' || key === 'c'))
        ) {
            e.preventDefault();
            e.stopPropagation();
            showSecurityToast('Инструменты разработчика заблокированы');
            return false;
        }

        // Level 2: PrintScreen
        if (e.key === 'PrintScreen' || e.keyCode === 44) {
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText('').catch(function() {});
                }
            } catch (_) {}
            showSecurityToast('Создание снимка экрана ограничено');
            triggerTemporaryShield(1800);
            return false;
        }

        // Level 1: Hotkeys Ctrl+C, Ctrl+X, Ctrl+A, Ctrl+U, Ctrl+S, Ctrl+P
        if (isCtrl) {
            if (!inInput && (key === 'c' || key === 'x' || key === 'a')) {
                e.preventDefault();
                showSecurityToast('Копирование материалов курса ограничено');
                return false;
            }
            if (key === 'u' || key === 's' || key === 'p') {
                e.preventDefault();
                showSecurityToast('Сохранение и печать страницы отключены');
                return false;
            }
        }
    }, true);

    // --- Level 2: Screen Shield (Curtain on tab hidden / PrintScreen) ---
    let shieldTimer = null;
    function triggerTemporaryShield(ms) {
        document.body.classList.add('screen-shield-active');
        if (shieldTimer) clearTimeout(shieldTimer);
        shieldTimer = setTimeout(() => {
            document.body.classList.remove('screen-shield-active');
        }, ms || 1500);
    }

    // Only activate screen shield when the tab itself is hidden (avoids false positives on confirm(), <select>, or dual-monitor mouse movement)
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            document.body.classList.add('screen-shield-active');
        } else {
            document.body.classList.remove('screen-shield-active');
        }
    });

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSecurityDOM);
    } else {
        initSecurityDOM();
    }
})();
