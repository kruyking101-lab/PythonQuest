const characterForm = document.querySelector("form");
const heroInputs = characterForm.querySelectorAll('input[type="radio"]');
const nextButton = document.querySelector("#next");
const startButton = document.querySelector("#start");
const naming = document.querySelector("#naming");
const nameField = document.querySelector("#hero-name");
const hint = document.querySelector("#hint");
const helpText = hint.textContent;
const back = document.querySelector(".back");
const heading = document.querySelector("h1");
const story = document.querySelector("#story");
const invitation = story.textContent;
const stories = {
    mage: "Маг узнаёт на воротах почерк своего учителя. Последнюю руну кто-то стёр.",
    elf: "Эльф нашёл у ворот стрелу из родной рощи. Такие носил его пропавший брат.",
};

// Предпросмотр истории не меняет выбор игрока.
function showStory(character) {
    const text = stories[character] || invitation;
    if (story.textContent !== text) {
        story.textContent = text;
    }
}

function updateSelection() {
    const selected = characterForm.elements.character.value;
    nextButton.disabled = !selected;
    showStory(selected);
}

for (const input of heroInputs) {
    const card = input.closest("label");
    card.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") {
            showStory(input.value);
        }
    });
    card.addEventListener("pointerleave", updateSelection);
    input.addEventListener("focus", () => showStory(input.value));
    input.addEventListener("blur", updateSelection);
}

characterForm.addEventListener("change", updateSelection);

function validateName() {
    const valid = Boolean(normalizeHeroName(nameField.value));
    const showError = !valid && nameField.value.length > 0;
    startButton.disabled = !valid;
    nameField.setAttribute("aria-invalid", String(showError));
    hint.textContent = showError
        ? "Введи до 20 символов. Между буквами допустимы пробел, дефис или апостроф."
        : helpText;
}

// На втором шаге оставляем выбранный портрет и его анимацию.
function renderStep() {
    const selected = characterForm.querySelector("input:checked");
    const enteringName = location.hash === "#name" && Boolean(selected);
    if (!selected && location.hash === "#name") {
        history.replaceState(null, "", location.pathname + location.search);
    }

    characterForm.classList.toggle("naming", enteringName);
    story.hidden = nextButton.hidden = enteringName;
    naming.hidden = nameField.disabled = !enteringName;
    heading.textContent = enteringName ? "Как тебя зовут?" : "Выбери персонажа";
    back.textContent = enteringName ? "Сменить героя" : "В главное меню";
    back.href = enteringName ? "#heroes" : "index.html";

    for (const input of heroInputs) {
        input.tabIndex = enteringName ? -1 : 0;
    }
    updateSelection();
    validateName();
    if (enteringName) nameField.focus();
    else if (selected) selected.focus();
}

nextButton.addEventListener("click", () => {
    location.hash = "name";
});
nameField.addEventListener("input", validateName);
characterForm.addEventListener("submit", (event) => {
    const name = normalizeHeroName(nameField.value);
    if (naming.hidden || !name) {
        event.preventDefault();
        validateName();
        return;
    }
    nameField.value = name;
});
window.addEventListener("hashchange", renderStep);
window.addEventListener("pageshow", renderStep);
