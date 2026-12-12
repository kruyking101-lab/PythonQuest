// У погоды и наставника один таймер кадров.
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

// В каждой ячейке атласа собраны только подвижные части наставника.
const mentorImage = document.querySelector(".mentor");
const mentorCanvas = document.createElement("canvas");
const mentorContext = mentorCanvas.getContext("2d");
const mentorSheet = new Image();
const mentorFrameTime = 100; // 10 кадров в секунду
const mentorFrameCount = 48; // Один вдох и выдох за 4,8 секунды
const mentorColumns = 8;
const mentorCellWidth = 256;
const mentorCellHeight = 288;

// Координаты в ячейке, размеры и положение на исходном рисунке.
const mentorParts = [
    { x: 0, y: 0, width: 80, height: 56, left: 112, top: 0 },       // Кончик шляпы
    { x: 80, y: 0, width: 176, height: 64, left: 88, top: 88 },     // Волосы и плечи
    { x: 0, y: 64, width: 256, height: 200, left: 8, top: 152 },    // Складки плаща
    { x: 72, y: 264, width: 72, height: 24, left: 80, top: 352 }    // Нижний край
];
let mentorReady = false;
let mentorStart;
let lastMentorFrame;

// Пока оба изображения не готовы, в меню остаётся оригинал.
async function loadMentorFrames() {
    mentorSheet.src = "assets/menu/menu-mentor-frames.webp";
    try {
        await Promise.all([mentorImage.decode(), mentorSheet.decode()]);
    } catch {
        mentorSheet.removeAttribute("src"); // Повторим при следующем включении.
        return;
    }

    // Посох, кисть и ступни рисуем один раз в исходных координатах.
    mentorCanvas.width = mentorImage.naturalWidth;
    mentorCanvas.height = mentorImage.naturalHeight;
    mentorCanvas.className = mentorImage.className;
    mentorCanvas.setAttribute("role", "img");
    mentorCanvas.setAttribute("aria-label", mentorImage.alt);
    mentorContext.drawImage(mentorImage, 0, 0);
    mentorReady = true;
}

// Отсчитываем цикл с первого видимого кадра, независимо от скорости загрузки.
function drawMentor() {
    if (!mentorReady) {
        return;
    }
    if (lastMentorFrame === undefined) {
        mentorStart = elapsed;
        mentorImage.replaceWith(mentorCanvas);
    }

    // Округляем до миллисекунд, чтобы погрешность таймера не задерживала кадр.
    const milliseconds = Math.round((elapsed - mentorStart) * 1000);
    const frame = Math.floor(milliseconds / mentorFrameTime) % mentorFrameCount;
    if (frame === lastMentorFrame) {
        return;
    }
    lastMentorFrame = frame;

    // Очищаем следы предыдущего силуэта перед выводом нового кадра.
    const cellX = (frame % mentorColumns) * mentorCellWidth;
    const cellY = Math.floor(frame / mentorColumns) * mentorCellHeight;
    for (const { x, y, width, height, left, top } of mentorParts) {
        mentorContext.clearRect(left, top, width, height);
        mentorContext.drawImage(
            mentorSheet, cellX + x, cellY + y, width, height,
            left, top, width, height
        );
    }
}

// Рисуем полосы тумана один раз. В кадре только сдвигаем готовые слои.
function createMist() {
    const layer = document.createElement("canvas");
    layer.width = 360;
    layer.height = 54;
    const brush = layer.getContext("2d");
    brush.scale(1, 0.26);

    // Дублируем края, чтобы при повторении не возникал шов.
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * layer.width;
        const y = 100 + 26 * Math.sin(x / 28) + Math.random() * 40 - 20;
        const radius = 18 + Math.random() * 42;
        for (const center of [x - layer.width, x, x + layer.width]) {
            const cloud = brush.createRadialGradient(center, y, 0, center, y, radius);
            cloud.addColorStop(0, "rgba(186, 206, 255, 0.18)");
            cloud.addColorStop(1, "rgba(156, 196, 255, 0)");
            brush.fillStyle = cloud;
            brush.fillRect(center - radius, y - radius, radius * 2, radius * 2);
        }
    }
    return layer;
}

const distantMist = createMist();
const nearMist = createMist();

// Два слоя движутся в сторону ветра. Ближний слой немного быстрее.
function drawMist(layer, y, speed, opacity) {
    const offset = (elapsed * speed) % layer.width;
    context.globalAlpha = opacity;
    for (let x = -offset; x < weather.width; x += layer.width) {
        context.drawImage(layer, x, y);
    }
    context.globalAlpha = 1;
}

// Далёкая молния подсвечивает только облака над горным хребтом.
let nextFlash = 5 + Math.random() * 3;
let flashX = 268;

function drawLightning() {
    const age = elapsed - nextFlash;
    if (age < 0) {
        return;
    }
    if (age >= 1.1) {
        nextFlash = elapsed + 16 + Math.random() * 14;
        flashX = 242 + Math.random() * 53;
        return;
    }

    // Свет плавно нарастает и гаснет без повторного мерцания.
    const strength = Math.min(age / 0.18, 1) * (1 - age / 1.1) ** 2;
    const x = flashX - (portrait.matches ? 216 : 0);
    context.save();
    context.translate(x, 62);
    context.globalAlpha = strength;
    const light = context.createRadialGradient(0, 0, 0, 0, 0, 110);
    light.addColorStop(0, "rgba(206, 226, 255, 0.85)");
    light.addColorStop(1, "rgba(125, 172, 255, 0)");
    context.fillStyle = light;
    context.fillRect(-110, -110, 220, 220);

    // Тонкая развилка в просвете облаков.
    context.beginPath();
    context.moveTo(6, -32);
    context.lineTo(-5, -12);
    context.lineTo(1, -14);
    context.lineTo(-12, 8);
    context.lineTo(-6, 5);
    context.lineTo(-21, 39);
    context.moveTo(-6, -2);
    context.lineTo(6, 6);
    context.lineTo(10, 18);
    context.strokeStyle = "#e3faff";
    context.stroke();
    context.restore();
}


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
    drawMentor();
    context.clearRect(0, 0, weather.width, weather.height);
    drawLightning();
    drawMist(distantMist, 135, 4, 0.46);
    drawMist(nearMist, 183, 9, 0.34);
    drawRain(seconds);
    drawMagic();
}

// В скрытой вкладке не запрашиваем новые кадры.
function updateAnimation() {
    cancelAnimationFrame(animationId);
    lastFrame = undefined;
    context.clearRect(0, 0, weather.width, weather.height);
    effectsButton.textContent = effectsEnabled ? "Остановить эффекты" : "Включить эффекты";

    // При отключении эффектов возвращаем оригинал, а в скрытой вкладке просто ждём.
    if (!effectsEnabled) {
        mentorCanvas.replaceWith(mentorImage);
        lastMentorFrame = undefined;
    } else if (!document.hidden) {
        if (!mentorSheet.src) {
            loadMentorFrames();
        }
        animationId = requestAnimationFrame(animate);
    }
}

// Игрок может выключить все эффекты одним нажатием.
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
