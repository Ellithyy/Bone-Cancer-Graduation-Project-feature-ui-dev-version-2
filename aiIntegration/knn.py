from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
import cv2
import tempfile
from predictKnn import predict_image  # import your prediction logic

app = Flask(__name__)
CORS(app, resources={r"/predict-knn": {"origins": "http://localhost:4200"}})


UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.route('/predict-knn', methods=['POST'])
def predict_knn():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    try:
        # توليد اسم فريد للصورة باستخدام uuid
        unique_filename = str(uuid.uuid4()) + '.jpg'
        
        # تحديد المسار لحفظ الصورة في مجلد مخصص
        img_path = os.path.join(UPLOAD_FOLDER, unique_filename)
        
        # حفظ الصورة
        file.save(img_path)

        # استدعاء دالة التنبؤ
        result = predict_image(img_path)

        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
if __name__ == "__main__":
    app.run(debug=True)
