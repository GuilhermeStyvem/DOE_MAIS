import DocumentPage from "../components/DocumentPage";

export default function Privacidade() {
  return (
    <DocumentPage
      title="Privacidade"
      intro="Resumo do funcionamento atual do protótipo DOE+. Antes de publicar contas e serviços conectados, o responsável pelo app precisa completar esta política com sua identificação, contato e prazos de retenção."
      sections={[
        {
          title: "Diretório de unidades",
          body: "A lista consulta os serviços de hemoterapia cadastrados no CNES para o Distrito Federal. A consulta envia os filtros públicos da região ao Ministério da Saúde; não envia seu nome, e-mail ou tipo sanguíneo.",
        },
        {
          title: "Localização do aparelho",
          body: "O app solicita localização somente quando você escolhe ordenar unidades por proximidade. A distância é calculada no aparelho e as coordenadas não são enviadas pelo DOE+.",
        },
        {
          title: "Conta e dados pessoais",
          body: "Nesta versão local, cadastro, perfil, foto, preferências, registros manuais de doação e planejamento da Agenda ficam no armazenamento do aparelho. A senha não é guardada em texto puro. A recuperação de senha local não verifica a propriedade do e-mail. Quando houver sincronização com backend, o responsável deverá informar controlador, operadores, armazenamento, retenção e canal para pedidos de titulares.",
        },
        {
          title: "Contato e atualização",
          body: "Este protótipo ainda não informa um controlador de dados nem um canal oficial de privacidade. Os dados locais permanecem no dispositivo e podem ser removidos ao apagar os dados ou desinstalar o app. Não use a versão de demonstração para dados sensíveis até que a política completa seja publicada.",
        },
      ]}
    />
  );
}
