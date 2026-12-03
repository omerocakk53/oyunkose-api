import type { Category, Game, GameCategory } from "@prisma/client";

type GameWithCategories = Game & {
  categories: (GameCategory & { category: Category })[];
};

export function serializeGame(game: GameWithCategories) {
  return {
    id: game.id,
    slug: game.slug,
    title: game.title,
    tagline: game.tagline,
    description: game.description,
    howToPlay: game.howToPlay,
    tips: game.tips,
    embedPath: game.embedPath,
    icon: game.icon,
    difficulty: game.difficulty,
    orientation: game.orientation,
    featured: game.featured,
    published: game.published,
    plays: game.plays,
    createdAt: game.createdAt,
    updatedAt: game.updatedAt,
    categories: game.categories.map(({ category }) => ({
      id: category.id,
      slug: category.slug,
      name: category.name,
      icon: category.icon,
    })),
  };
}
