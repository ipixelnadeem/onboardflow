import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";

const dbPath = path.resolve(process.cwd(), "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting OnboardFlow local SQLite database seeding...");

  // 1. Create Default Workspace
  const workspace = await prisma.workspace.upsert({
    where: { slug: "acme-corp" },
    update: {},
    create: {
      name: "Acme Corp Enterprise",
      slug: "acme-corp",
    },
  });
  console.log(`✅ Workspace created: ${workspace.name} (${workspace.id})`);

  // 2. Create Provider User
  const user = await prisma.user.upsert({
    where: { email: "john@acme.com" },
    update: {},
    create: {
      name: "John Doe",
      email: "john@acme.com",
      role: "OWNER",
      workspaceId: workspace.id,
    },
  });
  console.log(`✅ User created: ${user.name} (${user.email})`);

  // 3. Create Form Template
  const template = await prisma.template.create({
    data: {
      title: "Standard Enterprise Vendor Onboarding",
      description: "Intake form for collecting corporate tax identifiers, incorporation certificates, and primary contact details.",
      workspaceId: workspace.id,
      createdById: user.id,
      fields: {
        create: [
          {
            label: "Company Legal Name",
            description: "Registered legal entity title",
            fieldType: "TEXT",
            required: true,
            order: 1,
          },
          {
            label: "Tax Identification Number / EIN",
            description: "Official 9-digit Tax ID",
            fieldType: "NUMBER",
            required: true,
            order: 2,
          },
          {
            label: "Incorporation Certificate",
            description: "Upload business registration document (PNG, JPEG, WebP, PDF)",
            fieldType: "FILE_UPLOAD",
            required: true,
            order: 3,
            validationRules: JSON.stringify({
              maxFileSize: 10485760,
              allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
              minWidth: 400,
              minHeight: 400,
              sanitizeImage: true,
            }),
          },
        ],
      },
    },
  });
  console.log(`✅ Form Template created: ${template.title}`);

  // 4. Create Client Intake Portal
  const portal = await prisma.portal.upsert({
    where: { magicToken: "demo-token-123" },
    update: {},
    create: {
      title: "Acme Corp Enterprise Intake",
      description: "Client onboarding magic link portal",
      workspaceId: workspace.id,
      templateId: template.id,
      createdById: user.id,
      magicToken: "demo-token-123",
      clientName: "Alex Morgan",
      clientEmail: "alex.morgan@acmeinc.com",
      status: "IN_PROGRESS",
    },
  });
  console.log(`✅ Client Intake Portal created: ${portal.title} (Token: ${portal.magicToken})`);

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
