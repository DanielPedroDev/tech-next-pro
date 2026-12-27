document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    // Navegação mobile: estado acessível e fechamento após selecionar uma rota.
    const menuButton = document.querySelector('.menu-button');
    const nav = document.querySelector('.nav');
    if (menuButton && nav) {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-controls', 'primary-navigation');
        nav.id = nav.id || 'primary-navigation';

        const closeMenu = () => {
            nav.classList.remove('mobile-open');
            menuButton.setAttribute('aria-expanded', 'false');
        };

        menuButton.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('mobile-open');
            menuButton.setAttribute('aria-expanded', String(isOpen));
        });

        nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeMenu();
        });
        document.addEventListener('click', event => {
            if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
        });
    }

    // Barra fina de progresso de leitura.
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progress);

    let ticking = false;
    const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        progress.style.transform = `scaleX(${Math.min(100, Math.max(0, percent)) / 100})`;
        ticking = false;
    };
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }, { passive: true });
    updateProgress();

    // Entrada cinematográfica discreta, apenas na página inicial e uma vez por sessão.
    const isHome = window.location.pathname === '/' || window.location.pathname === '/index.html';
    let showIntro = false;
    if (isHome && !reduceMotion) {
        try {
            showIntro = !sessionStorage.getItem('tnp-intro-seen');
            if (showIntro) sessionStorage.setItem('tnp-intro-seen', '1');
        } catch (_) {
            showIntro = false;
        }
    }
    if (showIntro) {
        const intro = document.createElement('div');
        intro.className = 'cinematic-intro';
        intro.setAttribute('aria-hidden', 'true');
        intro.innerHTML = '<div class="intro-mark"><span>TECH NEXT</span><strong>PRO</strong></div><div class="intro-line"><i></i></div>';
        document.body.appendChild(intro);
        window.setTimeout(() => intro.classList.add('intro-leaving'), 1050);
        window.setTimeout(() => intro.remove(), 1750);
    }

    // Revelação suave das seções e dos cards conforme entram na tela.
    const revealSelectors = [
        '.hero-text', '.hero-logo', '.section-heading', '.service-card',
        '.product-mini-card', '.products-text', '.products-cards',
        '.web-content', '.portfolio-placeholder', '.cta-box',
        '.page-hero > *', '.page-hero .container > *', '.sites-hero-text',
        '.website-mockup', '.why-site-card', '.site-type-card',
        '.process-step', '.sites-project-card', '.deliver-card',
        '.product-card', '.portfolio-card', '.contact-card',
        '.about-card', '.footer-brand', '.footer-links'
    ];
    const revealItems = new Set();
    revealSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(element => revealItems.add(element));
    });

    revealItems.forEach(element => {
        element.classList.add('motion-reveal');
        const parent = element.parentElement;
        if (parent) {
            const siblings = Array.from(parent.children).filter(child => child.classList.contains('motion-reveal'));
            const index = siblings.indexOf(element);
            if (index >= 0) element.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 85}ms`);
        }
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach(element => element.classList.add('is-visible'));
    } else {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
        revealItems.forEach(element => observer.observe(element));
    }

    // Brilho que acompanha o ponteiro em desktops; desativado em telas touch.
    if (!isTouch && !reduceMotion) {
        const glow = document.createElement('div');
        glow.className = 'cursor-glow';
        glow.setAttribute('aria-hidden', 'true');
        document.body.appendChild(glow);

        let pointerFrame = false;
        window.addEventListener('pointermove', event => {
            if (pointerFrame) return;
            pointerFrame = true;
            window.requestAnimationFrame(() => {
                glow.style.setProperty('--pointer-x', `${event.clientX}px`);
                glow.style.setProperty('--pointer-y', `${event.clientY}px`);
                glow.classList.add('cursor-glow-active');
                pointerFrame = false;
            });
        }, { passive: true });
        document.addEventListener('pointerleave', () => glow.classList.remove('cursor-glow-active'));
    }

    // Feedback tátil visual nos cards sem depender de bibliotecas externas.
    if (!isTouch && !reduceMotion) {
        document.querySelectorAll('.service-card, .product-mini-card, .portfolio-placeholder, .why-site-card, .site-type-card, .portfolio-card, .product-card').forEach(card => {
            card.classList.add('interactive-card');
        });
    }
});
