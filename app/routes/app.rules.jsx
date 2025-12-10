import { data } from "react-router";
import { useLoaderData, useSubmit, useNavigate } from "react-router";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  Text,
  Button,
  IndexTable,
  EmptyState,
  Badge,
  InlineStack
} from '@shopify/polaris';
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { PlusIcon } from '@shopify/polaris-icons';

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const zones = await prisma.zone.findMany({
    where: { shop: session.shop },
    include: { rules: true },
    orderBy: { createdAt: 'desc' },
  });
  return data({ zones });
};

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  
  if (formData.get("action") === "create") {
    const newZone = await prisma.zone.create({
      data: {
        shop: session.shop,
        name: "New Zone",
        description: "Description of the new zone",
        isActive: true,
      },
    });
    return data({ status: "created", zone: newZone });
  }
  
  return null;
};

export default function RulesPage() {
  const { zones } = useLoaderData();
  const submit = useSubmit();
  const navigate = useNavigate();

  const handleCreateZone = () => {
    submit({ action: "create" }, { method: "POST" });
  };

  const resourceName = {
    singular: 'zone',
    plural: 'zones',
  };

  const rowMarkup = zones.map(
    ({ id, name, description, isActive, rules }, index) => (
      <IndexTable.Row
        id={id}
        key={id}
        position={index}
        onClick={() => navigate(`/app/rules/${id}`)}
      >
        <IndexTable.Cell>
          <Text variant="bodyMd" fontWeight="bold" as="span">
            {name}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{description}</IndexTable.Cell>
        <IndexTable.Cell>{rules.length} rules</IndexTable.Cell>
        <IndexTable.Cell>
          {isActive ? <Badge tone="success">Active</Badge> : <Badge tone="critical">Inactive</Badge>}
        </IndexTable.Cell>
      </IndexTable.Row>
    ),
  );

  return (
    <Page 
        title="Zone Rules"
        primaryAction={
            <Button variant="primary" icon={PlusIcon} onClick={handleCreateZone}>
                Create Zone
            </Button>
        }
    >
      <Layout>
        <Layout.Section>
          <Card padding="0">
            {zones.length === 0 ? (
              <EmptyState
                heading="Manage your shipping zones"
                action={{ content: 'Create Zone', onAction: handleCreateZone }}
                image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
              >
                <p>Define rules to restrict shipping based on ZIP codes, weight, or cart value.</p>
              </EmptyState>
            ) : (
              <IndexTable
                resourceName={resourceName}
                itemCount={zones.length}
                headings={[
                  { title: 'Name' },
                  { title: 'Description' },
                  { title: 'Rules' },
                  { title: 'Status' },
                ]}
                selectable={false}
              >
                {rowMarkup}
              </IndexTable>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
