import type { TripData, WeatherData, PackingItem, PackingList } from "@shared/schema";

export function generateSmartPackingList(tripData: TripData, weatherData: WeatherData): PackingList {
  const { tripLength, tripType } = tripData;
  const { temperature, precipitation, condition } = weatherData;
  
  // Core essentials (always needed)
  const coreItems: PackingItem[] = [
    { id: "passport", name: "Passport/ID", category: "core", icon: "fas fa-passport", checked: false },
    { id: "insurance", name: "Travel insurance documents", category: "core", icon: "fas fa-file-contract", checked: false },
    { id: "charger", name: "Phone charger", category: "core", icon: "fas fa-plug", checked: false },
    { id: "medications", name: "Medications", category: "core", icon: "fas fa-pills", checked: false },
    { id: "money", name: "Cash and cards", category: "core", icon: "fas fa-credit-card", checked: false },
  ];
  
  // Weather-based items
  const weatherItems: PackingItem[] = [];
  
  if (temperature < 15) {
    weatherItems.push(
      { id: "heavy-jacket", name: "Heavy jacket/coat", category: "weather", icon: "fas fa-tshirt", checked: false },
      { id: "gloves", name: "Gloves", category: "weather", icon: "fas fa-mitten", checked: false },
      { id: "scarf", name: "Scarf", category: "weather", icon: "fas fa-tshirt", checked: false }
    );
  } else if (temperature < 20) {
    weatherItems.push(
      { id: "light-jacket", name: "Light jacket", category: "weather", icon: "fas fa-tshirt", checked: false }
    );
  }
  
  if (temperature > 20) {
    weatherItems.push(
      { id: "sunglasses", name: "Sunglasses", category: "weather", icon: "fas fa-glasses", checked: false },
      { id: "sunscreen", name: "Sunscreen SPF 30+", category: "weather", icon: "fas fa-sun", checked: false }
    );
  }
  
  if (precipitation > 2 || condition.includes("Rain")) {
    weatherItems.push(
      { id: "umbrella", name: "Umbrella", category: "weather", icon: "fas fa-umbrella", checked: false },
      { id: "rain-jacket", name: "Rain jacket", category: "weather", icon: "fas fa-tshirt", checked: false }
    );
  }
  
  // Clothing items (scaled by trip length)
  const getTshirtCount = (days: number) => {
    if (days <= 3) return days;
    if (days <= 7) return days + 1; // One extra for 4-7 day trips
    return Math.min(days + 2, 12); // Cap at 12 for very long trips
  };
  
  const getPantsCount = (days: number) => {
    if (days <= 2) return 2;
    if (days <= 7) return Math.ceil(days / 2) + 1; // More generous for week trips
    return Math.ceil(days / 3) + 2; // A bit more for longer trips
  };
  
  const clothingItems: PackingItem[] = [
    { id: "tshirts", name: `T-shirts (${getTshirtCount(tripLength)})`, category: "clothing", icon: "fas fa-tshirt", checked: false },
    { id: "pants", name: `Jeans/Pants (${getPantsCount(tripLength)})`, category: "clothing", icon: "fas fa-tshirt", checked: false },
    { id: "underwear", name: `Underwear (${tripLength + 1})`, category: "clothing", icon: "fas fa-tshirt", checked: false },
    { id: "socks", name: `Socks (${tripLength + 1} pairs)`, category: "clothing", icon: "fas fa-socks", checked: false },
    { id: "shoes", name: "Comfortable walking shoes", category: "clothing", icon: "fas fa-shoe-prints", checked: false },
  ];
  
  // Add trip-type specific clothing
  if (tripType === "business") {
    clothingItems.push(
      { id: "business-attire", name: "Business attire", category: "clothing", icon: "fas fa-user-tie", checked: false },
      { id: "dress-shoes", name: "Dress shoes", category: "clothing", icon: "fas fa-shoe-prints", checked: false }
    );
  } else if (tripType === "beach") {
    clothingItems.push(
      { id: "swimwear", name: "Swimwear", category: "clothing", icon: "fas fa-swimmer", checked: false },
      { id: "flip-flops", name: "Flip-flops/sandals", category: "clothing", icon: "fas fa-shoe-prints", checked: false }
    );
  } else if (tripType === "adventure" || tripType === "camping") {
    clothingItems.push(
      { id: "hiking-boots", name: "Hiking boots", category: "clothing", icon: "fas fa-hiking", checked: false },
      { id: "outdoor-gear", name: "Outdoor gear", category: "clothing", icon: "fas fa-mountain", checked: false }
    );
  }
  
  // Toiletries (basic set)
  const toiletryItems: PackingItem[] = [
    { id: "toothbrush", name: "Toothbrush & toothpaste", category: "toiletries", icon: "fas fa-tooth", checked: false },
    { id: "shampoo", name: "Shampoo & conditioner", category: "toiletries", icon: "fas fa-pump-soap", checked: false },
    { id: "deodorant", name: "Deodorant", category: "toiletries", icon: "fas fa-spray-can", checked: false },
    { id: "face-care", name: "Face wash & moisturizer", category: "toiletries", icon: "fas fa-pump-soap", checked: false },
  ];
  
  // Add extra toiletries for longer trips
  if (tripLength > 7) {
    toiletryItems.push(
      { id: "razor", name: "Razor & shaving cream", category: "toiletries", icon: "fas fa-cut", checked: false },
      { id: "nail-care", name: "Nail clippers", category: "toiletries", icon: "fas fa-cut", checked: false }
    );
  }
  
  return {
    core: coreItems,
    weather: weatherItems,
    clothing: clothingItems,
    toiletries: toiletryItems,
  };
}
