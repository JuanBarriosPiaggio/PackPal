import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

const products = [
  {
    id: "backpack",
    name: "Premium Travel Backpack",
    description: "40L capacity with laptop compartment and TSA lock",
    price: "$89.99",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
    amazonUrl: "https://amazon.com/travel-backpack",
  },
  {
    id: "bottles",
    name: "Travel Bottles Set",
    description: "TSA-approved leak-proof containers with labels",
    price: "$24.99",
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
    amazonUrl: "https://amazon.com/travel-bottles",
  },
  {
    id: "cubes",
    name: "Compression Packing Cubes",
    description: "6-piece set with compression zippers",
    price: "$34.99",
    image: "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
    amazonUrl: "https://amazon.com/packing-cubes",
  },
];

export function ProductRecommendations() {
  return (
    <Card className="mt-8">
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold mb-6 text-center">Recommended Travel Gear</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products.map((product) => (
            <div 
              key={product.id}
              className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
              data-testid={`product-${product.id}`}
            >
              <img 
                src={product.image}
                alt={product.name}
                className="w-full h-48 object-cover rounded-md mb-4"
              />
              <h4 className="font-semibold mb-2">{product.name}</h4>
              <p className="text-sm text-muted-foreground mb-3">{product.description}</p>
              <div className="space-y-3">
                <div className="text-center">
                  <span className="text-xl font-bold text-primary">{product.price}</span>
                </div>
                <Button
                  asChild
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-2.5 rounded text-sm font-medium transition-colors"
                  data-testid={`button-view-${product.id}`}
                >
                  <a 
                    href={product.amazonUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2"
                  >
                    View on Amazon
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
