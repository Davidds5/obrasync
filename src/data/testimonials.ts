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

/**
 * 📢 Depoimentos de Clientes:
 * Seção temporariamente desativada na landing page até a coleta
 * e autorização formal de depoimentos reais de arquitetos e escritórios clientes.
 */
export const testimonials: Testimonial[] = [];
