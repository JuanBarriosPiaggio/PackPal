import { Card, CardContent } from "@/components/ui/card";
import { Cloud, Thermometer, Eye, Umbrella, Sun, CloudRain, Snowflake } from "lucide-react";
import type { WeatherData, DailyForecast } from "@shared/schema";

interface WeatherInfoProps {
  weatherData: WeatherData;
}

// Helper function to get weather condition icon
const getWeatherIcon = (condition: string) => {
  switch (condition.toLowerCase()) {
    case 'sunny':
      return <Sun className="w-5 h-5 text-yellow-500" />;
    case 'rainy':
      return <CloudRain className="w-5 h-5 text-blue-500" />;
    case 'partly cloudy':
      return <Cloud className="w-5 h-5 text-gray-500" />;
    case 'cold':
      return <Snowflake className="w-5 h-5 text-blue-300" />;
    default:
      return <Sun className="w-5 h-5 text-yellow-500" />;
  }
};

// Helper function to format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return {
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  };
};

export function WeatherInfo({ weatherData }: WeatherInfoProps) {
  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Cloud className="text-primary" />
          Weather Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-muted rounded-lg">
            <Thermometer className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Average Temperature</p>
            <p className="text-lg font-semibold" data-testid="text-temperature">{weatherData.temperature}°C</p>
          </div>
          <div className="text-center p-4 bg-muted rounded-lg">
            <Eye className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Conditions</p>
            <p className="text-lg font-semibold" data-testid="text-condition">{weatherData.condition}</p>
          </div>
          <div className="text-center p-4 bg-muted rounded-lg">
            <Umbrella className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Precipitation</p>
            <p className="text-lg font-semibold" data-testid="text-precipitation">{weatherData.precipitation}mm</p>
          </div>
          <div className="text-center p-4 bg-muted rounded-lg">
            <Cloud className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Wind Speed</p>
            <p className="text-lg font-semibold" data-testid="text-wind-speed">{weatherData.windSpeed} km/h</p>
          </div>
        </div>

        {/* 7-Day Forecast */}
        {weatherData.forecast && weatherData.forecast.length > 0 && (
          <div className="mt-6">
            <h4 className="text-md font-semibold mb-3 flex items-center gap-2">
              <Eye className="text-primary w-4 h-4" />
              7-Day Forecast
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
              {weatherData.forecast.map((day, index) => {
                const formattedDate = formatDate(day.date);
                return (
                  <div key={index} className="text-center p-3 bg-card border border-border rounded-lg">
                    <p className="text-xs font-medium text-muted-foreground">{formattedDate.day}</p>
                    <p className="text-xs text-muted-foreground mb-2">{formattedDate.date}</p>
                    <div className="flex justify-center mb-2">
                      {getWeatherIcon(day.condition)}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold" data-testid={`forecast-temp-${index}`}>
                        {day.maxTemp}°/{day.minTemp}°
                      </p>
                      {day.precipitation > 0 && (
                        <p className="text-xs text-blue-600" data-testid={`forecast-rain-${index}`}>
                          {day.precipitation}mm
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
