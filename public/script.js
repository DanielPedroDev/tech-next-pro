document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Núcleo tridimensional procedural no hero. Carregamento progressivo e fallback sem dependências.
    const heroScene = document.querySelector('.hero-3d-canvas');
    if (heroScene && !reduceMotion) {
        const loadThree = () => new Promise((resolve, reject) => {
            if (window.THREE) return resolve(window.THREE);
            const tag = document.createElement('script');
            tag.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
            tag.async = true;
            tag.onload = () => resolve(window.THREE);
            tag.onerror = reject;
            document.head.appendChild(tag);
        });
        loadThree().then(THREE => {
            const renderer = new THREE.WebGLRenderer({ canvas: heroScene, alpha: true, antialias: true });
            renderer.outputColorSpace = THREE.SRGBColorSpace || renderer.outputColorSpace;
            if (THREE.ACESFilmicToneMapping) renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.12;
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
            camera.position.set(0, 0, 8.6);
            scene.add(new THREE.AmbientLight(0x8bbcff, 1.25));
            const key = new THREE.PointLight(0x087bff, 3.4, 18);
            key.position.set(3, 3, 5); scene.add(key);
            const rim = new THREE.PointLight(0x00eaff, 2.8, 16);
            rim.position.set(-4, -2, 2); scene.add(rim);

            const core = new THREE.Group(); scene.add(core);
            const shell = new THREE.Mesh(
                new THREE.IcosahedronGeometry(1.42, 2),
                new THREE.MeshPhysicalMaterial({ color: 0x071c3a, metalness: .82, roughness: .19, transmission: .08, transparent: true, opacity: .94, clearcoat: 1, clearcoatRoughness: .12 })
            );
            core.add(shell);
            const wire = new THREE.Mesh(
                new THREE.IcosahedronGeometry(1.47, 2),
                new THREE.MeshBasicMaterial({ color: 0x00dfff, wireframe: true, transparent: true, opacity: .36 })
            );
            core.add(wire);
            const ringMat = new THREE.MeshBasicMaterial({ color: 0x087fff, transparent: true, opacity: .72 });
            for (let i = 0; i < 3; i++) {
                const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05 + i * .18, .008 + i * .002, 8, 180), ringMat.clone());
                ring.rotation.set(.65 + i * .52, .3 + i * .42, i * .7);
                core.add(ring);
            }
            const particlesGeometry = new THREE.BufferGeometry();
            const points = [];
            for (let i = 0; i < 520; i++) {
                const radius = 2.6 + Math.random() * 2.8;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                points.push(radius * Math.sin(phi) * Math.cos(theta), radius * Math.sin(phi) * Math.sin(theta), radius * Math.cos(phi));
            }
            particlesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
            const stars = new THREE.Points(particlesGeometry, new THREE.PointsMaterial({ color: 0x59caff, size: .018, transparent: true, opacity: .75 }));
            scene.add(stars);

            let targetX = 0, targetY = 0, scrollY = 0;
            window.addEventListener('pointermove', event => {
                targetY = ((event.clientX / window.innerWidth) - .5) * .42;
                targetX = ((event.clientY / window.innerHeight) - .5) * .3;
            }, { passive: true });
            window.addEventListener('scroll', () => { scrollY = Math.min(window.scrollY / 900, 1); }, { passive: true });
            const resize = () => {
                const rect = heroScene.getBoundingClientRect();
                const w = Math.max(1, rect.width), h = Math.max(1, rect.height);
                renderer.setSize(w, h, false);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
            };
            resize();
            if ('ResizeObserver' in window) new ResizeObserver(resize).observe(heroScene);
            else window.addEventListener('resize', resize);
            const clock = new THREE.Clock();
            let frame;
            const render = () => {
                frame = window.requestAnimationFrame(render);
                const t = clock.getElapsedTime();
                core.rotation.y += (targetY + t * .075 - core.rotation.y) * .025;
                core.rotation.x += (targetX + Math.sin(t * .32) * .08 - core.rotation.x) * .025;
                core.position.y = Math.sin(t * .55) * .08 - scrollY * .16;
                stars.rotation.y = t * .012;
                renderer.render(scene, camera);
            };
            render();
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) { cancelAnimationFrame(frame); }
                else render();
            });
        }).catch(() => { heroScene.classList.add('three-unavailable'); });
    }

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
        intro.innerHTML = '<div class="intro-scan"></div><div class="intro-core"></div><div class="intro-core inner-core"></div><div class="intro-wordmark">EXPERIÊNCIA DIGITAL</div><div class="intro-subtitle">TECNOLOGIA <i>•</i> EXPERIÊNCIA <i>•</i> INOVAÇÃO</div><div class="intro-line"><i></i></div><div class="intro-caption">PREPARANDO SUA EXPERIÊNCIA DIGITAL</div>';
        document.body.appendChild(intro);
        window.setTimeout(() => intro.classList.add('intro-leaving'), 5350);
        window.setTimeout(() => intro.remove(), 6000);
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

    // Iluminação dinâmica nos cards: segue o ponteiro sem mover o conteúdo.
    if (!isTouch && !reduceMotion) {
        document.querySelectorAll('.service-card, .product-mini-card, .portfolio-placeholder, .contact-card, .about-card, .site-type-card, .why-site-card').forEach(card => {
            card.addEventListener('pointermove', event => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--card-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
                card.style.setProperty('--card-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
            }, { passive: true });
        });
    }

    // Feedback tátil visual nos cards sem depender de bibliotecas externas.
    if (!isTouch && !reduceMotion) {
        document.querySelectorAll('.service-card, .product-mini-card, .portfolio-placeholder, .why-site-card, .site-type-card, .portfolio-card, .product-card').forEach(card => {
            card.classList.add('interactive-card');
        });
    }
    // Inclinação 3D discreta do letreiro, limitada para não competir com a navegação.
    const brandSignature = document.querySelector('.brand-signature');
    if (brandSignature && !isTouch && !reduceMotion) {
        brandSignature.addEventListener('pointermove', event => {
            const rect = brandSignature.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            brandSignature.style.transform = `rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 3).toFixed(2)}deg)`;
        }, { passive: true });
        brandSignature.addEventListener('pointerleave', () => {
            brandSignature.style.transform = '';
        }, { passive: true });
    }

});
