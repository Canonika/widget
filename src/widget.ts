import { fetchAutocomplete, type AutocompleteResult } from './api.js'
import { injectStyles } from './styles.js'

export interface WidgetOptions {
  apiKey: string
  target: string | HTMLElement
  domain?: 'companies' | 'addresses' | 'products'
  placeholder?: string
  theme?: 'light' | 'dark'
  limit?: number
  baseUrl?: string
  autofill?: boolean
  showBranding?: boolean
  onSelect?: (item: AutocompleteResult) => void
}

export class Widget {
  private container!: HTMLElement
  private input!: HTMLInputElement
  private dropdown!: HTMLElement
  private options: Required<Omit<WidgetOptions, 'target' | 'onSelect'>> & { onSelect?: (item: AutocompleteResult) => void }
  private results: AutocompleteResult[] = []
  private activeIndex = -1
  private debounceTimer: ReturnType<typeof setTimeout> | null = null

  constructor(opts: WidgetOptions) {
    this.options = {
      apiKey: opts.apiKey,
      domain: opts.domain ?? 'companies',
      placeholder: opts.placeholder ?? this.getDefaultPlaceholder(opts.domain ?? 'companies'),
      theme: opts.theme ?? 'light',
      limit: opts.limit ?? 5,
      baseUrl: opts.baseUrl ?? 'https://api.canonika.com.br',
      autofill: opts.autofill ?? true,
      showBranding: opts.showBranding ?? true,
      onSelect: opts.onSelect,
    }

    const target = typeof opts.target === 'string' ? document.querySelector(opts.target) : opts.target
    if (!target) throw new Error(`Canonika Widget: target "${opts.target}" not found`)

    this.render(target as HTMLElement)
    this.bindEvents()
  }

  private getDefaultPlaceholder(domain: string): string {
    const map: Record<string, string> = {
      companies: 'Digite CNPJ ou nome da empresa...',
      addresses: 'Digite CEP ou endereco...',
      products: 'Digite o nome do produto ou NCM...',
    }
    return map[domain] ?? 'Buscar...'
  }

  private render(target: HTMLElement): void {
    injectStyles(this.options.theme)

    this.container = document.createElement('div')
    this.container.className = 'cnk-widget'

    this.input = document.createElement('input')
    this.input.type = 'text'
    this.input.className = 'cnk-input'
    this.input.placeholder = this.options.placeholder
    this.input.autocomplete = 'off'

    this.dropdown = document.createElement('div')
    this.dropdown.className = 'cnk-dropdown'

    this.container.appendChild(this.input)
    this.container.appendChild(this.dropdown)

    if (target.tagName === 'INPUT') {
      target.parentNode?.insertBefore(this.container, target)
      target.style.display = 'none'
    } else {
      target.appendChild(this.container)
    }
  }

