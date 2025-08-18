<template>
  <div class="layout">
    <!-- router-view будет отображать компонент, соответствующий текущему URL -->
    <router-view />
  </div>
</template>

<script setup>
// Здесь не требуется дополнительной логики, так как всё управляется через роутер
</script>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh; /* Используем min-height для корректного отображения */
  background: #f9f9f9;
}
</style>