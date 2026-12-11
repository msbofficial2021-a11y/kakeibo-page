const STORAGE_KEY = "kakeibo.entries";

const form = document.querySelector(".entry-section form");
const dateInput = document.querySelector("#entry-date");
const itemInput = document.querySelector("#entry-item");
const typeInput = document.querySelector("#entry-type");
const amountInput = document.querySelector("#entry-amount");
const entriesBody = document.querySelector(".list-section tbody");
const totalElement = document.querySelector(".summary-section strong");

let entries = loadEntries();

render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = Number(amountInput.value);
  const entry = {
    date: dateInput.value,
    item: itemInput.value.trim(),
    type: typeInput.value,
    amount,
  };

  if (
    !entry.date ||
    !entry.item ||
    !["expense", "income"].includes(entry.type) ||
    !Number.isSafeInteger(entry.amount) ||
    entry.amount <= 0
  ) {
    alert("日付・品目・区分・金額を正しく入力してください。");
    return;
  }

  entries.push(entry);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    entries.pop();
    alert("データを保存できませんでした。ブラウザーの保存容量や設定を確認してください。");
    console.error("家計簿データの保存に失敗しました。", error);
    return;
  }

  render();
  form.reset();
});

function loadEntries() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (!savedData) {
      return [];
    }

    const parsedData = JSON.parse(savedData);
    if (!Array.isArray(parsedData)) {
      throw new TypeError("保存データの形式が配列ではありません。");
    }

    return parsedData.filter(isValidEntry);
  } catch (error) {
    console.error("家計簿データの読み込みに失敗しました。", error);
    alert("保存データを読み込めませんでした。新しい家計簿として表示します。");
    return [];
  }
}

function isValidEntry(entry) {
  return (
    entry !== null &&
    typeof entry === "object" &&
    typeof entry.date === "string" &&
    typeof entry.item === "string" &&
    ["expense", "income"].includes(entry.type) &&
    Number.isSafeInteger(entry.amount) &&
    entry.amount > 0
  );
}

function render() {
  entriesBody.replaceChildren();

  if (entries.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "登録データはありません。";
    row.append(cell);
    entriesBody.append(row);
  } else {
    for (const entry of entries) {
      const row = document.createElement("tr");
      const dateCell = document.createElement("td");
      const itemCell = document.createElement("td");
      const typeCell = document.createElement("td");
      const amountCell = document.createElement("td");

      dateCell.textContent = entry.date;
      itemCell.textContent = entry.item;
      typeCell.textContent = entry.type === "income" ? "収入" : "支出";
      amountCell.textContent = `${entry.amount.toLocaleString("ja-JP")}円`;

      row.append(dateCell, itemCell, typeCell, amountCell);
      entriesBody.append(row);
    }
  }

  const total = entries.reduce((sum, entry) => {
    return sum + (entry.type === "income" ? entry.amount : -entry.amount);
  }, 0);
  totalElement.textContent = `${total.toLocaleString("ja-JP")}円`;
}
