import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { isWhatsAppConfigured, siteConfig } from "@/config/site";
import { formatRupeesFromPaise } from "@/lib/money";
import {
  OrderItemRequest,
  OrderValidationError,
  PricedOrderLine,
  resolvePricedOrderLines,
} from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { CartItemOption, PublicOrderReceipt } from "@/types/menu";

export { OrderValidationError, resolvePricedOrderLines };
export type { OrderItemRequest, PricedOrderLine };

async function fetchAndPriceItems(items: OrderItemRequest[]) {
  const productIds = Array.from(new Set(items.map((i) => i.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: {
      variants: true,
      options: true,
    },
  });

  const productsById = new Map(products.map((p) => [p.id, p]));
  return resolvePricedOrderLines(items, productsById);
}

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ENT-${datePart}-${randomPart}`;
}

export async function createWebsiteOrder(input: {
  customerName: string;
  phone: string;
  address: string;
  instructions?: string;
  items: OrderItemRequest[];
  idempotencyKey?: string;
}): Promise<PublicOrderReceipt & { receiptToken: string }> {
  if (input.idempotencyKey) {
    const existing = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { items: true },
    });
    if (existing) {
      return {
        orderNumber: existing.orderNumber,
        receiptToken: existing.receiptToken,
        customerName: existing.customerName,
        totalAmount: existing.totalAmount,
        status: existing.status,
        createdAt: existing.createdAt.toISOString(),
        items: existing.items.map((item) => ({
          id: item.id,
          productName: item.productName,
          quantity: item.quantity,
          selectedVariant: item.selectedVariant,
          unitPrice: item.unitPrice,
          extraOptions: (item.extraOptions as unknown as CartItemOption[]) ?? [],
          totalPrice: item.totalPrice,
        })),
      };
    }
  }

  const { lines, totalAmount } = await fetchAndPriceItems(input.items);

  const created = await prisma.$transaction(async (tx) => {
    const orderNumber = generateOrderNumber();
    const receiptToken = crypto.randomBytes(24).toString("hex");

    return tx.order.create({
      data: {
        orderNumber,
        receiptToken,
        customerName: input.customerName.trim(),
        phone: input.phone.trim(),
        address: input.address.trim(),
        instructions: input.instructions?.trim() ? input.instructions.trim() : null,
        totalAmount,
        status: "PENDING",
        idempotencyKey: input.idempotencyKey ?? null,
        items: {
          create: lines.map((line) => ({
            productId: line.productId,
            productName: line.productName,
            quantity: line.quantity,
            selectedVariant: line.selectedVariant,
            unitPrice: line.unitPrice,
            extraOptions: line.extraOptions as unknown as Prisma.InputJsonValue,
            totalPrice: line.totalPrice,
          })),
        },
      },
      include: { items: true },
    });
  });

  return {
    orderNumber: created.orderNumber,
    receiptToken: created.receiptToken,
    customerName: created.customerName,
    totalAmount: created.totalAmount,
    status: created.status,
    createdAt: created.createdAt.toISOString(),
    items: created.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      quantity: item.quantity,
      selectedVariant: item.selectedVariant,
      unitPrice: item.unitPrice,
      extraOptions: (item.extraOptions as unknown as CartItemOption[]) ?? [],
      totalPrice: item.totalPrice,
    })),
  };
}

/**
 * Retrieves a customer order receipt ONLY when the unguessable receiptToken matches.
 * Never returns phone numbers or delivery addresses from this public endpoint.
 */
export async function getAuthorizedOrderReceipt(
  orderNumber: string,
  token: string
): Promise<PublicOrderReceipt | null> {
  if (!token || token.length < 16) {
    return null;
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) return null;

  const expectedBuf = Buffer.from(order.receiptToken);
  const providedBuf = Buffer.from(token);
  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return null;
  }

  return {
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    totalAmount: order.totalAmount,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      quantity: item.quantity,
      selectedVariant: item.selectedVariant,
      unitPrice: item.unitPrice,
      extraOptions: (item.extraOptions as unknown as CartItemOption[]) ?? [],
      totalPrice: item.totalPrice,
    })),
  };
}

export async function generateWhatsAppQuote(input: {
  customerName: string;
  phone: string;
  address: string;
  instructions?: string;
  items: OrderItemRequest[];
}) {
  const { lines, totalAmount } = await fetchAndPriceItems(input.items);

  const itemLines = lines.map((line, index) => {
    const sizeText = line.selectedVariant ? ` (${line.selectedVariant})` : "";
    const optionsText =
      line.extraOptions.length > 0
        ? ` + ${line.extraOptions.map((o) => `${o.name} (${formatRupeesFromPaise(o.additionalPrice)})`).join(", ")}`
        : "";
    return `${index + 1}. ${line.productName}${sizeText}${optionsText} x ${line.quantity} = ${formatRupeesFromPaise(line.totalPrice)}`;
  });

  const messageLines = [
    `*${siteConfig.brandName} — New Order Request*`,
    `Tagline: ${siteConfig.tagline}`,
    "",
    `*Customer:* ${input.customerName.trim()}`,
    `*Mobile:* ${input.phone.trim()}`,
    `*Address:* ${input.address.trim()}`,
    ...(input.instructions?.trim()
      ? [`*Instructions:* ${input.instructions.trim()}`]
      : []),
    "",
    "*Order Items:*",
    ...itemLines,
    "",
    `*Total Payable:* ${formatRupeesFromPaise(totalAmount)}`,
  ];

  const formattedMessage = messageLines.join("\n");
  const configured = isWhatsAppConfigured(siteConfig.contact.whatsappNumber);
  const digits = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  const whatsappUrl = configured
    ? `https://wa.me/${digits}?text=${encodeURIComponent(formattedMessage)}`
    : null;

  return {
    configured,
    whatsappUrl,
    formattedMessage,
    totalAmount,
    lines,
  };
}
