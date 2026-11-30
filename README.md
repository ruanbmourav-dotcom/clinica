# AuMigo — clínica veterinária

Para iniciar pelo banco de dados com a turma, leia primeiro o enunciado em `MINI-MUNDO.md`.

Para instalar e executar o projeto com API e MySQL, siga `INSTALACAO.md`.

Projeto didático em **React + Vite + TypeScript** com páginas de serviços, adoção, cruza responsável e contato. A interface funciona imediatamente com dados de exemplo. A integração opcional usa funções de API da Vercel e MySQL.

## 1. Rodar em sala

Requisitos: Node.js 20.19+ ou 22.12+ e npm.

```bash
npm install
npm run dev
```

O CSS e os componentes foram formatados com uma regra por bloco e recuos consistentes para facilitar a leitura. Após editar o código, use `npm run format` para manter esse padrão.

Abra o endereço mostrado pelo Vite (geralmente `http://localhost:5173`). Teste o menu, os filtros e os formulários. No modo inicial, as solicitações são salvas apenas no `localStorage` do navegador. É possível inspecioná-las nas ferramentas do desenvolvedor, em **Application > Local Storage > aumigo-solicitacoes**.

## 2. Sequência sugerida para as aulas

1. **Estrutura:** explore `index.html`, `src/main.tsx`, `src/App.tsx` e o servidor do Vite.
2. **Componentes e props:** localize `Service`, `Detail` e `PageHero` no fim de `App.tsx`.
3. **Estado e eventos:** altere a página pelo menu; teste o filtro de cães e gatos.
4. **Tipos:** examine `src/types.ts` e adicione um animal em `src/data.ts`.
5. **Formulários:** envie uma solicitação e inspecione o `localStorage`.
6. **Estilos e responsividade:** altere as cores em `src/styles.css` e teste no celular.
7. **Banco de dados:** modele as entidades a partir de `MINI-MUNDO.md`, compare com `database/schema.sql` e estude `api/animals.ts` e `api/requests.ts`.
8. **Publicação:** envie o projeto para GitHub e conecte o repositório à Vercel.

Os dados de nome, telefone, e-mail e endereço exibidos na interface são **fictícios**. Substitua-os antes de usar em uma clínica real.

## 3. MySQL e Vercel

O React roda no navegador. As credenciais do MySQL ficam **somente nas funções da API** em `api/`; nunca use senha do banco em variáveis `VITE_`.

1. Execute `database/schema.sql` em um banco MySQL **vazio**. O script cria 11 tabelas e inclui dados fictícios para as páginas. Ele não migra a versão antiga de duas tabelas e falha se essas tabelas já existem; faça backup e planeje a migração antes de aplicá-lo a um banco com dados. Execute uma única vez.
2. Use uma instância de MySQL acessível pela Vercel quando publicar; um MySQL apenas em `localhost` no seu computador não estará acessível ao site publicado.
3. No painel da Vercel, configure `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` e `VITE_USE_API=true`.
4. Em **Build and Deployment**, use framework Vite, comando `npm run build` e pasta de saída `dist`.
5. Em ambiente local, use `vercel dev` com essas variáveis se quiser testar as funções. `npm run dev` roda somente o frontend e permanece no modo demonstrativo enquanto `VITE_USE_API` não for `true`.

As funções disponibilizam `GET /api/animals` e `POST /api/requests`. A listagem mostra apenas animais disponíveis para adoção e perfis de cruza aprovados. O formulário grava pedidos de consulta, adoção ou cruza nas tabelas correspondentes, usando consultas parametrizadas e transação. Confirmar uma consulta ou concluir uma adoção são etapas posteriores da equipe, ainda sem interface administrativa. Para um sistema real, acrescente autenticação de administração, proteção contra spam, política de privacidade e uma rotina de resposta às solicitações.

### Tabelas do mini-mundo

| Área | Tabelas |
| --- | --- |
| Cadastros | `pessoas`, `veterinarios`, `animais` |
| Saúde | `consultas`, `vacinacoes` |
| Adoção | `perfis_adocao`, `solicitacoes_adocao`, `adocoes` |
| Cruza responsável | `perfis_cruza`, `solicitacoes_cruza` |
| Contato | `solicitacoes_agendamento` |

Uma adoção concluída deve ser registrada pela equipe em uma transação: aprovar a solicitação, inserir em `adocoes`, atualizar `perfis_adocao.situacao` para `adotado` e definir o novo `animais.tutor_id`. Assim, ela deixa de aparecer na listagem pública sem perder o histórico.

## Estrutura resumida

```text
src/
  App.tsx       páginas, componentes e interações
  data.ts       animais de exemplo
  types.ts      tipos TypeScript
  styles.css    aparência e responsividade
api/
  db.ts         conexão MySQL no servidor
  animals.ts    listagem de animais
  requests.ts   recebimento de formulários
database/
  schema.sql    tabelas e dados iniciais
```

A capa e os cartões usam imagens locais em `public/images`, criadas para este projeto com a ferramenta de imagem integrada. A imagem dos cartões contém quatro retratos em uma grade; o CSS seleciona cada retrato com `background-position`. Os dados dos animais são fictícios e as fotos são ilustrativas, sem representar animais reais disponíveis.
