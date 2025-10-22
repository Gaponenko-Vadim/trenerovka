// Тест большого payload для аватара
const https = require('http');

// Создаем большую base64 строку (~5MB)
const largeBase64 = Buffer.alloc(3 * 1024 * 1024).toString('base64'); // 3MB binary = ~4MB base64

const payload = JSON.stringify({
  model_url: `data:model/gltf-binary;base64,${largeBase64}`,
  thumbnail_url: 'https://example.com/large_test.jpg',
  metadata: JSON.stringify({
    test: 'large payload test',
    size: largeBase64.length,
    timestamp: new Date().toISOString()
  })
});

console.log(`Payload size: ${(payload.length / 1024 / 1024).toFixed(2)} MB`);

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/avatars',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
    'Cookie': 'accessToken=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjE2LCJlbWFpbCI6InFhdGVzdDE3NjExMjkzMDhAdGVzdC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc2MTEyOTQzOCwiZXhwIjoxNzYxMTMzMDM4fQ.RchrqilBoT2owFXTO8K2bSMeQdmGOr77F4FS6-TYLOQ'
  }
};

const req = https.request(options, (res) => {
  console.log(`HTTP Status: ${res.statusCode}`);

  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Response:', data.substring(0, 500));
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(payload);
req.end();
