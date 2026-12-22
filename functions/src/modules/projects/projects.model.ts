import { portfolioModel } from "../portfolio/portfolio.model";

export const projectsModel = {
  async findAll() {
    const content = await portfolioModel.getContent();
    if (!content) return null;
    return {
      es: (content.es?.projects || []) as Record<string, any>[],
      en: (content.en?.projects || []) as Record<string, any>[],
      content,
    };
  },

  async save(
    esProjects: Record<string, any>[],
    enProjects: Record<string, any>[],
    content: Record<string, any>
  ) {
    return portfolioModel.saveAll({
      es: { ...content.es, projects: esProjects },
      en: { ...content.en, projects: enProjects },
      shared: content.shared,
    });
  },
};
