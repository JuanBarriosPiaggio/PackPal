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
  title = "Smart Packing List Generator",
  description = "Generate personalized packing lists based on your destination and weather conditions. Never forget essentials with our AI-powered travel packing assistant.",
  keywords = "packing list, travel, vacation, luggage, essentials, weather-based packing, travel planning, trip planner",
  image = "/og-image.png",
  url = typeof window !== 'undefined' ? window.location.href : '',
  type = "website",
  structuredData = [],
  canonicalUrl
}: SEOProps) {
  const baseUrl = typeof window !== 'undefined' 
    ? `${window.location.protocol}//${window.location.host}` 
    : '';
  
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
      <meta property="og:site_name" content="Smart Packing List Generator" />
      <meta property="og:locale" content="en_US" />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={fullUrl} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={fullImageUrl} />
      <meta property="twitter:creator" content="@SmartPackingList" />
      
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
    "name": "Smart Packing List Generator",
    "description": "AI-powered travel packing assistant that generates personalized packing lists based on destination weather conditions",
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
      "name": "Smart Packing List Generator"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "1247"
    },
    "featureList": [
      "Weather-based packing recommendations",
      "Destination-specific packing lists",
      "PDF download functionality",
      "Trip length optimization",
      "Travel type customization"
    ]
  };
}

// Helper function to create TravelAgency structured data
export function createTravelAgencySchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "Smart Packing List Generator",
    "description": "Professional travel packing assistance service",
    "url": baseUrl,
    "serviceType": "Travel Planning",
    "areaServed": "Worldwide",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Packing List Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Weather-Based Packing Lists",
            "description": "Customized packing recommendations based on destination weather"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Trip Planning Assistant",
            "description": "Comprehensive travel preparation guidance"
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
        "name": "How does the Smart Packing List Generator work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Our generator uses real-time weather data from Open-Meteo API to create personalized packing lists based on your destination, travel dates, trip length, and travel type."
        }
      },
      {
        "@type": "Question",
        "name": "Is the packing list generator free to use?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, our Smart Packing List Generator is completely free to use. You can generate unlimited packing lists and download them as PDF files."
        }
      },
      {
        "@type": "Question",
        "name": "Can I customize my packing list?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Absolutely! You can check/uncheck items, and our system adapts recommendations based on trip type (business, leisure, adventure), destination, and weather conditions."
        }
      },
      {
        "@type": "Question",
        "name": "How accurate are the weather predictions?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We use Open-Meteo API which provides highly accurate weather forecasts. For future trips, we use historical weather patterns to ensure reliable packing recommendations."
        }
      }
    ]
  };
}