import { useParams, Link } from "react-router";
import { SiteHeader } from "@/components/site-header";
import { useCustomer } from "@/features/customer/useCustomers";
import { CustomerForm } from "@/features/customer/CustomerForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Edit, Mail, Calendar, CreditCard, Star, Globe } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const CustomerDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: customer, isLoading, error } = useCustomer(id);

  if (isLoading) {
    return (
      <>
        <SiteHeader title="Customer Details" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="space-y-6">
                  <Skeleton className="h-8 w-32" />
                  <div className="grid gap-6 md:grid-cols-2">
                    <Skeleton className="h-64" />
                    <Skeleton className="h-64" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !customer) {
    return (
      <>
        <SiteHeader title="Customer Details" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Customer not found</h3>
                  <p className="text-gray-500 mb-4">The customer you're looking for doesn't exist or has been deleted.</p>
                  <Button asChild>
                    <Link to="/dashboard/customers">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Customers
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const getMembershipStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'pending_payment':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getMembershipTypeColor = (type: string) => {
    switch (type) {
      case 'regular':
        return 'bg-blue-100 text-blue-800';
      case 'silver_prepay':
        return 'bg-purple-100 text-purple-800';
      case 'gold_prepay':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatMembershipStatus = (status: string) => {
    switch (status) {
      case 'pending_payment':
        return 'Pending Payment';
      case 'active':
        return 'Active';
      case 'expired':
        return 'Expired';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  };

  const formatMembershipType = (type: string) => {
    switch (type) {
      case 'regular':
        return 'Regular';
      case 'silver_prepay':
        return 'Silver Prepay';
      case 'gold_prepay':
        return 'Gold Prepay';
      default:
        return 'None';
    }
  };

  return (
    <>
      <SiteHeader title="Customer Details" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              {/* Header Actions */}
              <div className="flex justify-between items-start mb-6">
                <Button variant="outline" asChild>
                  <Link to="/dashboard/customers">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Customers
                  </Link>
                </Button>
                <CustomerForm id={customer.id}>
                  <Button>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Customer
                  </Button>
                </CustomerForm>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Customer Info */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Basic Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <span>Basic Information</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900">{customer.full_name}</h2>
                          <p className="text-gray-500">Membership ID: {customer.membership_id}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge className={getMembershipStatusColor(customer.membership_status || '')}>
                            {formatMembershipStatus(customer.membership_status || '')}
                          </Badge>
                          <Badge className={getMembershipTypeColor(customer.membership_type || '')}>
                            {formatMembershipType(customer.membership_type || '')}
                          </Badge>
                        </div>
                      </div>
                      
                      <Separator />
                      
                      <div className="grid gap-4 md:grid-cols-2">
                        {customer.email && (
                          <div className="flex items-center gap-3">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-500">Email</p>
                              <p className="font-medium">{customer.email}</p>
                            </div>
                          </div>
                        )}
                        
                        
                        <div className="flex items-center gap-3">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-500">Member Since</p>
                            <p className="font-medium">
                              {customer.created_at ? new Date(customer.created_at).toLocaleDateString() : 'N/A'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <Globe className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-500">Preferred Language</p>
                            <p className="font-medium capitalize">{customer.preferred_language || 'English'}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Membership Details */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Membership Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="text-sm text-gray-500">Current Points</p>
                          <p className="text-2xl font-bold text-blue-600">{customer.total_points || 0}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Membership Type</p>
                          <p className="text-lg font-semibold">{formatMembershipType(customer.membership_type || '')}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Quick Stats */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5" />
                        Quick Stats
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Status</span>
                        <Badge className={getMembershipStatusColor(customer.membership_status || '')}>
                          {formatMembershipStatus(customer.membership_status || '')}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Member ID</span>
                        <span className="font-mono text-sm">{customer.membership_id}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Language</span>
                        <span className="capitalize">{customer.preferred_language || 'English'}</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recent Activity */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Account Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-500">Account Active</span>
                          <Badge variant={customer.is_deleted ? "destructive" : "default"}>
                            {customer.is_deleted ? 'Deleted' : 'Active'}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-500">Last Updated</span>
                          <span className="text-sm">
                            {customer.updated_at ? new Date(customer.updated_at).toLocaleDateString() : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CustomerDetailPage;