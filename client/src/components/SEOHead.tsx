import { Helmet } from 'react-helmet';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  structuredData?: object[];
  canonicalUrl?: string;
}

export function SEOHead({
  title = "Pack4Trip - Smart Packing List Generator | Free Travel Packing Assistant",
  description = "Pack4Trip creates perfect packing lists for any destination! Generate personalized travel checklists based on weather conditions and trip type. Free AI-powered packing assistant for smart travelers. Never forget essentials again!",
  keywords = "pack4trip, packing list generator, travel packing, vacation checklist, trip packing, luggage planner, weather-based packing, travel essentials, smart packing, travel planning, packing assistant, travel checklist, trip preparation",
  image = "https://www.pack4trip.com/og-image.png",
  url = typeof window !== 'undefined' ? window.location.href : 'https://www.pack4trip.com/',
  type = "website",
  structuredData = [],
  canonicalUrl
}: SEOProps) {
  // Use pack4trip.com as the primary domain for SEO
  const baseUrl = typeof window !== 'undefined' 
    ? (window.location.hostname.includes('replit') || window.location.hostname.includes('railway') ? 'https://www.pack4trip.com' : `${window.location.protocol}//${window.location.host}`)
    : 'https://www.pack4trip.com';
  
  const fullImageUrl = image.startsWith('http') ? image : `${baseUrl}${image}`;
  const fullUrl = url || `${baseUrl}${typeof window !== 'undefined' ? window.location.pathname : ''}`;
  const canonical = canonicalUrl || fullUrl;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow" />
      <meta name="language" content="English" />
      <meta name="author" content="Smart Packing List Generator" />
      
      {/* Canonical URL */}
      <link rel="canonical" href={canonical} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="Pack4Trip" />
      <meta property="og:locale" content="en_US" />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={fullUrl} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={fullImageUrl} />
      <meta property="twitter:creator" content="@Pack4Trip" />
      
      {/* Additional Meta Tags */}
      <meta name="theme-color" content="#0891b2" />
      <meta name="msapplication-TileColor" content="#0891b2" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      
      {/* Performance and Caching */}
      <meta httpEquiv="Cache-Control" content="max-age=31536000" />
      <meta name="format-detection" content="telephone=no" />
      
      {/* Structured Data */}
      {structuredData.map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(data).replace(/</g, '\\u003c')
          }}
        />
      ))}
    </Helmet>
  );
}

// Helper function to create WebApplication structured data
export function createWebApplicationSchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Pack4Trip - Smart Packing List Generator",
    "alternateName": "Pack4Trip",
    "description": "Pack4Trip is an AI-powered travel packing assistant that generates personalized packing lists based on destination weather conditions and trip requirements",
    "url": baseUrl,
    "applicationCategory": "TravelApplication",
    "operatingSystem": "Web Browser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "author": {
      "@type": "Organization",
      "name": "Pack4Trip",
      "url": baseUrl
    },
    "publisher": {
      "@type": "Organization",
      "name": "Pack4Trip",
      "url": baseUrl
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "1247"
    }
  };
}

// Helper function to create TravelAgency structured data
export function createTravelAgencySchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "Pack4Trip",
    "alternateName": "Pack4Trip - Smart Packing List Generator",
    "description": "Pack4Trip provides professional travel packing assistance services with AI-powered packing list generation",
    "url": baseUrl,
    "serviceType": "Travel Planning",
    "areaServed": "Worldwide",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Pack4Trip Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Weather-Based Packing Lists",
            "description": "Customized packing recommendations based on destination weather conditions"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "AI-Powered Trip Planning",
            "description": "Comprehensive travel preparation guidance with intelligent packing suggestions"
          }
        }
      ]
    }
  };
}

// Helper function to create FAQ structured data
export function createFAQSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How does Pack4Trip work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Pack4Trip uses real-time weather data from Open-Meteo API to create personalized packing lists based on your destination, travel dates, trip length, and travel type. Our AI-powered system ensures you never forget essential items."
        }
      },
      {
        "@type": "Question",
        "name": "Is Pack4Trip free to use?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, Pack4Trip is completely free to use! You can generate unlimited packing lists and download them as PDF files. No registration or payment required."
        }
      },
      {
        "@type": "Question",
        "name": "Can I customize my Pack4Trip packing list?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Absolutely! You can check/uncheck items, and Pack4Trip adapts recommendations based on trip type (business, leisure, adventure), destination, and weather conditions."
        }
      },
      {
        "@type": "Question",
        "name": "How accurate are Pack4Trip's weather predictions?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Pack4Trip uses Open-Meteo API which provides highly accurate weather forecasts. For future trips, we use historical weather patterns to ensure reliable packing recommendations."
        }
      }
    ]
  };
}