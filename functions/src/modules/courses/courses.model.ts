import { portfolioModel } from "../portfolio/portfolio.model";

export const coursesModel = {
  async findAll() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    return {
      es: (content.es?.courses || []) as Record<string, any>[],
      en: (content.en?.courses || []) as Record<string, any>[],
      content,
    };
  },

  async save(
    esItems: Record<string, any>[],
    enItems: Record<string, any>[],
    content: Record<string, any>
  ) {
    return portfolioModel.saveAll({
      es: { ...content.es, courses: esItems },
      en: { ...content.en, courses: enItems },
      shared: content.shared,
    });
  },
};
