/* Projects stays a link; the adjacent disclosure supports hover, touch, and keyboard. */
const projectsNavigation = document.querySelector('.nav-projects');
if (projectsNavigation) {
    const toggle = projectsNavigation.querySelector('.nav-dropdown-toggle');
    const dropdown = projectsNavigation.querySelector('.nav-dropdown');
    dropdown.inert = true;
    const setOpen = (open) => {
        projectsNavigation.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        dropdown.inert = !open;
    };
    projectsNavigation.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') setOpen(true);
    });
    projectsNavigation.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'mouse' && !projectsNavigation.contains(document.activeElement)) setOpen(false);
    });
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    projectsNavigation.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            setOpen(false);
            toggle.focus();
        }
        if (event.key === 'ArrowDown' && event.target === toggle) {
            event.preventDefault();
            setOpen(true);
            projectsNavigation.querySelector('.nav-dropdown a').focus();
        }
    });
    projectsNavigation.addEventListener('focusout', (event) => {
        if (!projectsNavigation.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('pointerdown', (event) => {
        if (!projectsNavigation.contains(event.target)) setOpen(false);
    });
}

/* Brief exit fades apply only to ordinary links between portfolio pages. */
(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pages = new Set(['index.html', 'cover-letter.html', 'career-goals.html', 'projects.html', 'chess.html', 'art.html', 'music.html', '3d-collection.html', 'pixel-art-collection.html', 'general-songs-collection.html']);
    let navigationTimer;
    const resetPage = () => {
        window.clearTimeout(navigationTimer);
        navigationTimer = undefined;
        document.body.classList.remove('page-leaving');
    };
    window.addEventListener('pageshow', resetPage);
    document.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || motionPreference.matches) return;
        const link = event.target.closest('a[href]');
        if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
        const destination = new URL(link.href, window.location.href);
        const current = new URL(window.location.href);
        if (destination.protocol !== current.protocol || destination.host !== current.host) return;
        if (destination.pathname === current.pathname) return;
        const directory = current.pathname.slice(0, current.pathname.lastIndexOf('/') + 1);
        if (!destination.pathname.startsWith(directory)) return;
        if (!pages.has(destination.pathname.slice(directory.length))) return;
        event.preventDefault();
        window.clearTimeout(navigationTimer);
        document.body.classList.add('page-leaving');
        navigationTimer = window.setTimeout(() => {
            window.location.assign(destination.href);
            // Restore the page if a navigation is cancelled or cannot complete.
            navigationTimer = window.setTimeout(resetPage, 1500);
        }, 180);
    });
})();
