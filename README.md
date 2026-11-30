# Trabalho final - Desenvolvimento Mobile

## Identificação da Equipe

- **Disciplina**: Programação para Dispositivos Móveis
- **Período**: 2026.2
- **Projeto**: Mini PDV

Equipe:

| Nome completo       | Matrícula | Turma | Turno | GitHub       |
| ------------------- | --------- | ----- | ----- | ------------ |
| Sofia Sales Lima    | 556347    | 02    | Noite | @sofiasaless |
| Antonio Widney Lima | 552200    | 02    | Noite | @widneyl     |

### Descrição do projeto

O Mini PDV é uma solução de ponto de venda (PDV) voltada para bares e restaurantes de pequeno e médio porte que hoje
controlam o salão por comandas de papel. O caso de uso que motiva o projeto é concreto: um bar com um salão fixo de
mesas, dois ou três garçons revezando o atendimento e uma política de preços que muda ao longo da noite (happy hour e
promoções por horário). Nesse cenário, a comanda de papel gera três dores recorrentes:

1. **Erro na transmissão do pedido.** O garçom anota à mão e depois alguém transcreve para a cozinha/caixa, o que
   provoca itens esquecidos, quantidades trocadas e retrabalho.
2. **Estado das mesas não compartilhado.** Sem uma visão única do salão, dois garçons podem abrir a mesma mesa (pedido
   duplicado) ou um cliente fica sem atendimento porque ninguém sabe que a mesa está aguardando.
3. **Preço da venda se perde.** Como o valor do item pode mudar durante o turno, ao fechar a conta não se sabe qual preço
   foi praticado no momento de cada pedido — o total vira uma negociação manual e sujeita a discussão.

**Público-alvo.** Donos e gerentes desses estabelecimentos, que não têm um PDV de grande porte nem querem arcar com um
sistema caro, e os garçons que operam o salão pelo celular.

**Objetivo principal.** Substituir a comanda de papel por um PDV mobile multi-tenant — cada restaurante acessa somente
os próprios dados — que mantenha salão e comandas sincronizados. Para isso, o sistema gira em torno de restaurante,
mesas, cardápio, pedidos e funcionários, com autenticação própria por restaurante e perfis de acesso distintos
(garçom e gerente).

**Funcionalidades previstas:**

- Criação e gestão de mesas do salão (inclusive em lote, informando a quantidade), com estados livre, ocupada e fechada.
- Abertura de pedido por mesa com **bloqueio de pedido duplicado**: uma mesa só pode ter um pedido pendente por vez.
- Montagem do pedido a partir do cardápio do restaurante, gravando o **preço do item no momento da venda** (snapshot),
  de forma que alterações posteriores no cardápio não afetem contas já abertas.
- Fechamento da conta em duas etapas: pedir a conta (mesa bloqueada para novos itens) e confirmar o pagamento
  (pedido encerrado e enviado ao histórico).
- Transferência de linhas de itens entre mesas, de forma atômica, restrita ao gerente.
- Histórico de pedidos encerrados, consultável pelo gerente.
- Cadastro de itens de cardápio (título e preço) por restaurante.
- Gestão de funcionários com perfis de garçom e gerente, por meio de login do restaurante e login de funcionário.

**Como ajuda o usuário.** Elimina a transcrição manual entre salão e cozinha/caixa, dá aos garçons uma fonte única e
atualizada do estado das mesas e garante um histórico fiel de preços no fechamento da conta.

**Próximos passos (ainda não implementados).** Fechamento da conta com divisão entre clientes, envio automático do
pedido para a cozinha/impressora, integração com meios de pagamento e modo offline com sincronização posterior — itens
que fazem parte da visão da solução, mas não do escopo já implementado nesta entrega.

### Aplicação mobile

