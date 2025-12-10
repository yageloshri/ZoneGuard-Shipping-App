import { Page, Card, BlockStack, Text } from '@shopify/polaris';

export default function SettingsPage() {
  return (
    <Page title="Settings">
      <Card>
        <BlockStack gap="400">
            <Text variant="headingMd" as="h2">General Settings</Text>
            <Text as="p">Manage your app settings here.</Text>
        </BlockStack>
      </Card>
    </Page>
  );
}
