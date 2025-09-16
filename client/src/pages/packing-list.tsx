import { useState, useEffect } from "react";
import { PackingForm } from "@/components/packing-form";
import { WeatherInfo } from "@/components/weather-info";
import { PackingChecklist } from "@/components/packing-checklist";
import { ProductRecommendations } from "@/components/product-recommendations";
import { SEOHead } from "@/components/SEOHead";
import { Loader2, MapPin, Calendar, Users } from "lucide-react";
import type { PackingResponse } from "@shared/schema";

export default function PackingListPage() {
  const [packingData, setPackingData] = useState<PackingResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Dynamic SEO data based on packing list results
  const dynamicSEO = packingData ? (() => {
    const allItems = [
      ...packingData.packingList.core,
      ...packingData.packingList.weather,
      ...packingData.packingList.clothing,
      ...packingData.packingList.toiletries
    ];
    return {
      title: `${packingData.tripData.destination} Packing List - ${packingData.tripData.tripLength} Days | Smart Packing Generator`,
      description: `Complete packing list for your ${packingData.tripData.tripLength}-day ${packingData.tripData.tripType.toLowerCase()} trip to ${packingData.tripData.destination}. Weather: ${packingData.weatherData.temperature}°C, ${packingData.weatherData.condition}. Generated packing checklist with ${allItems.length} essential items.`,
      keywords: `${packingData.tripData.destination} packing list, ${packingData.tripData.tripType.toLowerCase()} travel, ${packingData.tripData.tripLength} day trip, weather packing, ${packingData.weatherData.condition.toLowerCase()} weather packing`
    };
  })() : {
    title: "Smart Packing List Generator - AI-Powered Travel Assistant",
    description: "Generate personalized packing lists based on your destination and weather conditions. Never forget travel essentials with our free AI-powered packing assistant.",
    keywords: "packing list generator, travel packing, vacation checklist, luggage planner, weather-based packing, travel essentials, trip planner"
  };

  // Create dynamic structured data for packing lists
  const dynamicStructuredData = packingData ? (() => {
    const allItems = [
      ...packingData.packingList.core,
      ...packingData.packingList.weather,
      ...packingData.packingList.clothing,
      ...packingData.packingList.toiletries
    ];
    return [{
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `${packingData.tripData.destination} Packing List`,
      "description": `Complete packing checklist for ${packingData.tripData.tripLength}-day trip to ${packingData.tripData.destination}`,
      "numberOfItems": allItems.length,
      "itemListElement": allItems.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item.name,
        "description": `Essential item for ${packingData.tripData.tripType.toLowerCase()} travel`
      }))
    }];
  })() : [];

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
      {/* Dynamic SEO Head */}
      <SEOHead
        title={dynamicSEO.title}
        description={dynamicSEO.description}
        keywords={dynamicSEO.keywords}
        structuredData={dynamicStructuredData}
        type={packingData ? "article" : "website"}
      />
      {/* Header */}
      <header className="bg-card border-b border-border" role="banner">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary mb-2" data-testid="main-heading">
              <i className="fas fa-suitcase-rolling mr-3" aria-hidden="true"></i>
              Smart Packing List Generator
            </h1>
            <p className="text-muted-foreground text-lg" data-testid="main-description">
              Generate personalized packing lists based on your destination and weather
            </p>
            {/* Breadcrumb navigation for SEO */}
            <nav aria-label="Breadcrumb" className="mt-4">
              <ol className="inline-flex items-center space-x-1 md:space-x-3" itemScope itemType="https://schema.org/BreadcrumbList">
                <li className="inline-flex items-center" itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                  <span className="text-sm text-muted-foreground" itemProp="name">Home</span>
                  <meta itemProp="position" content="1" />
                </li>
                {packingData && (
                  <>
                    <li className="flex items-center">
                      <i className="fas fa-chevron-right text-xs text-muted-foreground mx-2"></i>
                    </li>
                    <li className="inline-flex items-center" itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                      <span className="text-sm font-medium text-primary" itemProp="name">
                        {packingData.tripData.destination} Packing List
                      </span>
                      <meta itemProp="position" content="2" />
                    </li>
                  </>
                )}
              </ol>
            </nav>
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
