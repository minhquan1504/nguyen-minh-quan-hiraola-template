import { dbService } from '../backend/db.js';

async function main() {
  try {
    const user = await dbService.findUserByEmail('admin@gmail.com');
    console.log('Admin User Row:', user);
  } catch (err) {
    console.error(err);
  }
}

main();
