# Portal 24h - Documentação de Arquitetura e Desenvolvimento 🚀

Um sistema SaaS Multi-Tenant de alta performance projetado para atender três frentes de negócio: Materiais de Construção, Comércio/Supermercado e Restaurantes/Bares. A solução é híbrida, composta por um painel de administração web robusto e um aplicativo móvel ágil focado em operação de campo (comandas, cadastro e leitura de código de barras).

---

## 🏗️ Stack Tecnológico

A arquitetura foi desenhada para garantir **Eficiência, Performance, Robustez e Escala**, sem margem para débitos técnicos na evolução do código.

*   **Web Admin & PDV Desktop:** Next.js (App Router), React, TypeScript, Tailwind CSS. Foco absoluto em eliminação de re-renderizações desnecessárias, tipagem estrita e consistência de estado no cliente.
*   **Mobile App (Operacional/Comandas):** Flutter e Dart. Faremos a transição da lógica de persistência e captura de código de barras, previamente aplicada na arquitetura do [NativeShop](https://github.com/samueldng/NativeShop), para a componentização e performance nativa que o Flutter entrega no gerenciamento de hardware (câmera).
*   **Backend & Banco de Dados:** Node.js, Prisma ORM, PostgreSQL.
*   **Infraestrutura:** Docker (conteinerização eficiente) isolando ambientes.

---

## 🏢 Arquitetura Core: Multi-Tenancy e Segurança

Para que o sistema seja comercializável no modelo SaaS, a base arquitetural exige isolamento rigoroso:
1.  **Tenant ID:** Toda entidade de negócio no banco (produtos, pedidos, usuários) possui um `tenant_id` para garantir o isolamento e a segurança dos dados de cada cliente.
2.  **RBAC (Role-Based Access Control):** Autenticação multi-usuário rígida para os funcionários. Perfis bem definidos: *SuperAdmin (SaaS), Admin (Dono da Loja), Gerente, Caixa e Garçom*.

---

## 📦 Módulos do Sistema

### 1. Módulo: Comércio e Supermercado
Focado em alta taxa de transferência de caixa e facilidade de cadastro de estoque.
*   **Cadastro via App:** O app em Flutter utilizará a câmera do dispositivo móvel para escaneamento rápido de código de barras, facilitando o inventário em tempo real nas prateleiras.
*   **PDV Rápido:** Frente de caixa otimizada na versão Web, minimizando o tempo de checkout.

### 2. Módulo: Material de Construção
Focado na gestão de estoque complexo e conformidade fiscal.
*   **Unidades Fracionadas:** Suporte a vendas por metro, litro, peso e unidade.
*   **Homologação Fiscal:** Emissão de Cupom Fiscal. A integração será desenhada com resiliência (filas e circuit breakers) para evitar o travamento da interface de vendas caso os serviços da SEFAZ oscilem.

### 3. Módulo: Restaurante e Bar (Comandas)
O módulo de maior complexidade de estado, focado na operação de salão.
*   **Gestão de Comandas e Mesas:** Aplicativo Flutter nas mãos dos garçons para abertura de mesas, adição de itens (com base nas categorias do cliente: caldos, panelada, sanduíches) e envio direto para impressão na cozinha/bar.
*   **Comissões e Metas:** Rastreamento do garçom associado à mesa. O sistema gera comissões automaticamente com base em regras parametrizáveis (metas, venda semanal e mensal).
*   **Fechamento de Caixa por Equipe:** Fechamento e auditoria segmentados por turnos operativos (Dia, Noite, Madrugada).
*   **Split de Conta (Divisão):** Lógica matemática estrita no fechamento da mesa para divisão de contas entre clientes, sem deixar margem para erros de ponto flutuante em sub-totais.

---

## 🚀 Passo a Passo de Desenvolvimento

### Fase 1: Modelagem e Infraestrutura (Backend)
1.  **Setup do Docker:** Configuração do `docker-compose.yml` provisionando o PostgreSQL.
2.  **Prisma Schema:** Desenho das tabelas focado em relacionamentos Multi-Tenant, definindo modelos primários: `Tenant`, `User`, `Product`, `Category`, `Order`, `OrderItem`, `Shift` (Turno), `CommissionGoal`.
3.  **API e Autenticação:** Implementação de tokens seguros e middlewares para interceptar e validar o escopo do Tenant e o nível de acesso (RBAC).

### Fase 2: Painel Administrativo (Next.js)
1.  **Setup Clean Code:** Inicialização do Next.js (App Router) com tipagem estrita e validação de formulários via Zod.
2.  **Painel de Gestão:** CRUDs essenciais para categorização de produtos, controle de funcionários, estabelecimento de metas de comissão e geração de relatórios de venda detalhados.

### Fase 3: Aplicativo Mobile (Flutter)
1.  **Fundação e Autenticação:** Setup limpo do projeto, gerenciamento de estado (ex: Riverpod ou Bloc) e login multi-usuário.
2.  **Módulo de Inventário/Scanner:** Adaptação do fluxo de leitura de código de barras para alta responsividade no cadastro e consulta de itens (Supermercado/Construção).
3.  **Módulo de Comandas:** Interface fluida para gestão de mesas ativas, categorização visual rápida (para bar/restaurante) e acompanhamento do próprio garçom sobre suas metas.

### Fase 4: Consolidação Financeira e Fiscal
1.  **Lógica de Turnos e Caixas:** Motor de abertura, suprimento, sangria e fechamento de caixa por equipe de turno.
2.  **Motor de Emissão Fiscal:** Integração padronizada do cupom fiscal, garantindo que o módulo de construção opere dentro da legalidade.

---
*Documentação arquitetural criada com foco absoluto em manutenibilidade, design minimalista e código limpo.*
