<template>
  <div class="service">
    <div class="service-row">
      <label :class="{ inactive: !service.selected }">
        <input type="checkbox" v-model="service.selected" @change="emitUpdate" /> {{ service.title }}
      </label>

      <!-- Блок управления счетчиком (если есть) -->
      <template v-if="service.counter">
        <div class="counter-controls" :class="{ inactive: !service.selected }">
          <button @click="changeCounter(-1)" :disabled="!service.selected || service.counterValue <= service.counter.min">–</button>
          <input type="number" v-model.number="service.counterValue" @input="changeCounter(0)" class="counter-input" :disabled="!service.selected" />
          <button @click="changeCounter(1)" :disabled="!service.selected">+</button>
        </div>
      </template>

      <!-- Блок управления ценой -->
      <div class="price-controls" :class="{ inactive: !service.selected }">
        <template v-if="service.price">
          <button @click="changePrice(-1)" :disabled="!service.selected || (service.price.min !== undefined && service.priceValue <= service.price.min)">–</button>
        </template>
        <input type="number" v-model.number="service.priceValue" @input="emitUpdate" class="price-input" :disabled="!service.selected" />
        <template v-if="service.price">
          <button @click="changePrice(1)" :disabled="!service.selected || (service.price.max !== undefined && service.priceValue >= service.price.max)">+</button>
        </template>
      </div>
    </div>
    <!-- Поле для заметки -->
    <input v-if="service.selected" type="text" class="note-input" v-model="service.note" @input="emitUpdate" :maxlength="40" placeholder="Notiz" />
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

// Определяем props, которые компонент принимает от родителя
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
});

// Определяем события, которые компонент может отправлять родителю
const emit = defineEmits(['update:modelValue']);

// Создаем локальную копию объекта для работы внутри компонента
const service = props.modelValue;

// Функция для отправки обновлений родителю
const emitUpdate = () => {
  emit('update:modelValue', service);
};

// Логика изменения цены, адаптированная из прототипа
const changePrice = (direction) => {
  if (!service.price) return;
  const step = (service.price.step || 1) * direction;
  service.priceValue += step;

  // Ограничения min/max
  if (service.price.min !== undefined && service.priceValue < service.price.min) {
    service.priceValue = service.price.min;
  }
  if (service.price.max !== undefined && service.priceValue > service.price.max) {
    service.priceValue = service.price.max;
  }
  emitUpdate();
};

// Логика изменения счетчика
const changeCounter = (direction) => {
  if (!service.counter) return;
  if (direction !== 0) {
      const step = (service.counter.step || 1) * direction;
      service.counterValue += step;

      // Ограничения min/max
      if (service.counter.min !== undefined && service.counterValue < service.counter.min) {
          service.counterValue = service.counter.min;
      }
      if (service.counter.max !== undefined && service.counterValue > service.counter.max) {
          service.counterValue = service.counter.max;
      }
  }

  // Пересчитываем цену на основе значения счетчика и веса
  service.priceValue = Math.round(service.counterValue * service.counter.weight);
  emitUpdate();
};
</script>

<style scoped>
/* Стили компонента ServiceItem, перенесенные из index.html */
.service {
  background: white;
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.service-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap; /* Для лучшей адаптивности */
}

label {
  font-size: 16px;
  transition: color 0.3s;
  flex-grow: 1; /* Лейбл занимает доступное пространство */
}

label.inactive {
  color: #aaa;
}

.counter-controls, .price-controls {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: 10px; /* Отступ от лейбла */
}

.counter-controls.inactive, .price-controls.inactive {
  opacity: 0.5;
}

.counter-input, .price-input {
  width: 60px;
  text-align: center;
  font-size: 16px;
  padding: 4px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

.note-input {
  margin-top: 8px;
  padding: 6px;
  border-radius: 5px;
  border: 1px solid #ccc;
  font-size: 14px;
  width: calc(100% - 12px); /* Адаптивная ширина */
}
</style>
