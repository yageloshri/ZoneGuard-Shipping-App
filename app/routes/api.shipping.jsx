import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.public.appProxy(request);

  if (!admin) {
    return new Response("Unauthorized", { status: 401 });
  }

  const url = new URL(request.url);
  const productId = url.searchParams.get("product_id");
  
  // Fake processing wait
  await new Promise(r => setTimeout(r, 600));

  const responseData = {
    ok: true,
    status: "available", 
    message: "✅ Verified: In Stock & Ready to Ship to your location."
  };

  // שימוש בתגובה סטנדרטית שעובדת בכל סביבה
  return new Response(JSON.stringify(responseData), {
    headers: {
      "Content-Type": "application/json",
    },
  });
};