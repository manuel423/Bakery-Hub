import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, menuItemsTable, ratingsTable } from "@workspace/db";
import {
  ListMenuItemRatingsParams,
  ListMenuItemRatingsResponse,
  CreateMenuItemRatingParams,
  CreateMenuItemRatingBody,
  CreateMenuItemRatingResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/menu-items/:id/ratings", async (req, res): Promise<void> => {
  const params = ListMenuItemRatingsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const ratings = await db
    .select()
    .from(ratingsTable)
    .where(eq(ratingsTable.menuItemId, params.data.id))
    .orderBy(ratingsTable.createdAt);

  res.json(ListMenuItemRatingsResponse.parse(ratings));
});

router.post("/menu-items/:id/ratings", async (req, res): Promise<void> => {
  const params = CreateMenuItemRatingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = CreateMenuItemRatingBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [menuItem] = await db
    .select({ id: menuItemsTable.id })
    .from(menuItemsTable)
    .where(eq(menuItemsTable.id, params.data.id));

  if (!menuItem) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }

  const [rating] = await db
    .insert(ratingsTable)
    .values({ ...body.data, menuItemId: params.data.id })
    .returning();

  res.status(201).json(CreateMenuItemRatingResponse.parse(rating));
});

export default router;
