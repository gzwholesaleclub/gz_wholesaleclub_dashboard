import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { IconUsers, IconMapPin, IconShoppingCart, IconReceipt, IconCreditCard, IconClock, IconPackage, IconCategory } from "@tabler/icons-react"

interface StatsOverviewProps {
  data?: any;
  loading?: boolean;
}

export function StatsOverview({ data, loading }: StatsOverviewProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted rounded w-24"></div>
              <div className="h-8 w-8 bg-muted rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-16"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = [
    {
      title: "Agents",
      value: data?.total_agents || 0,
      icon: <IconUsers className="h-4 w-4" />,
      description: "Total agents"
    },
    {
      title: "Pickup Locations",
      value: data?.pickup_locations || 0,
      icon: <IconMapPin className="h-4 w-4" />,
      description: "Available locations"
    },
    {
      title: "Pending Orders",
      value: data?.pending_orders || 0,
      icon: <IconClock className="h-4 w-4" />,
      description: "Awaiting processing"
    },
    {
      title: "Completed Orders",
      value: data?.completed_orders || 0,
      icon: <IconShoppingCart className="h-4 w-4" />,
      description: "Successfully fulfilled"
    },
    {
      title: "Active Prepay Plans",
      value: data?.active_prepay_plans || 0,
      icon: <IconCreditCard className="h-4 w-4" />,
      description: "Active subscriptions"
    },
    {
      title: "Total Points Issued",
      value: data?.total_points_issued || 0,
      icon: <IconReceipt className="h-4 w-4" />,
      description: "Points distributed"
    },
    {
      title: "Categories",
      value: data?.total_categories || 0,
      icon: <IconCategory className="h-4 w-4" />,
      description: "Product categories"
    },
    {
      title: "Total Products",
      value: data?.total_products || 0,
      icon: <IconPackage className="h-4 w-4" />,
      description: "Available products"
    }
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
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
