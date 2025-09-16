import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Star, Cloud, Shirt, ShoppingBag, Download, Share, RotateCcw } from "lucide-react";
import { generatePDF } from "@/lib/pdf-generator";
import { useToast } from "@/hooks/use-toast";
import type { PackingList, PackingItem, TripData, WeatherData } from "@shared/schema";

interface PackingChecklistProps {
  packingList: PackingList;
  tripData: TripData;
  weatherData: WeatherData;
  onReset: () => void;
}

export function PackingChecklist({ packingList, tripData, weatherData, onReset }: PackingChecklistProps) {
  const { toast } = useToast();
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const handleItemCheck = (itemId: string, checked: boolean) => {
    const newCheckedItems = new Set(checkedItems);
    if (checked) {
      newCheckedItems.add(itemId);
    } else {
      newCheckedItems.delete(itemId);
    }
    setCheckedItems(newCheckedItems);
  };

  const handleDownloadPDF = async () => {
    try {
      await generatePDF(tripData, weatherData, packingList, checkedItems);
      toast({
        title: "PDF Downloaded",
        description: "Your packing list has been saved as a PDF.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    const totalItems = Object.values(packingList).flat().length;
    const checkedCount = checkedItems.size;
    
    const shareText = `Check out my packing list for ${tripData.destination}! ${checkedCount}/${totalItems} items packed.`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Packing List',
          text: shareText,
          url: window.location.href
        });
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
        toast({
          title: "Link Copied",
          description: "Packing list link copied to clipboard!",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to copy link. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const renderPackingSection = (
    title: string, 
    items: PackingItem[], 
    icon: React.ReactNode, 
    testIdPrefix: string
  ) => (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          {icon}
          {title}
        </h3>
        <div className="space-y-2">
          {items.map((item) => {
            const isChecked = checkedItems.has(item.id);
            return (
              <div 
                key={item.id}
                className={`checkbox-item flex items-center gap-3 p-3 rounded-md cursor-pointer ${isChecked ? 'checked' : ''}`}
                onClick={() => handleItemCheck(item.id, !isChecked)}
                data-testid={`${testIdPrefix}-${item.id}`}
              >
                <Checkbox 
                  checked={isChecked}
                  onCheckedChange={(checked) => handleItemCheck(item.id, !!checked)}
                  className="w-4 h-4"
                />
                <span className={`item-text flex-1 ${isChecked ? 'line-through text-muted-foreground' : ''}`}>
                  {item.name}
                </span>
                <i className={`${item.icon} text-muted-foreground`}></i>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      {/* Packing List Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {renderPackingSection(
          "Core Essentials", 
          packingList.core, 
          <Star className="text-amber-500" />,
          "core-item"
        )}
        
        {renderPackingSection(
          "Weather-Based Items", 
          packingList.weather, 
          <Cloud className="text-blue-500" />,
          "weather-item"
        )}
        
        {renderPackingSection(
          "Clothing", 
          packingList.clothing, 
          <Shirt className="text-green-500" />,
          "clothing-item"
        )}
        
        {renderPackingSection(
          "Toiletries & Personal Care", 
          packingList.toiletries, 
          <ShoppingBag className="text-purple-500" />,
          "toiletry-item"
        )}
      </div>

      {/* Action Buttons */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleDownloadPDF}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-md font-medium transition-colors duration-200 inline-flex items-center gap-2 justify-center"
              data-testid="button-download-pdf"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
            <Button 
              onClick={handleShare}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium transition-colors duration-200 inline-flex items-center gap-2 justify-center"
              data-testid="button-share"
            >
              <Share className="w-4 h-4" />
              Share List
            </Button>
            <Button 
              onClick={onReset}
              variant="secondary"
              className="px-6 py-3 rounded-md font-medium transition-colors duration-200 inline-flex items-center gap-2 justify-center"
              data-testid="button-reset"
            >
              <RotateCcw className="w-4 h-4" />
              New List
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
