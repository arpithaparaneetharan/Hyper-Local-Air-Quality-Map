
def predict_pm25(current_pm25):
    """
    Predict PM2.5 concentration 15 minutes ahead
    using the Persistence Model.
    """
    if current_pm25 is None or current_pm25 < 0:
        raise ValueError("Invalid PM2.5 value")

    return float(current_pm25)
