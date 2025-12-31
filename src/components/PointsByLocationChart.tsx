
import { useEffect, useState } from "react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import { supabase } from '@/lib/supabase';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

export const description = "Points by Pickup Location"

/* -----------------------------
   Types
------------------------------ */
type PointsByLocationRow = {
  pickup_location_name: string;
  total_points: number;
};

type ChartData = {
  location: string;
  points: number;
};

const chartConfig = {
  points: {
    label: "Points",
    color: "var(--chart-1)",
  },
  label: {
    color: "var(--background)",
  },
} satisfies ChartConfig

export default function PointsByLocationChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPoints() {
      const { data, error } = await supabase
        .from("points_by_pickup_location")
        .select("pickup_location_name, total_points")

      if (!error && data) {
        setData(
          data.map((row: PointsByLocationRow) => ({
            location: row.pickup_location_name,
            points: row.total_points,
          }))
        )
      } else if (error) {
        setError(error.message);
      }

      setLoading(false)
    }

    fetchPoints()
  }, [])

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Points by Pickup Location</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px] flex items-center justify-center text-sm text-muted-foreground">
          Loading chart…
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Points by Pickup Location</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px] flex items-center justify-center text-sm text-destructive">
          {error}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Points by Pickup Location</CardTitle>
        <CardDescription>Total points by pickup location</CardDescription>
      </CardHeader>
      <CardContent className="h-[360px]">
        <ChartContainer config={chartConfig}>
          <BarChart
            accessibilityLayer
            data={data}
            layout="vertical"
            margin={{
              right: 16,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="location"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
              hide
            />
            <XAxis dataKey="points" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="points"
              layout="vertical"
              fill="var(--color-points)"
              radius={4}
            >
              <LabelList
                dataKey="location"
                position="insideLeft"
                offset={8}
                className="fill-(--color-label)"
                fontSize={12}
              />
              <LabelList
                dataKey="points"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => value.toLocaleString()}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
