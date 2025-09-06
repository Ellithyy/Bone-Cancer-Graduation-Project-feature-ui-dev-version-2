import os
import cv2
import numpy as np
import pywt
import joblib
from joblib import load
from skimage.feature import hog, local_binary_pattern

# Load the saved models
model_path = joblib.load("./knn-model.pkl")
pipeline_path = joblib.load("./full_pipeline.pkl")

# Load the individual components
best_knn = model_path
pipeline = pipeline_path

# Extract components from the pipeline
scaler = pipeline['scaler']
pca = pipeline['pca']
feature_params = pipeline['feature_params']


# Define the same feature extraction function used during training
def extract_features(image):
    if image is None:
        return None

    # Use the same parameters as during training
    image = cv2.resize(image, feature_params['img_size'])
    image = cv2.normalize(image, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)

    # 1. HOG features
    hog_features = hog(image,
                       pixels_per_cell=feature_params['hog_params']['pixels_per_cell'],
                       cells_per_block=feature_params['hog_params']['cells_per_block'],
                       channel_axis=None, feature_vector=True)

    # 2. LBP features
    lbp = local_binary_pattern(image,
                               P=feature_params['lbp_params']['P'],
                               R=feature_params['lbp_params']['R'],
                               method=feature_params['lbp_params']['method'])
    hist, _ = np.histogram(lbp.ravel(), bins=np.arange(0, 18), range=(0, 17))
    lbp_features = hist / (np.sum(hist) + 1e-6)  # Added proper parentheses

    # 3. Wavelet features
    coeffs = pywt.wavedec2(image, 'db1', level=1)
    # Handle wavelet coefficients properly
    cA = coeffs[0].flatten()  # Approximation coefficients
    wavelet_features = cA[:30]  # Take first 30 elements

    return np.hstack([hog_features, lbp_features, wavelet_features])

def predict_image(image_path):
    """
    Predict whether an image is benign (0) or malignant (1)

    Args:
        image_path: Path to the image file

    Returns:
        dict: Prediction results with confidence
    """
    # Load and preprocess the image
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        return {"error": "Could not read image"}

    # Extract features
    features = extract_features(img)
    if features is None:
        return {"error": "Feature extraction failed"}

    # Apply the same preprocessing as during training
    features_scaled = scaler.transform([features])
    features_pca = pca.transform(features_scaled)

    # Make prediction
    prediction = best_knn.predict(features_pca)[0]
    probabilities = best_knn.predict_proba(features_pca)[0]

    # Prepare results
    result = {
        "prediction": "malignant" if prediction == 1 else "benign",
        "confidence": float(probabilities[1] if prediction == 1 else probabilities[0]),  #dah el confidence we momken yetshal 
        "probabilities": {
            "benign": float(probabilities[0]),
            "malignant": float(probabilities[1])
        }
    }

    return result


# Example usage
if __name__ == "_main_":
    # Example image path - replace with your image path
    test_image_path = r"D:\knnNew\data\predictB\processed_synovial-chondromatosis-7_jpg.rf.403032fecd9f5e188c45bdc0c0b4d80a.jpg"

    if not os.path.exists(test_image_path):
        print(f"Image not found at {test_image_path}")
        print("Please provide a valid image path.")
    else:
        result = predict_image(test_image_path)

        if "error" in result:
            print(f"Error: {result['error']}")
        else:
            print("\n📊 Prediction Results:")
            print(f"Image: {os.path.basename(test_image_path)}")
            print(f"Prediction: {result['prediction'].upper()}")
            print(f"Confidence: {result['confidence']:.2%}")
            print(f"Benign Probability: {result['probabilities']['benign']:.4f}")
            print(f"Malignant Probability: {result['probabilities']['malignant']:.4f}")