# ReviewInsight - Smart Customer Review Analyzer

ReviewInsight is a full-stack review analytics dashboard that helps teams import large review datasets, detect sentiment, estimate authenticity, and surface repeated complaints through live charts.

## Project Structure

```text
ai-review2/
|-- backend/
|   |-- app/
|   |   |-- routes/
|   |   |   `-- reviews.py
|   |   |-- __init__.py
|   |   |-- analysis.py
|   |   |-- config.py
|   |   `-- db.py
|   |-- .env.example
|   |-- requirements.txt
|   `-- run.py
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- services/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- index.css
|   |   `-- main.jsx
|   |-- index.html
|   |-- package.json
|   |-- postcss.config.js
|   |-- tailwind.config.js
|   `-- vite.config.js
|-- sample-datasets/
|   |-- ecommerce_reviews_basic.csv
|   |-- kaggle_style_reviews.csv
|   |-- mobile_app_reviews.csv
|   `-- README.md
`-- README.md
```

## Features

- Kaggle CSV dataset import for large batches of reviews
- Sentiment analysis with Positive, Neutral, and Negative labels
- Authenticity scoring using spam phrases, repeated text, length checks, and punctuation patterns
- Keyword extraction and opinion-word highlighting
- Review grouping and filtering by rating
- Product manager dashboard with summary cards and charts
- Repeated issue detection from negative reviews
- Responsive React + Tailwind interface with animated sections

## Backend Setup

1. Open a terminal in `backend/`
2. Create and activate a virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

3. Install dependencies

```powershell
pip install -r requirements.txt
```

4. Copy environment variables

```powershell
Copy-Item .env.example .env
```

5. Make sure MongoDB is running locally on `mongodb://localhost:27017/`

6. Start the Flask API

```powershell
python run.py
```

The backend will run at `http://localhost:5000`.

## Frontend Setup

1. Open a second terminal in `frontend/`
2. Install dependencies

```powershell
npm install
```

3. Start the development server

```powershell
npm run dev
```

The frontend will run at `http://localhost:5173`.

## API Endpoints

- `POST /add-review`
- `POST /import-dataset`
- `GET /reviews`
- `GET /analytics`

## Dataset Import

Upload a CSV file to `POST /import-dataset` using multipart form data.

Supported review text columns:

- `review_text`
- `review`
- `text`
- `content`
- `review_body`

Supported rating columns:

- `rating`
- `stars`
- `score`
- `overall`

Supported optional username columns:

- `username`
- `user`
- `user_name`
- `reviewer`
- `profile_name`

Use the `replace_existing` form field with `true` or `false` to decide whether the imported Kaggle dataset should replace current MongoDB reviews.

## Sample Manual Review Payload

```json
{
  "username": "Aisha",
  "review_text": "The battery life is terrible and the delivery was slow, but customer support was helpful.",
  "rating": 2
}
```

## Notes

- Sentiment is computed on the backend using TextBlob polarity thresholds.
- Accuracy score is a heuristic and intentionally simple so it can be explained and tuned easily.
- Repeated issue graphs are generated from keywords extracted from negative reviews.
- The dashboard UI remains the same after import, but the data source is now a bulk dataset workflow rather than one-by-one review entry.

## Included Sample CSVs

You can test the importer immediately with the files in [sample-datasets/README.md](d:\ai-review2\sample-datasets\README.md).
