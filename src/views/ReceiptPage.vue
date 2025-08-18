<template>
  <div>
    <div class="btn-wrapper-left">
      <button id="back-btn" @click="goBack">&lt;&lt; Zurück</button>
    </div>
    <ReceiptView />
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import ReceiptView from "@/components/ReceiptView.vue";

const router = useRouter();

function goBack() {
  router.back();
}
</script>

<style scoped>
.btn-wrapper-left {
  text-align: left;
  margin: 1rem;
}

#back-btn {
  background: #ccc;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
}
</style>
