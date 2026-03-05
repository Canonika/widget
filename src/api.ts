const DEFAULT_BASE_URL = 'https://api.canonika.com.br'

export interface AutocompleteResult {
  cnpj?: string
  cep?: string
  ncm?: string
  razao_social?: string
  nome_fantasia?: string
  situacao_cadastral?: string
  logradouro?: string
  bairro?: string
  municipio?: string
  uf?: string
  descricao?: string
  [key: string]: unknown
}

export async function fetchAutocomplete(
  apiKey: string,
  domain: string,
  query: string,
  limit: number,
  baseUrl = DEFAULT_BASE_URL,
): Promise<AutocompleteResult[]> {
  const url = `${baseUrl}/v1/${domain}/autocomplete?q=${encodeURIComponent(query)}&limit=${limit}`

  const response = await fetch(url, {
    headers: {
      'X-API-Key': apiKey,
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Canonika API error: ${response.status}`)
  }

  return response.json()
}
