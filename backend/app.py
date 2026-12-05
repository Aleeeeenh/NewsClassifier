
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os

app = Flask(__name__)
CORS(app)

# Load trained model files
MODEL_DIR = "model"

model = joblib.load(os.path.join(MODEL_DIR, "news_category_model.pkl"))
vectorizer = joblib.load(os.path.join(MODEL_DIR, "tfidf_vectorizer.pkl"))
categories = joblib.load(os.path.join(MODEL_DIR, "news_categories.pkl"))

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "Backend is running!"})

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    if not data or not data.get("text", "").strip():
        return jsonify({"error": "Please enter news text."}), 400

    news_text = data["text"].strip()

    # Transform text using the saved training vectorizer
    transformed_text = vectorizer.transform([news_text])

    # Predict category
    prediction = model.predict(transformed_text)[0]

    # Get prediction probabilities
    probabilities = model.predict_proba(transformed_text)[0]

    results = {
        str(category): round(float(probability) * 100, 2)
        for category, probability in zip(model.classes_, probabilities)
    }

    return jsonify({
        "predicted_category": str(prediction),
        "probabilities": results
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)
