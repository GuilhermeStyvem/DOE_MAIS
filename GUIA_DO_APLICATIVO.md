# Guia detalhado do DOE+

Este documento explica o que a versão atual do aplicativo faz, como as telas se conectam e quais serviços externos são necessários. O app ajuda a encontrar serviços de hemoterapia no Distrito Federal, consultar informações educativas sobre tipos sanguíneos e planejar um contato com uma unidade.

> **Importante:** o diretório CNES não mostra estoque atual de sangue, disponibilidade de vagas ou confirmação de agendamento. O app não determina se uma pessoa está apta a doar; essa avaliação cabe à equipe do hemocentro.

## 1. Visão geral

O DOE+ é um aplicativo móvel feito com Expo, React Native e Expo Router. A interface existente foi mantida e a área autenticada passou a ter navegação por cinco abas na parte inferior:

1. **Início** — resumo e atalhos para as funções.
2. **Unidades** — diretório de serviços cadastrados no CNES, com ordenação por nome ou proximidade.
3. **Agenda** — calendário para escolher uma data de preferência e entrar em contato com uma unidade.
4. **Sangue** — conteúdo educativo local sobre compatibilidade e cuidados gerais.
5. **Perfil** — dados da conta, opções informativas e encerramento da sessão.

As telas públicas incluem a página inicial, login, cadastro, recuperação de senha, privacidade e termos. As áreas de Início, Unidades, Agenda, Sangue e Perfil exigem uma sessão válida.

## 2. Como iniciar e entrar no aplicativo

### Página inicial pública

A tela pública apresenta o propósito do DOE+ e encaminha para entrar ou criar uma conta. Ela evita apresentar números de impacto, quantidades de doações ou alertas de urgência que não venham de uma fonte confirmada.

### Login

O formulário verifica e-mail e senha contra contas cadastradas localmente neste aparelho. O perfil da conta fica no armazenamento local, o token de sessão é salvo no armazenamento seguro no Android/iOS e a senha nunca é guardada em texto puro. Não é necessário backend para entrar na conta local deste aparelho.

### Cadastro

O formulário de cadastro coleta nome, e-mail, senha e tipo sanguíneo informado pela própria pessoa e grava esses dados localmente. Também permite escolher uma foto quadrada da galeria ou tirar uma foto com a câmera, recortá-la, pré-visualizar, trocar ou remover antes de criar a conta. O app pede permissão da câmera somente quando a pessoa escolhe tirar a foto. A foto é opcional e fica no perfil local como imagem Base64. O tipo sanguíneo é informação fornecida pelo usuário, não um resultado de exame validado pelo aplicativo. A conta e a foto ainda não são sincronizadas entre aparelhos.

### Recuperação de senha

A tela de recuperação pede e-mail e uma nova senha, atualizando a senha da conta local correspondente neste aparelho. Como ainda não existe verificação por e-mail, qualquer pessoa com acesso aos dados do aparelho pode solicitar essa troca; isso é apenas um recurso temporário para desenvolvimento e precisa ser substituído por recuperação segura no backend antes de publicar.

### Restauração e encerramento da sessão

Ao abrir a área protegida, o app lê o token e o perfil persistidos localmente. A opção de sair no Perfil limpa o token de sessão e o perfil ativo, mas mantém a conta local salva para permitir entrar novamente.

No Android e iOS, o token é armazenado com `expo-secure-store`; no web, token e demais dados são salvos via AsyncStorage. Remover os dados do app ou desinstalá-lo pode apagar as informações locais.

## 3. Navegação por abas

A navegação inferior é criada pelo Expo Router em `src/app/app/_layout.tsx`. Cada botão abre uma tela própria. O ícone e o texto da aba ativa usam a cor de destaque já presente no projeto, conservando o estilo visual anterior.

