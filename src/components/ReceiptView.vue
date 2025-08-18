<template>
  <div class="receipt-container">
    <div id="receipt" v-html="receiptHtml"></div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { decodeServices } from "@/store/services"; // функция декодирования из строки

const route = useRoute();

const data = computed(() => {
  const param = route.query.p || "";
  return decodeServices(param);
});

const receiptHtml = computed(() => {
  const lineWidth = 53;
  const priceWidth = 7;
  const titleMaxWidth = lineWidth - priceWidth - 1;

  function formatLine(title, price, highlight = false) {
    const paddedTitle =
      title.length > titleMaxWidth
        ? title.slice(0, titleMaxWidth - 1) + "…"
        : title.padEnd(titleMaxWidth, " ");

    let formattedPrice =
      price.toFixed(2).padStart(priceWidth - 2, " ") + " €";
    if (highlight) {
      formattedPrice = "<b>" + formattedPrice + "</b>";
    }
    return paddedTitle + " " + formattedPrice;
  }

  let total = 0;
  let discountItem = null;
  let lines = [];

  lines.push("******************** KASSENBELEG ********************\n");

  data.value.forEach((item) => {
    if (item.field_id === "di") {
      discountItem = item;
      return;
    }
    if (item.selected) {
      lines.push(formatLine(item.title, item.price));
      if (item.note) {
        lines.push("  > " + item.note);
      }
      total += item.price;
    }
  });

  lines.push("\n" + "-".repeat(lineWidth));
  const hasDiscount = discountItem && discountItem.selected;
  lines.push(formatLine("SUMME:", total, !hasDiscount));

  if (hasDiscount) {
    const finalTotal = total + discountItem.price;
    lines.push(formatLine(discountItem.title, discountItem.price));
    if (discountItem.note) {
      lines.push("  > " + discountItem.note);
    }
    lines.push("\n" + formatLine("ENDSUMME:", finalTotal, true));
  }

  lines.push("\n" + "*".repeat(lineWidth));
  lines.push("            Vielen Dank für Ihren Besuch!");

  return lines.join("\n");
});
</script>

<style scoped>
.receipt-container {
  display: flex;
  font-family: monospace;
  font-size: 1.2em;
  white-space: pre;
  margin: 2rem;
  background: #fdfdfd;
}

#receipt {
  background: #fff;
  padding: 2rem;
  border: 1px solid #ccc;
  width: 53ch;
}
</style>
