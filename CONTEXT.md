# Fintrack

O Fintrack é uma aplicação web de gestão financeira pessoal. A interface reúne despesas mensais, fixas e planejadas, recebimentos, destinatários e relatórios. Este repositório contém o frontend Next.js e as ações de servidor que integram a interface a uma API financeira externa. A API é responsável pela autenticação e pela persistência dos dados.

## Funcionalidades e rotas

| Rota | Funcionalidade |
| --- | --- |
| `/login` | Autenticação de usuário. |
| `/` | Dashboard com despesas, recebimentos, saldo e gráficos por período ou destinatário. |
| `/expenses/monthly` | Cadastro, edição, duplicação, exclusão, importação e pagamento em lote de despesas mensais. |
| `/expenses/fixed` | Gestão de despesas recorrentes. |
| `/expenses/planned` | Gestão de despesas planejadas. |
| `/incomes` | Gestão e importação de recebimentos. |
| `/recipients` | Gestão de destinatários associados a despesas. |
| `/banks` | Cadastro, edição e exclusão de bancos, com busca na BrasilAPI e cadastro manual. |
| `/backup` | Exporta CSV e permite revisar e restaurar os dados financeiros da conta. |
| `/invoices` | Cadastro e gestão das faturas abertas por banco. |
| `/invoices/pending` | Pagamento de faturas fechadas e histórico de pagamentos. |
| `/reports` | Download de relatórios em PDF de despesas, recebimentos e resumo, com datas conforme a modalidade. |

A interface oferece temas claro, escuro e do sistema. Valores monetários são exibidos em reais e datas são formatadas em português do Brasil nos fluxos financeiros. Os modelos de planilha para importação ficam em [public/sheets](public/sheets).

## Tecnologias

| Camada | Ferramentas |
| --- | --- |
| Aplicação | Next.js 16.5.1 com App Router, Turbopack, React 19.3.1 e TypeScript 6.0 em modo estrito. |
| Interface | Tailwind CSS 4 com PostCSS, componentes shadcn/ui com Radix UI e Base UI, ícones Lucide, `next-themes` e notificações Sonner. |
| Dados e tabelas | TanStack Query 5 para buscas e mutações, TanStack Table 9 para tabelas e Recharts 3 para gráficos. |
| Formulários | React Hook Form, Zod 4, DayPicker 10, date-fns e máscara monetária. |
| Ferramentas | Bun e pnpm com lockfiles versionados. Biome 2 para lint e formatação. O manifesto também declara ESLint 9 e a configuração do Next.js. |

O [package.json](package.json) registra as versões e os intervalos declarados. [bun.lock](bun.lock) e [pnpm-lock.yaml](pnpm-lock.yaml) registram as versões resolvidas por cada gerenciador.

## Estrutura e fluxo de dados

| Diretório | Responsabilidade |
| --- | --- |
| `app/` | Rotas, layouts, metadados e estilos globais. O grupo `(protected)` reúne as páginas internas e aplica o layout com barra lateral e verificação de sessão. |
| `actions/` | Ações de servidor por domínio para autenticação, consultas, mutações, importações e relatórios. As ações de despesas planejadas ficam no diretório `planneed-expenses`, com essa grafia no código. |
| `components/` | Layouts e componentes de interface. `ui/` reúne componentes reutilizáveis. `tables/`, `dialogs/`, `charts/` e `forms/` concentram os fluxos de cada área. |
| `interfaces/` | Tipos de domínio para usuários, despesas, recebimentos e destinatários. |
| `hooks/`, `lib/` e `utils/` | Hooks, configuração auxiliar, utilitários de apresentação e integração com a API. |
| `public/` | Imagens e modelos de planilha distribuídos pela aplicação. |

Os componentes interativos consultam e alteram dados com TanStack Query. As ações com `"use server"` usam o [apiFetcher](utils/api.ts) para enviar apenas o cookie de sessão ao backend, sem armazenar as respostas autenticadas em cache. A ação de login grava o cookie `token` por duas horas com `HttpOnly`, `SameSite=Lax` e `Secure` em produção. O layout e as páginas internas consultam a sessão no servidor. Durante o uso, uma sessão inválida redireciona para `/login` e uma falha temporária de verificação preserva a sessão. O logout solicita a revogação ao backend, remove o cookie local e limpa os dados armazenados no cliente.

