/**
 * mobile-menu.js
 * 모바일 사이드 드로어 메뉴 및 공통 UX 기능
 */
(function () {
    'use strict';

    /* ─── 페이지 구분 클래스 추가 ─── */
    var path = window.location.pathname;
    if (path === '/' || path === '/index.html') {
        document.body.classList.add('page-main');
    } else if (path.indexOf('/product/list') !== -1) {
        document.body.classList.add('page-product-list');
    } else if (path.indexOf('/product/detail') !== -1) {
        document.body.classList.add('page-product-detail');
    }

    /* ─── 모바일 이전 버튼 주입 ─── */
    function injectBackButtons() {
        var isMobile = window.innerWidth <= 767;
        var bodyId = document.body.id;
        var bodyClass = document.body.className;

        var isProtectedPage =
            bodyId === 'main' ||
            bodyClass.indexOf('page-product-list') !== -1 ||
            bodyClass.indexOf('page-product-detail') !== -1;

        if (!isMobile || isProtectedPage) return;

        var titleAreas = document.querySelectorAll('.titleArea');
        for (var i = 0; i < titleAreas.length; i++) {
            var area = titleAreas[i];
            if (area.querySelector('.page-back-button')) continue;

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'page-back-button';
            btn.setAttribute('aria-label', '이전 페이지로 이동');

            var span = document.createElement('span');
            span.className = 'blind';
            span.textContent = '이전';
            btn.appendChild(span);

            /* 주문완료·결제 완료 페이지는 history.back() 대신 마이페이지로 이동 */
            var dangerPaths = [
                '/order/order_result',
                '/order/pg_success'
            ];
            var isDangerPage = false;
            for (var d = 0; d < dangerPaths.length; d++) {
                if (path.indexOf(dangerPaths[d]) !== -1) {
                    isDangerPage = true;
                    break;
                }
            }

            (function (button, danger) {
                button.addEventListener('click', function () {
                    if (danger) {
                        window.location.href = '/myshop/index.html';
                    } else if (history.length > 1) {
                        history.back();
                    } else {
                        window.location.href = '/index.html';
                    }
                });
            })(btn, isDangerPage);

            /* h2가 있으면 앞에 삽입, 없으면 첫 번째 자식 앞에 삽입 */
            var h2 = area.querySelector('h2');
            if (h2) {
                area.insertBefore(btn, h2);
            } else {
                area.insertBefore(btn, area.firstChild);
            }
        }
    }

    /* ─── 모바일 메뉴 ─── */
    function initMobileMenu() {
        var btn = document.querySelector('.mobile-menu-btn');
        var drawer = document.querySelector('.mobile-menu-drawer');
        var overlay = document.querySelector('.mobile-menu-overlay');
        var closeBtn = document.querySelector('.drawer-close');

        if (!btn || !drawer || !overlay) return;
        if (btn._menuInitialized) return;
        btn._menuInitialized = true;

        var focusableSelectors = [
            'a[href]',
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])'
        ].join(', ');

        function openMenu() {
            drawer.classList.add('is-open');
            drawer.setAttribute('aria-hidden', 'false');
            overlay.classList.add('is-visible');
            btn.setAttribute('aria-expanded', 'true');
            document.body.classList.add('is-mobile-menu-open');

            var firstFocusable = drawer.querySelector(focusableSelectors);
            if (firstFocusable) {
                setTimeout(function () { firstFocusable.focus(); }, 50);
            }
        }

        function closeMenu() {
            drawer.classList.remove('is-open');
            drawer.setAttribute('aria-hidden', 'true');
            overlay.classList.remove('is-visible');
            btn.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('is-mobile-menu-open');
            btn.focus();
        }

        btn.addEventListener('click', function () {
            var isOpen = btn.getAttribute('aria-expanded') === 'true';
            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', closeMenu);
        }

        overlay.addEventListener('click', closeMenu);

        /* ESC 키 닫기 */
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' || e.keyCode === 27) {
                if (drawer.classList.contains('is-open')) {
                    closeMenu();
                }
            }
        });

        /* 포커스 트랩 */
        drawer.addEventListener('keydown', function (e) {
            if (e.key !== 'Tab' && e.keyCode !== 9) return;
            var focusable = Array.prototype.slice.call(drawer.querySelectorAll(focusableSelectors));
            if (!focusable.length) return;

            var first = focusable[0];
            var last = focusable[focusable.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                }
            } else {
                if (document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
    }

    /* ─── 네비게이션 링크 동적 생성 ─── */
    function buildDrawerNav() {
        var navListEl = document.querySelector('.drawer-nav-list');
        if (!navListEl) return;
        if (navListEl.children.length > 0) return;

        /* header의 .special 링크 복사 */
        var specialLinks = document.querySelectorAll('#header .special a');
        for (var i = 0; i < specialLinks.length; i++) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = specialLinks[i].href;
            a.textContent = specialLinks[i].textContent;
            li.appendChild(a);
            navListEl.appendChild(li);
        }

        /* 공통 쇼핑 링크 */
        var commonLinks = [
            { text: '장바구니', href: '/order/basket.html' },
            { text: '주문조회', href: '/myshop/order/list.html' },
            { text: '마이쇼핑', href: '/myshop/index.html' }
        ];

        var accountSection = document.querySelector('.drawer-account-list');
        if (accountSection) {
            for (var j = 0; j < commonLinks.length; j++) {
                var li2 = document.createElement('li');
                var a2 = document.createElement('a');
                a2.href = commonLinks[j].href;
                a2.textContent = commonLinks[j].text;
                li2.appendChild(a2);
                accountSection.appendChild(li2);
            }
        }
    }

    /* ─── DOM 준비 후 실행 ─── */
    function onReady(fn) {
        if (document.readyState !== 'loading') {
            fn();
        } else {
            document.addEventListener('DOMContentLoaded', fn);
        }
    }

    onReady(function () {
        injectBackButtons();
        buildDrawerNav();
        initMobileMenu();
    });

    /* 윈도우 리사이즈 시 PC 폭이면 메뉴 닫기 */
    window.addEventListener('resize', function () {
        if (window.innerWidth > 767) {
            var drawer = document.querySelector('.mobile-menu-drawer');
            var btn = document.querySelector('.mobile-menu-btn');
            if (drawer && drawer.classList.contains('is-open')) {
                drawer.classList.remove('is-open');
                drawer.setAttribute('aria-hidden', 'true');
                document.querySelector('.mobile-menu-overlay').classList.remove('is-visible');
                if (btn) btn.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('is-mobile-menu-open');
            }
        }
    });

})();
