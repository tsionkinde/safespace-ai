import os
import re
import joblib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from ml.dataset import TRAINING_SAMPLES

MODEL_PATH = os.path.join(os.path.dirname(__file__), "safespace_model.joblib")

RISK_MAP = {
    "Threats": "Critical",
    "Stalking-related language": "High",
    "Sexual harassment": "High",
    "Harassment": "Medium",
    "Cyberbullying": "Medium",
    "Non-abusive": "Low",
}


def clean_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"http\S+|www\.\S+", " url_link ", text)
    text = re.sub(r"[^a-z0-9\s'!?]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text


class HarassmentDetector:
    def __init__(self):
        self.pipeline: Pipeline = self._load_or_train()

    def _train(self) -> Pipeline:
        texts = [clean_text(t) for t, _ in TRAINING_SAMPLES]
        labels = [label for _, label in TRAINING_SAMPLES]

        pipeline = Pipeline(
            [
                (
                    "tfidf",
                    TfidfVectorizer(
                        ngram_range=(1, 2),
                        stop_words="english",
                        max_features=3000,
                        sublinear_tf=True,
                    ),
                ),
                (
                    "clf",
                    LogisticRegression(
                        max_iter=1000,
                        class_weight="balanced",
                        C=2.0,
                        random_state=42,
                    ),
                ),
            ]
        )
        pipeline.fit(texts, labels)
        joblib.dump(pipeline, MODEL_PATH)
        return pipeline

    def _load_or_train(self) -> Pipeline:
        if os.path.exists(MODEL_PATH):
            try:
                return joblib.load(MODEL_PATH)
            except Exception:
                return self._train()
        return self._train()

    def _extract_contributing_phrases(self, cleaned_text: str, predicted_class: str, top_k: int = 5):
        vectorizer: TfidfVectorizer = self.pipeline.named_steps["tfidf"]
        clf: LogisticRegression = self.pipeline.named_steps["clf"]

        classes = list(clf.classes_)
        if predicted_class not in classes:
            return []

        class_idx = classes.index(predicted_class)
        tfidf_vec = vectorizer.transform([cleaned_text])
        feature_names = np.array(vectorizer.get_feature_names_out())
        class_weights = clf.coef_[class_idx]

        # Contribution = TF-IDF weight * logistic regression class coefficient
        nonzero_indices = tfidf_vec.nonzero()[1]
        contributions = []
        for idx in nonzero_indices:
            score = float(tfidf_vec[0, idx] * class_weights[idx])
            if score > 0:
                contributions.append((feature_names[idx], score))

        contributions.sort(key=lambda x: x[1], reverse=True)
        return [term for term, _ in contributions[:top_k]]

    def analyze(self, raw_message: str) -> dict:
        cleaned = clean_text(raw_message)
        probs = self.pipeline.predict_proba([cleaned])[0]
        classes = list(self.pipeline.classes_)

        prob_dict = {cls: round(float(prob), 4) for cls, prob in zip(classes, probs)}
        best_idx = int(np.argmax(probs))
        predicted_category = classes[best_idx]
        confidence = float(probs[best_idx])

        # Determine risk level adjusted by confidence
        base_risk = RISK_MAP.get(predicted_category, "Medium")
        if predicted_category != "Non-abusive" and confidence < 0.35:
            risk_level = "Low"
        else:
            risk_level = base_risk

        flagged_phrases = (
            self._extract_contributing_phrases(cleaned, predicted_category)
            if predicted_category != "Non-abusive"
            else []
        )

        if predicted_category == "Non-abusive":
            explanation = (
                "No strong indicators of threats, stalking, sexual harassment, or targeted abuse were detected "
                "in this message. If you still feel unsafe due to offline context, you can still archive it in EvidenceVault."
            )
        else:
            terms_str = ", ".join(f'"{t}"' for t in flagged_phrases) if flagged_phrases else "contextual phrasing"
            explanation = (
                f"Flagged under '{predicted_category}' ({round(confidence * 100, 1)}% model confidence) "
                f"due to high-risk linguistic patterns involving {terms_str}."
            )

        return {
            "category": predicted_category,
            "risk_level": risk_level,
            "confidence": round(confidence, 4),
            "class_probabilities": prob_dict,
            "flagged_phrases": flagged_phrases,
            "explanation": explanation,
            "disclaimer": (
                "AI Assist Notice: This analysis identifies potentially harmful language patterns to help you "
                "evaluate risk and preserve records. It does not establish legal intent or replace professional counsel."
            ),
        }


detector = HarassmentDetector()