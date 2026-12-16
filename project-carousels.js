/* Native scrolling keeps cards usable with touch, trackpads, and without JavaScript. */
document.querySelectorAll('.project-category').forEach((category) => {
    const track = category.querySelector('.project-grid');
    const cards = Array.from(track.querySelectorAll('.project-card'));
    if (cards.length < 2) {
        track.removeAttribute('tabindex');
        track.removeAttribute('aria-label');
        track.removeAttribute('role');
        return;
    }
    const previous = category.querySelector('[data-direction="-1"]');
    const next = category.querySelector('[data-direction="1"]');
    const count = category.querySelector('.carousel-count');
    const position = (card) => card.getBoundingClientRect().left - track.getBoundingClientRect().left
        + track.scrollLeft - parseFloat(getComputedStyle(track).paddingLeft);
    const nearestIndex = () => cards.reduce((best, card, index) =>
        Math.abs(position(card) - track.scrollLeft) < Math.abs(position(cards[best]) - track.scrollLeft) ? index : best, 0);
    const update = () => {
        previous.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
        count.textContent = `${nearestIndex() + 1} / ${cards.length}`;
    };
    const moveTo = (index) => {
        track.scrollTo({
            left: position(cards[Math.max(0, Math.min(cards.length - 1, index))]),
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
    };
    previous.addEventListener('click', () => moveTo(nearestIndex() - 1));
    next.addEventListener('click', () => moveTo(nearestIndex() + 1));
    track.addEventListener('keydown', (event) => {
        if (event.target !== track) return;
        const index = nearestIndex();
        const destinations = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: cards.length - 1 };
        if (!(event.key in destinations)) return;
        event.preventDefault();
        moveTo(destinations[event.key]);
    });
    let scheduled = false;
    track.addEventListener('scroll', () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => { update(); scheduled = false; });
    }, { passive: true });
    new ResizeObserver(update).observe(track);
    category.classList.add('carousel-ready');
    update();
});
