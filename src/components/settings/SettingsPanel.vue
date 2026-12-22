<script setup lang="ts">
import { computed, ref, nextTick, watch } from 'vue'
import { useConfigStore, PRESET_BACKGROUNDS } from '@/stores/config'
import { X, Sun, Moon, Pencil, Palette, Eye, Check, Image, Github, Search, Globe } from 'lucide-vue-next'
import type { ThemeMode } from '@/types'

// 导入本地图标
import iconBing from '@/assets/icons/bing.png'
import iconGoogle from '@/assets/icons/google.ico'
import iconBaidu from '@/assets/icons/baidu.ico'
import iconSogou from '@/assets/icons/sogou.ico'
import icon360 from '@/assets/icons/so.ico'
import iconGithub from '@/assets/icons/github.ico'

const configStore = useConfigStore()

const isOpen = computed(() => configStore.settingsPanelOpen)

// 服务器背景图片
const serverBackgrounds = computed(() => configStore.serverBackgrounds)

function close() {
  configStore.toggleSettingsPanel(false)
}

// 主题选项
const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun; color: string }[] = [
  { value: 'light', label: '浅色', icon: Sun, color: 'var(--warning)' },
  { value: 'dark', label: '深色', icon: Moon, color: 'var(--neon-purple)' },
  { value: 'sketch-light', label: '素描浅', icon: Pencil, color: 'var(--neon-blue)' },
  { value: 'sketch-dark', label: '素描深', icon: Pencil, color: 'var(--neon-cyan)' }
]

// 是否为素描主题（素描主题不支持自定义背景）
const isSketchTheme = computed(() => 
  configStore.theme === 'sketch-light' || configStore.theme === 'sketch-dark'
)

// 搜索引擎选项（与 SearchBar.vue 保持一致）
const SEARCH_ENGINES = [
  { id: 'bing', name: 'Bing', icon: iconBing },
  { id: 'google', name: 'Google', icon: iconGoogle },
  { id: 'baidu', name: '百度', icon: iconBaidu },
  { id: 'sogou', name: '搜狗', icon: iconSogou },
  { id: '360', name: '360搜索', icon: icon360 },
  { id: 'github', name: 'GitHub', icon: iconGithub }
]

// 自定义搜索 URL 输入
const customSearchUrlInput = ref(configStore.customSearchUrl)

// 保存自定义搜索 URL
function saveCustomSearchUrl() {
  configStore.setCustomSearchUrl(customSearchUrlInput.value)
}

// 设置内的每组选项共用一个跟随鼠标的高亮层，动效与“全部”二级面板一致
function createHighlightGroup() {
  const containerRef = ref<HTMLElement | null>(null)
  const hoverKey = ref<string | null>(null)
  const style = ref<Record<string, string>>({ opacity: '0' })

  function getOption(key: string): HTMLElement | null {
    return containerRef.value?.querySelector<HTMLElement>(`[data-settings-key="${key}"]`) ?? null
  }

  function move(key: string): boolean {
    const option = getOption(key)
    if (!option) {
      style.value = { ...style.value, opacity: '0' }
      return false
    }
    style.value = {
      transform: `translate(${option.offsetLeft}px, ${option.offsetTop}px)`,
      width: `${option.offsetWidth}px`,
      height: `${option.offsetHeight}px`,
      opacity: '1',
    }
    return true
  }

  function enter(key: string) {
    hoverKey.value = key
    move(key)
  }

  function reset(activeKey?: string) {
    hoverKey.value = null
    if (activeKey === undefined || !move(activeKey)) {
      style.value = { ...style.value, opacity: '0' }
    }
  }

  return { containerRef, hoverKey, style, enter, reset }
}

const themeHL = createHighlightGroup()
const displayHL = createHighlightGroup()
const searchHL = createHighlightGroup()
const engineHL = createHighlightGroup()

