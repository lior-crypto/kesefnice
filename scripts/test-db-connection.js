const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testDatabaseConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    // Test user count
    const userCount = await prisma.user.count();
    console.log(`📊 Users in database: ${userCount}`);
    
    // Test business count
    const businessCount = await prisma.business.count();
    console.log(`🏢 Businesses in database: ${businessCount}`);
    
    // Test expenses count
    const fixedExpenseCount = await prisma.fixedExpense.count();
    const variableExpenseCount = await prisma.variableExpense.count();
    console.log(`📝 Fixed expenses: ${fixedExpenseCount}, Variable expenses: ${variableExpenseCount}`);
    
    // Test revenues count
    const revenueCount = await prisma.revenue.count();
    console.log(`💰 Revenues in database: ${revenueCount}`);
    
    // Test a sample query
    const sampleUser = await prisma.user.findFirst({
      include: {
        businesses: true
      }
    });
    
    if (sampleUser) {
      console.log(`👤 Sample user: ${sampleUser.email} (${sampleUser.businesses.length} businesses)`);
    }
    
    console.log('✅ All database tests passed!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();
