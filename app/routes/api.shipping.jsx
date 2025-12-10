import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.public.appProxy(request);

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const shop = session.shop;
  const url = new URL(request.url);
  
  // Parameters sent from the storefront
  const zip = url.searchParams.get("zip") || "";
  const country = url.searchParams.get("country") || "";
  const weight = parseFloat(url.searchParams.get("weight") || "0");
  const price = parseFloat(url.searchParams.get("price") || "0");

  try {
      // 1. Check Global Settings
      const settings = await prisma.settings.findUnique({
        where: { shop },
      });

      if (settings && !settings.isActive) {
        return jsonResponse({ ok: true, status: "allowed", message: "Validation disabled" });
      }

      // 2. Fetch Active Zones
      const zones = await prisma.zone.findMany({
        where: { shop, isActive: true },
        include: { rules: true },
      });

      let blocked = false;
      let blockReason = "";

      // 3. Check Rules
      // Logic: If any zone matches, we consider it a "restricted" zone (Blocking).
      // You could invert this logic depending on requirement (Allow-list vs Block-list).
      // Based on "Zone Guard", we assume these are Guarded/Blocked zones.

      for (const zone of zones) {
        // A zone matches if ALL of its rules match? Or ANY? 
        // Usually, a Zone is defined by a set of criteria. 
        // Let's assume a Zone matches if ALL rules in it match (AND logic).
        // e.g. Country=US AND Zip=90210.
        
        if (zone.rules.length === 0) continue;

        let zoneMatches = true;

        for (const rule of zone.rules) {
            let ruleMatches = false;
            
            const valueToCheck = rule.value.toLowerCase();

            switch (rule.type) {
                case "ZIP_CODE":
                    // Simple check. In reality, support ranges/wildcards is better.
                    const inputZip = zip.toLowerCase();
                    if (rule.condition === "EQUALS") ruleMatches = inputZip === valueToCheck;
                    if (rule.condition === "CONTAINS") ruleMatches = inputZip.includes(valueToCheck);
                    if (rule.condition === "STARTS_WITH") ruleMatches = inputZip.startsWith(valueToCheck);
                    break;
                
                case "WEIGHT":
                    const ruleWeight = parseFloat(rule.value);
                    if (rule.condition === "GREATER_THAN") ruleMatches = weight > ruleWeight;
                    if (rule.condition === "LESS_THAN") ruleMatches = weight < ruleWeight;
                    if (rule.condition === "EQUALS") ruleMatches = weight === ruleWeight;
                    break;

                case "PRICE":
                    const rulePrice = parseFloat(rule.value);
                    if (rule.condition === "GREATER_THAN") rulePrice < price; // Wait, price > ruleValue
                    if (rule.condition === "GREATER_THAN") ruleMatches = price > rulePrice;
                    if (rule.condition === "LESS_THAN") ruleMatches = price < rulePrice;
                    if (rule.condition === "EQUALS") ruleMatches = price === rulePrice;
                    break;
            }

            if (!ruleMatches) {
                zoneMatches = false;
                break; 
            }
        }

        if (zoneMatches) {
            blocked = true;
            blockReason = zone.description || `Shipping not available to ${zone.name}`;
            break; 
        }
      }

      if (blocked) {
         return jsonResponse({ 
            ok: false, 
            status: "blocked", 
            message: `⚠️ ${blockReason}` 
         });
      }

      return jsonResponse({ 
        ok: true, 
        status: "available", 
        message: "✅ Shipping available" 
      });

  } catch (error) {
    console.error("Shipping validation error:", error);
    return jsonResponse({ ok: true, status: "error", message: "Validation error, defaulting to allowed." });
  }
};

function jsonResponse(data) {
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
  });
}