const {
  containerRef: themeGridRef,
  hoverKey: themeHoverKey,
  style: themeHighlightStyle,
  enter: enterThemeOption,
  reset: resetThemeHighlight,
} = themeHL
const {
  containerRef: displayToggleRef,
  hoverKey: displayHoverKey,
  style: displayHighlightStyle,
  enter: enterDisplayOption,
  reset: resetDisplayHighlight,
} = displayHL
const {
  containerRef: searchToggleRef,
  hoverKey: searchHoverKey,
  style: searchHighlightStyle,
  enter: enterSearchOption,
  reset: resetSearchHighlight,
} = searchHL
const {
  containerRef: engineOptionsRef,
  hoverKey: engineHoverKey,
  style: engineHighlightStyle,
  enter: enterEngineOption,
  reset: resetEngineHighlight,
} = engineHL

watch(
  isOpen,
  async (open) => {
    if (!open) return
    await nextTick()
    resetThemeHighlight(configStore.theme)
    resetEngineHighlight(configStore.searchEngine)
    resetDisplayHighlight()
    resetSearchHighlight()
  },
  { immediate: true }
)

</script>

<template>
  <!-- 遮罩层 -->
  <Transition
    enter-active-class="overlay-enter"
    enter-from-class="overlay-enter-from"
    enter-to-class="overlay-enter-to"
    leave-active-class="overlay-leave"
    leave-from-class="overlay-leave-from"
    leave-to-class="overlay-leave-to"
  >
    <div v-if="isOpen" class="settings-overlay" @click="close" />
  </Transition>

  <!-- 设置面板 -->
  <Transition
    enter-active-class="panel-enter"
    enter-from-class="panel-enter-from"
    enter-to-class="panel-enter-to"
    leave-active-class="panel-leave"
    leave-from-class="panel-leave-from"
    leave-to-class="panel-leave-to"
  >
    <div v-if="isOpen" class="settings-panel cyber-panel">
      <!-- 霓虹边框效果 -->
      <div class="panel-border-glow" />
      <div class="panel-border-blur" />
      
      <!-- 顶部渐进模糊层 -->
      <div class="panel-top-blur" aria-hidden="true">
        <div class="panel-blur-layer panel-blur-1"></div>
        <div class="panel-blur-layer panel-blur-2"></div>
        <div class="panel-blur-layer panel-blur-3"></div>
      </div>

      <!-- 头部：开源地址与关闭按钮 -->
      <div class="panel-header">
        <a
          href="https://github.com/gdy666/LuckyLightPanel"
          target="_blank"
          rel="noopener noreferrer"
          class="panel-header-link glass-capsule"
        >
          <Github class="header-link-icon" />
          <span>开源地址</span>
        </a>
        <button class="close-btn glass-capsule" @click="close" title="关闭设置" aria-label="关闭设置">
          <X class="close-icon" />
        </button>
      </div>

      <!-- 内容区 -->
      <div class="panel-content">
        <!-- 主题设置 -->
        <section class="settings-section">
          <div class="section-header">
            <Palette class="section-icon cyan" />
            <h3 class="section-title">主题</h3>
          </div>
          <div
            ref="themeGridRef"
            class="theme-grid"
            @mouseleave="resetThemeHighlight(configStore.theme)"
          >
            <div class="settings-option-highlight" :style="themeHighlightStyle" aria-hidden="true"></div>
            <button
              v-for="option in themeOptions"
              :key="option.value"
              class="theme-option"
              :data-settings-key="option.value"
              :class="{ active: configStore.theme === option.value, 'is-hot': themeHoverKey === option.value }"
              @mouseenter="enterThemeOption(option.value)"
              @click="configStore.setTheme(option.value)"
            >
              <!-- 选中指示器 -->
              <div 
                v-if="configStore.theme === option.value"
                class="option-check"
                :style="{ backgroundColor: `hsl(${option.color})`, boxShadow: `0 0 10px hsl(${option.color})` }"
              >
                <Check class="check-icon" />
              </div>
              
              <div 
                class="option-icon-box"
                :class="{ active: configStore.theme === option.value }"
                :style="configStore.theme === option.value ? { backgroundColor: `hsl(${option.color})`, boxShadow: `0 0 15px hsl(${option.color} / 0.5)` } : {}"
              >
                <component :is="option.icon" class="option-icon" />
              </div>
              <span class="option-label" :class="{ active: configStore.theme === option.value }">{{ option.label }}</span>
            </button>
          </div>
        </section>

        <!-- 背景设置 -->
        <section v-if="!isSketchTheme" class="settings-section">
          <div class="section-header">
            <span class="section-emoji">🌅</span>
            <h3 class="section-title">背景</h3>
          </div>
          <div class="bg-grid">
            <button
              v-for="bg in PRESET_BACKGROUNDS"
              :key="bg.id"
              class="bg-option"
              :class="{ active: configStore.config.background === bg.id }"
              :style="{ background: bg.value, boxShadow: configStore.config.background === bg.id ? '0 0 15px hsl(var(--neon-cyan) / 0.5)' : 'none' }"
              :title="bg.name"
              @click="configStore.setBackground(bg.id)"
            >
              <!-- 选中标记 -->
              <div v-if="configStore.config.background === bg.id" class="bg-check">
                <Check class="bg-check-icon" />
              </div>
            </button>
          </div>
          
          <!-- 服务器背景图片 -->
          <template v-if="serverBackgrounds.length > 0">
            <div class="section-header sub-header">
              <Image class="section-icon green" />
              <h4 class="section-subtitle">服务器图片</h4>
            </div>
            <div class="bg-grid">
              <button
                v-for="bg in serverBackgrounds"
                :key="bg.id"
                class="bg-option bg-image-option"
                :class="{ active: configStore.config.background === bg.id }"
                :style="{ backgroundImage: `url(${bg.value})`, boxShadow: configStore.config.background === bg.id ? '0 0 15px hsl(var(--neon-cyan) / 0.5)' : 'none' }"
                :title="bg.name"
                @click="configStore.setBackground(bg.id)"
              >
                <!-- 选中标记 -->
                <div v-if="configStore.config.background === bg.id" class="bg-check">
                  <Check class="bg-check-icon" />
                </div>
              </button>
            </div>
          </template>
        </section>

        <!-- 显示设置 -->
        <section class="settings-section">
          <div class="section-header">
            <Eye class="section-icon blue" />
            <h3 class="section-title">显示</h3>
          </div>
          <div
            ref="displayToggleRef"
            class="toggle-options"
            @mouseleave="resetDisplayHighlight()"
          >
            <div class="settings-option-highlight" :style="displayHighlightStyle" aria-hidden="true"></div>
            <!-- 显示页头 -->
            <label
              class="toggle-item"
              :class="{ 'is-hot': displayHoverKey === 'showHeader' }"
              data-settings-key="showHeader"
              @mouseenter="enterDisplayOption('showHeader')"
              @click="configStore.updateConfig('showHeader', !configStore.showHeader)"
            >
              <span class="toggle-label">显示页头</span>
              <div 
                class="switch-modern"
                :class="{ active: configStore.showHeader }"
              />
            </label>
            <!-- 隐藏页头时的提示 -->
            <p v-if="!configStore.showHeader" class="toggle-hint">
              关闭后可在页面右上角找到设置入口
            </p>
            
            <!-- 显示描述 -->
            <label
              class="toggle-item"
              :class="{ 'is-hot': displayHoverKey === 'showDescription' }"
              data-settings-key="showDescription"
              @mouseenter="enterDisplayOption('showDescription')"
              @click="configStore.updateConfig('showDescription', !configStore.showDescription)"
            >
              <span class="toggle-label">显示描述</span>
              <div 
                class="switch-modern"
                :class="{ active: configStore.showDescription }"
              />
            </label>
            
            <!-- 显示时间 -->
            <label
              class="toggle-item"
              :class="{ 'is-hot': displayHoverKey === 'showTime' }"
              data-settings-key="showTime"
              @mouseenter="enterDisplayOption('showTime')"
              @click="configStore.updateConfig('showTime', !configStore.showTime)"
            >
              <span class="toggle-label">显示时间</span>
              <div 
                class="switch-modern"
                :class="{ active: configStore.showTime }"
              />
            </label>
          </div>
        </section>

        <!-- 搜索设置 -->
        <section class="settings-section">
          <div class="section-header">
            <Search class="section-icon cyan" />
            <h3 class="section-title">搜索</h3>
          </div>
          
          <!-- 显示搜索栏开关 -->
          <div
            ref="searchToggleRef"
            class="toggle-options"
            @mouseleave="resetSearchHighlight()"
          >
            <div class="settings-option-highlight" :style="searchHighlightStyle" aria-hidden="true"></div>
            <label
              class="toggle-item"
              :class="{ 'is-hot': searchHoverKey === 'showSearch' }"
              data-settings-key="showSearch"
              @mouseenter="enterSearchOption('showSearch')"
              @click="configStore.updateConfig('showSearch', !configStore.showSearch)"
            >
              <span class="toggle-label">显示搜索栏</span>
              <div 
                class="switch-modern"
                :class="{ active: configStore.showSearch }"
              />
            </label>
          </div>
          
          <!-- 搜索引擎选择 -->
          <template v-if="configStore.showSearch">
            <div class="section-header sub-header">
              <Globe class="section-icon purple" />
              <h4 class="section-subtitle">搜索引擎</h4>
            </div>
            <div
              ref="engineOptionsRef"
              class="engine-options"
              @mouseleave="resetEngineHighlight(configStore.searchEngine)"
            >
              <div class="settings-option-highlight" :style="engineHighlightStyle" aria-hidden="true"></div>
              <div class="engine-grid">
                <button
                  v-for="engine in SEARCH_ENGINES"
                  :key="engine.id"
                  class="engine-option-btn"
                  :data-settings-key="engine.id"
                  :class="{ active: configStore.searchEngine === engine.id, 'is-hot': engineHoverKey === engine.id }"
                  @mouseenter="enterEngineOption(engine.id)"
                  @click="configStore.setSearchEngine(engine.id)"
                >
                  <img :src="engine.icon" :alt="engine.name" class="engine-icon-img" />
                  <span class="engine-name">{{ engine.name }}</span>
                  <Check v-if="configStore.searchEngine === engine.id" class="engine-check" />
                </button>
              </div>
              
              <!-- 自定义搜索引擎 -->
              <div class="custom-engine-section">
                <button
                  class="engine-option-btn custom-btn"
                  data-settings-key="custom"
                  :class="{ active: configStore.searchEngine === 'custom', 'is-hot': engineHoverKey === 'custom' }"
                  @mouseenter="enterEngineOption('custom')"
                  @click="configStore.setSearchEngine('custom')"
                >
                  <span class="engine-icon">⚡</span>
                  <span class="engine-name">自定义</span>
                  <Check v-if="configStore.searchEngine === 'custom'" class="engine-check" />
                </button>
                
                <!-- 自定义 URL 输入框 -->
                <div v-if="configStore.searchEngine === 'custom'" class="custom-url-input">
                  <input 
                    v-model="customSearchUrlInput"
                    type="text"
                    class="url-input"
                    placeholder="输入搜索 URL，用 {query} 代替搜索词"
                    @blur="saveCustomSearchUrl"
                    @keyup.enter="saveCustomSearchUrl"
                  />
                  <p class="url-hint">例如: https://www.bing.com/search?q={query}</p>
                </div>
              </div>
            </div>
          </template>
        </section>
      </div>

    </div>
  </Transition>
