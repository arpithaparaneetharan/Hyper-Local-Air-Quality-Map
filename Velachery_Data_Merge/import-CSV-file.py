
import pandas as pd

# Load datasets
air = pd.read_csv("air_quality_velachery.csv")
weather = pd.read_csv("weather_cleaned_copy.csv")

print("AIR QUALITY COLUMNS:")
print(air.columns.tolist())

print("\nWEATHER COLUMNS:")
print(weather.columns.tolist())

# Identify timestamp columns automatically
def find_time_column(df):
    candidates = [
        "timestamp", "Timestamp", "time", "Time",
        "datetime", "Datetime", "date", "Date",
        "From Date"
    ]

    for col in candidates:
        if col in df.columns:
            return col

    raise ValueError("Timestamp column not found. Check column names above.")

air_time = find_time_column(air)
weather_time = find_time_column(weather)

# Convert timestamps
air[air_time] = pd.to_datetime(
    air[air_time], dayfirst=True, errors="coerce"
)

weather[weather_time] = pd.to_datetime(
    weather[weather_time], errors="coerce"
)

# Remove rows with invalid timestamps only
air = air.dropna(subset=[air_time]).copy()
weather = weather.dropna(subset=[weather_time]).copy()

# Sort datasets
air = air.sort_values(air_time)
weather = weather.sort_values(weather_time)

# Merge nearest hourly weather with 15-minute air quality
merged = pd.merge_asof(
    air,
    weather,
    left_on=air_time,
    right_on=weather_time,
    direction="nearest",
    tolerance=pd.Timedelta("30min"),
    suffixes=("_air", "_weather")
)

# Save merged dataset
merged.to_csv(
    "Velachery_AirQuality_Weather_Combined.csv",
    index=False
)

print("\nMERGE COMPLETED!")
print("Air Quality:", air.shape)
print("Weather:", weather.shape)
print("Combined:", merged.shape)

print("\nDate range:")
print(merged[air_time].min(), "to", merged[air_time].max())

print("\nWeather unmatched rows:",
      merged[weather_time].isna().sum())

print("\nSaved: Velachery_AirQuality_Weather_Combined.csv")
