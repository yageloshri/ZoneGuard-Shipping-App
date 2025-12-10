import { Page, Card, Text, BlockStack } from '@shopify/polaris';

export default function RulesPage() {
  return (
    <Page title="Zone Rules">
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" as="h2">Configure Shipping Zones</Text>
          <Text as="p">Configure your shipping zones and restrictions here.</Text>
          <Text as="p" tone="subdued">No rules configured yet.</Text>
        </BlockStack>
      </Card>
    </Page>
  );
}
