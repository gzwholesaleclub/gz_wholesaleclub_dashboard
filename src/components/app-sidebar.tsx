import * as React from "react"
import {
  IconDashboard,
  IconPackage,
  IconCategory,
  IconTag,
  IconPhoto,
  IconMapPin,
  IconReceipt,
  IconUsers,
  IconShoppingCart,
  IconBell,
  IconUserPlus,
  IconCreditCard,
  IconDatabase,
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
  navGroups: [
    {
      heading: "MAIN",
      items: [
        {
          title: "Dashboard",
          url: "/dashboard/home",
          icon: IconDashboard,
        },
        {
          title: "Reports",
          url: "/dashboard/reports",
          icon: IconReceipt,
        },
      ],
    },
    {
      heading: "CATALOG",
      items: [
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
          icon: IconTag,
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
      ],
    },
    {
      heading: "USERS",
      items: [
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
      ],
    },
    {
      heading: "OPERATIONS",
      items: [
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
      ],
    },
    {
      heading: "MARKETING",
      items: [
        {
          title: "Referrals",
          url: "/dashboard/referrals",
          icon: IconUserPlus,
        },
        {
          title: "Notifications",
          url: "/dashboard/notifications",
          icon: IconBell,
        }
      ],
    },
    {
      heading: "FINANCIAL",
      items: [
        {
          title: "Membership Config",
          url: "/dashboard/membership-config",
          icon: IconTag,
        },
        {
          title: "Membership Payments",
          url: "/dashboard/membership-payments",
          icon: IconReceipt,
        },
        {
          title: "Taxes",
          url: "/dashboard/taxes",
          icon: IconReceipt,
        },
        {
          title: "Stripe Transactions",
          url: "/dashboard/stripe-payments",
          icon: IconCreditCard,
        },
      ],
    },
    {
      heading: "TECHNICAL",
      items: [
        {
          title: "Webhook Logs",
          url: "/dashboard/webhook-logs",
          icon: IconDatabase,
        },
      ],
    },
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
        <NavMain groups={data.navGroups} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
