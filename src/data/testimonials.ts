export interface Testimonial {
  id: string;
  name: string;
  role: string;
  office: string;
  location: string;
  avatarInitials: string;
  avatarBg: string;
  rating: number;
  content: string;
  highlight: string;
}

// TODO: substituir por depoimentos reais vindos de clientes do banco de dados
export const testimonials: Testimonial[] = [
  {
    id: "test-1",
    name: "Beatriz Vasconcellos",
    role: "Arquiteta Titular",
    office: "Vasconcellos & Co Arquitetura",
    location: "São Paulo, SP",
    avatarInitials: "BV",
    avatarBg: "bg-[#C85A17]",
    rating: 5,
    highlight: "Acabou a ansiedade de fotos espalhadas no WhatsApp.",
    content:
      "Antes do ObraSync, os clientes mandavam mensagens cobrando atualizações a todo instante. Agora, enviamos o link exclusivo e eles acompanham o avanço de cada cômodo. A percepção de profissionalismo do escritório subiu de nível.",
  },
  {
    id: "test-2",
    name: "Eng. Rafael Mendonça",
    role: "Diretor de Obras",
    office: "Mendonça Engenharia e Construções",
    location: "Belo Horizonte, MG",
    avatarInitials: "RM",
    avatarBg: "bg-[#1F140E]",
    rating: 5,
    highlight: "O cálculo de progresso ponderado reflete o canteiro real.",
    content:
      "Outros softwares dão 50% de conclusão porque metade das etapas foi iniciada, o que não faz sentido quando a estrutura ainda está no início. A ponderação por pesos do ObraSync é matematicamente honesta e precisa.",
  },
  {
    id: "test-3",
    name: "Camila Nogueira",
    role: "Designer de Interiores",
    office: "Studio Nogueira Interiores",
    location: "Curitiba, PR",
    avatarInitials: "CN",
    avatarBg: "bg-[#A25265]",
    rating: 5,
    highlight: "Os relatórios em PDF com nossa logo impressionam na entrega.",
    content:
      "Em um clique geramos o relatório executivo completo com fotos das vistorias e status das etapas para enviar aos clientes e fornecedores. Economizamos pelo menos 6 horas semanais de trabalho manual.",
  },
  {
    id: "test-4",
    name: "Eduardo & Fernanda Lima",
    role: "Clientes Finais (Proprietários)",
    office: "Reforma Residencial 280m²",
    location: "Campinas, SP",
    avatarInitials: "EF",
    avatarBg: "bg-[#856E64]",
    rating: 5,
    highlight: "Sem ter que baixar app nem criar login. Perfeito no celular.",
    content:
      "Éramos muito ocupados para ir à obra durante a semana. Receber o link pelo WhatsApp e abrir a linha do tempo com fotos de alta qualidade nos deu total tranquilidade e transparência durante toda a reforma.",
  },
];
