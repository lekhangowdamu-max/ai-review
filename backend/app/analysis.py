import math
import re
from collections import Counter

from textblob import TextBlob


OPINION_WORDS = {
    "excellent",
    "worst",
    "fake",
    "amazing",
    "terrible",
    "awesome",
    "bad",
    "good",
    "poor",
    "fantastic",
    "horrible",
    "cheap",
    "premium",
    "slow",
    "fast",
    "broken",
    "perfect",
    "disappointing",
    "love",
    "hate",
    "refund",
    "scam",
}

SPAM_KEYWORDS = {
    "buy now",
    "limited offer",
    "guaranteed",
    "100% free",
    "click here",
    "best ever",
    "must buy",
    "sponsored",
    "promo",
}

STOPWORDS = {
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "been",
    "but",
    "by",
    "for",
    "from",
    "had",
    "has",
    "have",
    "i",
    "if",
    "in",
    "is",
    "it",
    "its",
    "my",
    "of",
    "on",
    "or",
    "so",
    "that",
    "the",
    "their",
    "this",
    "to",
    "very",
    "was",
    "were",
    "with",
    "you",
    "your",
}


def normalize_whitespace(text):
    return re.sub(r"\s+", " ", text).strip()


def tokenize(text):
    return re.findall(r"[a-zA-Z']+", text.lower())


def analyze_sentiment(review_text):
    polarity = TextBlob(review_text).sentiment.polarity
    if polarity > 0.15:
        return "Positive", polarity
    if polarity < -0.15:
        return "Negative", polarity
    return "Neutral", polarity


def extract_keywords(review_text):
    tokens = tokenize(review_text)
    keywords = []
    strong_opinions = []

    for token in tokens:
        if token in OPINION_WORDS:
            strong_opinions.append(token)
        if len(token) > 3 and token not in STOPWORDS:
            keywords.append(token)

    keyword_counts = Counter(keywords)
    top_keywords = [word for word, _ in keyword_counts.most_common(6)]

    return {
        "keywords": top_keywords,
        "strong_opinions": list(dict.fromkeys(strong_opinions)),
    }


def has_repeated_text(review_text):
    lowered = review_text.lower()
    repeat_phrases = re.findall(r"(\b\w+\b)(?:\s+\1\b)+", lowered)
    duplicate_tokens = [token for token, count in Counter(tokenize(lowered)).items() if count >= 4]
    return bool(repeat_phrases or duplicate_tokens)


def calculate_accuracy_score(review_text):
    text = normalize_whitespace(review_text)
    lowered = text.lower()
    score = 100
    flags = []

    spam_hits = [phrase for phrase in SPAM_KEYWORDS if phrase in lowered]
    if spam_hits:
        score -= min(30, len(spam_hits) * 10)
        flags.append("Spam-like wording detected")

    if has_repeated_text(text):
        score -= 25
        flags.append("Repeated words or phrases found")

    if len(text) < 20:
        score -= 20
        flags.append("Review is too short to be trustworthy")
    elif len(text) > 450:
        score -= 10
        flags.append("Review is unusually long")

    punctuation_burst = len(re.findall(r"[!?]{3,}", text))
    if punctuation_burst:
        score -= min(10, punctuation_burst * 5)
        flags.append("Excessive punctuation detected")

    uppercase_ratio = sum(1 for char in text if char.isupper()) / max(1, len(text))
    if uppercase_ratio > 0.35:
        score -= 15
        flags.append("Too much uppercase text")

    final_score = max(0, min(100, math.floor(score)))
    label = "Reliable" if final_score >= 65 else "Suspicious"

    return {
        "accuracy_score": final_score,
        "accuracy_label": label,
        "accuracy_flags": flags,
    }


def analyze_review(review_text):
    sentiment_label, polarity = analyze_sentiment(review_text)
    keyword_data = extract_keywords(review_text)
    accuracy_data = calculate_accuracy_score(review_text)

    return {
        "sentiment": sentiment_label,
        "sentiment_score": round(polarity, 3),
        "keywords": keyword_data["keywords"],
        "strong_opinions": keyword_data["strong_opinions"],
        **accuracy_data,
    }


