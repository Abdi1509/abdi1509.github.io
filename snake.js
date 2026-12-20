// === Snake ===
(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const startBtn = document.getElementById("startBtn");
  const scoreEl = document.getElementById("scoreDisplay");
  const bestEl = document.getElementById("bestDisplay");

  const SIZE = 15;                       // ruter per side
  const CELL = canvas.width / SIZE;      // 20px
  const COLORS = { bg: "#24211c", grid: "#2c2822", snake: "#f3eee4", head: "#ff5b1f", food: "#ff5b1f" };

  let snake, dir, nextDir, food, score, timer, playing = false;
  let best = Number(localStorage.getItem("snakeBest") || 0);
  let particles = [];

  const t = (no, en) => (document.documentElement.lang === "en" ? en : no);

  function labels() {
    startBtn.textContent = playing ? t("stopp", "stop") : t("start", "start");
    bestEl.textContent = `${t("rekord", "best")} ${best}`;
  }

  function reset() {
    const mid = Math.floor(SIZE / 2);
    snake = [{ x: mid, y: mid }, { x: mid - 1, y: mid }, { x: mid - 2, y: mid }];
    dir = nextDir = { x: 1, y: 0 };
    score = 0;
    scoreEl.textContent = score;
    food = randomFood();
  }

  function randomFood() {
    let p;
    do {
      p = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) };
    } while (snake.some(s => s.x === p.x && s.y === p.y));
    return p;
  }

  function draw(message) {
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // prikkete rutenett
    ctx.fillStyle = COLORS.grid;
    for (let x = 0; x < SIZE; x++)
      for (let y = 0; y < SIZE; y++)
        ctx.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2);

    // mat
    ctx.fillStyle = COLORS.food;
    ctx.beginPath();
    ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 3, 0, Math.PI * 2);
    ctx.fill();

    // slange
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? COLORS.head : COLORS.snake;
      ctx.globalAlpha = i === 0 ? 1 : Math.max(0.35, 1 - i * 0.03);
      ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
    });
    ctx.globalAlpha = 1;

    // små gnister når den spiser
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.life -= 1;
      ctx.globalAlpha = p.life / 12;
      ctx.fillStyle = COLORS.head;
      ctx.fillRect(p.x, p.y, 3, 3);
    });
    ctx.globalAlpha = 1;

    if (message) {
      ctx.fillStyle = "rgba(23,21,18,0.75)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = COLORS.snake;
      ctx.font = "600 16px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(message, canvas.width / 2, canvas.height / 2 + 5);
    }
  }

  function step() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    const hitWall = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE;
    const hitSelf = snake.some(s => s.x === head.x && s.y === head.y);
    if (hitWall || hitSelf) return gameOver();

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = score;
      for (let i = 0; i < 10; i++) {
        particles.push({
          x: food.x * CELL + CELL / 2, y: food.y * CELL + CELL / 2,
          vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 12,
        });
      }
      food = randomFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function start() {
    reset();
    playing = true;
    labels();
    clearInterval(timer);
    timer = setInterval(step, 130);
  }

  function stop() {
    playing = false;
    clearInterval(timer);
    labels();
  }

  function gameOver() {
    stop();
    let msg = t(`game over · ${score}`, `game over · ${score}`);
    if (score > best) {
      best = score;
      localStorage.setItem("snakeBest", best);
      msg = t(`ny rekord: ${score}!`, `new record: ${score}!`);
      labels();
    }
    draw(msg);
  }

  function turn(x, y) {
    if (!playing) return;
    if (x !== 0 && dir.x === 0) nextDir = { x, y: 0 };
    if (y !== 0 && dir.y === 0) nextDir = { x: 0, y };
  }

  window.addEventListener("keydown", e => {
    const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (!playing || !keys[e.key]) return;
    e.preventDefault();
    turn(...keys[e.key]);
  });

  // sveip på mobil
  let touchStart = null;
  canvas.addEventListener("touchstart", e => {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  canvas.addEventListener("touchend", e => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0);
    else turn(0, Math.sign(dy));
    touchStart = null;
  });

  startBtn.addEventListener("click", () => (playing ? stop() : start()));
  document.addEventListener("langchange", labels);

  reset();
  labels();
  draw();
})();