| Aba | Tela | Para que serve |
| --- | --- | --- |
| Início | `src/app/app/index.tsx` | Resumo e acesso às funções principais. |
| Unidades | `src/app/app/unidades.tsx` | Consultar e localizar serviços de hemoterapia. |
| Agenda | `src/app/app/agenda.tsx` | Escolher uma data de preferência e confirmar detalhes por telefone. |
| Sangue | `src/app/app/tip_sanguineo.tsx` | Consultar conteúdo educativo sobre tipos sanguíneos. |
| Perfil | `src/app/app/perfil.tsx` | Ver dados da conta e sair. |

## 4. Início

A tela de Início serve de painel de entrada para a área autenticada. Ela apresenta atalhos e orientações sobre o uso do aplicativo. A unidade destacada é obtida do diretório carregado, quando disponível.

Para não sugerir informações inexistentes, a tela não simula estoque baixo, urgência, quantidade de doações da comunidade nem impacto pessoal calculado. Informações operacionais devem ser confirmadas com o hemocentro.

## 5. Diretório de unidades

### Fonte dos dados

A tela consulta o endpoint público de estabelecimentos do CNES, mantido pelo Ministério da Saúde:

`https://apidadosabertos.saude.gov.br/cnes/estabelecimentos`

A consulta filtra estabelecimentos ativos (`status=1`), no Distrito Federal (`codigo_uf=53`), do tipo de unidade 69 (`codigo_tipo_unidade=69`, serviços de atenção hemoterápica e/ou hematológica). O app solicita páginas de até 20 registros, até cinco páginas por carregamento, portanto no máximo 100 registros nessa consulta.

Os dados são convertidos para o formato usado na interface. Quando estão disponíveis no registro, a tela apresenta nome, endereço, CEP, telefone, turno descrito, coordenadas e data de atualização do CNES. A categoria exibida identifica o registro como serviço de hemoterapia do CNES; não garante que toda unidade aceite doação de sangue. A pessoa deve telefonar para confirmar atendimento a doadores, horários, endereço e requisitos.

### Cache, atualização e erros

Os resultados ficam em memória por dez minutos e também são salvos no armazenamento local do aparelho. Assim o app pode mostrar o último catálogo conhecido quando a rede ou API estiver indisponível. Uma solicitação já em andamento é compartilhada por chamadas simultâneas. A ação de atualizar força uma nova busca; se ela falhar e houver cache local, o catálogo salvo é usado.

O CNES é um cadastro administrativo, não uma confirmação em tempo real de que o serviço está funcionando ou recebendo doadores. A data de atualização mostrada vem do próprio registro quando fornecida pela API.

### Ordenação por proximidade

A ordenação por nome funciona sem pedir permissão de localização. Para ordenar por proximidade, o aplicativo solicita acesso à localização enquanto está em uso. Se a permissão for concedida e houver coordenadas utilizáveis, calcula a distância aproximada em linha reta entre o aparelho e as unidades e ordena os resultados. Não é distância por ruas nem previsão de tempo de viagem.

Se a localização for negada, estiver indisponível ou faltarem coordenadas, a pessoa pode continuar usando a lista por nome. A permissão é usada para essa ordenação; os resultados do CNES continuam sendo carregados sem ela.

### Ações de contato e mapa

Quando existe telefone no CNES, o botão de ligação abre o aplicativo de telefone para que a pessoa confirme o atendimento diretamente. Quando há coordenadas, o atalho de mapa usa a localização registrada; sem elas, pode usar o endereço como consulta. A disponibilidade dessas ações depende dos dados retornados e dos aplicativos instalados no aparelho.

## 6. Agenda

A Agenda contém um calendário para a pessoa selecionar uma data de preferência, limitado a uma janela local de hoje até 60 dias. A unidade escolhida e a data ficam salvas localmente por conta e são restauradas quando a tela é aberta outra vez. Essa seleção é apenas uma ajuda para planejar quando entrar em contato.

Depois de escolher uma unidade e uma data, o app orienta a pessoa a ligar para o serviço para confirmar se recebe doadores, os horários, a necessidade de agendamento e as instruções para comparecer. O botão não reserva horário, não envia uma marcação ao hemocentro e não representa confirmação de vaga. O CNES não oferece esses dados.

