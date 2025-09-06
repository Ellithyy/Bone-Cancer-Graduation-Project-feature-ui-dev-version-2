import os
import cv2
import numpy as np
import joblib

# Load model and scaler
model = joblib.load("./decision_tree_model.pkl")
scaler = joblib.load("./decisionTreeScaler.pkl")
categories = ["benign", "malignant"]

# Feature extraction functions (same as training)
from skimage.feature import graycomatrix, graycoprops
from scipy.stats import skew, kurtosis

def extract_glcm_features(image):
    distances = [1, 3, 5]
    angles = [0, np.pi/4, np.pi/2, 3*np.pi/4]
    glcm = graycomatrix(image, distances=distances, angles=angles, levels=256, symmetric=True, normed=True)
    contrast = np.mean(graycoprops(glcm, 'contrast'))
    energy = np.mean(graycoprops(glcm, 'energy'))
    homogeneity = np.mean(graycoprops(glcm, 'homogeneity'))
    correlation = np.mean(graycoprops(glcm, 'correlation'))
    return [contrast, energy, homogeneity, correlation]

def extract_shape_features(image):
    _, thresh = cv2.threshold(image, 127, 255, cv2.THRESH_BINARY)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if contours:
        largest_contour = max(contours, key=cv2.contourArea)
        area = cv2.contourArea(largest_contour)
        perimeter = cv2.arcLength(largest_contour, True)
        circularity = 4 * np.pi * area / (perimeter ** 2) if perimeter > 0 else 0
        return [area, perimeter, circularity]
    return [0, 0, 0]

def extract_statistical_features(image):
    mean_intensity = np.mean(image)
    std_intensity = np.std(image)
    min_intensity = np.min(image)
    max_intensity = np.max(image)
    skewness = skew(image.flatten())
    kurt_value = kurtosis(image.flatten())
    return [mean_intensity, std_intensity, min_intensity, max_intensity, skewness, kurt_value]

def extract_gabor_features(image):
    kernels = []
    for theta in (0, np.pi/4, np.pi/2, 3*np.pi/4):
        for sigma in (1, 3):
            kernel = cv2.getGaborKernel((9, 9), sigma, theta, 10, 0.5, 0, ktype=cv2.CV_32F)
            filtered = cv2.filter2D(image, cv2.CV_8UC3, kernel)
            kernels.append(np.mean(filtered))
            kernels.append(np.std(filtered))
    return kernels

def extract_hu_moments(image):
    moments = cv2.moments(image)
    hu_moments = cv2.HuMoments(moments).flatten()
    return np.log(np.abs(hu_moments) + 1e-7).tolist()

def extract_features(image):
    image = cv2.resize(image, (224, 224))
    image = (image / np.max(image) * 255).astype(np.uint8)
    glcm_features = extract_glcm_features(image)
    shape_features = extract_shape_features(image)
    statistical_features = extract_statistical_features(image)
    gabor_features = extract_gabor_features(image)
    hu_moments = extract_hu_moments(image)
    return glcm_features + shape_features + statistical_features + gabor_features + hu_moments

# Prediction function
def predict_image(img_path):
    img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        print(f"Error loading image: {img_path}")
        return
    features = extract_features(img)
    features = scaler.transform([features])
    prediction = model.predict(features)[0]
    print(f"Predicted Class: {categories[prediction]}")