// Форма передаёт выбранного героя первому уровню в адресе страницы.
const characterForm = document.querySelector("form");
const startButton = characterForm.querySelector("button");

// Разрешаем переход только после выбора карточки.
function updateStartButton() {
    startButton.disabled = !characterForm.elements.character.value;
}

// Учитываем восстановление выбора при возврате из игры.
characterForm.addEventListener("change", updateStartButton);
window.addEventListener("pageshow", updateStartButton);
