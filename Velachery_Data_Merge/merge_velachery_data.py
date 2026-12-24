
import pandas as pd

# 1. Load datasets
air = pd.read_csv("Velachery_AirQuality_Cleaned.csv")
weather = pd.read_csv("Velachery_Weather_Cleaned.csv")

# 2. Convert timestamps
# Change 'timestamp' below if your Air Quality timestamp column has another name
air["timestamp"] = pd.to_datetime(air["timestamp"])
weather["time"] = pd.to_datetime(weather["time"])

# 3. Sort both datasets by time
air = air.sort_values("timestamp")
weather = weather.sort_values("time")

# 4. Merge nearest weather record with each Air Quality record
merged = pd.merge_asof(
    air,
    weather,
    left_on="timestamp",
    right_on="time",
    direction="nearest",
    tolerance=pd.Timedelta("30min")
)

# 5. Save merged dataset
merged.to_csv(
    "Velachery_AirQuality_Weather_Combined.csv",
    index=False
)

# 6. Display results
print("\nMERGE COMPLETED!")

print("Air Quality Shape:", air.shape)
print("Weather Shape:", weather.shape)
print("Merged Dataset Shape:", merged.shape)

print("\nMerged Date Range:")
print("Start:", merged["timestamp"].min())
print("End:", merged["timestamp"].max())

print("\nMissing Values:")
print(merged.isnull().sum())

print("\nSaved as: Velachery_AirQuality_Weather_Combined.csv")
