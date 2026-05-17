# Consulta CNPJ

Frontend moderno, responsivo e estático para consulta de dados cadastrais de empresas por CNPJ usando a API pública do CNPJ.ws.

O projeto foi construído com **HTML, CSS e JavaScript puro**, sem dependências obrigatórias, podendo ser hospedado facilmente no **GitHub Pages**, **Cloudflare Pages**, Netlify, Vercel ou qualquer servidor estático.

---

## Visão geral

A aplicação permite consultar um CNPJ e visualizar os principais dados cadastrais da empresa em uma interface limpa, objetiva e com histórico local.

O foco do projeto é oferecer uma tela simples para uso interno, com consulta rápida, tratamento de erros e reaproveitamento de resultados já consultados para evitar requisições repetidas à API pública.

---

## Funcionalidades

- Consulta de empresas por CNPJ.
- Máscara automática no campo de CNPJ.
- Validação real de CNPJ antes da requisição.
- Botão **Consultar**.
- Botão **Colar e consultar**, que tenta pegar o CNPJ diretamente da área de transferência e já executar a busca.
- Histórico local usando `localStorage`.
- Reaproveitamento automático de consultas salvas no histórico.
- Filtro do histórico por nome ou CNPJ.
- Botão separado para limpar apenas o filtro do histórico.
- Botão separado para apagar todo o histórico local.
- Loading com skeleton visual.
- Tratamento de erros para CNPJ inválido, não encontrado, limite de requisições e falhas de rede.
- Tema claro e escuro.
- Card de resultado com dados principais da empresa.
- Botão para copiar resumo da consulta.
- Rodapé fixo com crédito de desenvolvimento.
- Layout responsivo para desktop, tablet e celular.

---

## Dados exibidos

Quando disponíveis na API, a aplicação exibe:

- Razão social.
- Nome fantasia.
- CNPJ.
- Situação cadastral.
- CNAE principal.
- Telefone.
- E-mail.
- Endereço.
- Município e UF.
- Inscrições estaduais.

---

## Estrutura do projeto

```txt
consultar_cnpj/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── styles.css
└── js/
    └── script.js
```

---

## Tecnologias utilizadas

- HTML5.
- CSS3.
- JavaScript puro.
- LocalStorage.
- Fetch API.
- API pública CNPJ.ws.

---

## API utilizada

Endpoint público utilizado:

```txt
GET https://publica.cnpj.ws/cnpj/{cnpj}
```

O CNPJ deve ser enviado apenas com números.

Exemplo:

```txt
https://publica.cnpj.ws/cnpj/27865757000102
```

---

## Observações sobre limite de requisições

A API pública pode ter limite de uso. Por isso, a aplicação usa cache local inteligente:

1. O usuário consulta um CNPJ.
2. Se a consulta for bem-sucedida, o resultado é salvo no `localStorage` do navegador.
3. Se o mesmo CNPJ for consultado novamente, a aplicação carrega primeiro do histórico local.
4. Isso evita chamadas repetidas à API e reduz o risco de atingir limite de requisições.

O histórico é salvo apenas no navegador do usuário. Não há banco de dados externo nesta versão.

---

## Como executar localmente

Como o projeto é estático, basta abrir o arquivo `index.html` no navegador.

Recomendado: usar um servidor local simples para evitar restrições de navegador.

### Opção com Python

```bash
python -m http.server 8000
```

Depois acesse:

```txt
http://localhost:8000
```

### Opção com VS Code

Também é possível usar a extensão **Live Server**.

---

## Como usar

1. Digite um CNPJ válido no campo principal.
2. Clique em **Consultar**.
3. Aguarde o carregamento.
4. Veja o resultado no card de dados cadastrais.
5. Para repetir uma consulta, clique no item salvo no histórico local.
6. Para filtrar o histórico, digite parte do nome ou CNPJ no campo de filtro.
7. Para colar e consultar rapidamente, copie um CNPJ com `Ctrl+C` e clique em **Colar e consultar**.

---

## Limitações conhecidas

- A busca pública é feita por CNPJ, não por razão social ou nome fantasia.
- Busca real por nome geralmente exige API comercial ou backend próprio com base de dados indexada.
- O botão **Colar e consultar** depende da permissão do navegador para acessar a área de transferência.
- Em alguns ambientes, principalmente páginas abertas diretamente via `file://`, o navegador pode bloquear leitura automática do clipboard.
- A API pública pode aplicar limite de requisições ou ficar temporariamente indisponível.

---

## Recomendações futuras

Sugestões de evolução:

- Criar backend intermediário para proteger a aplicação e controlar requisições.
- Adicionar busca por razão social com API comercial.
- Exportar resultado em PDF.
- Exportar histórico em CSV ou Excel.
- Adicionar favoritos.
- Adicionar modo multi-consulta por lista de CNPJs.
- Criar página de detalhes completa da empresa.
- Adicionar testes automatizados.
- Criar workflow de deploy automático no GitHub Pages.

---

## Deploy no GitHub Pages

Após subir o projeto para o GitHub:

1. Acesse o repositório.
2. Vá em **Settings**.
3. Clique em **Pages**.
4. Em **Build and deployment**, escolha:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. Salve.

Após alguns instantes, o GitHub Pages disponibilizará o link público.

---

## Fluxo Git recomendado

Este projeto usa o seguinte fluxo:

- `dev`: branch de desenvolvimento.
- `main`: branch estável/publicável.

Fluxo recomendado:

1. Criar ou atualizar `dev`.
2. Fazer commit das alterações na `dev`.
3. Enviar `dev` para o GitHub.
4. Mesclar `dev` na `main`.
5. Enviar `main` para o GitHub.
6. Criar tag de versão.

---

## Autor

Desenvolvido por **Hagliberto Alves de Oliveira**.

---

## Licença

Projeto criado para fins educacionais, internos e demonstrativos.

Caso seja usado em produção, revise limites da API, disponibilidade do serviço, tratamento de dados e regras de uso da fonte consultada.
