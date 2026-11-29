import database from '../database/db.js'

export async function createShippingInfoTable() {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS shipping_info (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        order_id UUID NOT NULL UNIQUE,
        full_name VARCHAR(100) NOT NULL,
        address TEXT NOT NULL,
        pin_code VARCHAR(20) NOT NULL,
        city VARCHAR(50) NOT NULL,
        state VARCHAR(50),
        country VARCHAR(50) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      );
    `
    await database.query(query)
  } catch (error) {
    console.error(
      '❌ Erreur lors de la création de la table shipping_info:',
      error,
    )
    process.exit(1)
  }
}
