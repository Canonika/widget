# @canonika/widget

> Widget drop-in para autocomplete de CNPJ, CEP e NCM. Uma tag, pronto.

[![npm](https://img.shields.io/npm/v/@canonika/widget.svg)](https://www.npmjs.com/package/@canonika/widget)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

Zero dependencias. Funciona em qualquer site. WordPress, VTEX, Shopify, landing pages, sistemas legados.

## Instalacao

### Via CDN (recomendado)

```html
<script src="https://cdn.canonika.com.br/widget.min.js"
        data-key="cnk_seu_token"
        data-target="#cnpj-field">
</script>
```

### Via npm

```bash
npm install @canonika/widget
```

## Uso

### Auto-init (uma linha de HTML)

```html
<div id="empresa"></div>

<script src="https://cdn.canonika.com.br/widget.min.js"
        data-key="cnk_seu_token"
        data-target="#empresa"
        data-domain="companies"
        data-theme="light">
</script>
```

### Init manual (JavaScript)

```javascript
import Widget from '@canonika/widget'

const widget = new Widget({
  apiKey: 'cnk_seu_token',
  target: '#empresa',
  domain: 'companies',
  theme: 'light',
  onSelect: (item) => {
    console.log(item.cnpj, item.razao_social)
  },
})
```

## Dominios

| Dominio | data-domain | O que busca |
|---|---|---|
| Empresas | `companies` (default) | CNPJ, razao social, nome fantasia |
| Enderecos | `addresses` | CEP, logradouro, bairro, cidade |
| Produtos | `products` | NCM, descricao fiscal |

## Opcoes

| Atributo | JS prop | Default | Descricao |
|---|---|---|---|
| `data-key` | `apiKey` | - | API key (obrigatorio) |
| `data-target` | `target` | - | Seletor CSS ou elemento (obrigatorio) |
| `data-domain` | `domain` | `companies` | Dominio de dados |
| `data-theme` | `theme` | `light` | `light` ou `dark` |
| `data-placeholder` | `placeholder` | auto | Texto do placeholder |
| `data-autofill` | `autofill` | `true` | Preenche campos do form automaticamente |
| `data-branding` | `showBranding` | `true` | Mostra "Powered by Canonika" |
| - | `onSelect` | - | Callback ao selecionar item |
| - | `limit` | `5` | Max resultados |

## Autofill

Quando `autofill=true`, o widget preenche automaticamente campos do mesmo formulario:

```html
<form>
  <div id="empresa-widget"></div>
  <input name="cnpj" />        <!-- preenchido automaticamente -->
  <input name="razao_social" /> <!-- preenchido automaticamente -->
  <input name="cep" />          <!-- preenchido automaticamente -->
  <input name="municipio" />    <!-- preenchido automaticamente -->
  <input name="uf" />           <!-- preenchido automaticamente -->
</form>
```

## Outros pacotes

- [@canonika/js](https://github.com/canonika/js) — SDK JavaScript/TypeScript
- [@canonika/react](https://github.com/canonika/react) — Componentes React
- [@canonika/vue](https://github.com/canonika/vue) — Componentes Vue

## Licenca

[MIT](./LICENSE)
