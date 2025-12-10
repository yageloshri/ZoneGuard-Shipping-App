import { useLoaderData, useSubmit } from "react-router";
import { authenticate, MONTHLY_PLAN } from "../shopify.server";
import { Page, Layout, Card, Text, Button, BlockStack, Banner, Box } from "@shopify/polaris";

export const loader = async ({ request }) => {
  const { billing } = await authenticate.admin(request);
  
  try {
    const billingCheck = await billing.check({
      plans: [MONTHLY_PLAN],
      isTest: true,
    });

    return { hasPayment: billingCheck };
  } catch (error) {
    return { hasPayment: false };
  }
};

export const action = async ({ request }) => {
  const { billing } = await authenticate.admin(request);
  
  // Construct real-time URL
  const url = new URL(request.url);
  // Takes current host (Cloudflare) and enforces HTTPS
  const returnUrl = `https://${url.host}/app`;
  
  console.log("🔄 Redirecting back to:", returnUrl);

  await billing.request({
    plan: MONTHLY_PLAN,
    isTest: true,
    returnUrl: returnUrl,
  });

  return null;
};

export default function Index() {
  const { hasPayment } = useLoaderData();
  const submit = useSubmit();

  const handlePurchase = () => {
    submit({}, { method: "POST" });
  };

  return (
    <Page title="Dashboard">
      <Layout>
        <Layout.Section>
          {hasPayment ? (
            <Banner
              title="Subscription Active"
              tone="success"
            >
              <p>The application is running and active.</p>
            </Banner>
          ) : (
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">
                  ⚠️ Activation Required
                </Text>
                <Text as="p">
                  To use the application, you must activate the subscription ($9.99/month).
                </Text>
                <Box>
                  <Button variant="primary" onClick={handlePurchase}>
                    Activate Subscription 💳
                  </Button>
                </Box>
              </BlockStack>
            </Card>
          )}
        </Layout.Section>
        
        {hasPayment && (
            <Layout.Section>
                <Card>
                    <BlockStack gap="200">
                        <Text variant="headingMd" as="h2">Welcome to Zone Guard</Text>
                        <Text as="p">Use the menu to configure shipping zones and rules.</Text>
                    </BlockStack>
                </Card>
            </Layout.Section>
        )}
      </Layout>
    </Page>
  );
}
