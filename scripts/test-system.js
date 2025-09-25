const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testSystem() {
  try {
    console.log('🔍 בדיקת מערכת NettoBiz...\n');

    // בדיקת חיבור למסד הנתונים
    console.log('1. בדיקת חיבור למסד הנתונים...');
    await prisma.$connect();
    console.log('✅ חיבור למסד הנתונים עובד\n');

    // בדיקת משתמשים
    console.log('2. בדיקת משתמשים...');
    const users = await prisma.user.findMany({
      include: {
        businesses: true
      }
    });
    console.log(`✅ נמצאו ${users.length} משתמשים`);
    
    users.forEach(user => {
      console.log(`   - ${user.name || user.email} (${user.businesses.length} עסקים)`);
    });
    console.log('');

    // בדיקת עסקים
    console.log('3. בדיקת עסקים...');
    const businesses = await prisma.business.findMany({
      include: {
        fixedExpenses: true,
        variableExpenses: true,
        revenues: true
      }
    });
    console.log(`✅ נמצאו ${businesses.length} עסקים`);
    
    businesses.forEach(business => {
      console.log(`   - ${business.name} (${business.sector})`);
      console.log(`     הוצאות קבועות: ${business.fixedExpenses.length}`);
      console.log(`     הוצאות משתנות: ${business.variableExpenses.length}`);
      console.log(`     הכנסות: ${business.revenues.length}`);
      console.log(`     רווחיות מינימלית: ${(business.minMargin * 100).toFixed(1)}%`);
    });
    console.log('');

    // בדיקת הוצאות
    console.log('4. בדיקת הוצאות...');
    const fixedExpenses = await prisma.fixedExpense.findMany();
    const variableExpenses = await prisma.variableExpense.findMany();
    console.log(`✅ הוצאות קבועות: ${fixedExpenses.length}`);
    console.log(`✅ הוצאות משתנות: ${variableExpenses.length}`);
    console.log('');

    // בדיקת הכנסות
    console.log('5. בדיקת הכנסות...');
    const revenues = await prisma.revenue.findMany();
    console.log(`✅ הכנסות: ${revenues.length}`);
    console.log('');

    // בדיקת חישובים
    console.log('6. בדיקת חישובים...');
    const totalFixedExpenses = fixedExpenses.reduce((sum, expense) => {
      return sum + Number(expense.frequency === 'MONTHLY' ? expense.amount : expense.amount / 12);
    }, 0);
    const totalRevenues = revenues.reduce((sum, revenue) => sum + Number(revenue.amount), 0);
    const totalVariableExpenses = variableExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
    
    console.log(`   הוצאות קבועות חודשיות: ₪${totalFixedExpenses.toFixed(2)}`);
    console.log(`   הוצאות משתנות: ₪${totalVariableExpenses.toFixed(2)}`);
    console.log(`   הכנסות כולל מע"מ: ₪${totalRevenues.toFixed(2)}`);
    console.log(`   הכנסות נטו: ₪${(totalRevenues / 1.18).toFixed(2)}`);
    console.log(`   מע"מ לתשלום: ₪${(totalRevenues - totalRevenues / 1.18).toFixed(2)}`);
    console.log('');

    console.log('🎉 כל הבדיקות עברו בהצלחה!');
    console.log('\n📊 סיכום המערכת:');
    console.log(`   - ${users.length} משתמשים`);
    console.log(`   - ${businesses.length} עסקים`);
    console.log(`   - ${fixedExpenses.length} הוצאות קבועות`);
    console.log(`   - ${variableExpenses.length} הוצאות משתנות`);
    console.log(`   - ${revenues.length} הכנסות`);

  } catch (error) {
    console.error('❌ שגיאה בבדיקת המערכת:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testSystem();
