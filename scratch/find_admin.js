import { dbService } from '../backend/db.js';

async function main() {
  try {
    const users = await dbService.getAllUsers();
    console.log('All Users:', users.map(u => ({ id: u.id, name: u.ho_ten, email: u.email, role: u.vai_tro })));
  } catch (err) {
    console.error(err);
  }
}

main();
