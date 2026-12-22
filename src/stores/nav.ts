import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useConfigStore } from './config'
import type { NavConfig, SitesData, Site, Group, NetworkType } from '@/types'

// 只保留导航页所需的接口
const API = {
  nav: './backend/nav.json',
  sites: './backend/sites.json',
  networkType: './backend/api/network-type',
  config: './backend/default-config.json'
}

export const useNavStore = defineStore('nav', () => {
  // 加载状态
  const isLoading = ref(true)
  const loadError = ref<string | null>(null)

  // 全局配置
  const navConfig = ref<NavConfig | null>(null)

  // 站点数据
  const sitesData = ref<SitesData | null>(null)
  const networkType = ref<NetworkType>('external')
  const networkTypeFetchFailed = ref(false)
  const clientIP = ref('')

  // 配置数据
  const serverConfig = ref<Record<string, any>>({})

  // 计算属性：站点分组
  const siteGroups = computed<Group[]>(() => {
    return sitesData.value?.groups || []
  })

  // 计算属性：所有站点
  const allSites = computed<Site[]>(() => {
    const sites = sitesData.value?.sites || []
    return sites.filter((s: Site) => s.enable !== false).sort((a: Site, b: Site) => (a.order || 0) - (b.order || 0))
  })

  // 计算属性：面板标题
  const panelTitle = computed(() => {
    return navConfig.value?.settings?.title || '轻面板'
  })

  // 计算属性：面板副标题
  const panelSubtitle = computed(() => {
    return navConfig.value?.settings?.subtitle || ''
  })

  // 计算属性：面板 Logo
  const panelLogo = computed(() => {
    return navConfig.value?.settings?.logo || ''
  })

  // 计算属性：面板 Favicon
  const panelFavicon = computed(() => {
    return navConfig.value?.settings?.favicon || ''
  })

  // 站点模块启用状态
  const sitesEnabled = computed(() => navConfig.value?.sitesEnabled !== false)

  // 异步加载 JSON
  async function fetchJson<T>(url: string): Promise<T | null> {
    try {
      const response = await fetch(url)
      if (!response.ok) return null
      return await response.json()
    } catch {
      return null
    }
  }

  // 仅加载导航页数据
  async function loadAllData() {
    isLoading.value = true
    loadError.value = null

    try {
      const results = await Promise.allSettled([
        fetchJson<NavConfig>(API.nav),
        fetchJson<SitesData>(API.sites)
      ])

      if (results[0].status === 'fulfilled') {
        navConfig.value = results[0].value
        const configStore = useConfigStore()
        const bgImages = results[0].value?.settings?.backgroundImages || []
        configStore.setServerBackgrounds(bgImages)
      }
      if (results[1].status === 'fulfilled' && results[1].value) {
        sitesData.value = results[1].value
        networkType.value = results[1].value.networkType || 'external'
        clientIP.value = results[1].value.clientIP || ''
      }
    } catch (e) {
      loadError.value = String(e)
    } finally {
      isLoading.value = false
    }
  }

  // 获取网络类型（用于自动/混合模式）
  async function fetchNetworkType() {
    try {
      const response = await fetch(API.networkType)
      if (response.ok) {
        const data = await response.json()
        if (data.networkType) {
          networkType.value = data.networkType
          clientIP.value = data.clientIP || ''
          networkTypeFetchFailed.value = false
          return
        }
      }
      networkTypeFetchFailed.value = true
    } catch {
      networkTypeFetchFailed.value = true
    }
  }

  // 获取服务器配置
  async function fetchServerConfig(): Promise<Record<string, any> | null> {
    try {
      const response = await fetch(API.config)
      if (!response.ok) return null
      const data = await response.json()
      if (data.ret === 0) {
        const config = data.config
        if (!config || typeof config !== 'object' || Object.keys(config).length === 0 || JSON.stringify(config).length < 20) {
          return null
        }
        serverConfig.value = config
        return config
      }
    } catch {
      // 网络错误、JSON 解析错误等，静默失败，使用默认配置
    }
    return null
  }

  return {
    isLoading,
    loadError,
    navConfig,
    sitesData,
    networkType,
    networkTypeFetchFailed,
    clientIP,
    serverConfig,
    siteGroups,
    allSites,
    panelTitle,
    panelSubtitle,
    panelLogo,
    panelFavicon,
    sitesEnabled,
    loadAllData,
    fetchNetworkType,
    fetchServerConfig
  }
})
