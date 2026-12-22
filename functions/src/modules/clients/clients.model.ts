import { portfolioModel } from "../portfolio/portfolio.model";

export interface ClientItem {
  id: string;
  name: string;
  logo?: string;
  website?: string;
}

export const clientsModel = {
  async findAll() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    const clients = (content.es?.clients || content.en?.clients || []) as ClientItem[];
    return { clients, content };
  },

  async save(clients: ClientItem[], content: Record<string, any>) {
    return portfolioModel.saveAll({
      es: { ...content.es, clients },
      en: { ...content.en, clients },
      shared: content.shared,
    });
  },
};
