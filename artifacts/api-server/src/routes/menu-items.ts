import { Router, type IRouter } from "express";
import { and, avg, count, eq, ilike, desc, sql } from "drizzle-orm";
import { db, menuItemsTable, ratingsTable } from "@workspace/db";
import {
  ListMenuItemsQueryParams,
  ListMenuItemsResponse,
  ListFeaturedMenuItemsResponse,
  GetMenuItemParams,
  GetMenuItemResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function menuItemWithRatingsSelection() {
  return {
    id: menuItemsTable.id,
    categoryId: menuItemsTable.categoryId,
    name: menuItemsTable.name,
    description: menuItemsTable.description,
    priceCents: menuItemsTable.priceCents,
    imageUrl: menuItemsTable.imageUrl,
    isAvailable: menuItemsTable.isAvailable,
    tags: menuItemsTable.tags,
    createdAt: menuItemsTable.createdAt,
    averageRating: avg(ratingsTable.rating).mapWith((v: string | null) =>
      v === null ? null : Math.round(Number(v) * 10) / 10,
    ),
    ratingCount: count(ratingsTable.id).mapWith(Number),
  };
}

// IMPORTANT: this route must be registered before "/menu-items/:id" so it
// isn't shadowed by the numeric id param route.
router.get("/menu-items/featured", async (req, res): Promise<void> => {
  req.log.info("Listing featured menu items");
  const items = await db
    .select(menuItemWithRatingsSelection())
    .from(menuItemsTable)
    .leftJoin(ratingsTable, eq(ratingsTable.menuItemId, menuItemsTable.id))
    .where(eq(menuItemsTable.isAvailable, true))
    .groupBy(menuItemsTable.id)
    .orderBy(
      desc(sql`coalesce(${avg(ratingsTable.rating)}, 0)`),
      desc(count(ratingsTable.id)),
    )
    .limit(6);

  res.json(ListFeaturedMenuItemsResponse.parse(items));
});

router.get("/menu-items", async (req, res): Promise<void> => {
  const parsedQuery = ListMenuItemsQueryParams.safeParse(req.query);
  if (!parsedQuery.success) {
    res.status(400).json({ error: parsedQuery.error.message });
    return;
  }

  const { categoryId, search } = parsedQuery.data;
  const conditions = [];
  if (categoryId !== undefined) {
    conditions.push(eq(menuItemsTable.categoryId, categoryId));
  }
  if (search) {
    conditions.push(ilike(menuItemsTable.name, `%${search}%`));
  }

  req.log.info({ categoryId, search }, "Listing menu items");

  const items = await db
    .select(menuItemWithRatingsSelection())
    .from(menuItemsTable)
    .leftJoin(ratingsTable, eq(ratingsTable.menuItemId, menuItemsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .groupBy(menuItemsTable.id)
    .orderBy(menuItemsTable.name);

  res.json(ListMenuItemsResponse.parse(items));
});

router.get("/menu-items/:id", async (req, res): Promise<void> => {
  const params = GetMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .select(menuItemWithRatingsSelection())
    .from(menuItemsTable)
    .leftJoin(ratingsTable, eq(ratingsTable.menuItemId, menuItemsTable.id))
    .where(eq(menuItemsTable.id, params.data.id))
    .groupBy(menuItemsTable.id);

  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }

  res.json(GetMenuItemResponse.parse(item));
});

export default router;
