// src/store/services.js
import { defineStore } from "pinia";
import { ref, computed } from "vue";

// базовый список услуг
export const defaultServices = [
  { id: "ss", title: "Strähnen-S", counter: { default: 0, min: 0, weight: 1.30, step: 1 }, defnote: "1,30€/st." },
  { id: "sm", title: "Strähnen-M", counter: { default: 0, min: 0, weight: 1.80, step: 1 }, defnote: "1,80€/st." },
  { id: "sl", title: "Strähnen-L", counter: { default: 0, min: 0, weight: 2.00, step: 1 }, defnote: "2,00€/st." },
  { id: "sxl", title: "Strähnen-XL", counter: { default: 0, min: 0, weight: 2.50, step: 1 }, defnote: "2,50€/st." },
  { id: "an", title: "Ansatz (1,0 - 1,5 cm)", price: { default: 35, min: 0, step: 1 } },
  { id: "ap", title: "Zusätzliche Farbe", price: { default: 8, min: 0, step: 8 }, defnote: "je 10g +8€" },
  { id: "wa", title: "Waschen", price: { default: 7, min: 5, step: 2 } },
  { id: "ik", title: "Intensive Kur", price: { default: 5, min: 0, step: 5 } },
  { id: "bh", title: "Behandlung", price: { default: 15, min: 0, step: 5 } },
  { id: "fo", title: "Föhnen", price: { default: 20, min: 0, step: 4 } },
  { id: "fs", title: "Selbst Föhnen", price: { default: 10, min: 5, step: 5 } },
  { id: "st", title: "Styling", price: { default: 2, min: 0, step: 2 } },
  { id: "lgf", title: "Loken/Glätten/Flechten", price: { default: 5, min: 0, step: 1 } },
  { id: "snd", title: "Schneiden", price: { default: 25, min: 0, step: 1 } },
  { id: "fkb", title: "Farbkurbehandlung", price: { default: 15, min: 0, step: 5 }, defnote: "je 30g: +5€" },
  { id: "vnp", title: "Vor-NachPigmentierung", price: { default: 2, min: 0, step: 2 } },
  { id: "gls", title: "Gloßing", price: { default: 16, min: 0, step: 9 }, defnote: "min 16€, alle weiteren 30g: +9€" },
  { id: "add", title: "Zusätzlich", price: { default: 4, min: 0, step: 1 }, defnote: "" },
  { id: "di", title: "Rabatt", price: { default: 0, min: -500, max: 0, step: 1 } }
];


export function decodeServices(str) {
  if (!str) return [];
  return str.split(",").map(part => {
    let [main, notePart] = part.split("~");
    let [id, val] = main.split("=");
    let def = defaultServices.find(s => s.id === id) || { id, title: id };
    const cents = Number(val || 0);
    return {
      field_id: def.id,
      title: def.title,
      selected: true,
      price: +(cents / 100).toFixed(2),
      note: notePart ? decodeURIComponent(notePart) : (def.defnote || ""),
    };
  });
}


// основной store
export const useServicesStore = defineStore("services", () => {
  const services = ref([]);

  // ================= ИНИЦИАЛИЗАЦИЯ =================
  function loadFromLocalStorage() {
    const saved = JSON.parse(localStorage.getItem("haareFormState")) || [];
    services.value = defaultServices.map(item => {
      const s = saved.find(s => s.field_id === item.id);
      return {
        ...item,
        counterValue: s?.counterValue ?? (item.counter?.default ?? 0),
        priceValue: s?.price ?? (item.price?.default ?? 0),
        selected: s?.selected ?? false,
        note: s?.note ?? (item.defnote ?? ""),
      };
    });
  }

  function saveToLocalStorage() {
    const data = services.value.map(s => ({
      field_id: s.id,
      title: s.title,
      price: s.priceValue,
      selected: s.selected,
      counterValue: s.counterValue,
      note: s.note,
    }));
    localStorage.setItem("haareFormState", JSON.stringify(data));
  }

  function resetServices() {
    localStorage.removeItem("haareFormState");
    loadFromLocalStorage();
  }

  // ================= ЛОГИКА ЦЕН =================
  function increase(s) {
    if (!s.price) return;
    const step = s.price.step ?? 1;
    const max = s.price.max;
    if (typeof max === "number") {
      s.priceValue = Math.min(s.priceValue + step, max);
    } else {
      s.priceValue += step;
    }
  }

  function decrease(s) {
    if (!s.price) return;
    const step = s.price.step ?? 1;
    const min = s.price.min ?? 0;
    s.priceValue = Math.max(s.priceValue - step, min);
  }

  function changeCounter(s, incDec = 0) {
    if (!s.counter) return;
    let step = s.counter.step ?? 1;
    step *= incDec;
    const min = s.counter.min ?? 0;
    const max = s.counter.max ?? 65535;
    s.counterValue += step;
    if (s.counterValue > max) s.counterValue = max;
    if (s.counterValue < min) s.counterValue = min;
    changePrice(s);
  }

  function changePrice(s, incDec = 0) {
    let step = 1;
    let defaultPrice = 0;
    let min = 0;
    let max = 65535;

    if (s.price) {
      step = s.price.step ?? 1;
      min = s.price.min ?? 0;
      max = s.price.max ?? 65535;
      defaultPrice = s.price.default ?? 0;
    }

    if (incDec === 0) {
      s.priceValue = defaultPrice + Math.round(s.counterValue * (s.counter?.weight ?? 1));
    } else {
      step *= incDec;
      s.priceValue += step;
    }

    if (s.priceValue > max) s.priceValue = max;
    if (s.priceValue < min) s.priceValue = min;
  }

  // ================= ПОЛЕЗНЫЕ ВЫЧИСЛЕНИЯ =================
  const discountedTotal = computed(() =>
    Math.max(0, services.value.reduce((sum, s) => (s.selected ? sum + s.priceValue : sum), 0))
  );

  const discountService = computed(() =>
    services.value.find(s => s.id === "di")
  );

  // ================= ВСПОМОГАТЕЛЬНОЕ =================
  function encodeServices() {
    const parts = [];
    services.value.forEach(item => {
      if (!item.selected) return;
      let part = item.id;
      if (item.priceValue) {
        part += "=" + Math.round(item.priceValue * 100);
      }
      if (item.note) {
        part += "~" + encodeURIComponent(item.note);
      }
      parts.push(part);
    });
    return parts.join(",");
  }

  function decodeServices(str) {
    if (!str) return [];
    return str.split(",").map(part => {
      let [main, notePart] = part.split("~");
      let [id, val] = main.split("=");
      let def = defaultServices.find(s => s.id === id) || { id, title: id };
      const cents = Number(val || 0);
      return {
        field_id: def.id,
        title: def.title,
        selected: true,
        price: +(cents / 100).toFixed(2),
        note: notePart ? decodeURIComponent(notePart) : (def.defnote || ""),
      };
    });
  }

  // ================= СТАРТ =================
  loadFromLocalStorage();

  return {
    services,
    discountedTotal,
    discountService,
    increase,
    decrease,
    changeCounter,
    changePrice,
    resetServices,
    loadFromLocalStorage,
    saveToLocalStorage,
    encodeServices,
    decodeServices,
  };
});
