import DocumentPage from "../components/DocumentPage";

export default function Termos() {
  return (
    <DocumentPage
      title="Termos de uso"
      intro="Condições de uso da versão de demonstração do DOE+. O responsável pelo produto precisa revisar este texto e acrescentar identificação e contato antes de publicar a versão final."
      sections={[
        {
          title: "Informações de saúde",
          body: "O conteúdo educativo sobre tipos sanguíneos não substitui avaliação clínica. A equipe do hemocentro decide se a pessoa pode doar e qual intervalo deve seguir.",
        },
        {
          title: "Unidades e horários",
          body: "Os endereços e contatos vêm do Cadastro Nacional de Estabelecimentos de Saúde (CNES), que pode conter dados desatualizados ou locais que não atendem doadores. Ligue para o serviço antes de se deslocar.",
        },
        {
          title: "Agendamento e estoque",
          body: "O DOE+ ainda não consulta vagas de doação nem confirma reservas, e não fornece níveis de estoque sanguíneo em tempo real. A tela de agenda serve para escolher uma data de preferência e ligar para a unidade.",
        },
        {
          title: "Urgências",
          body: "O aplicativo não é um serviço de emergência. Para atendimento urgente, procure os serviços de saúde oficiais da sua região.",
        },
      ]}
    />
  );
}
