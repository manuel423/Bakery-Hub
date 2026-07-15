import { Router, type IRouter } from "express";
import { db, cateringOrdersTable } from "@workspace/db";
import {
  CreateCateringOrderBody,
  CreateCateringOrderResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/catering-orders", async (req, res): Promise<void> => {
  const body = CreateCateringOrderBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { eventDate, ...rest } = body.data;
  const eventDateString =
    eventDate instanceof Date
      ? eventDate.toISOString().slice(0, 10)
      : eventDate;

  const [order] = await db
    .insert(cateringOrdersTable)
    .values({ ...rest, eventDate: eventDateString })
    .returning();

  req.log.info({ orderId: order.id }, "Catering order created");

  res.status(201).json(CreateCateringOrderResponse.parse(order));
});

export default router;