</template>

<style scoped>
/* 遮罩层 */
.settings-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.15);
}

.overlay-enter { transition: opacity var(--panel-motion-duration) var(--panel-motion-ease); }
.overlay-enter-from { opacity: 0; }
.overlay-enter-to { opacity: 1; }
.overlay-leave { transition: opacity var(--panel-motion-duration) var(--panel-motion-ease); }
.overlay-leave-from { opacity: 1; }
.overlay-leave-to { opacity: 0; }

/* 设置面板 */
.settings-panel {
  position: fixed;
  top: 5.75rem;
  right: 1rem;
  bottom: auto;
  z-index: 200;
  height: auto;
  max-height: calc(100vh - 6.75rem);
  width: 360px;
  max-width: calc(100vw - 2rem);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--card-radius);
  transform-origin: top right;
  will-change: transform, opacity;
}

.cyber-panel {
  background: hsl(var(--bg-elevated));
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturation));
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturation));
}

.panel-enter,
.panel-leave {
  transition:
    transform var(--panel-motion-duration) var(--panel-motion-ease),
    opacity var(--panel-motion-duration) var(--panel-motion-ease);
}
.panel-enter-from { transform: translateY(-8px) scale(0.88); opacity: 0; }
.panel-enter-to { transform: translateY(0) scale(1); opacity: 1; }
.panel-leave-from { transform: translateY(0) scale(1); opacity: 1; }
.panel-leave-to { transform: translateY(-8px) scale(0.88); opacity: 0; }

