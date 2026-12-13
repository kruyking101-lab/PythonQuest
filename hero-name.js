// Проверяем имя и при вводе, и при открытии уровня по прямой ссылке.
function normalizeHeroName(value) {
    const name = (value || "").normalize("NFC").trim().replace(/ +/g, " ");
    const valid = /^[A-Za-zА-Яа-яЁё]+(?:[ '-][A-Za-zА-Яа-яЁё]+)*$/;
    return name.length <= 20 && valid.test(name) ? name : "";
}
