import { IconUsers, IconPackage, IconShoppingCart, IconReceipt } from "@tabler/icons-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SectionCardsProps {
  data?: any;
  loading?: boolean;
}

export function SectionCards({ data, loading }: SectionCardsProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted rounded w-24"></div>
              <div className="h-4 w-4 bg-muted rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-20"></div>
              <div className="h-4 bg-muted rounded w-16 mt-2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Revenue",
      value: `$${data?.total_revenue || 0}`,
      change: `Today: $${data?.revenue_today || 0}`,
      icon: IconReceipt,
      trend: "up"
    },
    {
      title: "Total Customers",
      value: data?.total_customers || 0,
      change: `Active: ${data?.active_memberships || 0}`,
      icon: IconUsers,
      trend: "up"
    },
    {
      title: "Total Orders",
      value: data?.total_orders || 0,
      change: `Today: ${data?.orders_today || 0}`,
      icon: IconShoppingCart,
      trend: "up"
    },
    {
      title: "Products",
      value: data?.total_products || 0,
      change: `${data?.total_categories || 0} Categories`,
      icon: IconPackage,
      trend: "up"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {card.title}
            </CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">
              {card.change}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
