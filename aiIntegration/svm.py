# from flask import Flask, request, jsonify
# from flask_cors import CORS
# import joblib
# import os
# import numpy as np
# import cv2
# from svmpredict import BoneCancerPredictor

# app = Flask(__name__)

# CORS(app)
# CORS(app, resources={r"/svmpredict": {"origins": "http://localhost:4200"}})

# # Configuration for model paths
# MODEL_PATH = "./best_model.pkl"
# CALIBRATED_MODEL_PATH = "./calibrated_model.pkl"
# FEATURE_EXTRACTOR_PATH = "./feature_extractor.pkl"

# predictor = BoneCancerPredictor(MODEL_PATH, CALIBRATED_MODEL_PATH, FEATURE_EXTRACTOR_PATH)

# @app.route('/svmpredict', methods=['POST'])
# def predict():
#     # التأكد من وجود الصورة في الـ request
#     if 'image' not in request.files:
#         return jsonify({'error': 'No image provided'}), 400
    
#     file = request.files['image']
    
#     # التأكد من أن الملف هو صورة
#     if file and file.filename.endswith(('jpg', 'jpeg', 'png')):
#         img_bytes = file.read()
#         img_np = np.frombuffer(img_bytes, np.uint8)
#         image = cv2.imdecode(img_np, cv2.IMREAD_COLOR)
        
#         if image is None:
#             return jsonify({'error': 'Failed to decode image'}), 400
        
#         # تخزين الصورة مؤقتًا لو محتاج
#         image_path = os.path.join("temp_image.jpg")
#         cv2.imwrite(image_path, image)

#         try:
#             # عمل التنبؤ باستخدام الموديل
#             result = predictor.predict([image])
#             if not result or len(result) == 0:
#                 return jsonify({'error': 'Prediction failed'}), 500
#             pred = result[0]
#             response = {
#                 'prediction': pred['prediction'],
#                 'prediction_label': 'Malignant' if pred['prediction'] == 1 else 'Benign',
#                 'confidence': pred['probability'],
#                 'probabilities': {
#                     'benign': 1 - pred['probability'],
#                     'malignant': pred['probability']
#                 }
#             }
#             return jsonify(response)
#         except Exception as e:
#             import traceback
#             traceback.print_exc()
#             return jsonify({'error': str(e)}), 500
#     else:
#         return jsonify({'error': 'Invalid image format. Please upload jpg, jpeg, or png.'}), 400
        
# if __name__ == '__main__':
#     app.run(debug=True, host="0.0.0.0", port=5000)


from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import numpy as np
import cv2
import torch
from torchvision import transforms
from PIL import Image
import joblib
from svmpredict import BoneCancerPredictor

# === CONFIG ===
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

SVM_MODEL_PATH = "./best_model.pkl"
SVM_CALIBRATED_MODEL_PATH = "./calibrated_model.pkl"
SVM_FEATURE_EXTRACTOR_PATH = "./feature_extractor.pkl"

CNN_MODEL_PATH = "./bone_location_model.pkl"
CLASSES = ["cervical spine", "femur", "fibula", "hand", "humerus", "pelvis", "scapula", "tibia", "ulna"]

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# === CNN TRANSFORM ===
class GrayscaleToRGB:
    def __call__(self, img):
        return img.convert('RGB')

transform = transforms.Compose([
    GrayscaleToRGB(),
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406],
                         [0.229, 0.224, 0.225])
])

# === LOAD CNN MODEL ===
try:
    cnn_model = torch.load(CNN_MODEL_PATH, map_location=device, weights_only=False)
    cnn_model.eval()
except Exception as e:
    print(f"❌ Error loading CNN model: {e}")
    cnn_model = None

# === INIT SVM PREDICTOR ===
svm_predictor = BoneCancerPredictor(SVM_MODEL_PATH, SVM_CALIBRATED_MODEL_PATH, SVM_FEATURE_EXTRACTOR_PATH)

# === INIT FLASK ===
app = Flask(__name__)
CORS(app)

# === HELPER FUNCTION ===
def predict_location(image_path):
    if not cnn_model:
        raise ValueError("CNN model not loaded")

    image = Image.open(image_path).convert('L')  # grayscale input
    image = transform(image).unsqueeze(0).to(device)

    with torch.no_grad():
        outputs = cnn_model(image)
        _, predicted = outputs.max(1)
        return CLASSES[predicted.item()]

# === API ENDPOINT ===
@app.route('/analyze', methods=['POST'])
def analyze():
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400

    file = request.files['image']

    if file and file.filename.lower().endswith(('jpg', 'jpeg', 'png')):
        img_bytes = file.read()
        img_np = np.frombuffer(img_bytes, np.uint8)
        image = cv2.imdecode(img_np, cv2.IMREAD_COLOR)

        if image is None:
            return jsonify({'error': 'Failed to decode image'}), 400

        # Save image
        image_path = os.path.join(UPLOAD_FOLDER, file.filename)
        cv2.imwrite(image_path, image)

        try:
            # Step 1: CNN Prediction
            bone_location = predict_location(image_path)

            # Step 2: SVM Prediction
            result = svm_predictor.predict([image])
            if not result or len(result) == 0:
                return jsonify({'error': 'SVM prediction failed'}), 500

            pred = result[0]
            response = {
                'bone_location': bone_location,
                'cancer_prediction': pred['prediction'],
                'prediction_label': 'Malignant' if pred['prediction'] == 1 else 'Benign',
                'confidence': pred['probability'],
                'probabilities': {
                    'benign': 1 - pred['probability'],
                    'malignant': pred['probability']
                }
            }
            return jsonify(response)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500

    else:
        return jsonify({'error': 'Invalid image format. Please upload jpg, jpeg, or png.'}), 400

# === RUN SERVER ===
if __name__ == '__main__':
    app.run(debug=True, port=5000)


