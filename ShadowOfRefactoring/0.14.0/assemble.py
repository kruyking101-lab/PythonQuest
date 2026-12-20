from pathlib import Path
import hashlib
root = Path(__file__).resolve().parent
parts = sorted((root / "package").glob("part-*.zip-part"))
assert len(parts) == 19, "Не хватает частей архива"
output = root / "Shadow-Watch-0140.zip"
with output.open("wb") as dest:
    for part in parts:
        dest.write(part.read_bytes())
assert hashlib.sha256(output.read_bytes()).hexdigest() == "493560c5d91a43ee66eaa4441ddcafda4652fcf8cd7042d8ca9719f38f7f052c", "Ошибка контрольной суммы"
print(output)
