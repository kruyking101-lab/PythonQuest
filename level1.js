// Элементы управления и области вывода первого уровня.
const playerCode = document.getElementById("player-code");  // Поле ввода
const runButton = document.getElementById("run-code");      // Кнопка запуска
const checkButton = document.getElementById("check-code");  // Кнопка проверки
const codeOutput = document.getElementById("code-output");  // Вывод Python
const gameMessage = document.getElementById("game-message"); // Сообщение игры

// Повторно используем загруженный интерпретатор.
let python;

// Текст пропуска и первый пример всегда используют одно и то же имя.
const params = new URLSearchParams(location.search);
const chosenName = normalizeHeroName(params.get("name"));
const heroName = chosenName || "Крюков";
const heroClass = params.get("character") === "elf" ? "эльф-лучник" : "маг";
const passName = `  ${heroName}  `;
document.querySelector("#pass").textContent = `name = "${passName}"`;
if (chosenName) {
    document.querySelector("#guard").textContent =
        `«Ты и есть ${heroClass} ${heroName}?» Стражник протягивает тебе пропуск.`;
}

// Примеры имён с пробелами по краям и без них.
const tests = [
    { input: passName, output: heroName },
    { input: "   Артур", output: "Артур" },
    { input: "Мерлин   ", output: "Мерлин" },
    { input: "  Красный Дракон  ", output: "Красный Дракон" },
    { input: "Гендальф", output: "Гендальф" }
];

// Показываем каждую строку из print() в области вывода.
function displayLine(line) {
    codeOutput.textContent += line + "\n";
}

// Запускаем код игрока и показываем результат или ошибку.
async function runPlayerCode() {
    runButton.disabled = true; // Исключаем повторный запуск во время загрузки.

    try {
        // Загружаем Python только при первом запуске или после ошибки загрузки.
        if (!python) {
            codeOutput.textContent = "Загружаем Python…";

            if (typeof loadPyodide !== "function") {
                throw new Error(
                    "Python не загрузился. Проверь интернет и обнови страницу."
                );
            }

            python = await loadPyodide();
        }

        // Очищаем предыдущий вывод перед выполнением кода.
        codeOutput.textContent = "";
        python.setStdout({ batched: displayLine });
        python.runPython(playerCode.value);
    } catch (error) {
        codeOutput.textContent = error.message;
    } finally {
        runButton.disabled = false; // Разрешаем запуск даже после ошибки.
    }
}

// Пока проверка показывает ожидаемый ответ для первого примера.
function showExampleAnswer() {
    gameMessage.textContent = tests[0].output;
}

// Подключаем обработчики кнопок уровня.
runButton.addEventListener("click", runPlayerCode);
checkButton.addEventListener("click", showExampleAnswer);
