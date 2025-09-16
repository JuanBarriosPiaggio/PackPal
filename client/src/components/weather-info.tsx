import { Card, CardContent } from "@/components/ui/card";
import { Cloud, Thermometer, Eye, Umbrella } from "lucide-react";
import type { WeatherData } from "@shared/schema";

interface WeatherInfoProps {
  weatherData: WeatherData;
}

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
      </CardContent>
    </Card>
  );
}