/* 霓虹边框效果 */
.panel-border-glow {
  position: absolute;
  inset: 0;
  left: 0;
  width: 1px;
  background: linear-gradient(to bottom, transparent, hsl(var(--neon-cyan) / 0.5), transparent);
}

.panel-border-blur {
  position: absolute;
  inset: 0;
  left: 0;
  width: 2px;
  filter: blur(4px);
  background: linear-gradient(to bottom, transparent, hsl(var(--neon-cyan) / 0.8), transparent);
}

/* 顶部渐进模糊（澎湃风格）：三层不同半径的模糊由强到弱叠加，向下渐隐 */
.panel-top-blur {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 112px;
  z-index: 3;
  pointer-events: none;
  overflow: hidden;
  border-radius: var(--card-radius) var(--card-radius) 0 0;
}

.panel-blur-layer {
  position: absolute;
  inset: 0;
}

.panel-blur-1 {
  backdrop-filter: blur(3px) saturate(120%);
  -webkit-backdrop-filter: blur(3px) saturate(120%);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0.88) 45%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0.88) 45%, transparent 100%);
}

.panel-blur-2 {
  backdrop-filter: blur(9px) saturate(130%);
  -webkit-backdrop-filter: blur(9px) saturate(130%);
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.52) 42%, transparent 86%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.52) 42%, transparent 86%);
}

