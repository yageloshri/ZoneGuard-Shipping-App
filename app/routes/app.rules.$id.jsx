import { json, redirect } from "react-router";
import { useLoaderData, useSubmit, useNavigate, useActionData } from "react-router";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  Text,
  TextField,
  Button,
  Select,
  Banner,
  InlineStack,
  Box,
  Checkbox,
  Divider
} from '@shopify/polaris';
import { useState, useCallback, useEffect } from "react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { DeleteIcon } from '@shopify/polaris-icons';

export const loader = async ({ request, params }) => {
  const { session } = await authenticate.admin(request);
  const zoneId = parseInt(params.id);

  const zone = await prisma.zone.findUnique({
    where: { id: zoneId },
    include: { rules: true },
  });

  if (!zone || zone.shop !== session.shop) {
    return redirect("/app/rules");
  }

  return json({ zone });
};

export const action = async ({ request, params }) => {
  const { session } = await authenticate.admin(request);
  const zoneId = parseInt(params.id);
  const formData = await request.formData();
  const actionType = formData.get("actionType");

  if (actionType === "deleteZone") {
    await prisma.zone.delete({ where: { id: zoneId } });
    return redirect("/app/rules");
  }

  if (actionType === "updateZone") {
    const name = formData.get("name");
    const description = formData.get("description");
    const isActive = formData.get("isActive") === "true";

    await prisma.zone.update({
      where: { id: zoneId },
      data: { name, description, isActive },
    });
    return json({ status: "success", message: "Zone updated" });
  }

  if (actionType === "addRule") {
    const type = formData.get("type");
    const condition = formData.get("condition");
    const value = formData.get("value");

    await prisma.rule.create({
      data: {
        zoneId,
        type,
        condition,
        value,
      },
    });
    return json({ status: "success", message: "Rule added" });
  }

  if (actionType === "deleteRule") {
    const ruleId = parseInt(formData.get("ruleId"));
    await prisma.rule.delete({ where: { id: ruleId } });
    return json({ status: "success", message: "Rule deleted" });
  }

  return null;
};

export default function ZoneDetailsPage() {
  const { zone } = useLoaderData();
  const submit = useSubmit();
  const navigate = useNavigate();
  const actionData = useActionData();

  const [name, setName] = useState(zone.name);
  const [description, setDescription] = useState(zone.description || "");
  const [isActive, setIsActive] = useState(zone.isActive);
  
  // Rule form state
  const [ruleType, setRuleType] = useState("ZIP_CODE");
  const [ruleCondition, setRuleCondition] = useState("EQUALS");
  const [ruleValue, setRuleValue] = useState("");

  const handleUpdateZone = () => {
    submit({ 
        actionType: "updateZone", 
        name, 
        description, 
        isActive: String(isActive) 
    }, { method: "POST" });
  };

  const handleDeleteZone = () => {
    if (confirm("Are you sure you want to delete this zone?")) {
        submit({ actionType: "deleteZone" }, { method: "POST" });
    }
  };

  const handleAddRule = () => {
    submit({ 
        actionType: "addRule", 
        type: ruleType, 
        condition: ruleCondition, 
        value: ruleValue 
    }, { method: "POST" });
    setRuleValue("");
  };

  const handleDeleteRule = (ruleId) => {
    submit({ actionType: "deleteRule", ruleId }, { method: "POST" });
  };

  const ruleTypeOptions = [
    { label: 'ZIP Code', value: 'ZIP_CODE' },
    { label: 'Cart Weight', value: 'WEIGHT' },
    { label: 'Cart Total Price', value: 'PRICE' },
  ];

  const conditionOptions = [
    { label: 'Equals', value: 'EQUALS' },
    { label: 'Contains', value: 'CONTAINS' },
    { label: 'Starts With', value: 'STARTS_WITH' },
    { label: 'Greater Than', value: 'GREATER_THAN' },
    { label: 'Less Than', value: 'LESS_THAN' },
  ];

  return (
    <Page 
        title={zone.name}
        breadcrumbs={[{ content: 'Rules', url: '/app/rules' }]}
        primaryAction={{ content: 'Save', onAction: handleUpdateZone }}
        secondaryActions={[{ content: 'Delete Zone', destructive: true, onAction: handleDeleteZone }]}
    >
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">Zone Details</Text>
              <TextField label="Name" value={name} onChange={setName} autoComplete="off" />
              <TextField label="Description" value={description} onChange={setDescription} autoComplete="off" multiline={3} />
              <InlineStack align="space-between">
                 <Text>Active</Text>
                 <Checkbox checked={isActive} onChange={setIsActive} label="Active" labelHidden />
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">Rules</Text>
              <Text tone="subdued">Add rules to define when this zone matches.</Text>
              
              <Box padding="400" background="bg-surface-secondary" borderRadius="200">
                <BlockStack gap="300">
                    <InlineStack gap="300" align="start">
                        <div style={{flex: 1}}>
                            <Select
                                label="Type"
                                options={ruleTypeOptions}
                                onChange={setRuleType}
                                value={ruleType}
                            />
                        </div>
                        <div style={{flex: 1}}>
                            <Select
                                label="Condition"
                                options={conditionOptions}
                                onChange={setRuleCondition}
                                value={ruleCondition}
                            />
                        </div>
                        <div style={{flex: 2}}>
                             <TextField
                                label="Value"
                                value={ruleValue}
                                onChange={setRuleValue}
                                autoComplete="off"
                                placeholder="e.g. 90210"
                            />
                        </div>
                        <div style={{marginTop: '28px'}}>
                            <Button onClick={handleAddRule} disabled={!ruleValue}>Add Rule</Button>
                        </div>
                    </InlineStack>
                </BlockStack>
              </Box>

              {zone.rules.length > 0 && (
                  <BlockStack gap="200">
                    <Divider />
                    {zone.rules.map((rule) => (
                        <InlineStack key={rule.id} align="space-between" blockAlign="center">
                            <Text>
                                <b>{ruleTypeOptions.find(o => o.value === rule.type)?.label}</b>{' '}
                                {conditionOptions.find(o => o.value === rule.condition)?.label.toLowerCase()}{' '}
                                <b>{rule.value}</b>
                            </Text>
                            <Button 
                                icon={DeleteIcon} 
                                tone="critical" 
                                variant="plain" 
                                onClick={() => handleDeleteRule(rule.id)} 
                            />
                        </InlineStack>
                    ))}
                  </BlockStack>
              )}
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

