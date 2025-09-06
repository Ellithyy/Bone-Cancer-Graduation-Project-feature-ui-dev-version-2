# from flask import Flask, request, jsonify
# import os
# import cv2
# from flask_cors import CORS
# import numpy as np
# import joblib
# from werkzeug.utils import secure_filename
# from predictDecisionTree import predict_image  # دالة استخراج الخصائص

# app = Flask(__name__)
# CORS(app, resources={
#     r"/predict": {"origins": "http://localhost:4200"},
#     r"/predictDecisionTree": {"origins": "http://localhost:4200"},
#     r"/predictKnn": {"origins": "http://localhost:4200"},
#     r"/svmpredict": {"origins": "http://localhost:4200"},
# })

# UPLOAD_FOLDER = 'uploads/'
# app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
# if not os.path.exists(UPLOAD_FOLDER):
#     os.makedirs(UPLOAD_FOLDER)

# # تحميل الموديلات والـ scalers
# try:
#     base_path = os.path.dirname(os.path.abspath(__file__))

#     models = {
#         "rf": joblib.load(os.path.join(base_path, "models/rf_model.pkl")),
#         "dt": joblib.load(os.path.join(base_path, "models/decision_tree_model.pkl")),
#         "svm": joblib.load(os.path.join(base_path, "models/svm_model.pkl")),
#         "knn": joblib.load(os.path.join(base_path, "models/knn-model.pkl")),
#     }

#     scalers = {
#         "rf": joblib.load(os.path.join(base_path, "models/randomForestScaler.pkl")),
#         "dt": joblib.load(os.path.join(base_path, "models/decisionTreeScaler.pkl")),
#         "svm": joblib.load(os.path.join(base_path, "models/scalerSVM.pkl")),
#         "knn": joblib.load(os.path.join(base_path, "models/scaler-Knn.pkl")),
#     }

#     categories = ["benign", "malignant"]

# except Exception as e:
#     print(f"Error loading models or scalers: {e}")
#     exit(1)
    
    
    


# # API للتنبؤ
# @app.route('/predict', methods=['POST'])
# @app.route('/predictDecisionTree', methods=['POST'])
# @app.route('/predictKnn', methods=['POST'])
# @app.route('/svmpredict', methods=['POST'])
# def predict_from_image():
#     try:
#         model_name = request.form.get("model")  # مثلا: dt, rf, svm, knn
#         if model_name not in models:
#             return jsonify({'error': 'Invalid model name'}), 400

#         if 'file' not in request.files:
#             return jsonify({'error': 'No file part'}), 400

#         file = request.files['file']
#         if file.filename == '':
#             return jsonify({'error': 'No selected file'}), 400

#         if file:
#             filename = secure_filename(file.filename)
#             file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
#             file.save(file_path)

#             img = cv2.imread(file_path, cv2.IMREAD_GRAYSCALE)
#             if img is None:
#                 return jsonify({'error': 'Error loading image'}), 400

#             features = predict_image(img)
#             if features is None:
#                 return jsonify({'error': 'Error extracting features from image'}), 400

#             features = scalers[model_name].transform([features])
#             prediction = models[model_name].predict(features)[0]

#             return jsonify({
#                 'model': model_name,
#                 'prediction': categories[prediction]
#             })

#     except Exception as e:
#         print(f"Error occurred: {str(e)}")
#         return jsonify({'error': f'An error occurred: {str(e)}'}), 500

# if __name__ == '__main__':
#     app.run(debug=True, port=5000)
