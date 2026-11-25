import { SqliteAnalyticsRepository } from '../modules/analytics/analytics.repository';
import { AnalyticsService } from '../modules/analytics/analytics.service';
import { db } from './index';
import { ensureSqliteSeeded } from './seed';

async function main() {
  console.log(
    '🗄️  Inicializando e populando banco SQLite (nexus_logistics.sqlite)...'
  );
  await ensureSqliteSeeded(db);

  const analyticsRepo = new SqliteAnalyticsRepository(db);
  const analyticsService = new AnalyticsService(analyticsRepo);
  const stats = await analyticsService.getExecutiveStats();

  console.log('✅ Banco SQLite gerado e populado com sucesso!');
  console.log(`   • Total de remessas: ${stats.totalShipments}`);
  console.log(
    `   • Entregues: ${stats.deliveredCount} (${stats.deliveryRate}%)`
  );
  console.log(`   • Em Trânsito: ${stats.inTransitCount}`);
  console.log(`   • Valor Total: R$ ${stats.totalValue.toFixed(2)}`);
}

await main();
