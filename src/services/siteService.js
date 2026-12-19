import { VITE_USE_MOCKS } from '../config/env.js'
import { apiClient } from './apiClient.js'
import { siteContentMock } from '../data/mocks/siteContent.mock.js'

export const siteService = {
  async getSiteContent() {
    // TODO: replace with real API call
    if (VITE_USE_MOCKS) return siteContentMock
    return apiClient('/site-content')
  },
}
