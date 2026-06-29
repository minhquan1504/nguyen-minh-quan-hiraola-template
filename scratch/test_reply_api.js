async function test() {
  const adminId = '823d7b62-32e2-44a7-b648-dcdfe9513712'; // Super Admin ID
  const response = await fetch('http://localhost:5000/api/contacts/1/reply', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminId}`
    },
    body: JSON.stringify({ replyText: 'Test reply from script for actual admin' })
  });
  console.log('Status:', response.status);
  const text = await response.text();
  console.log('Response Body:', text);
}

test();