Despesas mensais podem ser vinculadas a um banco ao cadastrar, editar ou duplicar. A exclusão de um banco desvincula as despesas associadas.

Uma fatura reserva uma parcela de cada despesa selecionada do banco. O fechamento permite abrir a fatura do próximo mês sem marcar parcelas como pagas. No pagamento, o usuário pode adiantar parcelas livres de cada despesa. A lista de pagamento avulso exclui despesas reservadas.

A restauração de backup substitui os dados financeiros da conta atual após mostrar uma prévia das quantidades e pedir confirmação. O limite do arquivo é de 4 MB. Use o CSV original exportado pelo Fintrack para restaurar.

O dashboard compartilha uma consulta de resumo entre cards e gráficos. Os gráficos de despesas e recebimentos usam séries diárias do mês corrente. O provider do TanStack Query mantém o cache da sessão e das consultas financeiras, e mutações financeiras invalidam as listagens afetadas e o resumo.

Na listagem de despesas mensais, a URL mantém a página, o tamanho da página e o período. A busca por texto usa debounce. Esses parâmetros compõem a chave de consulta. A coluna opcional `bank` nas despesas recebe o nome ou apelido cadastrado em Meus bancos. Importações enviam arquivos Excel como `FormData` à API. Os relatórios retornam o PDF e o nome do arquivo para download.

## Práticas adotadas

- **Responsabilidades bem definidas.** As páginas montam a interface, os componentes controlam a interação e as ações de servidor centralizam a comunicação HTTP.
- **Tipagem e validação.** O TypeScript estrito e os tipos em `interfaces/` descrevem os dados do domínio. Schemas Zod ligados ao React Hook Form validam campos e apresentam mensagens ao usuário.
- **Estado de dados e feedback.** As chaves do TanStack Query identificam consultas e seus filtros. Mutações como o cadastro de despesas invalidam consultas relacionadas para atualizar a tela. Skeletons e notificações informam carregamento, sucesso e erro nos fluxos que os utilizam.
- **Reuso e consistência visual.** Botões, diálogos, campos, tabelas e calendários compartilham componentes de `components/ui/`. O tema usa variáveis CSS e as classes de layout se adaptam a diferentes larguras.
- **Instalações reproduzíveis.** Os dois lockfiles ficam no controle de versão. Ao alterar dependências, o manifesto e ambos os lockfiles devem refletir a atualização.

## Testes

Toda alteração de comportamento e todo componente ou função nova deve ter cobertura automatizada. Adicione ou atualize testes para o comportamento esperado e os casos de erro relevantes. Para correções, inclua um teste de regressão que falhe antes da correção. Use testes de componente para interações da interface e testes unitários ou de integração para lógica e fluxos. Execute `bun run test` antes de concluir a alteração.

Execute `bun run test` para rodar os testes em `tests/`. A suíte cobre a lógica de pagamentos e formatação, os contratos das ações de servidor, a rota de backup e a renderização inicial dos formulários de login e backup. As chamadas HTTP e os cookies do Next.js são simulados.

## Desenvolvimento local

Use Node.js 24, versão usada na validação da atualização de dependências, e escolha um gerenciador para a instalação local. Crie um `.env.local` na raiz para apontar para a API.

| Variável | Uso |
| --- | --- |
| `API_DEV_URL` | URL base usada quando `ENVIRONMENT` está ausente ou vazia. |
| `API_URL` | URL base usada quando `ENVIRONMENT` tem qualquer valor não vazio. |
| `ENVIRONMENT` | Seletor da URL. Valores como `false` também ativam `API_URL`, pois variáveis de ambiente chegam como texto. |

| Operação | Bun | pnpm |
| --- | --- | --- |
| Instalar dependências | `bun install --frozen-lockfile` | `pnpm install --frozen-lockfile` |
| Rodar em desenvolvimento | `bun run dev` | `pnpm dev` |
| Gerar build de produção | `bun run build` | `pnpm build` |
| Servir o build | `bun run start` | `pnpm start` |
| Executar lint sem editar arquivos | `bun run biome lint` | `pnpm exec biome lint` |

O servidor de desenvolvimento usa `http://localhost:3000` por padrão. Para validar tipos em um checkout limpo, gere os tipos do App Router com `pnpm exec next typegen` e rode `pnpm exec tsc --noEmit`. O script `lint` do manifesto executa `bunx biome check --write` e pode modificar arquivos. O [biome.json](biome.json) concentra as regras do projeto.
