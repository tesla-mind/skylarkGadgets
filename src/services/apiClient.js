const baseUrl = import.meta.env.VITE_API_BASE_URL || ''

export async function apiClient(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!response.ok) throw new Error(`API request failed: ${response.status}`)
  return response.json()
}

apiClient.get = (path, params = {}) => {
  const query = new URLSearchParams(params).toString()
  return apiClient(query ? `${path}?${query}` : path)
}