[Protótipo](https://www.figma.com/design/gqgo0YGZtCXPUsIbT50PgB/Prot%C3%B3tipo-PDV-Mini?node-id=0-1&t=gwE4P98AwoZse6uR-1)

**Tecnologias.** Expo SDK 58, React Native 0.88, React 19, TypeScript, Tamagui, React Navigation 7, Axios,
Firebase Authentication, AsyncStorage, Expo Vector Icons e `react-native-safe-area-context`.

**Execução.**

Pré-requisitos:

- Node.js 20+ e npm.
- API do Mini PDV rodando ([mini-pdv-backend](https://github.com/sofiasaless/mini-pdv-backend)).
- Expo Go ou um development build, emulador Android/iOS ou dispositivo físico.
- Projeto Firebase com Authentication (e-mail/senha) habilitado.

Instalação:

```bash
git clone https://github.com/widneyl/pdv-mini.git
cd pdv-mini
npm install
```

Variáveis de ambiente (`.env` na raiz):

```env
EXPO_PUBLIC_API_URL=http://localhost:3000/
EXPO_PUBLIC_FIREBASE_API_KEY=sua-chave-web
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=seu-projeto
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=000000000000
EXPO_PUBLIC_FIREBASE_APP_ID=1:000000000000:web:000000000000
```

> Em dispositivo físico, `localhost` aponta para o próprio celular. Use o IP da máquina na rede local em
> `EXPO_PUBLIC_API_URL` (por exemplo, `http://192.168.0.10:3000/`).

Comandos:

```bash
npm start          # inicia o Metro/Expo
npm run android    # abre no emulador/dispositivo Android
npm run ios        # abre no simulador iOS
npm run web        # executa no navegador
npx expo lint      # ESLint
npx tsc --noEmit   # checagem de tipos
```

**Telas e fluxos.**

| Tela                  | Finalidade                                                                 | Acesso                  |
| --------------------- | -------------------------------------------------------------------------- | ----------------------- |
| `Login`               | Login do restaurante com e-mail e senha via Firebase                       | público                 |
| `WaiterSelect`        | Seleção do funcionário e validação da senha do funcionário                 | restaurante autenticado |
| `Tables`              | Salão de mesas com cor por estado e acesso às configurações (gerente)      | autenticado             |
| `TableDetail`         | Itens da mesa, total e ações conforme o estado do pedido                   | autenticado             |
| `Menu`                | Cardápio para adicionar produtos ao carrinho da mesa                       | autenticado             |
| `Confirmation`        | Revisão e confirmação do pedido, com checagem de mesa bloqueada            | autenticado             |
| `Transfer`            | Escolha da mesa de destino para mover as linhas selecionadas               | gerente                 |
| `OrderHistory`        | Lista de pedidos encerrados                                                | gerente                 |
| `OrderHistoryDetail`  | Itens vendidos em um pedido encerrado                                      | gerente                 |
| `Settings`            | Menu de configurações                                                      | gerente                 |
| `TablesSettings`      | Listagem e gestão de mesas                                                 | gerente                 |
| `TableForm`           | Criação/edição de mesa                                                     | gerente                 |
| `MenuItems`           | Listagem e gestão do cardápio                                              | gerente                 |
| `MenuItemForm`        | Criação/edição de item do cardápio                                         | gerente                 |
| `UsersSettings`       | Listagem e gestão de funcionários                                          | gerente                 |
| `UserForm`            | Criação/edição de funcionário                                              | gerente                 |

**Estados da mesa.**

| Estado                          | Cor      | Ações disponíveis                                                        |
| ------------------------------- | -------- | ------------------------------------------------------------------------ |
| Livre (sem pedido pendente)     | cinza    | lançar o primeiro produto                                                |
| Ocupada (`Ocupada`)             | verde    | lançar produto, pedir a conta; gerente também exclui e transfere itens   |
| Fechada / bloqueada (`Fechada`) | vermelha | reabrir mesa ou confirmar pagamento; lançar/excluir ficam bloqueados     |
| Encerrada (`Encerrado`)         | —        | sai da mesa e vai para o histórico; a mesa volta a ser livre             |

**Funcionalidades implementadas.**

- Login do restaurante via Firebase e seleção/autenticação do funcionário pela API.
- Sessão do funcionário persistida em AsyncStorage.
- Salão com atualização automática ao voltar o foco e cores por estado.
- Ciclo de vida do pedido: abrir, lançar itens, pedir a conta, confirmar pagamento e reabrir.
- Snapshot de preço por item, mantendo o valor do momento da venda.
- Transferência de itens entre mesas com seleção explícita, escolha de destino e reset da pilha de navegação.
- Histórico de pedidos encerrados com detalhe dos itens (`orderItemSnapshot`).
- CRUDs de mesas, cardápio e funcionários restritos ao gerente.
- Exclusão de itens, transferência e histórico disponíveis apenas para o gerente; o garçom recebe `403` se chamar a API
  diretamente.

**Arquitetura.**

- `src/screens/`: telas do app.
- `src/navigation/`: `RootNavigator` (Login, WaiterSelect, Pos), `PosNavigator` (mesas, configurações e CRUDs) e
  `TableNavigator` (detalhe da mesa, cardápio, confirmação e transferência).
- `src/contexts/`: `SessionContext` (funcionário/role), `TablesContext` (listagem de mesas) e `TableContext`
  (carrinho da mesa).
- `src/services/`: `api` (Axios + interceptors), `auth` (Firebase), `employeeSession`, `restaurantTableService`,
  `orderService`, `menuItemService` e `userService`.
- `src/model/` e `src/utils/`: tipos e utilitários (estado da mesa, moeda e data).
- `src/lib/firebase.ts`: inicialização do Firebase com persistência em AsyncStorage.

### Integração com a API

A API do projeto está em [sofiasaless/mini-pdv-backend](https://github.com/sofiasaless/mini-pdv-backend). A URL base é
configurada por `EXPO_PUBLIC_API_URL` e consumida pela instância Axios em `src/services/api.ts`.

**Autenticação.**

1. O login do restaurante é feito no cliente com o Firebase Authentication (`signInWithEmailAndPassword`).
2. O `idToken` do Firebase é obtido antes de cada requisição e enviado em `Authorization: Bearer <token>`.
3. O funcionário ativo é enviado em `X-Employee-Id: <id>`. Sem esse header, a API trata a requisição como o
   proprietário/gerente; com ele, a API resolve o papel (`Garçom` ou `Gerente`).
4. A sessão do funcionário é persistida em AsyncStorage e restaurada pelo `SessionContext`.

**Endpoints consumidos.**

| Grupo       | Rotas                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------- |
| Auth        | `POST /auth/employee-login` (o login do restaurante usa o SDK do Firebase)                                    |
| Funcionários| `GET/POST /users`, `GET/PUT/DELETE /users/:id`                                                                |
| Mesas       | `GET /restaurant-tables`, `GET /restaurant-tables/:id`, `POST /restaurant-tables`, `POST /restaurant-tables/bulk`, `PUT/DELETE /restaurant-tables/:id` |
| Cardápio    | `GET /menu-items`, `GET /menu-items/:id`, `POST /menu-items`, `PUT/DELETE /menu-items/:id`                     |
| Pedidos     | `GET /orders/:id`, `POST /orders`, `PUT /orders/add-items/:id`, `PUT /orders/remove-items/:id`, `PUT /orders/request-bill/:id`, `PUT /orders/finish/:id`, `PUT /orders/reopen/:id`, `POST /orders/transfer`, `GET /orders/history` |

Os endpoints de funcionários, cardápio, mesas (escrita), remoção de itens, transferência e histórico exigem papel de
gerente. O app esconde essas ações para o garçom e a API também as bloqueia.

**Tratamento de erros.**

- `401`: sessão expirada ou credenciais inválidas → voltar ao login.
- `403`: ação restrita a gerente.
- `404`: recurso inexistente ou de outro restaurante.
- `409`: conflitos de domínio (mesa com pedido pendente, transição inválida, itens alterados por outro usuário).
- `400`: validação de campos.

### Organização Git

O aplicativo segue um fluxo com branches de funcionalidade integradas por pull request:

- `main`: versão estável/entregável do projeto.
- `developer`: integração das funcionalidades em desenvolvimento.
- `task/*`: branches específicas, como `task/login` e `task/restarant-orders`, usadas para desenvolver e revisar cada
  entrega antes do merge em `developer`.
  