import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SEOHead, createWebApplicationSchema, createTravelAgencySchema, createFAQSchema } from "@/components/SEOHead";
import PackingListPage from "@/pages/packing-list";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={PackingListPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Get base URL for structured data
  const baseUrl = typeof window !== 'undefined' 
    ? `${window.location.protocol}//${window.location.host}` 
    : '';

  // Create structured data schemas
  const structuredData = [
    createWebApplicationSchema(baseUrl),
    createTravelAgencySchema(baseUrl),
    createFAQSchema()
  ];

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SEOHead
          title="Smart Packing List Generator - AI-Powered Travel Assistant"
          description="Generate personalized packing lists based on your destination and weather conditions. Never forget travel essentials with our free AI-powered packing assistant."
          keywords="packing list generator, travel packing, vacation checklist, luggage planner, weather-based packing, travel essentials, trip planner, packing assistant, travel preparation"
          structuredData={structuredData}
        />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
