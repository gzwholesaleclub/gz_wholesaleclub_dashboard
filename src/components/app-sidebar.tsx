import * as React from "react"
import {
  IconDashboard,
  IconPackage,
  IconCategory,
  IconPhoto,
  IconMapPin,
  IconReceipt,
  IconUsers,
  IconShoppingCart,
  IconBell,
  IconUserPlus,
  IconCreditCard,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import logo from "@/assets/logo.png"

const data = {
  user: {
    name: "admin",
    email: "admin@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard/home",
      icon: IconDashboard,
    },
    {
      title: "Products",
      url: "/dashboard/products",
      icon: IconPackage,
    },
    {
      title: "Categories",
      url: "/dashboard/categories",
      icon: IconCategory,
    },
    {
      title: "Brands",
      url: "/dashboard/brands",
      icon: IconCategory,
    },
    {
      title: "Banners",
      url: "/dashboard/banners",
      icon: IconPhoto,
    },
    {
      title: "Product Offers",
      url: "/dashboard/product-offers",
      icon: IconReceipt,
    },
    {
      title: "Customers",
      url: "/dashboard/customers",
      icon: IconUsers,
    },
    {
      title: "Agents",
      url: "/dashboard/agents",
      icon: IconUsers,
    },
     {
      title: "Pickup Locations",
      url: "/dashboard/pickup-locations",
      icon: IconMapPin,
    },
     {
      title: "Orders",
      url: "/dashboard/orders",
      icon: IconShoppingCart,
    },
     {
      title: "Point Transactions",
      url: "/dashboard/point-transactions",
      icon: IconReceipt,
    },
    {
      title: "Referrals",
      url: "/dashboard/referrals",
      icon: IconUserPlus,
    },
    {
      title: "Notifications",
      url: "/dashboard/notifications",
      icon: IconBell,
    },
    {
      title: "Membership Payments",
      url: "/dashboard/membership-payments",
      icon: IconCreditCard,
    },
    {
      title: "Prepay Plans",
      url: "/dashboard/prepay-plans",
      icon: IconCreditCard,
    }
  ]
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <div className="flex flex-col items-center justify-center p-2">
          <img 
            src={logo} 
            alt="GZ Wholesale Club Logo" 
            className="h-16 w-auto mb-2"
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
