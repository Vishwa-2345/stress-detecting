import cv2
import json
import numpy as np
from mtcnn import MTCNN
from deepface import DeepFace
from PIL import Image
import io

detector = MTCNN()

def calculate_stress(emotions):
    """
    Calculate stress percentage from emotions.
    """
    if not emotions:
        return 0.0
    total = sum(emotions.values())
    if total == 0:
        return 0.0
    fear = emotions.get('fear', 0)
    angry = emotions.get('angry', 0)
    disgust = emotions.get('disgust', 0)
    sad = emotions.get('sad', 0)
    stress_score = 0.3*fear + 0.3*angry + 0.2*disgust + 0.2*sad
    return (stress_score / total) * 100

def analyze_image_for_stress(image_bytes: bytes):
    """
    Take image bytes, detect face, analyze for stress.
    Returns stress percentage.
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
        image_np = np.array(image)
        if image_np.shape[2] == 4:  # RGBA to RGB
            image_np = cv2.cvtColor(image_np, cv2.COLOR_RGBA2RGB)
        rgb_image = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)
    except:
        return 0.0

    rgb_for_det = cv2.cvtColor(rgb_image, cv2.COLOR_BGR2RGB)
    faces = detector.detect_faces(rgb_for_det)
    if not faces:
        return 0.0

    # Take the first (largest) face
    face = sorted(faces, key=lambda x: x['box'][2]*x['box'][3], reverse=True)[0]
    x, y, w, h = face['box']
    x, y = abs(x), abs(y)
    face_crop = rgb_image[y:y+h, x:x+w]
    if face_crop.size == 0:
        return 0.0

    try:
        analysis = DeepFace.analyze(face_crop, actions=['emotion'], enforce_detection=False, silent=True)
        emotions = analysis[0]['emotion'] if isinstance(analysis, list) and analysis else {}
        return calculate_stress(emotions)
    except:
        return 0.0

def get_stress_category(stress_level: float):
    if stress_level < 40:
        return "positive"
    elif stress_level < 70:
        return "neutral"
    else:
        return "negative"

def extract_keypoints(text: str):
    """
    Simple keyword extraction for feedback.
    """
    keywords = ['exam', 'pressure', 'family', 'study', 'tired', 'bullying', 'project']
    keypoints = [w for w in keywords if w.lower() in text.lower()]
    return keypoints

def process_whatsapp_messages(whatsapp_file='whatsapp_messages.txt'):
    """
    Load WhatsApp like messages and identify students by phone.
    Returns dict {phone: messages}
    """
    messages = {}
    try:
        with open(whatsapp_file, 'r') as f:
            for line in f:
                line = line.strip()
                if ':' not in line:
                    continue
                phone, msg = line.split(':', 1)
                phone = phone.strip()
                if phone not in messages:
                    messages[phone] = []
                messages[phone].append(msg.strip())
    except FileNotFoundError:
        pass
    return messages
