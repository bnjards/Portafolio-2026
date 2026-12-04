(() => {
    'use strict';

    // Referencias a los controles de la interfaz.
    const root = document.documentElement,
        $ = s => document.querySelector(s),
        lang = $('#language'),
        theme = $('#theme'),
        menu = $('#menu'),
        nav = $('#nav');

    // Almacenamiento de las preferencias del visitante.
    const get = k => {
        try {
            return localStorage.getItem(k)
        } catch {
            return null
        }
    }, save = (k, v) => {
        try {
            localStorage.setItem(k, v)
        } catch {}
    };

    // Idioma y tema visual.
    function setLang(v) {
        root.dataset.lang = v;
        root.lang = v;
        lang.textContent = v === 'es' ? 'EN' : 'ES';
        document.title = v === 'es' ? 'Benjamín Rudas | Portafolio' : 'Benjamín Rudas | Portfolio';
        save('br-lang', v)
    }

    function setTheme(v) {
        root.dataset.theme = v;
        theme.textContent = v === 'dark' ? '☀' : '☾';
        theme.setAttribute('aria-pressed', String(v === 'dark'));
        save('br-theme', v)
    }

    setLang(get('br-lang') === 'en' ? 'en' : 'es');
    setTheme(['light', 'dark'].includes(get('br-theme'))
        ? get('br-theme')
        : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    lang.addEventListener('click', () => setLang(root.dataset.lang === 'es' ? 'en' : 'es'));
    theme.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

    // Menú de navegación adaptable.
    function closeNav() {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false')
    }

    menu.addEventListener('click', () => {
        let v = nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', String(v))
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeNav()
    });
    document.addEventListener('click', e => {
        if (!e.target.closest('header')) closeNav()
    });

    // Identificación de la sección activa durante el desplazamiento.
    const sections = [...document.querySelectorAll('main section')];
    let pending = false;

    function active() {
        let current = sections[0];
        for (const s of sections)
            if (s.getBoundingClientRect().top <= 140) current = s;
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 5)
            current = sections.at(-1);
        nav.querySelectorAll('a').forEach(a => {
            const on = a.hash === '#' + current.id;
            a.classList.toggle('active', on);
            if (on) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current')
        });
        pending = false
    }

    addEventListener('scroll', () => {
        if (!pending) {
            pending = true;
            requestAnimationFrame(active)
        }
    }, { passive: true });
    active();

    // Galería: ampliación y cierre de imágenes.
    const dialog = $('#lightbox'),
        picture = dialog.querySelector('img');

    document.querySelectorAll('[data-image]').forEach(b => b.addEventListener('click', () => {
        picture.src = b.dataset.image;
        picture.alt = b.querySelector('img').alt;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else window.open(picture.src, '_blank')
    }));
    $('#close-image').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
        if (e.target === dialog) dialog.close()
    });
})();
