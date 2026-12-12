<script setup lang="ts">
import type { ProviderCountryMapping } from '@/utils/providerCountryMappings'

interface ProviderOption { id: number | string; name: string; title?: string; is_active?: boolean }
const props = defineProps<{
  modelValue: boolean
  mapping?: ProviderCountryMapping | null
  providers: ProviderOption[]
  countryId: number | string
  saving: boolean
  error: string
  errors: Record<string, string | string[] | undefined>
}>()
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void; (e: 'save', value: Record<string, unknown>): void }>()
const providerId = ref<number | string | null>(null)
const externalId = ref('')
const externalName = ref('')
watch(() => props.modelValue, open => {
  if (open) {
    providerId.value = props.mapping?.number_provider_id ?? null
    externalId.value = props.mapping?.external_country_id ?? ''
    externalName.value = props.mapping?.external_country_name ?? ''
  }
})
const submit = () => {
  if (providerId.value === null || !externalId.value.trim()) return
  emit('save', props.mapping
    ? { number_provider_id: providerId.value, external_country_id: externalId.value, external_country_name: externalName.value || null }
    : { country_id: props.countryId, number_provider_id: providerId.value, external_country_id: externalId.value, external_country_name: externalName.value || null })
}
</script>

<template>
  <VDialog :model-value="modelValue" max-width="600" persistent @update:model-value="emit('update:modelValue', $event)">
    <VCard>
      <VCardTitle>{{ mapping ? 'Edit Provider Country Mapping' : 'Add Provider Country Mapping' }}</VCardTitle>
      <VCardText>
        <VAlert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</VAlert>
        <AppAutocomplete v-model="providerId" label="Provider" :items="providers" item-title="name" item-value="id" :rules="[requiredValidator]" :error-messages="errors.number_provider_id" />
        <AppTextField v-model="externalId" class="mt-4" label="External Country ID" :rules="[requiredValidator]" :error-messages="errors.external_country_id" />
        <AppTextField v-model="externalName" class="mt-4" label="External Country Name" :error-messages="errors.external_country_name" />
      </VCardText>
      <VCardActions class="justify-end">
        <VBtn variant="tonal" :disabled="saving" @click="emit('update:modelValue', false)">Cancel</VBtn>
        <VBtn :loading="saving" :disabled="saving || providerId === null || !externalId.trim()" @click="submit">{{ mapping ? 'Save Changes' : 'Save Mapping' }}</VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>