  private bindEvents(): void {
    this.input.addEventListener('input', () => {
      if (this.debounceTimer) clearTimeout(this.debounceTimer)
      this.debounceTimer = setTimeout(() => this.search(), 300)
    })

    this.input.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          this.navigate(1)
          break
        case 'ArrowUp':
          e.preventDefault()
          this.navigate(-1)
          break
        case 'Enter':
          e.preventDefault()
          if (this.activeIndex >= 0) this.select(this.activeIndex)
          break
        case 'Escape':
          this.close()
          break
      }
    })

    document.addEventListener('click', (e) => {
      if (!this.container.contains(e.target as Node)) this.close()
    })
  }

  private async search(): Promise<void> {
    const query = this.input.value.trim()
    if (query.length < 2) { this.close(); return }

    this.dropdown.innerHTML = '<div class="cnk-loading">Buscando...</div>'
    this.open()

    try {
      this.results = await fetchAutocomplete(
        this.options.apiKey, this.options.domain, query, this.options.limit, this.options.baseUrl,
      )
      this.activeIndex = -1
      this.renderResults()
    } catch {
      this.dropdown.innerHTML = '<div class="cnk-loading">Erro na busca</div>'
    }
  }

  private renderResults(): void {
    if (this.results.length === 0) {
      this.dropdown.innerHTML = '<div class="cnk-loading">Nenhum resultado</div>'
      return
    }

    const html = this.results.map((item, i) => this.renderItem(item, i)).join('')
    const footer = this.options.showBranding
      ? '<div class="cnk-footer">Powered by <a href="https://canonika.com.br" target="_blank">Canonika</a></div>'
      : ''

    this.dropdown.innerHTML = html + footer

    this.dropdown.querySelectorAll('.cnk-item').forEach((el, i) => {
      el.addEventListener('click', () => this.select(i))
      el.addEventListener('mouseenter', () => this.setActive(i))
    })
  }

  private renderItem(item: AutocompleteResult, index: number): string {
    const active = index === this.activeIndex ? ' cnk-active' : ''

    if (this.options.domain === 'companies') {
      const badge = item.situacao_cadastral === 'ATIVA'
        ? '<span class="cnk-badge cnk-badge-ativa">Ativa</span>'
        : `<span class="cnk-badge cnk-badge-inativa">${item.situacao_cadastral ?? ''}</span>`
      return `<div class="cnk-item${active}" data-index="${index}">
        <p class="cnk-item-title">${item.razao_social ?? item.nome_fantasia ?? ''}${badge}</p>
        <p class="cnk-item-sub">${this.formatCnpj(item.cnpj ?? '')} &middot; ${item.municipio ?? ''}/${item.uf ?? ''}</p>
      </div>`
    }

    if (this.options.domain === 'addresses') {
      return `<div class="cnk-item${active}" data-index="${index}">
        <p class="cnk-item-title">${item.logradouro ?? ''}</p>
        <p class="cnk-item-sub">${this.formatCep(item.cep ?? '')} &middot; ${item.bairro ?? ''}, ${item.municipio ?? ''}/${item.uf ?? ''}</p>
      </div>`
    }

    return `<div class="cnk-item${active}" data-index="${index}">
      <p class="cnk-item-title">${item.ncm ?? ''}</p>
      <p class="cnk-item-sub">${item.descricao ?? ''}</p>
    </div>`
  }

  private formatCnpj(cnpj: string): string {
    const c = cnpj.replace(/\D/g, '')
    if (c.length !== 14) return cnpj
    return `${c.slice(0,2)}.${c.slice(2,5)}.${c.slice(5,8)}/${c.slice(8,12)}-${c.slice(12)}`
  }

  private formatCep(cep: string): string {
    const c = cep.replace(/\D/g, '')
    if (c.length !== 8) return cep
    return `${c.slice(0,5)}-${c.slice(5)}`
  }

  private select(index: number): void {
    const item = this.results[index]
    if (!item) return

    this.input.value = item.razao_social ?? item.logradouro ?? item.descricao ?? ''
    this.close()

    if (this.options.autofill) this.autofillForm(item)
    this.options.onSelect?.(item)
  }

  private autofillForm(item: AutocompleteResult): void {
    const form = this.container.closest('form')
    if (!form) return

    const fieldMap: Record<string, string[]> = {
      cnpj: ['cnpj', 'CNPJ'],
      razao_social: ['razao_social', 'razaoSocial', 'company', 'empresa'],
      nome_fantasia: ['nome_fantasia', 'nomeFantasia', 'tradeName'],
      cep: ['cep', 'CEP', 'zipcode', 'zip'],
      logradouro: ['logradouro', 'street', 'endereco', 'address'],
      bairro: ['bairro', 'neighborhood', 'district'],
      municipio: ['municipio', 'city', 'cidade'],
      uf: ['uf', 'state', 'estado'],
    }

    for (const [key, names] of Object.entries(fieldMap)) {
      const value = item[key]
      if (!value) continue
      for (const name of names) {
        const field = form.querySelector<HTMLInputElement>(`[name="${name}"], [data-field="${name}"]`)
        if (field) { field.value = String(value); field.dispatchEvent(new Event('input', { bubbles: true })); break }
      }
    }
  }

  private navigate(direction: number): void {
    const newIndex = this.activeIndex + direction
    if (newIndex < 0 || newIndex >= this.results.length) return
    this.setActive(newIndex)
  }

  private setActive(index: number): void {
    this.activeIndex = index
    this.dropdown.querySelectorAll('.cnk-item').forEach((el, i) => {
      el.classList.toggle('cnk-active', i === index)
    })
  }

  private open(): void { this.dropdown.classList.add('cnk-open') }
  private close(): void { this.dropdown.classList.remove('cnk-open'); this.activeIndex = -1 }
  private isOpen(): boolean { return this.dropdown.classList.contains('cnk-open') }

  destroy(): void {
    if (this.debounceTimer) clearTimeout(this.debounceTimer)
    this.container.remove()
  }
}

// Auto-init from script tags
function autoInit(): void {
  document.querySelectorAll<HTMLScriptElement>('script[data-canonika-key], script[data-key]').forEach((script) => {
    const apiKey = script.dataset.canonikaKey ?? script.dataset.key
    const target = script.dataset.target
    if (!apiKey || !target) return

    new Widget({
      apiKey,
      target,
      domain: (script.dataset.domain as WidgetOptions['domain']) ?? 'companies',
      theme: (script.dataset.theme as 'light' | 'dark') ?? 'light',
      placeholder: script.dataset.placeholder,
      autofill: script.dataset.autofill !== 'false',
      showBranding: script.dataset.branding !== 'false',
    })
  })
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit)
  } else {
    autoInit()
  }
}

export { Widget as init }
export default Widget
