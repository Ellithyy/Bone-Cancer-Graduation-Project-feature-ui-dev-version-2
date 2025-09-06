import cv2
import numpy as np
import joblib
from sklearn.preprocessing import StandardScaler
from skimage.feature import graycomatrix, graycoprops
from skimage.measure import shannon_entropy
from mahotas import features as mh_features

# -------------------- Load the Saved Model and Scaler --------------------
model = joblib.load("rf_model.pkl")
scaler = joblib.load("./randomForestScaler.pkl")


# -------------------- Feature Extraction Functions --------------------
def extract_glcm_features(image):
    image = (image / 255.0 * 15).astype(np.uint8)
    glcm = graycomatrix(image, distances=[1, 2, 3], angles=[0, np.pi / 4, np.pi / 2, 3 * np.pi / 4],
                        levels=16, symmetric=True, normed=True)
    return [
        graycoprops(glcm, 'contrast').mean(),
        graycoprops(glcm, 'energy').mean(),
        graycoprops(glcm, 'homogeneity').mean(),
        graycoprops(glcm, 'correlation').mean(),
        graycoprops(glcm, 'dissimilarity').mean(),
        graycoprops(glcm, 'ASM').mean()
    ]


def extract_shape_features(image):
    _, thresh = cv2.threshold(image, 127, 255, cv2.THRESH_BINARY)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if contours:
        largest = max(contours, key=cv2.contourArea)
        area = cv2.contourArea(largest)
        perimeter = cv2.arcLength(largest, True)
        circularity = 4 * np.pi * area / (perimeter ** 2) if perimeter > 0 else 0
        return [area, perimeter, circularity]
    return [0, 0, 0]


def extract_statistical_features(image):
    return [np.mean(image), np.std(image), np.min(image), np.max(image)]


def extract_edge_features(image):
    edges = cv2.Canny(image, 50, 150)
    return [np.sum(edges > 0)]


def extract_histogram_features(image):
    hist = cv2.calcHist([image], [0], None, [256], [0, 256]).flatten()
    return [np.mean(hist), np.std(hist)]


def extract_fourier_features(image):
    f_transform = np.abs(np.fft.fft2(image))
    return [np.mean(f_transform)]


def extract_haralick_features(image):
    return mh_features.haralick(image).mean(axis=0).tolist()


def extract_hu_moments(image):
    moments = cv2.moments(image)
    return cv2.HuMoments(moments).flatten().tolist()


def extract_fractal_dimension(image):
    edges = cv2.Canny(image, 100, 200)
    non_zero = np.sum(edges > 0)
    total = image.size
    return [np.log(non_zero) / np.log(total)] if total > 0 else [0]


def extract_entropy(image):
    return [shannon_entropy(image)]


def extract_features(image):
    image = cv2.resize(image, (128, 128))
    image = (image / np.max(image) * 255).astype(np.uint8)
    return (
            extract_glcm_features(image) + extract_shape_features(image) +
            extract_statistical_features(image) + extract_edge_features(image) +
            extract_histogram_features(image) + extract_fourier_features(image) +
            extract_haralick_features(image) + extract_hu_moments(image) +
            extract_fractal_dimension(image) + extract_entropy(image)
    )


# -------------------- Predict Function --------------------
def predict_image(img_path):
    img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise ValueError(f"Could not read the image: {img_path}")

    features = extract_features(img)
    features_scaled = scaler.transform([features])
    prediction = model.predict(features_scaled)[0]
    categories = ["benign", "malignant"]
    return categories[prediction]


def predict_from_array(image):
    features = extract_features(image)  # 39 features
    features_scaled = scaler.transform([features])  # scaling 39 features

    # ناخد أول 32 فقط علشان الموديل متدرب عليهم
    features_scaled = features_scaled[:, :32]

    prediction = model.predict(features_scaled)[0]
    prediction_proba = model.predict_proba(features_scaled)[0]

    result = {
        "prediction": int(prediction),
        "prediction_label": "Malignant" if prediction == 1 else "Benign",
        "confidence": float(max(prediction_proba)),
        "probabilities": {
            "benign": float(prediction_proba[0]),
            "malignant": float(prediction_proba[1])
        }
    }

    return result

