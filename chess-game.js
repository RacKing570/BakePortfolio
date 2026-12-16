import { Chess, SQUARES } from './vendor/chess.js/chess.js';

const game = new Chess();
const board = document.querySelector('#game-board');
const status = document.querySelector('#game-status');
const history = document.querySelector('#moves');
const undo = document.querySelector('#undo-move');
const promotion = document.querySelector('#promotion');
const names = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const colors = { w: 'White', b: 'Black' };
const cells = new Map();
let selected = null;
let drag = null;
let finished = false;

function highlight(square) {
    const moves = square && !finished ? game.moves({ square, verbose: true }) : [];
    const targets = new Set(moves.map(move => move.to));
    for (const [key, cell] of cells) {
        cell.classList.toggle('target', targets.has(key));
        cell.setAttribute('aria-pressed', key === selected);
        cell.setAttribute('aria-label', cell.dataset.label + (targets.has(key) ? ', legal move' : ''));
    }
}

function render() {
    selected = null;
    const turn = colors[game.turn()];
    const moves = game.history({ verbose: true });
    const last = moves.at(-1);
    const check = game.isCheck();
    finished = game.isGameOver();
    if (game.isCheckmate()) status.textContent = 'Checkmate. ' + colors[last.color] + ' wins.';
    else if (game.isStalemate()) status.textContent = 'Draw by stalemate';
    else if (game.isThreefoldRepetition()) status.textContent = 'Draw by repetition';
    else if (game.isInsufficientMaterial()) status.textContent = 'Draw by insufficient material';
    else if (finished) status.textContent = 'Draw by the fifty-move rule';
    else status.textContent = turn + ' to move' + (check ? ' · Check' : '');

    for (const [square, cell] of cells) {
        const piece = game.get(square);
        cell.dataset.color = piece?.color || '';
        cell.dataset.label = square + (piece ? ', ' + colors[piece.color] + ' ' + names[piece.type] : ', empty');
        cell.textContent = piece ? String.fromCodePoint((piece.color === 'w' ? 9812 : 9818) + 'kqrbnp'.indexOf(piece.type), 0xfe0e) : '';
        cell.classList.toggle('last', last?.from === square || last?.to === square);
        cell.classList.toggle('check', check && piece?.type === 'k' && piece.color === game.turn());
    }
    highlight(null);
    undo.disabled = !last;
    history.replaceChildren();
    for (let i = 0; i < moves.length; i += 2) {
        const row = document.createElement('li');
        row.textContent = moves[i].san.padEnd(10) + (moves[i + 1]?.san || '');
        history.append(row);
    }
    history.scrollTop = history.scrollHeight;
}

function play(to) {
    const from = selected;
    const move = game.moves({ square: from, verbose: true }).find(m => m.to === to);
    if (!move) return;
    if (move.promotion) {
        promotion.returnValue = '';
        promotion.addEventListener('close', () => {
            if (promotion.returnValue) {
                game.move({ from, to, promotion: promotion.returnValue });
                render();
            }
        }, { once: true });
        promotion.showModal();
    } else {
        game.move({ from, to });
        render();
    }
}

function choose(square) {
    if (finished) return;
    if (selected && cells.get(square).classList.contains('target')) return play(square);
    selected = selected !== square && game.get(square)?.color === game.turn() ? square : null;
    highlight(selected);
}

for (const [index, square] of SQUARES.entries()) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.dataset.square = square;
    cell.tabIndex = square === 'e2' ? 0 : -1;
    if ((index + Math.floor(index / 8)) % 2) cell.className = 'dark';
    if (index % 8 === 0) cell.dataset.rank = square[1];
    if (index >= 56) cell.dataset.file = square[0];
    cell.addEventListener('focus', () => {
        board.querySelector('[tabindex="0"]').tabIndex = -1;
        cell.tabIndex = 0;
    });
    cell.addEventListener('keydown', event => {
        if (event.key === 'Escape') { selected = null; highlight(null); return; }
        const step = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        if (Math.abs(step) === 1 && Math.floor(index / 8) !== Math.floor((index + step) / 8)) return;
        cells.get(SQUARES[index + step])?.focus();
    });
    cell.addEventListener('pointerenter', e => {
        if (!selected && !drag && e.pointerType === 'mouse') highlight(square);
    });
    cell.addEventListener('click', e => {
        if (e.detail === 0) choose(square); // Keyboard and assistive technology
    });
    cell.addEventListener('pointerdown', e => {
        if (finished || e.button !== 0 || drag) return;
        cell.setPointerCapture(e.pointerId);
        drag = { square, id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    cell.addEventListener('pointermove', e => {
        if (drag?.id !== e.pointerId || game.get(square)?.color !== game.turn()) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.ghost) {
            if (Math.hypot(dx, dy) < 6) return;
            selected = square;
            highlight(square);
            drag.ghost = document.createElement('span');
            drag.ghost.textContent = cell.textContent;
            drag.ghost.className = 'drag-piece';
            cell.append(drag.ghost);
            cell.classList.add('dragging');
        }
        drag.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    });
    cell.addEventListener('pointerup', e => {
        if (drag?.id !== e.pointerId) return;
        const target = document.elementFromPoint(e.clientX, e.clientY)?.dataset.square;
        const moved = !!drag.ghost;
        clearDrag();
        if (moved && target) play(target);
        else if (target === square) choose(square);
    });
    cell.addEventListener('lostpointercapture', e => {
        if (drag?.id === e.pointerId) clearDrag();
    });
    cells.set(square, cell);
    board.append(cell);
}

function clearDrag() {
    if (!drag) return;
    drag.ghost?.remove();
    cells.get(drag.square).classList.remove('dragging');
    drag = null;
}

board.addEventListener('pointerleave', () => highlight(selected));
undo.addEventListener('click', () => { clearDrag(); game.undo(); render(); });
document.querySelector('#new-game').addEventListener('click', () => {
    clearDrag();
    game.reset();
    render();
});
render();
