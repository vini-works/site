// Nas laterais que sobram fora da largura máxima do site, cada nova posição do
// mouse solta um quadrado, que cai e se acumula na base da janela.
//
// Script clássico, carregado no <head>; a página chama startFallingSquares() logo após
// a barra. Ao trocar de página os quadrados são salvos e redesenhados antes da primeira
// pintura, então não somem no carregamento.
(function() {
const SIZE = 10;
const GRAVITY = 2400; // px/s²
const BOUNCE = 0.3;
const MAX_SQUARES = 1000; // acima disso, os mais antigos saem por baixo
const SCROLL_PAUSE = 150; // ms sem criar quadrados depois de rolar
const STORAGE_KEY = 'fallingSquares';
const COLORS = ['#00ffff', '#ff0000', '#404040', '#00ff00'];

const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
// sem eventos: clique e rolagem passam direto para a página
canvas.style.cssText = 'position: fixed; top: 0; left: 0; pointer-events: none;';
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
let sides = []; // { from, to, columns }; cada coluna é uma pilha, de baixo para cima
let squares = []; // ordem de criação
let created = 0;
let frame = null;
let lastTime = 0;
let lastX = null;
let lastY = null;
let lastScroll = -Infinity;

function layout() {
    const body = document.body.getBoundingClientRect();
    // 1px de cada lado para a borda tracejada, que fica por fora do site
    const site = { left: body.left - 1, right: body.right + 1 };
    const newWidth = document.documentElement.clientWidth;
    height = window.innerHeight;

    // com outra largura as colunas mudam de lugar, então recomeça
    if (newWidth !== width) {
        width = newWidth;
        squares = [];
        // as colunas partem da borda do site para fora
        sides = [
            { from: 0, to: site.left, x: (i) => site.left - SIZE * (i + 1) },
            { from: site.right, to: width, x: (i) => site.right + SIZE * i }
        ].filter(({ from, to }) => to - from >= SIZE);
        sides.forEach((side) => {
            side.columns = Array.from({ length: Math.ceil((side.to - side.from) / SIZE) }, () => []);
        });
    }

    const ratio = window.devicePixelRatio || 1;
    canvas.width = sides.length ? width * ratio : 0;
    canvas.height = sides.length ? height * ratio : 0;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    start();
}

// mantém a pilha ordenada pela altura, mesmo com quadrados ainda no ar
function addToColumn(square, side, index) {
    const column = side.columns[index];
    const above = column.findIndex(other => other.y < square.y);
    column.splice(above === -1 ? column.length : above, 0, square);
    Object.assign(square, { side, index, targetX: side.x(index) });
}

function removeFromColumn(square) {
    const column = square.side.columns[square.index];
    column.splice(column.indexOf(square), 1);
}

function createSquare(pointerX, pointerY) {
    const side = sides.find(({ from, to }) => pointerX >= from && pointerX < to);
    if (!side) return;

    const distance = side.from === 0 ? side.to - pointerX : pointerX - side.from;
    const index = Math.min(Math.floor(distance / SIZE), side.columns.length - 1);
    const square = { x: side.x(index), y: pointerY - SIZE / 2, speed: 0, color: created++ % COLORS.length };
    addToColumn(square, side, index);
    squares.push(square);
    if (squares.length > MAX_SQUARES) removeFromColumn(squares.shift());
    start();
}

// um topo alto demais escorrega para a coluna vizinha, formando um monte
function topple(side, index) {
    const column = side.columns[index];
    const options = [index - 1, index + 1]
        .filter(i => side.columns[i] && side.columns[i].length < column.length - 2)
        .sort((a, b) => side.columns[a].length - side.columns[b].length);
    if (!options.length) return false;
    addToColumn(column.pop(), side, options[0]);
    return true;
}

function update(dt) {
    let moving = false;
    sides.forEach((side) => {
        side.columns.forEach((column, index) => {
            let floor = height;
            let settled = true;
            column.forEach((square) => {
                square.speed += GRAVITY * dt;
                square.y += square.speed * dt;
                const rest = floor - SIZE;
                if (square.y >= rest) {
                    square.y = rest;
                    square.speed = square.speed > 200 ? -square.speed * BOUNCE : 0;
                }
                if (square.y < rest || square.speed !== 0) settled = false;

                square.x += (square.targetX - square.x) * Math.min(1, dt * 20);
                if (Math.abs(square.targetX - square.x) < 0.5) square.x = square.targetX;
                else settled = false;
                floor = square.y;
            });
            if (!settled || topple(side, index)) moving = true;
        });
    });
    return moving;
}

function draw() {
    sides.forEach(({ from, to }) => ctx.clearRect(from, 0, to - from, height));
    squares.forEach(({ x, y, color }) => {
        ctx.fillStyle = COLORS[color];
        ctx.fillRect(x, y, SIZE, SIZE);
    });
}

// a animação só roda enquanto houver algo se mexendo
function start() {
    if (frame !== null || !sides.length) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
}

function tick(time) {
    const dt = Math.min(Math.max(time - lastTime, 0) / 1000, 1 / 30);
    lastTime = time;
    const moving = update(dt);
    draw();
    frame = moving ? requestAnimationFrame(tick) : null;
}

// o sessionStorage vale só para esta aba; se estiver bloqueado, cada página começa vazia
function save() {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            width, created, lastX, lastY,
            squares: squares.map(({ x, y, speed, color, side, index }) =>
                [Math.round(x), Math.round(y), Math.round(speed), color, sides.indexOf(side), index])
        }));
    } catch {}
}

function restore() {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY)); } catch {}
    if (!saved || saved.width !== width) return;

    ({ created, lastX, lastY } = saved);
    sides.forEach((side) => { side.columns = side.columns.map(() => []); });
    squares = saved.squares.map(([x, y, speed, color, side, index]) => {
        const square = { x, y, speed, color };
        addToColumn(square, sides[side], index);
        return square;
    });
    draw();
    start();
}

window.startFallingSquares = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.body.appendChild(canvas);
    layout();
    restore();
    window.addEventListener('resize', layout);
    window.addEventListener('pagehide', save);
    // ao voltar, o navegador pode reexibir a página guardada com os quadrados antigos
    window.addEventListener('pageshow', (e) => { if (e.persisted) { layout(); restore(); } });

    const onScroll = () => { lastScroll = performance.now(); };
    window.addEventListener('wheel', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        // ao rolar, o navegador repete o evento com o mouse parado
        if (e.clientX === lastX && e.clientY === lastY) return;
        lastX = e.clientX;
        lastY = e.clientY;
        if (performance.now() - lastScroll < SCROLL_PAUSE) return;
        createSquare(e.clientX, e.clientY);
    });
};
})();
