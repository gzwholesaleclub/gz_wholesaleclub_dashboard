import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, BarChart3 } from "lucide-react";

interface PointsSoldData {
  brand_name: string;
  pickup_location_name: string;
  total_points_sold: number;
}

interface PointsSoldByBrandLocationProps {
  className?: string;
}

export function PointsSoldByBrandLocation({ className }: PointsSoldByBrandLocationProps) {
  const [data, setData] = useState<PointsSoldData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('points_sold_by_brand_location')
          .select('*');

        if (error) throw error;
        setData(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Prepare data for chart (simple bar chart using CSS)
  const chartData = data.reduce((acc: any[], item) => {
    const existingBrand = acc.find(d => d.brand_name === item.brand_name);
    if (existingBrand) {
      existingBrand[item.pickup_location_name] = item.total_points_sold;
      existingBrand.total += item.total_points_sold;
    } else {
      acc.push({
        brand_name: item.brand_name,
        [item.pickup_location_name]: item.total_points_sold,
        total: item.total_points_sold
      });
    }
    return acc;
  }, []);

  // Get all unique pickup locations for chart
  const pickupLocations = Array.from(new Set(data.map(item => item.pickup_location_name)));

  if (loading) {
    return (
      <Card className={className + " h-full"}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
            <div>
              <CardTitle>Points Sold by Brand & Location</CardTitle>
              <CardDescription>
                Analysis of points sold across brands and pickup locations
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="h-[350px]">
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className + " h-full"}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
            <div>
              <CardTitle>Points Sold by Brand & Location</CardTitle>
              <CardDescription>
                Analysis of points sold across brands and pickup locations
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="h-[350px]">
          <div className="flex items-center justify-center h-full text-red-600">
            Error: {error}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className + " h-full"}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-muted-foreground" />
          <div>
            <CardTitle>Points Sold by Brand & Location</CardTitle>
            <CardDescription>
              Analysis of points sold across brands and pickup locations
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="h-[350px]">
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            No data available for chart
          </div>
        ) : (
          <div className="space-y-4">
            {/* Legend */}
            <div className="flex flex-wrap gap-4 justify-center">
              {pickupLocations.map((location, index) => (
                <div key={location} className="flex items-center gap-2">
                  <div 
                    className={`w-4 h-4 rounded`}
                    style={{
                      backgroundColor: [
                        '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', 
                        '#ff00ff', '#00ffff', '#ff6b6b', '#4ecdc4', '#45b7d1'
                      ][index % 10]
                    }}
                  />
                  <span className="text-sm">{location}</span>
                </div>
              ))}
            </div>
            
            {/* Chart */}
            <div className="space-y-2">
              {chartData.map((brand) => (
                <div key={brand.brand_name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{brand.brand_name}</span>
                    <span>{brand.total.toLocaleString()} points</span>
                  </div>
                  <div className="flex gap-1 h-6">
                    {pickupLocations.map((location, locationIndex) => {
                      const value = brand[location] || 0;
                      const percentage = (value / brand.total) * 100;
                      return (
                        <div
                          key={location}
                          className="rounded"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: [
                              '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', 
                              '#ff00ff', '#00ffff', '#ff6b6b', '#4ecdc4', '#45b7d1'
                            ][locationIndex % 10],
                            minWidth: value > 0 ? '2px' : '0'
                          }}
                          title={`${location}: ${value.toLocaleString()} points`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
