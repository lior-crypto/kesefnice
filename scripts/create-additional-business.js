const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createAdditionalBusiness() {
  try {
    console.log('Creating additional business...');
    
    // Get the first user
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ No users found. Please create a user first.');
      return;
    }
    
    console.log(`👤 Using user: ${user.email}`);
    
    // Create a second business
    const business = await prisma.business.create({
      data: {
        ownerId: user.id,
        name: 'חנות בגדים',
        sector: 'RETAIL',
        minMargin: 0.4,
      }
    });
    
    console.log(`🏢 Created business: ${business.name}`);
    
    // Create sample data for the second business
    const fixedExpenses = await Promise.all([
      prisma.fixedExpense.create({
        data: {
          businessId: business.id,
          name: 'שכירות חנות',
          amount: 5000,
          frequency: 'MONTHLY',
        }
      }),
      prisma.fixedExpense.create({
        data: {
          businessId: business.id,
          name: 'ביטוח חנות',
          amount: 12000,
          frequency: 'YEARLY',
        }
      })
    ]);
    
    console.log(`📝 Created ${fixedExpenses.length} fixed expenses for second business`);
    
    const variableExpenses = await Promise.all([
      prisma.variableExpense.create({
        data: {
          businessId: business.id,
          name: 'קניית בגדים',
          amount: 3000,
          date: new Date('2024-01-20'),
        }
      }),
      prisma.variableExpense.create({
        data: {
          businessId: business.id,
          name: 'תחזוקה',
          amount: 200,
          date: new Date('2024-01-18'),
        }
      })
    ]);
    
    console.log(`📝 Created ${variableExpenses.length} variable expenses for second business`);
    
    const revenues = await Promise.all([
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 8000,
          source: 'מכירת בגדים',
          date: new Date('2024-01-25'),
        }
      }),
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 4500,
          source: 'מכירת נעליים',
          date: new Date('2024-01-22'),
        }
      })
    ]);
    
    console.log(`💰 Created ${revenues.length} revenues for second business`);
    
    console.log('✅ Additional business created successfully!');
    console.log(`🏢 Second Business ID: ${business.id}`);
    console.log('Now you can test switching between businesses.');
    
  } catch (error) {
    console.error('❌ Error creating additional business:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdditionalBusiness();
