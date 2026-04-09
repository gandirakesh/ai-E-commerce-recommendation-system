from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import base64
import io
from PIL import Image

app = Flask(__name__)
CORS(app)  # Allow React frontend on port 3000

# ── Skin tone classification ──────────────────────────────────
def classify_tone(rgb):
    r, g, b = rgb
    brightness = (r + g + b) / 3
    warmth = r - b

    if brightness > 200:
        return 'fair'
    elif brightness > 170:
        return 'light' if warmth > 20 else 'light cool'
    elif brightness > 140:
        return 'warm medium' if warmth > 15 else 'medium'
    elif brightness > 110:
        return 'tan' if warmth > 10 else 'olive'
    elif brightness > 80:
        return 'deep warm' if warmth > 5 else 'deep'
    else:
        return 'rich deep'

# ── Extract skin region using face oval ──────────────────────
def get_skin_tone(image_bgr):
    """Sample skin pixels from cheek regions"""
    h, w = image_bgr.shape[:2]

    # Sample from cheek regions (avoid eyes/lips)
    regions = [
        image_bgr[int(h*0.4):int(h*0.55), int(w*0.1):int(w*0.3)],   # left cheek
        image_bgr[int(h*0.4):int(h*0.55), int(w*0.7):int(w*0.9)],   # right cheek
        image_bgr[int(h*0.3):int(h*0.45), int(w*0.4):int(w*0.6)],   # forehead
    ]

    all_pixels = []
    for region in regions:
        if region.size > 0:
            # Convert to HSV to filter non-skin pixels
            hsv = cv2.cvtColor(region, cv2.COLOR_BGR2HSV)
            # Skin tone HSV range
            lower = np.array([0, 20, 70], dtype=np.uint8)
            upper = np.array([25, 255, 255], dtype=np.uint8)
            mask  = cv2.inRange(hsv, lower, upper)
            skin  = region[mask > 0]
            if len(skin) > 0:
                all_pixels.extend(skin.tolist())

    if not all_pixels:
        # Fallback: just average the whole forehead
        forehead = image_bgr[int(h*0.15):int(h*0.35), int(w*0.3):int(w*0.7)]
        avg = forehead.mean(axis=(0,1)) if forehead.size > 0 else [180,150,130]
        bgr = avg.tolist()
    else:
        arr = np.array(all_pixels)
        bgr = arr.mean(axis=0).tolist()

    # BGR → RGB
    rgb = [int(bgr[2]), int(bgr[1]), int(bgr[0])]
    return rgb, classify_tone(rgb)

# ── Acne detection ────────────────────────────────────────────
def detect_acne(image_bgr):
    """Detect potential acne spots using color analysis"""
    h, w = image_bgr.shape[:2]

    # Focus on face region (center of image)
    face_region = image_bgr[int(h*0.1):int(h*0.9), int(w*0.15):int(w*0.85)]

    # Convert to Lab color space for better skin analysis
    lab = cv2.cvtColor(face_region, cv2.COLOR_BGR2Lab)
    l, a, b = cv2.split(lab)

    # Acne spots tend to be redder (higher 'a' channel in Lab)
    # and darker than surrounding skin
    _, a_thresh = cv2.threshold(a, 140, 255, cv2.THRESH_BINARY)

    # Morphological operations to clean noise
    kernel    = np.ones((3,3), np.uint8)
    a_thresh  = cv2.morphologyEx(a_thresh, cv2.MORPH_OPEN,  kernel)
    a_thresh  = cv2.morphologyEx(a_thresh, cv2.MORPH_CLOSE, kernel)

    # Find contours (potential spots)
    contours, _ = cv2.findContours(a_thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    # Filter by size — too small = noise, too big = not a spot
    spots = [c for c in contours if 8 < cv2.contourArea(c) < 800]
    count = len(spots)

    if count == 0:      severity = 'none'
    elif count <= 3:    severity = 'mild'
    elif count <= 8:    severity = 'moderate'
    else:               severity = 'severe'

    return count, severity

# ── Recommendations engine ────────────────────────────────────
def get_recommendations(tone_category, acne_severity):
    recs = []

    # Tone-based
    tone = tone_category.lower()
    if 'fair' in tone or 'light' in tone:
        recs.append('Use SPF 50+ daily — fair skin is more sensitive to UV damage.')
        recs.append('Rose and berry lip shades complement your cool undertones beautifully.')
    elif 'medium' in tone or 'warm' in tone:
        recs.append('Peach and coral shades enhance your warm undertones.')
        recs.append('SPF 30+ is recommended for daily skin protection.')
    elif 'tan' in tone or 'olive' in tone:
        recs.append('Terracotta and bronze shades complement your olive skin beautifully.')
        recs.append('Vitamin C serums can help even skin tone and boost radiance.')
    elif 'deep' in tone or 'rich' in tone:
        recs.append('Bold jewel tones like plum and burgundy enhance deep skin tones.')
        recs.append('Shea butter-based moisturizers work great for deep skin tones.')

    # Acne-based
    if acne_severity == 'none':
        recs.append('Excellent skin clarity! Maintain with a gentle daily cleanser.')
    elif acne_severity == 'mild':
        recs.append('Mild blemishes detected. Try a salicylic acid cleanser 2x weekly.')
        recs.append('Non-comedogenic foundation will help avoid clogging pores.')
    elif acne_severity == 'moderate':
        recs.append('Moderate acne detected. Niacinamide serum can reduce inflammation.')
        recs.append('Consider consulting a dermatologist for a personalized routine.')
    elif acne_severity == 'severe':
        recs.append('Significant acne detected. Please consult a dermatologist.')
        recs.append('Avoid heavy foundations — use mineral-based products instead.')

    return recs[:3]  # Return top 3

# ── API Routes ────────────────────────────────────────────────
@app.route('/', methods=['GET'])
def health():
    return jsonify({ 'status': 'GlamAI backend running', 'version': '1.0' })

@app.route('/analyze', methods=['POST'])
def analyze():
    """
    Accepts: multipart/form-data with 'image' field (JPEG/PNG)
    Returns: JSON with skin_tone, acne, and recommendations
    """
    if 'image' not in request.files:
        return jsonify({ 'error': 'No image provided' }), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({ 'error': 'Empty filename' }), 400

    try:
        # Read image
        img_bytes = file.read()
        nparr     = np.frombuffer(img_bytes, np.uint8)
        img_bgr   = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img_bgr is None:
            return jsonify({ 'error': 'Could not decode image' }), 400

        # ── Analysis ──
        skin_tone_rgb, tone_category = get_skin_tone(img_bgr)
        acne_count, acne_severity    = detect_acne(img_bgr)
        recommendations              = get_recommendations(tone_category, acne_severity)

        # Confidence based on image brightness
        gray       = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
        brightness = gray.mean() / 255.0
        confidence = min(0.95, max(0.5, brightness * 1.2))

        return jsonify({
            'skin_tone':      skin_tone_rgb,
            'tone_category':  tone_category,
            'acne_count':     acne_count,
            'acne_severity':  acne_severity,
            'recommendations':recommendations,
            'confidence':     round(confidence, 2),
            'image_size':     [img_bgr.shape[1], img_bgr.shape[0]],
        })

    except Exception as e:
        return jsonify({ 'error': str(e) }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5001)