<template>
  <div class="discount-block" v-if="service">
    <div class="service-row">
      <label :class="{ inactive: !service.selected }">
        <input type="checkbox" v-model="service.selected" @change="emitUpdate"/> Rabatt (€)
      </label>

      <div class="price-controls" :class="{ inactive: !service.selected }">
        <button @click="changePrice(-1)" :disabled="!service.selected || service.priceValue <= service.price.min">–</button>
        <input type="number" v-model.number="service.priceValue" @input="emitUpdate" class="price-input" :disabled="!service.selected"/>
        <button @click="changePrice(1)" :disabled="!service.selected || service.priceValue >= service.price.max">+</button>
      </div>
    </div>
    <input v-if="service.selected" type="text" class="note-input" v-model="service.note" @input="emitUpdate" :maxlength="45" placeholder="Notiz"/>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['update:modelValue']);

const service = props.modelValue;

const emitUpdate = () => {
  emit('update:modelValue', service);
};

const changePrice = (direction) => {
  if (!service.price) return;
  const step = (service.price.step || 1) * direction;
  service.priceValue += step;

  if (service.price.min !== undefined && service.priceValue < service.price.min) {
    service.priceValue = service.price.min;
  }
  if (service.price.max !== undefined && service.priceValue > service.price.max) {
    service.priceValue = service.price.max;
  }
  emitUpdate();
};

</script>

<style scoped>
.discount-block {
  background: white;
  border-radius: 10px;
  padding: 10px;
  margin-top: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.service-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

label {
  font-size: 16px;
  transition: color 0.3s;
}

label.inactive {
  color: #aaa;
}

.price-controls {
  display: flex;
  align-items: center;
  gap: 5px;
}

.price-controls.inactive {
  opacity: 0.5;
}

.price-input {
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
  width: calc(100% - 12px);
}
</style>
