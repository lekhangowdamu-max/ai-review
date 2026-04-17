from pymongo import MongoClient


mongo_client = None
mongo_db = None


def init_db(app):
    global mongo_client, mongo_db
    mongo_client = MongoClient(app.config["MONGO_URI"])
    mongo_db = mongo_client[app.config["MONGO_DB_NAME"]]


def get_reviews_collection():
    if mongo_db is None:
        raise RuntimeError("Database not initialized.")
    return mongo_db["reviews"]