ISSUE_ACTION_MAP = {
    "delivery": ("Operations", "Audit shipping SLAs and last-mile partners in the worst-performing regions."),
    "shipping": ("Operations", "Review fulfillment timelines and communicate shipping expectations more clearly."),
    "battery": ("Hardware", "Prioritize a battery-life investigation and validate power-drain fixes in the next QA cycle."),
    "quality": ("Product", "Run a quality-control review on the most mentioned defect patterns and affected SKUs."),
    "price": ("Commercial", "Re-evaluate pricing and bundle strategy against the value customers are describing."),
    "support": ("Support", "Update support playbooks and reduce response-time gaps for frustrated customers."),
    "customer": ("Support", "Review support ticket transcripts to understand where service is recovering or failing."),
    "refund": ("Support", "Tighten refund workflows and escalate repeated refund causes to product and operations."),
    "screen": ("Engineering", "Investigate display-related complaints and test common device/environment combinations."),
    "slow": ("Engineering", "Profile performance bottlenecks and ship fixes for the slowest flows first."),
    "broken": ("Product", "Inspect failure modes and add stronger incoming quality checks."),
    "fake": ("Trust & Safety", "Review seller authenticity signals and flag suspicious product listings."),
    "crash": ("Engineering", "Triage crash reports and prioritize the top reproducible failure path."),
    "bugs": ("Engineering", "Cluster bug reports by flow and assign the highest-frequency issues to the next sprint."),
}

PRODUCT_ACTION_MAP = {
    "earbuds": {
        "battery": ("Hardware", "Improve earbud battery endurance and verify real-world playback duration across usage scenarios."),
        "sound": ("Audio Engineering", "Tune audio quality and balance profiles based on the most common listening complaints."),
        "noise": ("Audio Engineering", "Improve noise cancellation and seal performance in noisy commuting environments."),
        "fit": ("Industrial Design", "Review ear tip sizing, comfort, and stability for longer listening sessions."),
        "connectivity": ("Firmware", "Investigate Bluetooth pairing drops and latency issues across common devices."),
        "mic": ("Audio Engineering", "Improve microphone pickup quality for calls in both quiet and noisy environments."),
    },
    "battery": {
        "charging": ("Hardware", "Audit charge speed consistency and charger compatibility across supported conditions."),
        "backup": ("Hardware", "Validate backup duration claims and investigate high-drain usage scenarios."),
        "heating": ("Safety Engineering", "Investigate overheating reports and strengthen thermal safety testing."),
        "life": ("Hardware", "Prioritize battery life optimization and long-cycle degradation testing."),
        "power": ("Hardware", "Review power stability and failure patterns under peak demand."),
        "durability": ("Quality", "Increase durability checks for repeated charge-discharge cycles and handling stress."),
    },
    "phone": {
        "screen": ("Display Engineering", "Review display issues, touch responsiveness, and common damage patterns."),
        "camera": ("Imaging", "Tune camera performance in weak-light and motion-heavy use cases."),
        "battery": ("Hardware", "Investigate battery drain, charging speed, and thermal efficiency on the phone platform."),
        "performance": ("Engineering", "Optimize lag, app launch speed, and background process management."),
        "network": ("Connectivity", "Investigate signal, calling, and mobile data issues by carrier and region."),
        "speaker": ("Audio Engineering", "Review speaker loudness and distortion complaints under common media use."),
    },
}

PRODUCT_LABELS = {
    "earbuds": "Earbuds",
    "battery": "Battery",
    "phone": "Phone",
    "general": "General",
}


def infer_action_for_issue(issue, product_type="general"):
    product_map = PRODUCT_ACTION_MAP.get(product_type, {})
    if issue.lower() in product_map:
        return product_map[issue.lower()]

    return ISSUE_ACTION_MAP.get(
        issue.lower(),
        ("Product", f"Investigate the recurring '{issue}' complaint and assign an owner for root-cause analysis."),
    )


