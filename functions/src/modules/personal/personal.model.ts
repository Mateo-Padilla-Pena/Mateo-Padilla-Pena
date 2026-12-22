import { portfolioModel } from "../portfolio/portfolio.model";

export const personalModel = {
  async get() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    return {
      es: content.es?.personal || {},
      en: content.en?.personal || {},
      content,
    };
  },

  async save(
    esPersonal: Record<string, any>,
    enPersonal: Record<string, any>,
    content: Record<string, any>
  ) {
    return portfolioModel.saveAll({
      es: { ...content.es, personal: esPersonal },
      en: { ...content.en, personal: enPersonal },
      shared: content.shared,
    });
  },
};