Não existe sistema de reservas nesta versão; confirmar a visita continua exigindo contato direto com o hemocentro.

## 7. Sangue: tipos, compatibilidade e orientações

A aba Sangue apresenta material educativo incluído no próprio aplicativo. Ela contempla os oito tipos ABO/Rh (`O−`, `O+`, `A−`, `A+`, `B−`, `B+`, `AB−` e `AB+`), com tabelas informativas de compatibilidade de hemácias para doação e recebimento, além de dicas gerais associadas a cada tipo.

Esse material é educativo e não substitui avaliação clínica. A compatibilidade transfusional final depende de avaliação laboratorial e da equipe de saúde. Recomendações sobre elegibilidade, intervalos entre doações, alimentação e cuidados devem ser confirmadas com o hemocentro; o app não declara alguém apto ou inapto para doar.

O tipo sanguíneo da conta, quando informado no cadastro, é dado declarado pela pessoa. Esta versão não valida o dado com laboratório ou prontuário.

## 8. Perfil

O Perfil mostra as informações locais da conta, como nome, e-mail, tipo sanguíneo informado e foto de perfil, quando disponíveis. A área de Histórico permite registrar uma doação já realizada usando a data (formato `DD/MM/AAAA`) e, opcionalmente, o nome da unidade. O app rejeita datas inválidas ou futuras, salva os registros localmente e exibe os três mais recentes; a contagem e a última data usam esses registros pessoais, que não são verificados por um hemocentro. As preferências dos botões de lembrete e alerta também são salvas localmente; os botões guardam a escolha, mas ainda não enviam notificações. O Perfil não calcula aptidão ou elegibilidade clínica.

Os botões de alertas e lembretes ficam disponíveis para guardar preferências, acompanhados de uma explicação de que ainda não enviam notificações nem consultam estoque. O botão de sair encerra a sessão local e leva ao login.

## 9. Privacidade e termos

As páginas de privacidade e termos explicam o estado atual do produto e os limites do protótipo. Elas não substituem revisão jurídica nem definem políticas de um backend que ainda precise ser criado. Antes de lançar o app publicamente, essas páginas devem ser revisadas para corresponder ao tratamento real de dados, à infraestrutura e às obrigações legais aplicáveis.

## 10. Integrações e configuração

### API pública do CNES

O catálogo de serviços é atualizado pela API pública do Ministério da Saúde. A última resposta é mantida em cache persistente local para exibição caso a rede/API esteja indisponível.

### Backend próprio do DOE+

O fluxo atual de conta funciona localmente e não usa o servidor DOE+. Quando um backend próprio for implantado, o app poderá trocar a implementação local pelo servidor. O contrato futuro e a variável planejada estão documentados em:

```env
EXPO_PUBLIC_API_URL=https://endereco-do-seu-backend
```

O arquivo `.env.example` contém o nome da variável sem um endereço real. As rotas e os formatos esperados estão documentados em [`API_CONTRACT.md`](API_CONTRACT.md). O backend deverá implementar:

- `POST /auth/register` — cria conta e devolve `accessToken` e `user`.
- `POST /auth/login` — autentica e devolve `accessToken` e `user`.
- `GET /auth/me` — valida o token e devolve o perfil.
- `POST /auth/password-reset` — inicia recuperação de forma segura e com resposta genérica.

No estado atual, a variável não é necessária e não ativa sincronização. A API pública do CNES continua sendo consultada diretamente para atualizar o diretório.

### Funções que ainda precisam de serviços adicionais

- Sincronizar registros locais entre aparelhos requer rota autenticada, por exemplo `GET /donations`, e backend confiável. Os registros manuais deste app ficam somente no aparelho.
- Agendamento real requer acordo e integração com a agenda de cada hemocentro.
- Estoque e alertas de urgência requerem uma fonte atualizada fornecida pelos serviços. Dados cadastrais ou de produção não comprovam estoque atual.
- Notificações exigem implementação de notificações e uma fonte válida para dispará-las; as preferências já ficam persistidas localmente.

