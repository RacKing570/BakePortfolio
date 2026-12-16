/* On phones, keep one hero image visible while preserving the second card in the expansion. */
const compactCollections = window.matchMedia('(max-width: 580px)');
const moveSecondaryPreviews = () => {
    if (!compactCollections.matches) return;
    document.querySelectorAll('.collection-preview').forEach((preview) => {
        const secondColumn = preview.querySelector('.gallery-column:nth-child(2)');
        const secondCard = secondColumn?.querySelector('.gallery-item');
        const details = preview.closest('.gallery-section')?.querySelector('.collection-expansion');
        const remainderColumn = details?.querySelector('.collection-remainder .gallery-column');
        if (!secondCard || !details || !remainderColumn || secondCard.dataset.movedMobile) return;
        secondCard.dataset.movedMobile = 'true';
        remainderColumn.prepend(secondCard);
        const count = details.querySelector('summary small');
        if (count) {
            const number = Number.parseInt(count.textContent, 10);
            if (Number.isFinite(number)) count.textContent = `${number + 1} more images`;
        }
    });
};
moveSecondaryPreviews();
compactCollections.addEventListener('change', moveSecondaryPreviews);
