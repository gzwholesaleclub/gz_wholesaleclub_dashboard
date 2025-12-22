import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatDateLong } from "@/utils/date"

interface RecentCustomersProps {
  data?: any;
  loading?: boolean;
}

export function RecentCustomers({ data, loading }: RecentCustomersProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Customers</CardTitle>
          <CardDescription>Latest customer registrations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between space-x-4 animate-pulse">
                <div className="space-y-1 flex-1">
                  <div className="h-4 bg-muted rounded w-32"></div>
                  <div className="h-3 bg-muted rounded w-24"></div>
                </div>
                <div className="h-6 bg-muted rounded w-20"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentCustomers = data?.recent_customers || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Active</Badge>;
      case "pending_payment":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
      case "expired":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Expired</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Customers</CardTitle>
        <CardDescription>Latest customer registrations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentCustomers.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No recent customers</p>
          ) : (
            recentCustomers.map((customer: any) => (
              <div key={customer.id} className="flex items-center justify-between space-x-4">
                <div className="space-y-1 flex-1">
                  <p className="font-medium leading-none">{customer.full_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDateLong(new Date(customer.created_at))}
                  </p>
                </div>
                {getStatusBadge(customer.membership_status)}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
