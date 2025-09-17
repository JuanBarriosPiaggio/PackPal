import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Star, Cloud, Shirt, ShoppingBag, Download, Share, RotateCcw, Plus, X } from "lucide-react";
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
  const [customItems, setCustomItems] = useState<{
    core: PackingItem[];
    weather: PackingItem[];
    clothing: PackingItem[];
    toiletries: PackingItem[];
  }>({ core: [], weather: [], clothing: [], toiletries: [] });
  const [newItemInputs, setNewItemInputs] = useState<{
    core: string;
    weather: string;
    clothing: string;
    toiletries: string;
  }>({ core: '', weather: '', clothing: '', toiletries: '' });

  const handleItemCheck = (itemId: string, checked: boolean) => {
    const newCheckedItems = new Set(checkedItems);
    if (checked) {
      newCheckedItems.add(itemId);
    } else {
      newCheckedItems.delete(itemId);
    }
    setCheckedItems(newCheckedItems);
  };

  const addCustomItem = (category: keyof typeof customItems, itemName: string) => {
    if (!itemName.trim()) return;
    
    const newItem: PackingItem = {
      id: `custom-${category}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: itemName.trim(),
      category: category,
      icon: category === 'core' ? 'fas fa-star' : 
            category === 'weather' ? 'fas fa-cloud' :
            category === 'clothing' ? 'fas fa-tshirt' : 'fas fa-shopping-bag',
      checked: false
    };
    
    setCustomItems(prev => ({
      ...prev,
      [category]: [...prev[category], newItem]
    }));
    
    setNewItemInputs(prev => ({ ...prev, [category]: '' }));
  };
  
  const removeCustomItem = (category: keyof typeof customItems, itemId: string) => {
    setCustomItems(prev => ({
      ...prev,
      [category]: prev[category].filter(item => item.id !== itemId)
    }));
    
    // Also remove from checked items if it was checked
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  };
  
  const handleKeyPress = (e: React.KeyboardEvent, category: keyof typeof customItems) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomItem(category, newItemInputs[category]);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      // Merge custom items with generated packing list for PDF
      const mergedPackingList = {
        core: [...packingList.core, ...customItems.core],
        weather: [...packingList.weather, ...customItems.weather],
        clothing: [...packingList.clothing, ...customItems.clothing],
        toiletries: [...packingList.toiletries, ...customItems.toiletries]
      };
      await generatePDF(tripData, weatherData, mergedPackingList, checkedItems);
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
    const allItems = [
      ...packingList.core, ...customItems.core,
      ...packingList.weather, ...customItems.weather,
      ...packingList.clothing, ...customItems.clothing,
      ...packingList.toiletries, ...customItems.toiletries
    ];
    const totalItems = allItems.length;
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
    testIdPrefix: string,
    category: keyof typeof customItems
  ) => {
    const allItems = [...items, ...customItems[category]];
    
    return (
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            {icon}
            {title}
          </h3>
          
          {/* Add Item Section */}
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <div className="flex gap-2">
              <Input
                placeholder={`Add custom ${title.toLowerCase()} item...`}
                value={newItemInputs[category]}
                onChange={(e) => setNewItemInputs(prev => ({ ...prev, [category]: e.target.value }))}
                onKeyPress={(e) => handleKeyPress(e, category)}
                className="flex-1"
                data-testid={`input-add-${category}`}
              />
              <Button
                onClick={() => addCustomItem(category, newItemInputs[category])}
                size="sm"
                className="px-3"
                data-testid={`button-add-${category}`}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            {allItems.map((item) => {
              const isChecked = checkedItems.has(item.id);
              const isCustom = item.id.startsWith('custom-');
              return (
                <label 
                  key={item.id}
                  className={`checkbox-item flex items-center gap-3 p-3 rounded-md cursor-pointer ${isChecked ? 'checked' : ''}`}
                  htmlFor={`checkbox-${item.id}`}
                  data-testid={`${testIdPrefix}-${item.id}`}
                >
                  <Checkbox 
                    id={`checkbox-${item.id}`}
                    checked={isChecked}
                    onCheckedChange={(checked) => handleItemCheck(item.id, !!checked)}
                    className="h-5 w-5 border-2 border-border bg-background data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-primary-foreground"
                  />
                  <span className={`item-text flex-1 ${isChecked ? 'line-through text-muted-foreground' : ''}`}>
                    {item.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <i className={`${item.icon} text-muted-foreground`}></i>
                    {isCustom && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCustomItem(category, item.id);
                        }}
                        className="h-auto p-1 text-muted-foreground hover:text-destructive"
                        data-testid={`button-remove-${item.id}`}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      {/* Packing List Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {renderPackingSection(
          "Core Essentials", 
          packingList.core, 
          <Star className="text-amber-500" />,
          "core-item",
          "core"
        )}
        
        {renderPackingSection(
          "Weather-Based Items", 
          packingList.weather, 
          <Cloud className="text-blue-500" />,
          "weather-item",
          "weather"
        )}
        
        {renderPackingSection(
          "Clothing", 
          packingList.clothing, 
          <Shirt className="text-green-500" />,
          "clothing-item",
          "clothing"
        )}
        
        {renderPackingSection(
          "Toiletries & Personal Care", 
          packingList.toiletries, 
          <ShoppingBag className="text-purple-500" />,
          "toiletry-item",
          "toiletries"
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
