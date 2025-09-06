from flask import Flask, request, jsonify
import os
import cv2
from flask_cors import CORS
import numpy as np
import joblib
from werkzeug.utils import secure_filename
from predictDecisionTree import predict_image  # استيراد دالة predict_image من ملف predictDecisionTree

app = Flask(__name__)
CORS(app, resources={r"/predict": {"origins": "http://localhost:4200"}})

# تحميل النموذج و الـ Scaler
try:
    model = joblib.load("decision_tree_model.pkl")
    scaler = joblib.load("decisionTreeScaler.pkl")
    categories = ["benign", "malignant"]
except Exception as e:
    print(f"Error loading model or scaler: {e}")
    exit(1)

# إعداد مسار حفظ الصور
UPLOAD_FOLDER = 'uploads/'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# التأكد من أن المسار موجود
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# دالة لتنبؤ الصورة
@app.route('/predict', methods=['POST'])
def predict_from_image():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file part'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400

        if file:
            filename = secure_filename(file.filename)
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)
            
            # قراءة الصورة
            img = cv2.imread(file_path, cv2.IMREAD_GRAYSCALE)
            if img is None:
                return jsonify({'error': 'Error loading image'}), 400

            # استخراج الخصائص باستخدام الدالة الموجودة في predictDecisionTree
            features = predict_image(img)

            # التعامل مع خطأ في استخراج الخصائص
            if features is None:
                return jsonify({'error': 'Error extracting features from image'}), 400

            features = scaler.transform([features])

            # التنبؤ باستخدام النموذج
            prediction = model.predict(features)[0]

            # إرجاع النتيجة
            return jsonify({'prediction': categories[prediction]})

    except Exception as e:
        print(f"Error occurred: {str(e)}")  # طباعة الخطأ في السيرفر
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500

if __name__ == '__main__':
    try:
        app.run(debug=True, port=5000)
    except Exception as e:
        print(f"Error starting the Flask app: {str(e)}")
        exit(1)
