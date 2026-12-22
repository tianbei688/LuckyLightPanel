// ============ 全局配置类型 ============

/** 全局配置 */
export interface NavConfig {
  version?: string
  settings: NavSettings
  sitesEnabled?: boolean
}

/** 面板设置 */
export interface NavSettings {
  title: string
  subtitle?: string
  logo?: string
  favicon?: string
  backgroundImages?: string[]
  custom?: Record<string, unknown>
}

// ============ 分组类型 ============

/** 分组 */
export interface Group {
  key: string
  name: string
  icon?: string
  order?: number
  count?: number
}

// ============ 站点类型 ============

/** 站点数据响应 */
export interface SitesData {
  networkType: NetworkType
  clientIP: string
  groups: Group[]
  sites: Site[]
}

/** 站点 */
export interface Site {
  key: string
  name: string
  description?: string
  iconUrl?: string
  frontendUrls?: string[]
  backendUrls?: string[]
  groupKey?: string
  order?: number
  enable?: boolean
  target?: string
}

// ============ 网络类型 ============

/** 网络类型 */
export type NetworkType = 'internal' | 'external'

/** 网络模式 */
export type NetworkMode = 'auto' | 'internal' | 'external' | 'hybrid'

/** 网络类型响应 */
export interface NetworkTypeResponse {
  networkType: NetworkType
  clientIP: string
}

// ============ 用户配置类型 ============

/** 主题模式 */
export type ThemeMode = 'light' | 'dark' | 'sketch-light' | 'sketch-dark'

/** 布局模式 */
export type LayoutMode = 'compact' | 'normal' | 'large' | 'list' | 'minimal'

/** 标签页 */
export type TabType = 'sites'

/** 分组选择值类型：支持单选(string)或多选(string[]) */
export type GroupSelection = string | string[]

/** 各标签页的分组状态 */
export interface TabGroups {
  sites: GroupSelection
}

/** 各标签页的搜索关键字 */
export interface TabSearchKeywords {
  sites: string
}

/** 搜索引擎 */
export interface SearchEngine {
  id: string
  name: string
  url: string
  icon: string
}

/** 用户配置 */
export interface UserConfig {
  theme: ThemeMode
  background: string
  customBgUrl: string
  layout: LayoutMode
  showDescription: boolean
  showTime: boolean
  showSearch: boolean
  showHeader: boolean
  searchEngine: string
  customSearchUrl: string
  tabGroups: TabGroups
  networkMode: NetworkMode
  currentTab: TabType
}

// ============ 预设背景类型 ============

/** 预设背景 */
export interface PresetBackground {
  id: string
  name: string
  type: 'gradient' | 'image'
  value: string
}

// ============ 链接项类型 ============

/** 链接项（用于下拉菜单） */
export interface LinkItem {
  url: string
  label: string
  type: 'internal' | 'external'
}
