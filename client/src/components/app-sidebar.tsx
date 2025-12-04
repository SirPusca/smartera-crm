import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Users,
  UserCog,
  Calendar,
  FileText,
  TrendingUp,
  Building2,
  LogOut,
  Settings,
} from "lucide-react";

const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    adminOnly: false,
  },
  {
    title: "Clienti / Aziende",
    url: "/clienti",
    icon: Users,
    adminOnly: false,
  },
  {
    title: "Agenda",
    url: "/agenda",
    icon: Calendar,
    adminOnly: false,
  },
  {
    title: "Preventivi",
    url: "/preventivi",
    icon: FileText,
    adminOnly: false,
  },
  {
    title: "Vendite",
    url: "/vendite",
    icon: TrendingUp,
    adminOnly: false,
  },
  {
    title: "Utenti",
    url: "/utenti",
    icon: UserCog,
    adminOnly: true,
  },
  {
    title: "Impostazioni",
    url: "/impostazioni",
    icon: Settings,
    adminOnly: true,
  },
];

interface AppSidebarProps {
  currentUser?: {
    fullName: string;
    role: string;
    email: string;
  };
  onLogout?: () => void;
}

export function AppSidebar({ currentUser, onLogout }: AppSidebarProps) {
  const [location] = useLocation();
  const isAdmin = currentUser?.role === "admin";

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
            <Building2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold text-sidebar-foreground">
              CRM Immobiliare
            </span>
            <span className="text-xs text-muted-foreground">
              Gestionale Vendite
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Menu Principale
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems
                .filter((item) => !item.adminOnly || isAdmin)
                .map((item) => {
                  const isActive = location === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className="h-10"
                      >
                        <Link href={item.url} data-testid={`nav-${item.url.replace("/", "") || "dashboard"}`}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        {currentUser && (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                {getInitials(currentUser.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col overflow-hidden">
              <span className="truncate text-sm font-medium text-sidebar-foreground">
                {currentUser.fullName}
              </span>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="h-5 text-[10px] font-medium uppercase"
                >
                  {currentUser.role}
                </Badge>
              </div>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover-elevate"
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
