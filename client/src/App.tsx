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
          title="Pack4Trip - Smart Packing List Generator | Free Travel Packing Assistant"
          description="Pack4Trip creates perfect packing lists for any destination! Generate personalized travel checklists based on weather conditions and trip type. Free AI-powered packing assistant for smart travelers."
          keywords="pack4trip, packing list generator, travel packing, vacation checklist, trip packing, luggage planner, weather-based packing, travel essentials, smart packing, travel planning"
          structuredData={structuredData}
        />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
