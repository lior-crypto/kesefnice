const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createSampleData() {
  try {
    console.log('Creating sample data...');
    
    // Get the first user
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('❌ No users found. Please create a user first.');
      return;
    }
    
    console.log(`👤 Using user: ${user.email}`);
    
    // Create a sample business
    const business = await prisma.business.create({
      data: {
        ownerId: user.id,
        name: 'עסק לדוגמה',
        sector: 'OTHER',
        minMargin: 0.3,
      }
    });
    
    console.log(`🏢 Created business: ${business.name}`);
    
    // Create sample fixed expenses
    const fixedExpenses = await Promise.all([
        prisma.fixedExpense.create({
          data: {
            businessId: business.id,
            name: 'שכירות משרד',
            amount: 3500,
            frequency: 'MONTHLY',
          }
        }),
        prisma.fixedExpense.create({
          data: {
            businessId: business.id,
            name: 'ביטוח',
            amount: 9600,
            frequency: 'YEARLY',
          }
        }),
        prisma.fixedExpense.create({
          data: {
            businessId: business.id,
            name: 'אינטרנט וטלפון',
            amount: 150,
            frequency: 'MONTHLY',
          }
        })
    ]);
    
    console.log(`📝 Created ${fixedExpenses.length} fixed expenses`);
    
    // Create sample variable expenses
    const variableExpenses = await Promise.all([
      prisma.variableExpense.create({
        data: {
          businessId: business.id,
          name: 'חשמל',
          amount: 450,
          date: new Date('2024-01-15'),
        }
      }),
      prisma.variableExpense.create({
        data: {
          businessId: business.id,
          name: 'חומרי גלם',
          amount: 2200,
          date: new Date('2024-01-12'),
        }
      }),
      prisma.variableExpense.create({
        data: {
          businessId: business.id,
          name: 'דלק',
          amount: 180,
          date: new Date('2024-01-10'),
        }
      }),
      prisma.variableExpense.create({
        data: {
          businessId: business.id,
          name: 'ציוד משרדי',
          amount: 320,
          date: new Date('2024-02-08'),
        }
      })
    ]);
    
    console.log(`📝 Created ${variableExpenses.length} variable expenses`);
    
    // Create sample revenues
    const revenues = await Promise.all([
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 5500,
          source: 'מכירת מוצר A',
          date: new Date('2024-01-15'),
        }
      }),
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 3200,
          source: 'שירות ייעוץ',
          date: new Date('2024-01-14'),
        }
      }),
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 4100,
          source: 'מכירת מוצר B',
          date: new Date('2024-01-13'),
        }
      }),
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 2800,
          source: 'מכירת מוצר C',
          date: new Date('2024-01-12'),
        }
      }),
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 6200,
          source: 'מכירת מוצר D',
          date: new Date('2024-02-15'),
        }
      }),
      prisma.revenue.create({
        data: {
          businessId: business.id,
          amount: 4100,
          source: 'שירות תיקון',
          date: new Date('2024-02-14'),
        }
      })
    ]);
    
    console.log(`💰 Created ${revenues.length} revenues`);
    
    console.log('✅ Sample data created successfully!');
    console.log(`🏢 Business ID: ${business.id}`);
    console.log('You can now test the application with real data.');
    
  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSampleData();
