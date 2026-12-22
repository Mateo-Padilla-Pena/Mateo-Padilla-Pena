import { portfolioModel } from "../portfolio/portfolio.model";

export const skillsModel = {
  async get() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    return {
      es: content.es?.skills || {},
      en: content.en?.skills || {},
      content,
    };
  },

  async save(
    esSkills: Record<string, any>,
    enSkills: Record<string, any>,
    content: Record<string, any>
  ) {
    return portfolioModel.saveAll({
      es: { ...content.es, skills: esSkills },
      en: { ...content.en, skills: enSkills },
      shared: content.shared,
    });
  },
};
