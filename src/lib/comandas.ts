import type { Prisma } from "@/generated/prisma";

type TxClient = Prisma.TransactionClient;

export async function recalculateOrderTotal(tx: TxClient, orderId: string) {
  const items = await tx.orderItem.findMany({ where: { orderId } });
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  await tx.order.update({ where: { id: orderId }, data: { total } });
}
