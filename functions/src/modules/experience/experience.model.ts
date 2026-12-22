import { portfolioModel } from "../portfolio/portfolio.model";

export const experienceModel = {
  async findAll() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    return {
      es: (content.es?.experience || []) as Record<string, any>[],
      en: (content.en?.experience || []) as Record<string, any>[],
      content,
    };
  },

  async save(
    esItems: Record<string, any>[],
    enItems: Record<string, any>[],
    content: Record<string, any>
  ) {
    return portfolioModel.saveAll({
      es: { ...content.es, experience: esItems },
      en: { ...content.en, experience: enItems },
      shared: content.shared,
    });
  },
};
