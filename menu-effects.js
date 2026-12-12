// У всех эффектов общий холст и один таймер кадров.
const weather = document.querySelector("#weather");
const context = weather.getContext("2d");
const effectsButton = document.querySelector("#effects");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const portrait = window.matchMedia("(max-aspect-ratio: 1/1)");

const frameTime = 1000 / 30; // Не больше 30 кадров в секунду
let effectsEnabled = !reducedMotion.matches;
let animationId;
let lastFrame;
let elapsed = 0;

// Ближние капли длиннее, ярче и быстрее дальних.
function createDrop() {
    const depth = Math.random();
    return {
        x: Math.random() * (weather.width + 8),
        y: Math.random() * (weather.height + 16) - 16,
        speed: 175 + depth * 190,
        length: 5 + depth * 10,
        opacity: 0.12 + depth * 0.36
    };
}

let drops = [];

// Сохраняем пропорции капель при повороте телефона.
function resizeWeather() {
    weather.width = portrait.matches ? 240 : 640;
    weather.height = 360;
    drops = Array.from({ length: portrait.matches ? 64 : 170 }, createDrop);
}

// Ветер слегка сносит капли влево.
function drawRain(seconds) {
    context.strokeStyle = "#97dce9";
    for (const drop of drops) {
        const distance = drop.speed * seconds;
        drop.y += distance;
        drop.x -= distance * 0.22;

        if (drop.y > weather.height) {
            drop.y = -drop.length;
            drop.x = Math.random() * (weather.width + 8);
        }
        if (drop.x < -4) {
            drop.x += weather.width + 8;
        }

        context.globalAlpha = drop.opacity;
        context.beginPath();
        context.moveTo(drop.x, drop.y);
        context.lineTo(drop.x + drop.length * 0.22, drop.y - drop.length);
        context.stroke();
    }
    context.globalAlpha = 1;
}

// Мягкий ореол сохраняет рисунок под ним.
function drawGlow(x, y, radius, intensity) {
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, "rgba(161, 255, 242, 0.9)");
    light.addColorStop(0.35, "rgba(38, 255, 211, 0.55)");
    light.addColorStop(1, "rgba(0, 213, 176, 0)");

    context.globalAlpha = intensity;
    context.fillStyle = light;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    context.globalAlpha = 1;
}

// Кристалл расположен на 80% ширины и 10% высоты картинки мага.
function drawMagic() {
    const crystal = 0.48 + 0.32 * Math.sin(elapsed * 2.2);
    const runes = 0.36 + 0.26 * Math.sin(elapsed * 1.6 + 1);

    if (portrait.matches) {
        // При вертикальной раскладке камень скрыт за панелью.
        drawGlow(71, 277, 13, crystal);
        return;
    }

    drawGlow(156, 134, 24, crystal);
    for (const x of [373, 380, 387]) {
        drawGlow(x, 253, 10, runes);
    }
}

// Скорость дождя зависит от прошедшего времени, а не от частоты монитора.
function animate(now) {
    animationId = requestAnimationFrame(animate);
    if (lastFrame === undefined) {
        lastFrame = now - frameTime;
    }
    const interval = now - lastFrame;
    if (interval < frameTime - 0.1) {
        return;
    }

    lastFrame = now;
    const seconds = Math.min(interval / 1000, 0.08);
    elapsed += seconds;
    context.clearRect(0, 0, weather.width, weather.height);
    drawRain(seconds);
    drawMagic();
}

// В скрытой вкладке не запрашиваем новые кадры.
function updateAnimation() {
    cancelAnimationFrame(animationId);
    lastFrame = undefined;
    context.clearRect(0, 0, weather.width, weather.height);
    effectsButton.textContent = effectsEnabled ? "Остановить эффекты" : "Включить эффекты";

    if (effectsEnabled && !document.hidden) {
        animationId = requestAnimationFrame(animate);
    }
}

// Игрок может выключить все три эффекта одним нажатием.
effectsButton.addEventListener("click", () => {
    effectsEnabled = !effectsEnabled;
    updateAnimation();
});

// Учитываем изменения системных настроек и видимости страницы.
reducedMotion.addEventListener("change", () => {
    effectsEnabled = !reducedMotion.matches;
    updateAnimation();
});
document.addEventListener("visibilitychange", updateAnimation);
portrait.addEventListener("change", resizeWeather);

resizeWeather();
effectsButton.hidden = false;
updateAnimation();
