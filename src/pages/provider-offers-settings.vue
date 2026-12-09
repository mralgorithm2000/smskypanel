<script setup lang="ts">
definePage({
  alias: '/provider-offers/settings',
  meta: {
    action: 'provider-offers.settings.view',
    subject: 'all',
  },
})

const ability = useAbility()
const canUpdate = computed(() => ability.can('provider-offers.settings.update', 'all'))
const markupInput = ref('')
const isLoading = ref(true)
const isSaving = ref(false)
const loadError = ref('')
const validationError = ref('')
const notification = ref('')
const notificationType = ref<'success' | 'error'>('success')
const isSnackbarVisible = ref(false)

const showNotification = (message: string, type: 'success' | 'error') => {
  notification.value = message
  notificationType.value = type
  isSnackbarVisible.value = true
}

const responseError = (error: any) => {
  const data = error?.data ?? error?.response?._data
  const status = error?.response?.status ?? error?.statusCode

  if (status === 403)
    return 'You do not have permission to update provider offer settings.'
  if (status === 422) {
    const errors = data?.errors
    if (errors)
      return (Object.values(errors) as string[][]).flat().join(' ')

    return data?.message ?? 'Please check the markup value and try again.'
  }
  if (status >= 500)
    return 'A server error occurred. Please try again later.'
  if (!error?.response && !error?.statusCode)
    return error?.message?.includes('server returned')
      ? error.message
      : 'Unable to connect. Check your connection and try again.'

  return data?.message ?? 'Unable to save provider offer settings.'
}

const fetchSettings = async () => {
  isLoading.value = true
  loadError.value = ''

  try {
    const response: any = await $api('v1/admin/provider-offers/settings')
    const payload = response?.data ?? response
    const value = payload?.markup_percentage

    if (value === undefined || value === null || !Number.isFinite(Number(value)))
      throw new Error('The server returned an invalid markup setting.')

    markupInput.value = String(value)
  }
  catch (error: any) {
    loadError.value = responseError(error)
  }
  finally {
    isLoading.value = false
  }
}

const validateMarkup = () => {
  const value = markupInput.value.trim()

  if (!value)
    return 'Enter a markup percentage.'
  if (value.startsWith('-'))
    return 'Markup percentage cannot be negative.'
  if (!/^\d+(?:\.\d{1,4})?$/.test(value))
    return 'Enter a valid number with up to four decimal places.'

  const numericValue = Number(value)
  if (numericValue > 1000)
    return 'Markup percentage must be no greater than 1000.'

  return ''
}

const saveSettings = async () => {
  validationError.value = validateMarkup()
  if (validationError.value || isSaving.value || !canUpdate.value)
    return

  isSaving.value = true
  try {
    const response: any = await $api('v1/admin/provider-offers/settings', {
      method: 'PUT',
      body: { markup_percentage: Number(markupInput.value) },
    })
    const payload = response?.data ?? response
    const value = payload?.markup_percentage

    if (value === undefined || value === null || !Number.isFinite(Number(value)))
      throw new Error('The server returned an invalid markup setting.')

    markupInput.value = String(value)
    showNotification(response?.message ?? 'Provider Offers settings updated successfully.', 'success')
  }
  catch (error: any) {
    showNotification(responseError(error), 'error')
  }
  finally {
    isSaving.value = false
  }
}

onMounted(fetchSettings)
</script>

<template>
  <section>
    <div class="mb-6">
      <h4 class="text-h4 mb-1">
        Provider Offers Settings
      </h4>
      <p class="text-body-1 mb-0">
        Configure the markup percentage applied to supplier costs when calculating provider-offer selling prices during synchronization.
      </p>
    </div>

    <VCard class="mb-6" title="Provider Pricing Configuration">
      <VCardText>
        <div v-if="isLoading" class="d-flex align-center ga-3 py-4" role="status">
          <VProgressCircular indeterminate size="24" />
          <span>Loading provider pricing settings…</span>
        </div>

        <VAlert v-else-if="loadError" type="error" variant="tonal" class="mb-4">
          {{ loadError }}
          <VBtn variant="text" class="ms-2" @click="fetchSettings">
            Retry
          </VBtn>
        </VAlert>

        <template v-else>
          <VRow>
            <VCol cols="12" md="6">
              <AppTextField
                v-model="markupInput"
                label="Default Markup Percentage"
                type="text"
                inputmode="decimal"
                suffix="%"
                :readonly="!canUpdate || isSaving"
                :error-messages="validationError"
                @update:model-value="validationError = ''"
              />
            </VCol>
          </VRow>
          <p class="text-body-2 text-medium-emphasis mt-2 mb-1">
            The selling price is calculated from the actual supplier cost with this markup applied. The new markup is used during future provider synchronization.
          </p>
          <p class="text-body-2 text-medium-emphasis mb-4">
            Changing this setting does not immediately modify existing provider-offer prices.
          </p>

          <VBtn v-if="canUpdate" :loading="isSaving" :disabled="isSaving" @click="saveSettings">
            Save Settings
          </VBtn>
          <VChip v-else color="secondary" variant="tonal">
            Read only
          </VChip>
        </template>
      </VCardText>
    </VCard>

    <VCard title="Provider Synchronization">
      <VCardText class="text-body-2 text-medium-emphasis">
        Manual provider synchronization will be available here in a future update.
      </VCardText>
    </VCard>

    <VSnackbar v-model="isSnackbarVisible" :color="notificationType" :timeout="4000">
      {{ notification }}
    </VSnackbar>
  </section>
</template>
