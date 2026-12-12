const playerCode = document.getElementById("player-code");  // Поле ввода
const runButton = document.getElementById("run-code");      // Кнопка запуска
const checkButton = document.getElementById("check-code");  // Кнопка проверки
const codeOutput = document.getElementById("code-output");  // Вывод Python
const gameMessage = document.getElementById("game-message"); // Сообщение игры

let python; // Загружаем один раз и используем повторно

const tests = [
    { input: "  Крюков  ", output: "Крюков" },
    { input: "   Артур", output: "Артур" },
    { input: "Мерлин   ", output: "Мерлин" },
    { input: "  Красный Дракон  ", output: "Красный Дракон" },
    { input: "Гендальф", output: "Гендальф" }
];

runButton.addEventListener("click", async function () {
    runButton.disabled = true;

    try {
        if (!python) {
            codeOutput.textContent = "Загружаем Python…";
            if (typeof loadPyodide !== "function") {
                throw new Error("Python не загрузился. Проверь интернет и обнови страницу.");
            }
            python = await loadPyodide();
        }

        codeOutput.textContent = "";
        python.setStdout({
            batched: function (line) {
                codeOutput.textContent += line + "\n"; // Строка из print()
            }
        });

        python.runPython(playerCode.value);
    } catch (error) {
        codeOutput.textContent = error.message;
    } finally {
        runButton.disabled = false;
    }
});

checkButton.addEventListener("click", function () {
    gameMessage.textContent = tests[0].output; // Временная проверка связи с массивом
});
