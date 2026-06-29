import { dbService } from './db.js';

async function testAuth() {
  const testEmail = 'test_supabase_auth@example.com';
  console.log(`Starting Supabase integration test for email: ${testEmail}...`);

  try {
    // 1. Cleanup any leftover test account
    const existing = await dbService.findUserByEmail(testEmail);
    if (existing) {
      console.log(`Found leftover test account, cleaning up (deleting ID: ${existing.id})...`);
      await dbService.deleteUser(existing.id);
    }

    // 2. Test User Registration (Create)
    console.log("Testing user creation...");
    const newUser = await dbService.createUser({
      firstName: "Minh",
      lastName: "Quan Test",
      email: testEmail,
      password: "testpassword123",
      phone: "0900000000",
      role: "user"
    });

    console.log("Successfully created user:", newUser);
    if (newUser.ho_ten !== "Minh Quan Test" || newUser.email !== testEmail) {
      throw new Error("Created user field mismatch");
    }

    // 3. Test User Retrieval (Login lookup)
    console.log("Testing user retrieval by email...");
    const retrieved = await dbService.findUserByEmail(testEmail);
    console.log("Retrieved user:", retrieved);
    if (!retrieved || retrieved.mat_khau !== "testpassword123") {
      throw new Error("Retrieved user password or email mismatch");
    }

    // 4. Test User Cleanup (Delete)
    console.log("Cleaning up test user...");
    await dbService.deleteUser(retrieved.id);
    
    // Double check it's gone
    const gone = await dbService.findUserByEmail(testEmail);
    if (gone) {
      throw new Error("Failed to delete test user");
    }

    console.log("\n=================================");
    console.log("🎉 SUPABASE AUTH INTEGRATION: OK!");
    console.log("=================================\n");
  } catch (err) {
    console.error("\n=================================");
    console.error("❌ SUPABASE AUTH INTEGRATION: FAILED!");
    console.error("Error details:", err.message);
    console.error("=================================\n");
    process.exit(1);
  }
}

testAuth();
