# Sample Datasets

These CSV files are ready to upload in the ReviewInsight dataset import panel.

## Files

- `ecommerce_reviews_basic.csv`
  Uses direct app-friendly headers: `username`, `review_text`, `rating`

- `kaggle_style_reviews.csv`
  Uses common Kaggle-style headers: `ProfileName`, `Text`, `Score`

- `mobile_app_reviews.csv`
  Uses alternate supported headers: `reviewer`, `content`, `overall`

## Upload Notes

- All sample files are UTF-8 CSVs
- Ratings are in the `1` to `5` range
- Every row includes valid review text, so they should import cleanly
