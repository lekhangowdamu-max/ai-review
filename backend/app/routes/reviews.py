import re
import csv
import io
from datetime import datetime, timezone

from bson import ObjectId
from flask import Blueprint, jsonify, request

from ..analysis import analyze_review, build_analytics, normalize_whitespace
from ..db import get_reviews_collection


reviews_bp = Blueprint("reviews", __name__)

REVIEW_TEXT_COLUMNS = ("review_text", "review", "text", "content", "review_body", "summary", "reviewtext")
RATING_COLUMNS = ("rating", "stars", "score", "overall")
USERNAME_COLUMNS = ("username", "user", "user_name", "reviewer", "profile_name", "userid", "reviewername")
SUPPORTED_PRODUCT_TYPES = {"earbuds", "battery", "phone"}


def serialize_review(review):
    return {
        "id": str(review["_id"]),
        "product_type": review.get("product_type", "general"),
        "username": review["username"],
        "review_text": review["review_text"],
        "rating": review["rating"],
        "sentiment": review["sentiment"],
        "sentiment_score": review["sentiment_score"],
        "accuracy_score": review["accuracy_score"],
        "accuracy_label": review["accuracy_label"],
        "accuracy_flags": review["accuracy_flags"],
        "keywords": review["keywords"],
        "strong_opinions": review["strong_opinions"],
        "created_at": review["created_at"],
    }


def first_matching_value(row, candidates):
    for candidate in candidates:
        if candidate in row and row[candidate] is not None:
            return row[candidate]
    return ""


def normalize_column_name(column_name):
    normalized = re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", str(column_name).strip())
    normalized = re.sub(r"[^a-zA-Z0-9]+", "_", normalized)
    return normalized.strip("_").lower()


def normalize_row_keys(row):
    return {
        normalize_column_name(key): value
        for key, value in row.items()
    }


def parse_rating(raw_rating):
    try:
        rating = int(float(str(raw_rating).strip()))
    except (TypeError, ValueError):
        return None

    if 1 <= rating <= 5:
        return rating
    return None


def normalize_product_type(raw_product_type):
    product_type = normalize_whitespace(str(raw_product_type or "general")).lower()
    return product_type if product_type in SUPPORTED_PRODUCT_TYPES else "general"


def build_review_document(username, review_text, rating, product_type="general"):
    analysis = analyze_review(review_text)
    return {
        "product_type": product_type,
        "username": username,
        "review_text": review_text,
        "rating": rating,
        "created_at": datetime.now(timezone.utc).isoformat(),
        **analysis,
    }


@reviews_bp.post("/add-review")
def add_review():
    payload = request.get_json(silent=True) or {}

    username = normalize_whitespace(payload.get("username", ""))
    review_text = normalize_whitespace(payload.get("review_text", ""))
    rating = payload.get("rating")
    product_type = normalize_product_type(payload.get("product_type"))

    if not username or not review_text:
        return jsonify({"error": "Username and review text are required."}), 400

    if not isinstance(rating, int) or rating < 1 or rating > 5:
        return jsonify({"error": "Rating must be an integer between 1 and 5."}), 400

    review_doc = build_review_document(username, review_text, rating, product_type)

    result = get_reviews_collection().insert_one(review_doc)
    saved_review = get_reviews_collection().find_one({"_id": ObjectId(result.inserted_id)})

    return jsonify({"message": "Review added successfully.", "review": serialize_review(saved_review)}), 201


@reviews_bp.post("/import-dataset")
def import_dataset():
    dataset_file = request.files.get("file")
    replace_existing = request.form.get("replace_existing", "false").lower() == "true"
    product_type = normalize_product_type(request.form.get("product_type"))

    if dataset_file is None or not dataset_file.filename:
        return jsonify({"error": "A CSV dataset file is required."}), 400

    if not dataset_file.filename.lower().endswith(".csv"):
        return jsonify({"error": "Only CSV files are supported for dataset import."}), 400

    try:
        decoded_stream = io.StringIO(dataset_file.stream.read().decode("utf-8-sig"))
    except UnicodeDecodeError:
        return jsonify({"error": "Dataset file must be UTF-8 encoded."}), 400

    reader = csv.DictReader(decoded_stream)
    if not reader.fieldnames:
        return jsonify({"error": "CSV file must include a header row."}), 400

    collection = get_reviews_collection()
    imported_reviews = []
    skipped_rows = 0

    for row in reader:
        row = normalize_row_keys(row)
        review_text = normalize_whitespace(first_matching_value(row, REVIEW_TEXT_COLUMNS))
        rating = parse_rating(first_matching_value(row, RATING_COLUMNS))
        username = normalize_whitespace(first_matching_value(row, USERNAME_COLUMNS)) or "Anonymous"

        if not review_text or rating is None:
            skipped_rows += 1
            continue

        imported_reviews.append(build_review_document(username, review_text, rating, product_type))

    if not imported_reviews:
        return jsonify(
            {
                "error": "No valid reviews found in the dataset.",
                "expected_columns": {
                    "review_text": list(REVIEW_TEXT_COLUMNS),
                    "rating": list(RATING_COLUMNS),
                    "username": list(USERNAME_COLUMNS),
                },
            }
        ), 400

    if replace_existing:
        collection.delete_many({"product_type": product_type})

    collection.insert_many(imported_reviews)
    stored_reviews = [
        serialize_review(review)
        for review in collection.find({"product_type": product_type}).sort([("created_at", -1)])
    ]
    analytics = build_analytics(stored_reviews, product_type)

    return (
        jsonify(
            {
                "message": "Dataset imported successfully.",
                "imported_count": len(imported_reviews),
                "skipped_count": skipped_rows,
                "replace_existing": replace_existing,
                "product_type": product_type,
                "analytics": analytics,
            }
        ),
        201,
    )


@reviews_bp.get("/reviews")
def get_reviews():
    rating_filter = request.args.get("rating", type=int)
    product_type = normalize_product_type(request.args.get("product_type"))
    query = {}

    if rating_filter in {1, 2, 3, 4, 5}:
        query["rating"] = rating_filter
    if product_type != "general":
        query["product_type"] = product_type

    reviews_cursor = get_reviews_collection().find(query).sort([("rating", -1), ("created_at", -1)])
    reviews = [serialize_review(review) for review in reviews_cursor]

    grouped_reviews = {
        str(rating): [review for review in reviews if review["rating"] == rating]
        for rating in range(5, 0, -1)
    }

    return jsonify({"reviews": reviews, "grouped_reviews": grouped_reviews})


@reviews_bp.get("/analytics")
def get_analytics():
    product_type = normalize_product_type(request.args.get("product_type"))
    query = {"product_type": product_type} if product_type != "general" else {}
    reviews_cursor = get_reviews_collection().find(query).sort([("created_at", -1)])
    reviews = [serialize_review(review) for review in reviews_cursor]
    analytics = build_analytics(reviews, product_type)
    return jsonify(analytics)
