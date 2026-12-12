<script setup lang="ts">
import type { Country } from '@/views/countries/CountryFormDialog.vue'
import ProviderCountryMappingDialog from './ProviderCountryMappingDialog.vue'
import { providerCountryMappingsApi, type ProviderCountryMapping } from '@/utils/providerCountryMappings'

const props = defineProps<{ country: Country }>()
const ability = useAbility()
const canView = computed(() => ability.can('provider-country-mappings.view', 'all'))
const canCreate = computed(() => ability.can('provider-country-mappings.create', 'all'))
const canUpdate = computed(() => ability.can('provider-country-mappings.update', 'all'))
const canDelete = computed(() => ability.can('provider-country-mappings.delete', 'all'))
const mappings = ref<ProviderCountryMapping[]>([])
const providers = ref<any[]>([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const errors = ref<Record<string, string | string[] | undefined>>({})
const notice = ref('')
const dialog = ref(false)
const editing = ref<ProviderCountryMapping | null>(null)
const deleting = ref<ProviderCountryMapping | null>(null)
const providerName = (mapping: ProviderCountryMapping) => mapping.provider?.name ?? mapping.number_provider?.name ?? mapping.provider?.title ?? mapping.number_provider?.title ?? providers.value.find(p => String(p.id) === String(mapping.number_provider_id))?.name ?? '—'
const responseError = (e: any) => {
  const data = e?.data ?? e?.response?._data
  const status = e?.status ?? e?.response?.status
  if (status === 403) return 'You do not have permission to perform this action.'
  if (status === 404) return 'The mapping or country could not be found.'
  if (status === 409) return 'This provider already has a country mapping for this country. Edit the existing mapping instead.'
  if (status === 500) return 'A server error occurred. Please try again.'
  if (e?.name === 'FetchError' && !status) return 'Unable to connect. Check your connection and try again.'
  return data?.message ?? 'Unable to complete the provider mapping request.'
}
const load = async () => {
  if (!canView.value) return
  loading.value = true; error.value = ''
  try {
    const response: any = await providerCountryMappingsApi.list(props.country.id)
    const payload = response.data ?? response
    mappings.value = Array.isArray(payload) ? payload : payload.data ?? []
    if (!providers.value.length) {
      const providerResponse: any = await $api('admin/providers', { query: { per_page: 100 } })
      const providerPayload = providerResponse.data ?? providerResponse
      providers.value = (Array.isArray(providerPayload) ? providerPayload : providerPayload.data ?? []).filter((p: any) => p.is_active !== false)
    }
  } catch (e: any) { error.value = responseError(e) } finally { loading.value = false }
}
watch(() => props.country.id, load, { immediate: true })
const startCreate = () => { editing.value = null; error.value = ''; errors.value = {}; dialog.value = true }
const startEdit = (mapping: ProviderCountryMapping) => { editing.value = mapping; error.value = ''; errors.value = {}; dialog.value = true }
const save = async (payload: Record<string, unknown>) => {
  if (saving.value) return
  saving.value = true; error.value = ''; errors.value = {}
  try {
    if (editing.value) {
      const changed: Record<string, unknown> = {}
      for (const key of ['number_provider_id', 'external_country_id', 'external_country_name'])
        if (payload[key] !== editing.value[key as keyof ProviderCountryMapping]) changed[key] = payload[key]
      if (Object.keys(changed).length) await providerCountryMappingsApi.update(editing.value.id, changed)
    } else await providerCountryMappingsApi.create(payload)
    dialog.value = false; notice.value = editing.value ? 'Provider mapping updated successfully.' : 'Provider mapping created successfully.'; await load()
  } catch (e: any) {
    const data = e?.data ?? e?.response?._data
    errors.value = data?.errors ?? {}
    error.value = responseError(e)
  } finally { saving.value = false }
}
const remove = async () => {
  if (!deleting.value) return
  try { await providerCountryMappingsApi.delete(deleting.value.id); mappings.value = mappings.value.filter(m => m.id !== deleting.value?.id); deleting.value = null; notice.value = 'Provider mapping deleted successfully.' }
  catch (e: any) { error.value = responseError(e) }
}
</script>

<template>
  <section v-if="canView" class="mt-6">
    <div class="d-flex align-center justify-space-between flex-wrap gap-3 mb-4">
      <h3 class="text-h6">Provider Mappings</h3>
      <VBtn v-if="canCreate" prepend-icon="tabler-plus" @click="startCreate">Add Provider Mapping</VBtn>
    </div>
    <VAlert v-if="error && !dialog" type="error" variant="tonal" class="mb-4">{{ error }}</VAlert>
    <VProgressLinear v-if="loading" indeterminate class="mb-3" />
    <VTable v-else-if="mappings.length" density="comfortable">
      <thead><tr><th>Provider</th><th>External Country ID</th><th>External Name</th><th>Actions</th></tr></thead>
      <tbody><tr v-for="mapping in mappings" :key="mapping.id">
        <td>{{ providerName(mapping) }}</td><td>{{ mapping.external_country_id }}</td><td>{{ mapping.external_country_name || '—' }}</td>
        <td class="text-no-wrap"><IconBtn v-if="canUpdate" title="Edit mapping" @click="startEdit(mapping)"><VIcon icon="tabler-edit" /></IconBtn><IconBtn v-if="canDelete" title="Delete mapping" color="error" @click="deleting = mapping"><VIcon icon="tabler-trash" /></IconBtn></td>
      </tr></tbody>
    </VTable>
    <VAlert v-else-if="!error" type="info" variant="tonal">No provider mappings are configured for this country.</VAlert>
    <ProviderCountryMappingDialog v-model="dialog" :mapping="editing" :providers="providers" :country-id="country.id" :saving="saving" :error="error" :errors="errors" @save="save" />
    <VDialog :model-value="Boolean(deleting)" max-width="480" @update:model-value="!$event && (deleting = null)">
      <VCard title="Delete provider mapping"><VCardText>Are you sure you want to delete this provider country mapping? This will not delete the country or provider itself.</VCardText><VCardActions class="justify-end"><VBtn variant="tonal" @click="deleting = null">Cancel</VBtn><VBtn color="error" @click="remove">Delete</VBtn></VCardActions></VCard>
    </VDialog>
    <VSnackbar v-model="notice" color="success" location="top end">{{ notice }}</VSnackbar>
  </section>
</template>
