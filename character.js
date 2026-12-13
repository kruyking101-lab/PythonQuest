const characterForm = document.querySelector("form");
const startButton = characterForm.querySelector("button");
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
    startButton.disabled = !selected;
    showStory(selected);
}

for (const input of characterForm.querySelectorAll("input")) {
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
window.addEventListener("pageshow", updateSelection);
