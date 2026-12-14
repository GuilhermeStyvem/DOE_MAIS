# DOE+ — apoio à doação de sangue no Distrito Federal

O **DOE+** é um aplicativo móvel acadêmico, desenvolvido em equipe com **Expo, React Native, TypeScript e Expo Router**, que ajuda a encontrar serviços de hemoterapia no Distrito Federal, consultar conteúdo educativo sobre tipos sanguíneos e planejar o contato com uma unidade.

## Baixar o aplicativo (Android)

**[Baixar o APK do DOE+](https://expo.dev/artifacts/eas/lMKIemi3pRh0NWMjFYZGxkZ37yZPPt6hJO5Dpgcs-j4.apk)**

É um build de desenvolvimento/protótipo acadêmico, gerado via EAS (Expo), para instalação manual no Android (o aparelho pode pedir autorização para instalar apps de fora da loja). O aplicativo não está publicado em loja de aplicativos.

Aviso: links de artefato do EAS podem expirar. Se o link parar de funcionar, será necessário gerar um novo build e atualizar este endereço.

## O front-end

- **Navegação por cinco abas** com Expo Router: **Início, Unidades, Agenda, Sangue e Perfil**.
- **Telas públicas:** inicial, login, cadastro, recuperação de senha, privacidade e termos.
- **Conta local no aparelho:** cadastro e login funcionam no próprio dispositivo, com token guardado em armazenamento seguro (`expo-secure-store`).
- **Perfil:** foto de perfil opcional, histórico manual de doações e preferências salvas localmente.
- **Conteúdo educativo:** informações sobre os oito tipos sanguíneos ABO/Rh.

## Localização

Na aba **Unidades**, a lista de serviços de hemoterapia pode ser ordenada de duas formas:

- **Por nome**, sem precisar de permissão de localização;
- **Por proximidade**, usando a localização do aparelho em uso. Nesse caso, o app mostra uma distância aproximada em linha reta, calculada localmente no dispositivo.

Quando o registro da unidade tem telefone e/ou coordenadas, o app oferece as ações de **ligar para a unidade** e **abrir no mapa**.

Importante: a distância é aproximada e em linha reta — não é a distância por ruas nem uma previsão de tempo de deslocamento.

## Requisições e APIs

A requisição real que o aplicativo faz hoje é à **API pública de estabelecimentos do CNES/Ministério da Saúde**:

```
https://apidadosabertos.saude.gov.br/cnes/estabelecimentos
```

A consulta filtra por `status=1`, `codigo_uf=53` (Distrito Federal) e `codigo_tipo_unidade=69`, buscando páginas de até 20 registros, até 5 páginas (no máximo 100 estabelecimentos). Os dados retornados são normalizados para a interface, com **cache local de 10 minutos** e **contingência offline** quando a rede falha.

Avisos honestos sobre esses dados:

- O CNES é um **cadastro administrativo** de estabelecimentos de saúde. Ele **não mostra estoque de sangue, vagas nem confirma agendamento**.
- Antes de ir a uma unidade, **confirme por telefone com o hemocentro** o atendimento, os horários e os requisitos para doar.

## Backend futuro (contrato)

Hoje a conta do usuário é **local** (no aparelho). O contrato de uma API futura está documentado em [API_CONTRACT.md](API_CONTRACT.md) e prevê:

- `POST /auth/register` — cadastro;
- `POST /auth/login` — login;
- `GET /auth/me` — dados do usuário autenticado (Bearer);
- `POST /auth/password-reset` — recuperação de senha.

A URL dessa API seria configurada pela variável `EXPO_PUBLIC_API_URL`. Sincronização de conta entre aparelhos, agendamento real, estoque/alertas de sangue e notificações **dependem de integrações futuras** e ainda não existem no aplicativo.

Documentação do projeto:

- [GUIA_DO_APLICATIVO.md](GUIA_DO_APLICATIVO.md) — guia do aplicativo;
- [API_CONTRACT.md](API_CONTRACT.md) — contrato da API futura.

## Como rodar o projeto

Pré-requisitos: Node.js e npm instalados.

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento do Expo
npx expo start
```

Depois, abra o projeto em um development build, no emulador Android, no simulador iOS ou no Expo Go, conforme as opções mostradas no terminal. Os builds instaláveis são configurados no arquivo `eas.json` (EAS Build).

## Equipe

Projeto acadêmico desenvolvido em equipe. Integrantes citados no repositório: Marcos Borja Leal. Contribuidores no GitHub: [@GuilhermeStyvem](https://github.com/GuilhermeStyvem), [@AlessandroADS3](https://github.com/AlessandroADS3) e [@Rodrigojesussilva](https://github.com/Rodrigojesussilva).

## Limites importantes

- O DOE+ **não determina se uma pessoa está apta a doar sangue**;
- O aplicativo **não reserva horário** nem faz agendamento com as unidades;
- Nada no app substitui a **avaliação e as orientações do hemocentro**.
