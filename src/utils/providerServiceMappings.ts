export interface ProviderServiceMapping {
  id: number | string
  number_service_id: number | string
  number_provider_id: number | string
  external_service_id: string
  external_service_name?: string | null
  provider?: { name?: string; title?: string }
  number_provider?: { name?: string; title?: string }
}

export const providerServiceMappingsApi = {
  list(serviceId: number | string) {
    return $api('v1/admin/provider-service-mappings', { query: { number_service_id: serviceId, per_page: 100 } })
  },
  create(payload: Record<string, unknown>) {
    return $api('v1/admin/provider-service-mappings', { method: 'POST', body: JSON.stringify(payload) })
  },
  update(id: number | string, payload: Record<string, unknown>) {
    return $api(`v1/admin/provider-service-mappings/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  },
  delete(id: number | string) {
    return $api(`v1/admin/provider-service-mappings/${id}`, { method: 'DELETE' })
  },
}