.panel-blur-3 {
  backdrop-filter: blur(20px) saturate(145%);
  -webkit-backdrop-filter: blur(20px) saturate(145%);
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.26) 38%, transparent 68%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.26) 38%, transparent 68%);
}

/* 头部：开源地址与关闭按钮，做成玻璃胶囊并悬浮在渐进模糊层上方 */
.panel-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 5;
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: none;
  pointer-events: none;
}

.panel-header > * {
  pointer-events: auto;
}

.panel-header-link,
.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  height: 2.25rem;
  padding: 0;
  border-radius: 999px;
  border: 1px solid hsl(var(--soft-glass-border)) !important;
  background: color-mix(in srgb, hsl(var(--soft-glass-bg)) 18%, transparent) !important;
  box-shadow: var(--soft-glass-shadow) !important;
  color: hsl(var(--text-primary)) !important;
  cursor: pointer;
  text-decoration: none;
  transition:
    transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 300ms ease,
    border-color 300ms ease,
    background 300ms ease,
    color 300ms ease !important;
}

.panel-header-link {
  padding: 0 0.9rem;
  font-size: 0.8125rem;
  font-weight: 600;
}

.close-btn {
  width: 2.25rem;
}

.panel-header-link:hover,
.close-btn:hover {
  transform: translateY(-4px) scale(1.01) !important;
  border-color: hsl(var(--soft-glass-border-hover)) !important;
  background:
    radial-gradient(120% 120% at 0% 0%, hsl(var(--soft-glass-highlight)) 0%, transparent 58%),
    color-mix(in srgb, hsl(var(--soft-glass-bg-hover)) 38%, transparent) !important;
  box-shadow: var(--soft-glass-shadow-hover) !important;
  color: hsl(var(--text-primary)) !important;
}

.close-btn:hover .close-icon {
  transform: none;
}

.close-icon {
  width: 1.1rem;
  height: 1.1rem;
}

.header-link-icon {
  width: 0.95rem;
  height: 0.95rem;
  flex-shrink: 0;
}

/* 开源地址是链接，不显示全局 a 的下划线伪元素 */
.panel-header-link::after {
  content: none !important;
  display: none !important;
}

/* 内容区 */
.panel-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 7rem 1.25rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* 设置区块 */
.settings-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: hsl(var(--text-secondary));
}

.section-icon {
  width: 1rem;
  height: 1rem;
}

