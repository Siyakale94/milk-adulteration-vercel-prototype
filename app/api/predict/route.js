import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request) {
  const endpoint = process.env.MODEL_ENDPOINT_URL;
  if (!endpoint) {
    return NextResponse.json({
      error: 'No live model endpoint is configured. Add MODEL_ENDPOINT_URL in Vercel to connect the real TensorFlow/Keras model. The project sample buttons provide a front-end demo without claiming live inference.'
    }, { status: 503 });
  }

  try {
    const incoming = await request.formData();
    const file = incoming.get('file');
    if (!file) return NextResponse.json({ error: 'No image file supplied.' }, { status: 400 });

    const body = new FormData();
    body.append('file', file, file.name || 'milk-residue.jpg');
    const upstream = await fetch(endpoint, { method: 'POST', body });
    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { error: text || 'Invalid response from model service.' }; }
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Could not reach the model service.' }, { status: 502 });
  }
}
