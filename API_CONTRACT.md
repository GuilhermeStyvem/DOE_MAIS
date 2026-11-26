# Contrato futuro da API DOE+

## Estado atual do aplicativo

O app está temporariamente em modo local: cadastro, login, perfil, foto, preferências, registros manuais de doação e planejamento da Agenda são guardados no aparelho. As rotas abaixo descrevem a futura adaptação para backend; não são chamadas na versão local atual. O cache de unidades do CNES também fica no aparelho, mas a atualização do catálogo continua vindo da API pública do Ministério da Saúde.

Quando o backend próprio for implementado, `EXPO_PUBLIC_API_URL` será o endereço raiz dele. Ela não é necessária para criar e usar contas locais nesta versão. O endereço da API pública do CNES é separado desse backend.

Todas as respostas abaixo devem ser JSON. Erros podem retornar `{ "message": "Mensagem para o usuário" }`.

## Autenticação

### `POST /auth/register`

Corpo: `{ "name": string, "email": string, "password": string, "bloodType": string, "profilePhoto"?: "data:image/jpeg;base64,..." }`. A foto é opcional. Se enviada, o servidor deve validar formato e tamanho, armazená-la em serviço apropriado e devolver uma URL persistente `profilePhotoUrl` no objeto `user`.

### `POST /auth/login`

Corpo: `{ "email": string, "password": string }`

As duas rotas retornam `{ "accessToken": string, "user": { "name": string, "email": string, "bloodType"?: string, "profilePhotoUrl"?: string } }`. O token é mantido no armazenamento seguro do aparelho; a senha não é salva pelo app.

### `GET /auth/me`

Requer `Authorization: Bearer <accessToken>`. Retorna o perfil no formato `user` acima, incluindo `profilePhotoUrl` quando houver uma foto salva.

### `POST /auth/password-reset`

Corpo: `{ "email": string }`. Retorna uma mensagem genérica, sem revelar se o e-mail está cadastrado.

## O que precisa existir para integrar as próximas funções

- `GET /donations` para devolver o histórico pertencente à conta autenticada.
- Disponibilidade e confirmação de reservas só podem ser ligadas depois que os hemocentros parceiros disponibilizarem um canal autorizado. A API do CNES não fornece horários de doação nem vagas.
- Alertas de estoque precisam de uma fonte atualizada mantida pelos hemocentros; dados agregados de produção não equivalem a estoque em tempo real.

Quando o backend for criado, o app poderá adaptar o repositório local e sincronizar os dados. Atualmente `EXPO_PUBLIC_API_URL` não é usada para autenticação e não ativa sincronização. A lista de serviços do Distrito Federal vem diretamente do CNES; o cache local serve como contingência quando a rede ou API falha.

