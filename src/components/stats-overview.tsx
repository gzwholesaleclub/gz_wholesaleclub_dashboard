import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { IconMapPin, IconShoppingCart, IconCreditCard, IconPackage } from "@tabler/icons-react"

interface StatsOverviewProps {
  data?: any;
  loading?: boolean;
}

export function StatsOverview({ data, loading }: StatsOverviewProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted rounded w-24"></div>
              <div className="h-8 w-8 bg-muted rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-28"></div>
                <div className="h-4 bg-muted rounded w-24"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = [
    {
      title: "Operations",
      icon: <IconMapPin className="h-4 w-4" />,
      items: [
        { label: "Agents", value: data?.total_agents || 0 },
        { label: "Pickup Locations", value: data?.pickup_locations || 0 },
      ],
    },
    {
      title: "Orders",
      icon: <IconShoppingCart className="h-4 w-4" />,
      items: [
        { label: "Pending", value: data?.pending_orders || 0 },
        { label: "Completed", value: data?.completed_orders || 0 },
      ],
    },
    {
      title: "Catalog",
      icon: <IconPackage className="h-4 w-4" />,
      items: [
        { label: "Categories", value: data?.total_categories || 0 },
        { label: "Products", value: data?.total_products || 0 },
      ],
    },
    {
      title: "Programs",
      icon: <IconCreditCard className="h-4 w-4" />,
      items: [
        { label: "Active Prepay Plans", value: data?.active_prepay_plans || 0 },
        { label: "Points Issued", value: data?.total_points_issued || 0 },
      ],
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <div className="p-2 bg-primary/10 rounded-full text-primary">
              {stat.icon}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {stat.items.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
