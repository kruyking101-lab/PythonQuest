// Координаты заданы для одной половины рисунка в сетке 192 × 256.
(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const portraits = new Image();
    const heroes = [];
    let timer;

    // Контуры проходят по плечам и воротнику, огибая лицо и колчан.
    const mage = {
        offset: 0,
        period: 4.8,
        cloak: new Path2D("M0 178 L17 155 32 148 32 142 44 138 75 157 105 145 125 135 137 144 138 153 158 163 171 179 192 245 V256 H0Z"),
        fabric: ["#211a29", "#38293b", "#483449"],
        hair: ["#1d1b26", "#27222d", "#342c36"],
    };
    const elf = {
        offset: 768,
        period: 4.1,
        cloak: new Path2D("M0 238 L18 178 31 160 55 149 108 171 136 160 101 256 H0Z"),
        fabric: ["#141c22", "#222e30", "#303d3d"],
        hair: ["#181a21", "#222029", "#362e32"],
    };

    // Рисуем полоску ткани по столбцам. Чем дальше от узла,
    // тем сильнее ветер отклоняет край и тем позже до него доходит волна.
    function ribbon(ctx, colors, x, y, length, width, drop, time, wind) {
        for (let i = 0; i < length; i++) {
            const u = i / length;
            const wave = Math.sin(time - 5 * u) * wind * u;
            const curve = drop * u + Math.sin(Math.PI * u) * width * .52;
            const top = Math.round(y + curve + wave);
            ctx.globalAlpha = Math.min(1, u * 4);
            const size = Math.ceil(width * (1 - u * u));
            ctx.fillStyle = colors[0];
            ctx.fillRect(x - i, top, 1, size + 1);
            ctx.fillStyle = colors[1];
            ctx.fillRect(x - i, top, 1, size);
            ctx.fillStyle = colors[2];
            ctx.fillRect(x - i, top, 1, 1);
        }
        ctx.globalAlpha = 1;
    }

    function draw(hero, seconds) {
        const { ctx, offset, cloak, fabric, hair } = hero;
        const breath = seconds * 2 * Math.PI / hero.period;
        const lift = Math.round(1.5 - 1.5 * Math.cos(breath));
        const gust = 4 + 2 * Math.sin(seconds * 1.6);
        const t = seconds * 3.2;
        ctx.clearRect(0, 0, 192, 256);

        // При вдохе плечи поднимаются на три пикселя.
        ctx.save();
        ctx.translate(0, -lift);
        ctx.clip(cloak);
        ctx.drawImage(portraits, offset, 0, 768, 1024, 0, 0, 192, 256);
        ctx.restore();

        if (hero === mage) {
            ribbon(ctx, fabric, 64, 144 - lift, 64, 10, -13, t, gust);
            ribbon(ctx, fabric, 54, 145 - lift, 46, 5, -5, t + 1, gust);
            ribbon(ctx, hair, 64, 124, 31, 4, 8, t, gust * .65);
            ribbon(ctx, hair, 61, 128, 22, 3, 10, t + 1, gust * .5);
        } else {
            ribbon(ctx, fabric, 74, 153 - lift, 73, 10, -12, t + .5, gust);
            ribbon(ctx, fabric, 64, 155 - lift, 50, 6, 1, t, gust);
            ribbon(ctx, hair, 115, 116, 28, 4, 25, t, gust * .6);
            ribbon(ctx, hair, 116, 122, 21, 3, 25, t + .7, gust * .4);
        }
    }

    // Один таймер для обеих карточек. На скрытой вкладке он не нужен.
    function syncAnimation() {
        clearInterval(timer);
        if (motion.matches || document.hidden) return;
        timer = setInterval(() => {
            const seconds = performance.now() / 1000;
            for (const hero of heroes) draw(hero, seconds);
        }, 1000 / 12);
    }

    portraits.onload = () => {
        for (const hero of [mage, elf]) {
            const card = document.querySelector(hero === mage ? ".mage" : ".elf");
            const canvas = document.createElement("canvas");
            canvas.width = 384;
            canvas.height = 512;
            canvas.setAttribute("aria-hidden", "true");
            hero.ctx = canvas.getContext("2d");
            if (!hero.ctx) continue;
            hero.ctx.scale(2, 2);
            card.prepend(canvas);
            heroes.push(hero);
        }
        motion.addEventListener("change", syncAnimation);
        document.addEventListener("visibilitychange", syncAnimation);
        syncAnimation();
    };
    portraits.src = "assets/characters/portraits.webp";
})();
