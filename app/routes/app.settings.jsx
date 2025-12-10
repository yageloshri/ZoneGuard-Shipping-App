import { json } from "react-router";
import { useLoaderData, useSubmit, useActionData } from "react-router";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  Text,
  Button,
  Banner,
  Box,
  InlineStack,
  Checkbox
} from '@shopify/polaris';
import { useState, useCallback, useEffect } from "react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  let settings = await prisma.settings.findUnique({
    where: { shop },
  });

  if (!settings) {
    settings = await prisma.settings.create({
      data: {
        shop,
        isActive: true,
      },
    });
  }

  return json({ settings });
};

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();
  
  const isActive = formData.get("isActive") === "true";

  const settings = await prisma.settings.upsert({
    where: { shop },
    update: { isActive },
    create: { shop, isActive },
  });

  return json({ status: "success", settings });
};

export default function SettingsPage() {
  const { settings } = useLoaderData();
  const actionData = useActionData();
  const submit = useSubmit();

  const [isActive, setIsActive] = useState(settings.isActive);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (actionData?.status === "success") {
      setShowToast(true);
    }
  }, [actionData]);

  const handleToggle = useCallback((newChecked) => {
    setIsActive(newChecked);
    submit({ isActive: newChecked }, { method: "POST" });
  }, [submit]);

  return (
    <Page title="Settings">
      <Layout>
        <Layout.Section>
          {showToast && (
            <Box paddingBlockEnd="400">
                <Banner
                title="Settings updated"
                tone="success"
                onDismiss={() => setShowToast(false)}
                />
            </Box>
          )}
          
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">General Settings</Text>
              
              <BlockStack gap="200">
                 <InlineStack align="space-between">
                    <Text as="span">Enable Zone Guard</Text>
                    <Checkbox
                        checked={isActive}
                        onChange={handleToggle}
                        label="Enable App"
                        labelHidden
                    />
                 </InlineStack>
                 <Text as="p" tone="subdued">
                    When disabled, the app will not validate any shipping addresses.
                 </Text>
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
