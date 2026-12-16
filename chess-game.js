// Board and piece logic is compiled from the desktop Java sources by TeaVM.
import * as board from './chess-engine.js';

const canvas = document.querySelector('#game-board');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#game-status');
const promotion = document.querySelector('#promotion');
const art = new Image();
art.src = 'images/chess-sprites.png';
await art.decode();

// Swing uses a 620 × 694 pane. The artwork is rendered at twice that resolution.
const size = 70, left = 30, top = 42 + 30;
const accent = '#70dfb1';
const pieces = ['King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn'];
const messages = ['White to move', 'Black to move', 'Checkmate. White wins.', 'Checkmate. Black wins.'];
const squares = Array.from({ length: 64 }, (_, i) => ({
    key: 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8)),
    x: left + (i % 8) * size, y: top + Math.floor(i / 8) * size
}));
let selected, hovered, pressed, dragPoint, pointer;
let checked, header;
ctx.scale(2, 2);

function point(event) {
    const box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) * 620 / box.width,
             y: (event.clientY - box.top) * 694 / box.height };
}

function squareAt(pos) {
    if (!pos) return null;
    const file = Math.floor((pos.x - left) / size);
    const row = Math.floor((pos.y - top) / size);
    return file >= 0 && file < 8 && row >= 0 && row < 8 ? squares[row * 8 + file] : null;
}

function current(square) {
    return square && board.winner() === ' ' && square.piece[0] === board.turn();
}

function refreshPosition() {
    const winner = board.winner();
    header = winner === ' ' ? (board.turn() === 'w' ? 0 : 1) : (winner === 'w' ? 2 : 3);
    status.textContent = messages[header];
    checked = board.check();
    for (const square of squares) square.piece = board.piece(square.key);
    highlight();
}

function highlight() {
    const source = !dragPoint && current(hovered) ? hovered : selected;
    for (const square of squares) {
        square.target = source && board.canMove(source.key, square.key);
    }
    paint();
}

function fadedBorder(x, y, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for (let inset = 0; inset < 7; inset++) {
        ctx.globalAlpha = (7 - inset) / 7;
        const edge = size - 1 - inset * 2;
        ctx.strokeRect(x + inset + .5, y + inset + .5, edge, edge);
    }
    ctx.globalAlpha = 1;
}

function drawPiece(piece, x, y) {
    const column = pieces.indexOf(piece.slice(1));
    const row = piece[0] === 'w' ? 0 : 1;
    ctx.drawImage(art, column * 140, 1732 + row * 140, 140, 140, x, y, size, size);
}

function paint() {
    ctx.drawImage(art, 0, 0, 1240, 1388, 0, 0, 620, 694);
    ctx.drawImage(art, 0, 1388 + header * 86, 1240, 84, 0, 0, 620, 42);
    const drop = squareAt(dragPoint);
    for (const square of squares) {
        const { x, y, piece, target } = square;
        const active = !dragPoint && (square === selected || square === hovered);
        if (active || (target && piece)) {
            ctx.strokeStyle = accent;
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
        } else if (target) {
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(x + 35, y + 35, 7, 0, Math.PI * 2);
            ctx.fill();
        }
        if (checked && piece === board.turn() + 'King') fadedBorder(x, y, '#ff5265');
        if (square === drop && target) fadedBorder(x, y, accent);
        if (piece && !(dragPoint && selected === square)) drawPiece(piece, x, y);
    }
    if (dragPoint) drawPiece(selected.piece, dragPoint.x - 35, dragPoint.y - 35);
}

function selectOrMove(square) {
    if (!square || !selected || !board.canMove(selected.key, square.key)) {
        selected = current(square) && selected !== square ? square : null;
        highlight();
        return;
    }
    function move(choice) {
        board.move(selected.key, square.key, choice);
        selected = hovered = null;
        refreshPosition();
    }
    if (selected.piece.endsWith('Pawn') && '18'.includes(square.key[1])) {
        promotion.returnValue = '';
        promotion.addEventListener('close', () => {
            if (promotion.returnValue) move(promotion.returnValue);
            else highlight();
        }, { once: true });
        promotion.showModal();
    } else move('q');
}

canvas.addEventListener('pointerdown', event => {
    if (pointer != null || event.button !== 0) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    pressed = squareAt(point(event));
});
canvas.addEventListener('pointermove', event => {
    if (pointer != null) {
        if (event.pointerId !== pointer || !current(pressed)) return;
        const starting = !dragPoint;
        dragPoint = point(event);
        if (starting) {
            selected = pressed;
            hovered = null;
            highlight();
        } else paint();
    } else if (event.pointerType !== 'touch') {
        const square = squareAt(point(event));
        if (hovered !== square) {
            hovered = square;
            highlight();
        }
    }
});
canvas.addEventListener('pointerleave', () => { hovered = null; highlight(); });
canvas.addEventListener('pointerup', event => {
    if (event.pointerId !== pointer) return;
    const target = squareAt(point(event));
    const dragged = !!dragPoint;
    pointer = pressed = dragPoint = null;
    if (dragged && !target?.target) highlight();
    else selectOrMove(target);
});
canvas.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== pointer) return;
    pointer = pressed = dragPoint = null;
    highlight();
});

function reset() {
    board.reset();
    pointer = selected = hovered = pressed = dragPoint = null;
    refreshPosition();
}
document.querySelector('#new-game').addEventListener('click', reset);
reset();
