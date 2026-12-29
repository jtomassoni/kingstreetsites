export type ToolId = "meals" | "movies" | "projects" | "arcade" | "playground";

export type ToolAccess = {
  /** Must be signed in (SUPER_ADMIN_USERS or APP_USERS). */
  requireAuth: true;
  /** Household tools never imply CRM; CRM is super-admin only. */
  businessAdmin: false;
};

export type ToolDefinition = {
  id: ToolId;
  title: string;
  /** Short label for mobile tab bars. */
  shortTitle: string;
  description: string;
  /** Lucide icon name used by the dashboard. */
  icon: "UtensilsCrossed" | "Clapperboard" | "ListTodo" | "Gamepad2" | "Code2";
  href: string;
  access: ToolAccess;
  /** When false, the tool route is a documented stub. */
  implemented: boolean;
};

export const TOOLS: readonly ToolDefinition[] = [
  {
    id: "meals",
    title: "Meal Planner",
    shortTitle: "Meals",
    description: "Shared weekly plans, recipes, and grocery lists for the household.",
    icon: "UtensilsCrossed",
    href: "/tools/meals",
    access: { requireAuth: true, businessAdmin: false },
    implemented: true,
  },
  {
    id: "movies",
    title: "Movie List",
    shortTitle: "Movies",
    description:
      "TV schedule we’re watching, plus a movie wishlist with James/Mary thumbs.",
    icon: "Clapperboard",
    href: "/tools/movies",
    access: { requireAuth: true, businessAdmin: false },
    implemented: true,
  },
  {
    id: "projects",
    title: "House Projects",
    shortTitle: "Projects",
    description:
      "Big home projects with budgets, estimates, actuals, and comments.",
    icon: "ListTodo",
    href: "/tools/projects",
    access: { requireAuth: true, businessAdmin: false },
    implemented: true,
  },
  {
    id: "arcade",
    title: "Shoot ’Em Up",
    shortTitle: "Arcade",
    description: "Hold the Lane — a portrait shooter for quick rounds.",
    icon: "Gamepad2",
    href: "/tools/arcade",
    access: { requireAuth: true, businessAdmin: false },
    implemented: true,
  },
  {
    id: "playground",
    title: "Dev Playground",
    shortTitle: "Play",
    description:
      "Classic interview patterns, then the same ideas in AI and workflow problems — with a coach.",
    icon: "Code2",
    href: "/tools/playground",
    access: { requireAuth: true, businessAdmin: false },
    implemented: true,
  },
] as const;

export function getTool(id: ToolId): ToolDefinition {
  const tool = TOOLS.find((t) => t.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}

export function toolsNavItems() {
  return TOOLS.map((t) => ({
    id: t.id,
    title: t.title,
    shortTitle: t.shortTitle,
    icon: t.icon,
    href: t.href,
    implemented: t.implemented,
  }));
}
