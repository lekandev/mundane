import { Polar } from "@polar-sh/sdk";

const polar = new Polar({ accessToken: process.env.POLAR_ACCESS_TOKEN });

export async function createCheckout({ workspaceId, plan, successUrl }) {
  const productId =
    plan === "team"
      ? process.env.NEXT_PUBLIC_POLAR_PRODUCT_ID_TEAM
      : process.env.NEXT_PUBLIC_POLAR_PRODUCT_ID_PRO;

  const checkout = await polar.checkouts.create({
    productId,
    successUrl,
    metadata: { workspaceId },
  });

  return checkout.url;
}

export async function getSubscription(subscriptionId) {
  return polar.subscriptions.get(subscriptionId);
}

export async function cancelSubscription(subscriptionId) {
  return polar.subscriptions.cancel(subscriptionId);
}

/**
 * Verify Polar webhook signature.
 * Returns parsed event or throws on invalid signature.
 */
export function verifyWebhook(body, signature) {
  const crypto = require("crypto");
  const expected = crypto
    .createHmac("sha256", process.env.POLAR_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");

  if (signature !== expected) {
    throw new Error("Invalid Polar webhook signature");
  }

  return JSON.parse(body);
}
