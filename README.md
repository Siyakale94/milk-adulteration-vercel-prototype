# MilkGuard — Vercel-ready prototype

A Next.js prototype built around the uploaded **Milk Adulteration Detection Using Evaporation Pattern Analysis and CNN** project.

## What is included

- Polished detector UI
- Upload / drag-and-drop image workflow
- Five project classes: `detergent`, `pure_milk`, `salt`, `sugar`, `water`
- Real sample residue images copied from the project dataset
- Methodology page matching the project workflow
- Results page using the project's confusion matrix, classification report and training curves
- `/api/predict` proxy route for a separately hosted TensorFlow/Keras inference service
- Vercel deployment configuration through a single environment variable

## Important deployment architecture

The uploaded model is `best_model.keras` (~12 MB) and depends on TensorFlow/Keras. Vercel should host the Next.js UI, while TensorFlow inference should run in a separate Python service. This avoids trying to package TensorFlow into a Vercel serverless function.

The prototype therefore has two modes:

1. **Demo mode:** clicking a packaged project sample shows a deterministic demo result so the UI can be demonstrated immediately.
2. **Live model mode:** set `MODEL_ENDPOINT_URL` in Vercel to a Python API that accepts `multipart/form-data` with a `file` field and returns JSON such as:

```json
{
  "className": "water",
  "confidence": 98.2,
  "probabilities": {
    "detergent": 0.4,
    "pure_milk": 0.8,
    "salt": 0.3,
    "sugar": 0.3,
    "water": 98.2
  }
}
```

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel

1. Push this folder to GitHub.
2. Import the repository into Vercel.
3. Set `MODEL_ENDPOINT_URL` if you have a live Python model API.
4. Deploy.

The UI itself works without the environment variable; uploaded arbitrary images will show a clear message until the live model endpoint is configured.

## Connecting your actual model

Your source project uses:

- `best_model.keras`
- MobileNetV2 transfer learning
- 224×224 RGB input
- MobileNetV2 `preprocess_input`
- `class_names.json`
- output classes: detergent, pure_milk, salt, sugar, water

The existing `predict.py` was used as the reference for the prediction contract.

A minimal Python API can load `best_model.keras`, apply the same preprocessing, call `model.predict`, and return the JSON shape above.

## Optional: live model API

The `model-api/` directory contains a FastAPI service that mirrors the original `predict.py` logic:

```bash
cd model-api
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

Deploy that service on a Python-friendly host, then set the Vercel environment variable:

```text
MODEL_ENDPOINT_URL=https://YOUR-MODEL-HOST/predict
```

For local development, you can use:

```text
MODEL_ENDPOINT_URL=http://localhost:8000/predict
```

The FastAPI service loads the actual `best_model.keras` from your uploaded project, resizes to 224×224, applies MobileNetV2 preprocessing, and returns the predicted class, confidence and five class probabilities.
