# import os
# import cv2
# import numpy as np
# import joblib
# from matplotlib import pyplot as plt
# from skimage.feature import graycomatrix, graycoprops, local_binary_pattern, hog
# from skimage.measure import shannon_entropy

# class OptimizedFeatureExtractor:
#     def __init__(self):
#         self.feature_cache = {}
        
#     def _calculate_glcm_features(self, image):
#         distances = [1, 3]
#         angles = [0, np.pi / 4, np.pi / 2]
#         props = ['contrast', 'homogeneity', 'energy', 'correlation']
#         features = []

#         for dist in distances:
#             for angle in angles:
#                 glcm = graycomatrix(image, [dist], [angle], 256, symmetric=True, normed=True)
#                 features.extend([graycoprops(glcm, prop)[0, 0] for prop in props])
#         return np.array(features)

#     def _calculate_texture_features(self, image):
#         lbp_features = []
#         for radius in [1, 3]:
#             n_points = 8 * radius
#             lbp = local_binary_pattern(image, n_points, radius, method='uniform')
#             hist, _ = np.histogram(lbp, bins=n_points + 2, range=(0, n_points + 2))
#             hist = hist / (hist.sum() + 1e-10)
#             lbp_features.extend(hist)

#         edges = cv2.Canny(image, 50, 150)
#         lbp_features.extend([
#             np.mean(edges),
#             np.sum(edges > 0) / edges.size,
#             np.std(edges)
#         ])
#         return np.array(lbp_features)

#     def _calculate_histogram_features(self, image):
#         hist = cv2.calcHist([image], [0], None, [32], [0, 256])  # Reduced bins from 48 to 32
#         hist = hist / (hist.sum() + 1e-10)
#         return hist.flatten()

#     def _safe_divide(self, a, b, default=0.0):
#         return a / b if b != 0 else default
    
#     def call(self, image):
#         cache_key = hash(image.tobytes())
#         if cache_key in self.feature_cache:
#             return self.feature_cache[cache_key]
#         image = cv2.resize(image, (128, 128))
#         image = cv2.normalize(image, None, 0, 255, cv2.NORM_MINMAX)
        
#         features = []
#         features.extend(self._calculate_glcm_features(image))
#         print(f"After GLCM: {len(features)} features")

#         features.extend(self._calculate_texture_features(image))
#         print(f"After texture: {len(features)} features")
#         features.extend(self._calculate_histogram_features(image))
#         print(f"After histogram: {len(features)} features")

#         median_val = np.median(image)
#         p5 = np.percentile(image, 5)
#         p25 = np.percentile(image, 25)
#         p75 = np.percentile(image, 75)
#         p95 = np.percentile(image, 95)

#         features.extend([
#             np.mean(image), np.std(image),
#             median_val, shannon_entropy(image),
#             self._safe_divide(p95 - p5, median_val, 0.0),
#             self._safe_divide(p75 - p25, median_val, 0.0)
#         ])
#         print(f"After statistical: {len(features)} features")
        
#           # Reduced HOG complexity
#         hog_features = hog(image, orientations=8, pixels_per_cell=(16, 16),
#                            cells_per_block=(2, 2), feature_vector=True, channel_axis=None)
#         features.extend(hog_features)
#         print(f"After HOG: {len(features)} features")

#         features = np.nan_to_num(features, nan=0.0, posinf=0.0, neginf=0.0)
#         self.feature_cache[cache_key] = np.array(features)
#         return self.feature_cache[cache_key]
