import { portfolioModel } from "../portfolio/portfolio.model";

export const languagesModel = {
  async findAll() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    return {
      es: (content.es?.languages || []) as Record<string, any>[],
      en: (content.en?.languages || []) as Record<string, any>[],
      content,
    };
  },

  async save(
    esItems: Record<string, any>[],
    enItems: Record<string, any>[],
    content: Record<string, any>
  ) {
    return portfolioModel.saveAll({
      es: { ...content.es, languages: esItems },
      en: { ...content.en, languages: enItems },
      shared: content.shared,
    });
  },
};
