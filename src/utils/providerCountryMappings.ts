export interface ProviderCountryMapping {
  id: number | string
  country_id: number | string
  number_provider_id: number | string
  external_country_id: string
  external_country_name?: string | null
  provider?: { id?: number | string; name?: string; title?: string }
  number_provider?: { id?: number | string; name?: string; title?: string }
}

export const providerCountryMappingsApi = {
  list(countryId: number | string) {
    return $api('v1/admin/provider-country-mappings', { query: { country_id: countryId } })
  },
  create(payload: Record<string, unknown>) {
    return $api('v1/admin/provider-country-mappings', { method: 'POST', body: JSON.stringify(payload) })
  },
  update(id: number | string, payload: Record<string, unknown>) {
    return $api(`v1/admin/provider-country-mappings/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  },
  delete(id: number | string) {
    return $api(`v1/admin/provider-country-mappings/${id}`, { method: 'DELETE' })
  },
}