## 11. Permissões do aparelho

O aplicativo solicita localização em primeiro plano somente quando a pessoa usa a ordenação por proximidade. O texto apresentado explica essa finalidade. Não é necessário conceder localização para consultar a lista por nome, usar a Agenda, ler o conteúdo educativo ou abrir o Perfil. A permissão da câmera só é solicitada quando a pessoa escolhe **Tirar foto** no cadastro; escolher uma imagem pela galeria é uma opção separada. O seletor de imagem permite recortar e pré-visualizar a foto antes do cadastro.

O token de sessão é guardado com armazenamento seguro no Android/iOS. O cadastro, o perfil e as preferências são guardados localmente com AsyncStorage. A senha não é guardada em texto puro; o modo local usa um hash com salt apenas para permitir login no protótipo. Essa solução local não substitui a autenticação e o armazenamento seguro de credenciais de um backend de produção.

## 12. Organização do código

| Caminho | Responsabilidade |
| --- | --- |
| `src/app/` | Rotas públicas e documentos informativos. |
| `src/app/app/` | Telas autenticadas e configuração das cinco abas. |
| `src/lib/units.ts` | Consulta, cache e normalização dos dados CNES. |
| `src/lib/geo.ts` | Cálculo local aproximado de distâncias. |
| `src/lib/blood.ts` e `src/lib/donation.ts` | Conteúdo de tipos sanguíneos e funções de calendário. |
| `src/lib/api.ts` | Cliente HTTP do backend DOE+. |
| `src/lib/auth.ts` | Criação local de conta, login e redefinição local da senha. |
| `src/lib/session.ts` | Sessão local, restauração e saída. |
| `src/lib/local-storage.ts` | Camada de armazenamento persistente usada pelos dados locais. |
| `src/lib/local-data.ts` | Preferências, plano da Agenda e registros locais de doações. |
| `src/lib/token-storage.ts` | Persistência de token local: armazenamento seguro no Android/iOS e AsyncStorage na web. |
| `src/components/` | Componentes de interface compartilhados. |
| `API_CONTRACT.md` | Contrato técnico esperado do backend. |

## 13. Resumo do que funciona e do que depende de integração

| Função | Estado atual |
| --- | --- |
| Navegação inferior com cinco abas | Implementada. |
| Consulta de serviços de hemoterapia ativos do DF no CNES | Implementada via API pública, sujeita à rede e aos dados publicados. |
| Ordenação A–Z | Implementada localmente. |
| Ordenação por proximidade | Implementada com permissão do aparelho e coordenadas disponíveis. |
| Abrir telefone/mapa | Disponível quando o registro fornece telefone/coordenadas ou endereço utilizável. |
| Calendário para escolher data de preferência | Implementado como planejamento; não cria reserva. |
| Material educativo sobre compatibilidade | Incluído localmente; não substitui avaliação clínica. |
| Login, cadastro, sessão e recuperação | Funcionam localmente neste aparelho; recuperação ainda não verifica e-mail. |
| Histórico de doações | Pode ser registrado manualmente no Perfil e fica salvo localmente; os registros não são verificados nem sincronizados. |
| Data planejada e unidade escolhida na Agenda | Salvas localmente por conta neste aparelho; não representam reserva confirmada. |
| Estoque em tempo real e alertas | Ainda depende de uma fonte atualizada autorizada. |
| Preferências de lembretes/alertas | Salvas localmente; não disparam notificações. |

## 14. Como verificar a configuração do projeto

Na raiz do projeto, os comandos usados para verificar tipos, lint e configuração Expo são:

```bash
npx tsc --noEmit
npx expo lint
npx expo config --type public
```

Esses comandos verificam código e configuração, mas não substituem executar o aplicativo em um aparelho ou emulador Android/iOS.
