import { portfolioModel } from "../portfolio/portfolio.model";

export const certificatesModel = {
  async findAll() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    return {
      es: (content.es?.certifications || []) as Record<string, any>[],
      en: (content.en?.certifications || []) as Record<string, any>[],
      content,
    };
  },

  async save(
    esItems: Record<string, any>[],
    enItems: Record<string, any>[],
    content: Record<string, any>
  ) {
    return portfolioModel.saveAll({
      es: { ...content.es, certifications: esItems },
      en: { ...content.en, certifications: enItems },
      shared: content.shared,
    });
  },
};
