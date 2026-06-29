import { dbService } from '../backend/db.js';

async function main() {
  try {
    const products = await dbService.getAllProducts();
    console.log("FIRST 3 PRODUCTS:", products.slice(0, 3));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
main();
