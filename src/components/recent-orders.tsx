import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatDateLong } from "@/utils/date"

interface RecentOrdersProps {
  data?: any;
  loading?: boolean;
}

export function RecentOrders({ data, loading }: RecentOrdersProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>Latest order activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between space-x-4 animate-pulse">
                <div className="space-y-1 flex-1">
                  <div className="h-4 bg-muted rounded w-32"></div>
                  <div className="h-3 bg-muted rounded w-24"></div>
                  <div className="h-3 bg-muted rounded w-20"></div>
                </div>
                <div className="h-6 bg-muted rounded w-20"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentOrders = data?.recent_orders || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Completed</Badge>;
      case "confirmed_by_agent":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Confirmed</Badge>;
      case "ready_to_pickup":
        return <Badge className="bg-cyan-100 text-cyan-800 hover:bg-cyan-200">Ready to Pickup</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>Latest order activity</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No recent orders</p>
          ) : (
            recentOrders.map((order: any) => (
              <div key={order.id} className="flex items-center justify-between space-x-4">
                <div className="space-y-1 flex-1">
                  <p className="font-medium leading-none">{order.order_number}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.customer_name} • ${order.total_amount}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateLong(new Date(order.created_at))}
                  </p>
                </div>
                {getStatusBadge(order.status)}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
