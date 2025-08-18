<template>
  <div class="layout">
    <header>
      <div class="header-content">
        <div class="left">
          <button @click="resetServices">Neue Kundin</button>
        </div>
        <div class="center">
          <button @click="requestFullscreen">Fullscreen ↕</button>
        </div>
        <div class="right">
          <button @click="exportData">Zur Rechnung &gt;&gt;</button>
        </div>
      </div>
    </header>

    <main>
      <div class="services">
        <ServiceItem
          v-for="s in services.filter(s => s.id !== 'di')"
          :key="s.id"
          :service="s"
          @update="onUpdate"
        />
      </div>
    </main>

    <footer>
      <DiscountBlock
        v-if="discountService"
        :service="discountService"
        @update="onUpdate"
      />
      <div class="footer-content">
        <div class="total">Gesamt: {{ discountedTotal.toFixed(2) }} €</div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import ServiceItem from "@/components/ServiceItem.vue";
import DiscountBlock from "@/components/DiscountBlock.vue";
import { useServicesStore } from "@/store/services";

const router = useRouter();
const store = useServicesStore();

const services = computed(() => store.services.value || []);
const discountService = computed(() =>
  services.value.find((s) => s.id === "di")
);
const discountedTotal = store.discountedTotal;



function onUpdate() {
  store.saveToLocalStorage();
}

function requestFullscreen() {
  const element = document.documentElement;
  if (element.requestFullscreen) {
    element.requestFullscreen();
  }
}

function exportData() {
  store.saveToLocalStorage();
  const strData = store.encodeServices();
  router.push({ path: "/receipt", query: { p: strData } });
}

function resetServices() {
  store.resetServices();
}
</script>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f9f9f9;
  max-width: 900px;
  margin: auto;
}

header,
footer {
  background: #fff;
  padding: 8px 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

main {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  padding-bottom: 80px;
}

.footer-content {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 40px;
}

.total {
  font-size: 18px;
  font-weight: bold;
}
</style>