.section-icon.blue { color: hsl(var(--neon-blue)); }
.section-icon.green { color: hsl(var(--success)); }

.section-emoji {
  color: hsl(var(--neon-purple));
}

.section-title {
  font-size: 0.875rem;
  font-weight: 500;
}

.sub-header {
  margin-top: 0.5rem;
}

.section-subtitle {
  font-size: 0.8125rem;
  font-weight: 500;
  color: hsl(var(--text-muted));
}

/* 主题网格 */
.theme-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.theme-option {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  border: 1px solid hsl(var(--glass-border));
  background: hsl(var(--glass-bg));
  overflow: hidden;
  transition: all 200ms;
}

.theme-option:hover {
  background: hsl(var(--glass-bg-hover));
  border-color: hsl(var(--neon-cyan) / 0.3);
}

.theme-option.active {
  border-color: hsl(var(--neon-cyan) / 0.5);
  background: hsl(var(--neon-cyan) / 0.1);
}

.option-check {
  position: absolute;
  top: 0.375rem;
  right: 0.375rem;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.check-icon {
  width: 0.625rem;
  height: 0.625rem;
  color: white;
}

.option-icon-box {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 200ms;
  background: hsl(var(--glass-bg));
  color: hsl(var(--text-muted));
}

.option-icon-box.active {
  color: white;
}

.theme-option:hover .option-icon-box {
  transform: scale(1.1);
}

.option-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.option-label {
  font-size: 0.75rem;
  color: hsl(var(--text-muted));
}

.option-label.active {
  color: hsl(var(--text-primary));
}

/* 背景网格 */
.bg-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
}

.bg-option {
  position: relative;
  aspect-ratio: 1;
  border-radius: 0.75rem;
  overflow: hidden;
  transition: all 200ms;
  border: 2px solid transparent;
  opacity: 0.7;
}

.bg-option:hover {
  transform: scale(1.05);
  opacity: 1;
}

.bg-option.active {
  border-color: hsl(var(--neon-cyan));
  transform: scale(1.05);
  opacity: 1;
}

.bg-image-option {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.bg-check {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
}

.bg-check-icon {
  width: 1rem;
  height: 1rem;
  color: white;
  filter: drop-shadow(0 2px 4px rgb(0 0 0 / 0.2));
}

/* 开关选项 */
.toggle-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.toggle-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: hsl(var(--glass-bg));
  border: 1px solid hsl(var(--glass-border));
  cursor: pointer;
  transition: background 200ms;
}

.toggle-item:hover {
  background: hsl(var(--glass-bg-hover));
}

.toggle-label {
  font-size: 0.875rem;
  color: hsl(var(--text-secondary));
}

.toggle-hint {
  margin: 0;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  color: hsl(var(--neon-cyan));
  background: hsl(var(--neon-cyan) / 0.1);
  border-radius: 0.5rem;
  border-left: 2px solid hsl(var(--neon-cyan) / 0.5);
}

/* 搜索引擎网格 */
.engine-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}

.engine-option-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  border-radius: 0.625rem;
  border: 1px solid hsl(var(--glass-border));
  background: hsl(var(--glass-bg));
  cursor: pointer;
  transition: all 200ms;
}

.engine-option-btn:hover {
  background: hsl(var(--glass-bg-hover));
  border-color: hsl(var(--neon-cyan) / 0.3);
}

.engine-option-btn.active {
  border-color: hsl(var(--neon-cyan) / 0.5);
  background: hsl(var(--neon-cyan) / 0.1);
}

.engine-icon-img {
  width: 1rem;
  height: 1rem;
  object-fit: contain;
  flex-shrink: 0;
}

.engine-name {
  flex: 1;
  font-size: 0.75rem;
  color: hsl(var(--text-secondary));
  text-align: left;
}

.engine-option-btn.active .engine-name {
  color: hsl(var(--neon-cyan));
}

.engine-check {
  width: 0.75rem;
  height: 0.75rem;
  color: hsl(var(--neon-cyan));
}

/* 自定义搜索引擎 */
.custom-engine-section {
  margin-top: 0.75rem;
}

.custom-btn {
  width: 100%;
}

