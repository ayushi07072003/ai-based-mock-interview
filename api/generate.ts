// Example: /api/generate.ts (a serverless function)

export async function POST(request: Request) {
  // 1. Get the request body from the client
  const clientRequestBody = await request.json();

  // 2. Get the API key from the SERVER's environment variables
  const apiKey = process.env.GEMINI_API_KEY;
  const modelEndpoint = 'models/text-bison-001:generate';
  const googleApiUrl = `https://generativelanguage.googleapis.com/v1beta/${modelEndpoint}?key=${apiKey}`;

  // 3. Forward the request to Google, with the key added securely
  const googleApiResponse = await fetch(googleApiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(clientRequestBody),
  });

  // 4. Return the response from Google back to the client
  return googleApiResponse;
}