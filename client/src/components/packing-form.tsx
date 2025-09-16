import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { tripDataSchema, type TripData, type PackingResponse } from "@shared/schema";
import { Wand2 } from "lucide-react";

interface PackingFormProps {
  onSubmit: () => void;
  onGenerated: (data: PackingResponse) => void;
  onReset: () => void;
}

export function PackingForm({ onSubmit, onGenerated, onReset }: PackingFormProps) {
  const { toast } = useToast();
  
  const form = useForm<TripData>({
    resolver: zodResolver(tripDataSchema),
    defaultValues: {
      destination: "",
      tripLength: 7,
      travelMonth: new Date().getMonth() + 1,
      tripType: "leisure",
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (tripData: TripData) => {
      const response = await apiRequest("POST", "/api/generate-packing-list", tripData);
      return response.json();
    },
    onSuccess: (data: PackingResponse) => {
      onGenerated(data);
      toast({
        title: "Packing list generated!",
        description: "Your personalized packing list is ready.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate packing list",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: TripData) => {
    onSubmit();
    generateMutation.mutate(data);
  };

  const handleReset = () => {
    form.reset();
    onReset();
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <h2 className="text-xl font-semibold mb-6 text-center">Plan Your Trip</h2>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Destination Input */}
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem className="form-floating">
                    <FormControl>
                      <Input
                        placeholder=" "
                        className="w-full px-4 py-4 border border-input bg-background rounded-md focus:ring-2 focus:ring-ring focus:border-ring outline-none"
                        data-testid="input-destination"
                        {...field}
                      />
                    </FormControl>
                    <FormLabel className="text-sm">Trip Destination</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Trip Length Input */}
              <FormField
                control={form.control}
                name="tripLength"
                render={({ field }) => (
                  <FormItem className="form-floating">
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="365"
                        placeholder=" "
                        className="w-full px-4 py-4 border border-input bg-background rounded-md focus:ring-2 focus:ring-ring focus:border-ring outline-none"
                        data-testid="input-trip-length"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? '' : parseInt(value) || '');
                        }}
                      />
                    </FormControl>
                    <FormLabel className="text-sm">Trip Length (days)</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Travel Month Select */}
              <FormField
                control={form.control}
                name="travelMonth"
                render={({ field }) => (
                  <FormItem className="form-floating">
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger 
                          className="w-full px-4 py-4 border border-input bg-background rounded-md focus:ring-2 focus:ring-ring focus:border-ring outline-none"
                          data-testid="select-travel-month"
                        >
                          <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">January</SelectItem>
                        <SelectItem value="2">February</SelectItem>
                        <SelectItem value="3">March</SelectItem>
                        <SelectItem value="4">April</SelectItem>
                        <SelectItem value="5">May</SelectItem>
                        <SelectItem value="6">June</SelectItem>
                        <SelectItem value="7">July</SelectItem>
                        <SelectItem value="8">August</SelectItem>
                        <SelectItem value="9">September</SelectItem>
                        <SelectItem value="10">October</SelectItem>
                        <SelectItem value="11">November</SelectItem>
                        <SelectItem value="12">December</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormLabel className="text-sm">Travel Month</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Trip Type Select */}
              <FormField
                control={form.control}
                name="tripType"
                render={({ field }) => (
                  <FormItem className="form-floating">
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger 
                          className="w-full px-4 py-4 border border-input bg-background rounded-md focus:ring-2 focus:ring-ring focus:border-ring outline-none"
                          data-testid="select-trip-type"
                        >
                          <SelectValue placeholder="Select trip type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="leisure">Leisure</SelectItem>
                        <SelectItem value="business">Business</SelectItem>
                        <SelectItem value="adventure">Adventure</SelectItem>
                        <SelectItem value="beach">Beach</SelectItem>
                        <SelectItem value="city">City Break</SelectItem>
                        <SelectItem value="camping">Camping</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormLabel className="text-sm">Trip Type</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Generate Button */}
            <div className="text-center pt-4">
              <Button 
                type="submit" 
                disabled={generateMutation.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-md font-medium transition-colors duration-200 inline-flex items-center gap-2 min-w-[200px] justify-center"
                data-testid="button-generate"
              >
                <Wand2 className="w-4 h-4" />
                <span>Generate Packing List</span>
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
