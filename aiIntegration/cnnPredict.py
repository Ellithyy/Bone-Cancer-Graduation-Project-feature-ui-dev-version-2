from flask import Flask, request, jsonify
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import numpy as np
import cv2
import os
from werkzeug.utils import secure_filename
from flask_cors import CORS
import torch
from torchvision import transforms
from PIL import Image

app = Flask(__name__)
UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
CORS(app)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

CANCER_IMG_SIZE = 224
CANCER_CLASSES = ['Benign', 'Malignant']
CANCER_MODEL_PATH = './final_bone_cancer_model.h5'
cancer_model = load_model(CANCER_MODEL_PATH)

LOCATION_CLASSES = ["cervical spine", "femur", "fibula", "hand", "humerus", "pelvis", "scapula", "tibia", "ulna"]
LOCATION_MODEL_PATH = './bone_location_model.pkl'

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
location_model = torch.load(LOCATION_MODEL_PATH, map_location=device, weights_only=False)
location_model.eval()

class GrayscaleToRGB:
    def _call_(self, img):
        return img.convert('RGB')

location_transform = transforms.Compose([
    GrayscaleToRGB(),
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

def preprocess_for_cancer(img):
    img = img.astype(np.float32)
    gray = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_RGB2GRAY)
    sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    edges = np.sqrt(np.square(sobelx) + np.square(sobely))
    edges = np.clip(edges, 0, 255).astype(np.uint8)
    edges = edges / 255.0
    edges_3d = np.repeat(edges[:, :, np.newaxis], 3, axis=2)
    enhanced = img + (edges_3d * 0.3 * 255.0)
    enhanced = np.clip(enhanced, 0, 255).astype(np.float32)
    return enhanced

def predict_bone_location(image_path):
    image = Image.open(image_path).convert('L')
    image = location_transform(image).unsqueeze(0).to(device)
    with torch.no_grad():
        outputs = location_model(image)
        _, predicted = outputs.max(1)
        predicted_class = LOCATION_CLASSES[predicted.item()]
    return predicted_class

def predict_cancer(img_path):
    img = image.load_img(img_path, target_size=(CANCER_IMG_SIZE, CANCER_IMG_SIZE))
    img = image.img_to_array(img)
    img = preprocess_for_cancer(img)
    img = np.expand_dims(img, axis=0)
    # prediction = cancer_model.predict(img)[0][0]
    prediction = cancer_model.predict(img, verbose=0)[0][0] 
    label = CANCER_CLASSES[int(prediction > 0.5)]
    probabilities = {
        "benign": float(1 - prediction),
        "malignant": float(prediction)
    }
    return label, probabilities

@app.route('/cnnpredict', methods=['POST'])
def cnn_predict():
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400
    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "Empty filename"}), 400
    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)
    try:
        cancer_label, probabilities = predict_cancer(filepath)
        bone_location = predict_bone_location(filepath)
        response = {
            "prediction_label": cancer_label,
            "confidence": probabilities['malignant'] if cancer_label == "Malignant" else probabilities['benign'],
            "probabilities": probabilities,
            "bone_location": bone_location
        }
        return jsonify(response)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)