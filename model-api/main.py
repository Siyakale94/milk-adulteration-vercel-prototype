import io
import json
import numpy as np
import tensorflow as tf
from fastapi import FastAPI, File, UploadFile, HTTPException
from PIL import Image
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

app = FastAPI(title="MilkGuard Model API")
model = tf.keras.models.load_model("best_model.keras")
with open("class_names.json", "r") as f:
    class_names = json.load(f)

@app.get("/health")
def health():
    return {"status": "ok", "model": "best_model.keras", "classes": list(class_names.values())}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image file.")
    try:
        raw = await file.read()
        img = Image.open(io.BytesIO(raw)).convert("RGB").resize((224, 224))
        arr = np.asarray(img, dtype=np.float32)
        arr = np.expand_dims(arr, axis=0)
        arr = preprocess_input(arr)
        prediction = model.predict(arr, verbose=0)[0]
        idx = int(np.argmax(prediction))
        probabilities = {class_names[str(i)]: float(prediction[i] * 100) for i in range(len(prediction))}
        return {
            "className": class_names[str(idx)],
            "confidence": float(prediction[idx] * 100),
            "probabilities": probabilities,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
