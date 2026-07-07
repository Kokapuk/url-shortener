<script setup lang="ts">
import { CalendarDate, getLocalTimeZone, Time } from '@internationalized/date';

const modelValue = defineModel<Date | null>();

const calendarValue = computed<CalendarDate | null>({
  get() {
    if (!modelValue.value) {
      return null;
    }

    return new CalendarDate(
      modelValue.value.getFullYear(),
      modelValue.value.getMonth() + 1,
      modelValue.value.getDate(),
    );
  },

  set(value) {
    if (!value) {
      modelValue.value = null;
      return;
    }

    const newDate = value.toDate(getLocalTimeZone());

    // preserve previously selected time instead of resetting to midnight
    if (modelValue.value) {
      newDate.setHours(modelValue.value.getHours(), modelValue.value.getMinutes());
    }

    modelValue.value = newDate;
  },
});

const timeValue = computed<Time | null>({
  get() {
    if (!modelValue.value) {
      return null;
    }

    return new Time(modelValue.value.getHours(), modelValue.value.getMinutes());
  },

  set(value) {
    if (!modelValue.value || !value) {
      return;
    }

    const newDate = new Date(modelValue.value);
    newDate.setHours(value.hour, value.minute);
    modelValue.value = newDate;
  },
});

const dateButton = useTemplateRef('dateButton');
</script>

<template>
  <div
    class="rounded-md px-3 py-1 text-highlighted bg-default ring ring-inset ring-accented outline-primary/25 md:text-sm flex items-center"
  >
    <p v-if="modelValue">{{ formatDate(modelValue) }}</p>

    <div class="flex items-center gap-2 ms-auto">
      <UButton
        v-if="modelValue"
        @click="void (modelValue = null)"
        color="neutral"
        variant="link"
        size="sm"
        icon="i-lucide-x"
        aria-label="Clear date"
        class="px-0"
      />

      <UPopover :reference="dateButton?.$el">
        <UButton
          ref="dateButton"
          color="neutral"
          variant="link"
          size="sm"
          icon="i-lucide-calendar"
          aria-label="Select a date"
          class="px-0"
        />

        <template #content>
          <div class="flex flex-col gap-2 p-2">
            <UCalendar v-model="calendarValue" />

            <UInputTime
              v-model="timeValue"
              :disabled="!modelValue"
              :hour-cycle="24"
              icon="i-lucide-clock"
            />
          </div>
        </template>
      </UPopover>
    </div>
  </div>
</template>
