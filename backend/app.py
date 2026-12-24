
from flask import Flask, jsonify
from flask_cors import CORS
import pandas as pd
from pathlib import Path

app = Flask(__name__)
CORS(app)

# Actual Velachery dataset
DATA_PATH = Path(
    r"C:\Users\arpit\Desktop\Velachery_AirQuality_Weather_Combined.csv"
)

@app.route("/")
def home():
    return jsonify({
        "message": "Velachery Air Quality API is running"
    })

@app.route("/api/summary")
def summary():
    try:
        df = pd.read_csv(DATA_PATH)

        df["Timestamp"] = pd.to_datetime(
            df["Timestamp"], errors="coerce"
        )
        df["PM2.5 (µg/m³)"] = pd.to_numeric(
            df["PM2.5 (µg/m³)"], errors="coerce"
        )

        valid = df.dropna(
            subset=["Timestamp", "PM2.5 (µg/m³)"]
        ).sort_values("Timestamp")

        if valid.empty:
            return jsonify({"error": "No valid PM2.5 readings found"}), 404

        latest = valid.iloc[-1]

        return jsonify({
            "location": "Velachery, Chennai",
            "latest_pm25": round(float(latest["PM2.5 (µg/m³)"]), 2),
            "latest_timestamp": latest["Timestamp"].isoformat(),
            "valid_readings": int(len(valid)),
            "total_records": int(len(df)),
            "average_pm25": round(float(valid["PM2.5 (µg/m³)"].mean()), 2),
            "maximum_pm25": round(float(valid["PM2.5 (µg/m³)"].max()), 2),
            "minimum_pm25": round(float(valid["PM2.5 (µg/m³)"].min()), 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/trend")
def trend():
    try:
        df = pd.read_csv(DATA_PATH)

        df["Timestamp"] = pd.to_datetime(
            df["Timestamp"], errors="coerce"
        )

        df["PM2.5 (µg/m³)"] = pd.to_numeric(
            df["PM2.5 (µg/m³)"], errors="coerce"
        )

        valid = df.dropna(
            subset=["Timestamp", "PM2.5 (µg/m³)"]
        ).copy()

        valid["Date"] = valid["Timestamp"].dt.strftime("%Y-%m-%d")

        daily = (
            valid.groupby("Date")["PM2.5 (µg/m³)"]
            .mean()
            .reset_index()
            .tail(30)
        )

        return jsonify(daily.to_dict(orient="records"))

    except Exception as e:
        return jsonify({"error": str(e)}), 500
@app.route("/api/monthly-trend")
def monthly_trend():
    try:
        df = pd.read_csv(DATA_PATH)

        df["Timestamp"] = pd.to_datetime(
            df["Timestamp"], errors="coerce"
        )

        df["PM2.5 (µg/m³)"] = pd.to_numeric(
            df["PM2.5 (µg/m³)"], errors="coerce"
        )

        valid = df.dropna(
            subset=["Timestamp", "PM2.5 (µg/m³)"]
        ).copy()

        valid["Month"] = valid["Timestamp"].dt.to_period("M").astype(str)

        monthly = (
            valid.groupby("Month")["PM2.5 (µg/m³)"]
            .mean()
            .round(2)
            .reset_index()
        )

        return jsonify(monthly.to_dict(orient="records"))

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500
@app.route("/api/heatmap")
def heatmap():
    try:
        df = pd.read_csv(DATA_PATH)

        df["Timestamp"] = pd.to_datetime(
            df["Timestamp"], errors="coerce"
        )

        df["PM2.5 (µg/m³)"] = pd.to_numeric(
            df["PM2.5 (µg/m³)"], errors="coerce"
        )

        valid = df.dropna(
            subset=["Timestamp", "PM2.5 (µg/m³)"]
        ).copy()

        valid["Date"] = valid["Timestamp"].dt.strftime("%Y-%m-%d")
        valid["Hour"] = valid["Timestamp"].dt.hour

        hourly = (
            valid.groupby(["Date", "Hour"])["PM2.5 (µg/m³)"]
            .mean()
            .reset_index()
        )

        return jsonify(hourly.to_dict(orient="records"))

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/statistics")
def statistics():
    try:
        df = pd.read_csv(DATA_PATH)

        column = "PM2.5 (µg/m³)"
        df[column] = pd.to_numeric(df[column], errors="coerce")
        values = df[column].dropna()

        bins = [0, 15, 30, 60, 90, 120, float("inf")]
        labels = [
            "0–15", "15–30", "30–60",
            "60–90", "90–120", "Above 120"
        ]

        categories = pd.cut(
            values, bins=bins, labels=labels, right=False
        )

        counts = categories.value_counts().reindex(
            labels, fill_value=0
        )

        percentages = (
            counts / counts.sum() * 100
        ).round(2)

        top_events = (
            df.dropna(subset=[column])
            .nlargest(10, column)
        )

        return jsonify({
            "count": int(values.count()),
            "mean": round(float(values.mean()), 2),
            "median": round(float(values.median()), 2),
            "std": round(float(values.std()), 2),
            "min": round(float(values.min()), 2),
            "q1": round(float(values.quantile(0.25)), 2),
            "q3": round(float(values.quantile(0.75)), 2),
            "max": round(float(values.max()), 2),
            "categories": [
                {
                    "category": label,
                    "count": int(counts[label]),
                    "percentage": float(percentages[label])
                }
                for label in labels
            ],
            "top_events": [
                {
                    "timestamp": str(row["Timestamp"]),
                    "pm25": round(float(row[column]), 2)
                }
                for _, row in top_events.iterrows()
            ]
        })

            

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)