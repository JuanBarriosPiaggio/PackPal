import { useState } from "react";
import { PackingForm } from "@/components/packing-form";
import { WeatherInfo } from "@/components/weather-info";
import { PackingChecklist } from "@/components/packing-checklist";
import { ProductRecommendations } from "@/components/product-recommendations";
import { Loader2 } from "lucide-react";
import type { PackingResponse } from "@shared/schema";

export default function PackingListPage() {
  const [packingData, setPackingData] = useState<PackingResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFormSubmit = () => {
    setIsLoading(true);
  };

  const handlePackingGenerated = (data: PackingResponse) => {
    setPackingData(data);
    setIsLoading(false);
  };

  const handleReset = () => {
    setPackingData(null);
    setIsLoading(false);
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary mb-2">
              <i className="fas fa-suitcase-rolling mr-3"></i>
              Smart Packing List Generator
            </h1>
            <p className="text-muted-foreground text-lg">
              Generate personalized packing lists based on your destination and weather
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Trip Form */}
        <PackingForm 
          onSubmit={handleFormSubmit}
          onGenerated={handlePackingGenerated}
          onReset={handleReset}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="bg-card rounded-lg shadow-sm border border-border p-8 mb-8">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Generating Your Packing List</h3>
              <p className="text-muted-foreground">Checking weather conditions and optimizing recommendations...</p>
            </div>
          </div>
        )}

        {/* Packing List Output */}
        {packingData && (
          <div className="fade-in">
            {/* Weather Info Card */}
            <WeatherInfo weatherData={packingData.weatherData} />

            {/* Packing List Sections */}
            <PackingChecklist 
              packingList={packingData.packingList} 
              tripData={packingData.tripData}
              weatherData={packingData.weatherData}
              onReset={handleReset}
            />

            {/* Recommended Products */}
            <ProductRecommendations />
          </div>
        )}
      </main>

      <footer className="bg-card border-t border-border mt-12">
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">
            © 2024 Smart Packing List Generator. Weather data provided by Open-Meteo API.
          </p>
        </div>
      </footer>
    </div>
  );
}