.custom-url-input {
  margin-top: 0.625rem;
}

.url-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border-radius: 0.625rem;
  border: 1px solid hsl(var(--glass-border));
  background: hsl(var(--glass-bg));
  color: hsl(var(--text-primary));
  font-size: 0.8125rem;
  outline: none;
  transition: all 200ms;
}

.url-input:focus {
  border-color: hsl(var(--neon-cyan) / 0.5);
  box-shadow: 0 0 10px hsl(var(--neon-cyan) / 0.1);
}

.url-input::placeholder {
  color: hsl(var(--text-muted));
}

.url-hint {
  margin-top: 0.375rem;
  font-size: 0.6875rem;
  color: hsl(var(--text-muted));
}

/* 图标颜色 */
.section-icon.cyan { color: hsl(var(--neon-cyan)); }
.section-icon.purple { color: hsl(var(--neon-purple)); }

/* 底部 */
.panel-footer {
  flex-shrink: 0;
  padding: 1.25rem;
  border-top: 1px solid hsl(var(--neon-cyan) / 0.2);
}

.reset-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: hsl(var(--error) / 0.1);
  border: 1px solid hsl(var(--error) / 0.3);
  color: hsl(var(--error));
  box-shadow: 0 0 10px hsl(var(--error) / 0.1);
  transition: all 200ms;
}

.reset-btn:hover {
  background: hsl(var(--error) / 0.2);
  border-color: hsl(var(--error) / 0.5);
}

.reset-icon {
  width: 1rem;
  height: 1rem;
  transition: transform 500ms;
}

.reset-btn:hover .reset-icon {
  transform: rotate(-180deg);
}

/* 开源地址链接 */
.github-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
  padding: 0.5rem;
  border-radius: 0.5rem;
  font-size: 0.8125rem;
  color: hsl(var(--text-muted));
  text-decoration: none;
  transition: all 200ms;
}

.github-link:hover {
  color: hsl(var(--text-primary));
  background: hsl(var(--glass-bg-hover));
}

.github-icon {
  width: 1rem;
  height: 1rem;
}

/* ============================================
   设置选项卡片：圆角对齐主界面卡片，悬停高亮与“全部”二级面板一致
   ============================================ */
.theme-grid,
.bg-grid,
.toggle-options,
.engine-options {
  position: relative;
  isolation: isolate;
}

.theme-option,
.bg-option,
.toggle-item,
.engine-option-btn {
  position: relative;
  z-index: 1;
}

.theme-option,
.bg-option,
.toggle-item,
.engine-option-btn,
.reset-btn,
.toggle-hint,
.url-input,
.github-link {
  border-radius: var(--card-radius) !important;
}

/* 悬浮在选项上方的跟随高亮框：与“全部”下拉同一套 220ms 缓动 */
.settings-option-highlight {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  box-sizing: border-box;
  pointer-events: none;
  border-radius: var(--card-radius);
  border: 1.5px solid rgba(6, 182, 212, 0.5);
  background: rgba(6, 182, 212, 0.08);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 0 0 1px rgba(6, 182, 212, 0.10),
    0 4px 16px -6px rgba(6, 182, 212, 0.45);
  opacity: 0;
  transition:
    transform 220ms cubic-bezier(0.22, 0.8, 0.28, 1),
    width 220ms cubic-bezier(0.22, 0.8, 0.28, 1),
    height 220ms cubic-bezier(0.22, 0.8, 0.28, 1),
    opacity 140ms ease;
  will-change: transform, width, height;
}

/* 选项自身不抬起；选中状态由勾选标记/图标颜色表示，高亮统一交给移动框 */
.theme-option,
.theme-option:hover,
.theme-option.active,
.engine-option-btn,
.engine-option-btn:hover,
.engine-option-btn.active {
  background: hsl(var(--glass-bg)) !important;
  border-color: hsl(var(--glass-border)) !important;
  transform: none !important;
  box-shadow: none !important;
}

.theme-option:hover .option-icon-box {
  transform: none;
}

.toggle-item,
.toggle-item:hover {
  background: hsl(var(--glass-bg)) !important;
  transform: none !important;
  box-shadow: none !important;
}
</style>