def build_decision_support(reviews, sentiment_counts, negative_keywords, product_type="general"):
    total_reviews = len(reviews)
    suspicious_reviews = [review for review in reviews if review.get("accuracy_label") == "Suspicious"]
    suspicious_count = len(suspicious_reviews)
    negative_count = sentiment_counts.get("Negative", 0)
    positive_count = sentiment_counts.get("Positive", 0)
    neutral_count = sentiment_counts.get("Neutral", 0)

    negative_ratio = (negative_count / total_reviews) if total_reviews else 0
    suspicious_ratio = (suspicious_count / total_reviews) if total_reviews else 0
    average_rating = sum(review["rating"] for review in reviews) / total_reviews if total_reviews else 0

    priority = "Low"
    if negative_ratio >= 0.3 or average_rating < 3.2:
        priority = "High"
    elif negative_ratio >= 0.15 or suspicious_ratio >= 0.12 or average_rating < 3.8:
        priority = "Medium"

    top_issues = [issue for issue, _ in negative_keywords.most_common(3)]
    product_label = PRODUCT_LABELS.get(product_type, "General")
    if total_reviews == 0:
        summary = f"Import a {product_label.lower()} review dataset to generate product decisions and recommended actions."
    elif priority == "High":
        summary = (
            f"{product_label} customer risk is elevated: {negative_count} negative reviews and recurring issues around "
            f"{', '.join(top_issues) if top_issues else 'service quality'} need immediate attention."
        )
    elif priority == "Medium":
        summary = (
            f"{product_label} feedback is mixed. Focus on stabilizing {', '.join(top_issues) if top_issues else 'emerging issues'} "
            "before they impact ratings further."
        )
    else:
        summary = (
            f"{product_label} sentiment is mostly healthy with {positive_count} positive reviews. "
            "Use the current feedback to make targeted improvements instead of broad changes."
        )

    recommendations = []
    for issue, count in negative_keywords.most_common(3):
        owner, action = infer_action_for_issue(issue, product_type)
        recommendations.append(
            {
                "title": f"Reduce complaints about {issue}",
                "owner": owner,
                "priority": "High" if count >= 3 or priority == "High" else "Medium",
                "reason": f"{count} negative review(s) mentioned '{issue}' among the top complaint themes.",
                "action": action,
            }
        )

    if suspicious_count:
        recommendations.append(
            {
                "title": "Review suspicious feedback quality",
                "owner": "Trust & Safety",
                "priority": "High" if suspicious_ratio >= 0.15 else "Medium",
                "reason": f"{suspicious_count} review(s) were flagged as suspicious by the authenticity heuristic.",
                "action": "Audit low-confidence reviews separately before using them in major product or pricing decisions.",
            }
        )

    if neutral_count and neutral_count >= positive_count * 0.5:
        recommendations.append(
            {
                "title": "Convert neutral customers into promoters",
                "owner": "Product Marketing",
                "priority": "Medium",
                "reason": f"{neutral_count} reviews are neutral, which suggests customers see room for improvement.",
                "action": "Refine onboarding, positioning, and feature education around the benefits customers are only partially noticing.",
            }
        )

    if not recommendations:
        recommendations.append(
            {
                "title": "Maintain current product direction",
                "owner": "Product",
                "priority": "Low",
                "reason": "There are no strong complaint clusters or authenticity risks in the current dataset.",
                "action": "Keep monitoring new reviews and prioritize incremental experience improvements.",
            }
        )

    return {
        "product_type": product_type,
        "product_label": product_label,
        "priority": priority,
        "summary": summary,
        "recommendations": recommendations[:4],
        "signals": {
            "negative_reviews": negative_count,
            "positive_reviews": positive_count,
            "suspicious_reviews": suspicious_count,
        },
    }


def build_analytics(reviews, product_type="general"):
    total_reviews = len(reviews)
    sentiment_counts = Counter(review["sentiment"] for review in reviews)
    rating_counts = Counter(review["rating"] for review in reviews)
    negative_keywords = Counter()

    for review in reviews:
        if review["sentiment"] == "Negative":
            negative_keywords.update(review.get("keywords", []))

    average_rating = round(sum(review["rating"] for review in reviews) / total_reviews, 2) if total_reviews else 0
    positive_count = sentiment_counts.get("Positive", 0)
    negative_count = sentiment_counts.get("Negative", 0)

    return {
        "summary": {
            "total_reviews": total_reviews,
            "average_rating": average_rating,
            "positive_percentage": round((positive_count / total_reviews) * 100, 1) if total_reviews else 0,
            "negative_percentage": round((negative_count / total_reviews) * 100, 1) if total_reviews else 0,
        },
        "product_context": {
            "product_type": product_type,
            "product_label": PRODUCT_LABELS.get(product_type, "General"),
        },
        "sentiment_distribution": [
            {"name": key, "value": value}
            for key, value in (
                ("Positive", sentiment_counts.get("Positive", 0)),
                ("Neutral", sentiment_counts.get("Neutral", 0)),
                ("Negative", sentiment_counts.get("Negative", 0)),
            )
        ],
        "rating_distribution": [
            {"rating": rating, "count": rating_counts.get(rating, 0)}
            for rating in range(5, 0, -1)
        ],
        "repeated_issues": [
            {"issue": issue, "count": count}
            for issue, count in negative_keywords.most_common(7)
        ],
        "decision_support": build_decision_support(reviews, sentiment_counts, negative_keywords, product_type),
    }
