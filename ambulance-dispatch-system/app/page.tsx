"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CitizenPortal } from "@/components/citizen-portal";
import { DriverDashboard } from "@/components/driver-dashboard";
import { HospitalDashboard } from "@/components/hospital-dashboard";
import { AdminDashboard } from "@/components/admin-dashboard";
import { ThemeProvider, useThemeContext } from "@/components/theme-context";
import {
  Siren,
  User,
  Ambulance,
  Building2,
  Shield,
  Sun,
  Moon,
  LayoutDashboard,
} from "lucide-react";

function ThemeToggle() {
  const { isDark, toggle } = useThemeContext();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      className="h-8 w-8 text-foreground hover:bg-secondary"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

function AppContent() {
  const [activeTab, setActiveTab] = useState("citizen");

  return (
    <main className="min-h-screen bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emergency">
              <Siren className="h-5 w-5 text-emergency-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground leading-tight text-balance">
                Smart Ambulance Dispatch
              </h1>
              <p className="text-[10px] text-muted-foreground">
                Hyderabad Emergency Response System
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Badge
              variant="outline"
              className="border-success/50 bg-success/10 text-success text-[10px]"
            >
              <Shield className="mr-1 h-2.5 w-2.5" />
              Telangana
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-4xl px-4 py-4">
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex flex-col gap-4"
        >
          <TabsList className="grid w-full grid-cols-4 bg-secondary">
            <TabsTrigger
              value="citizen"
              className="flex items-center gap-1.5 text-xs data-[state=active]:bg-emergency data-[state=active]:text-emergency-foreground"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Citizen</span>
              <span className="sm:hidden">SOS</span>
            </TabsTrigger>
            <TabsTrigger
              value="driver"
              className="flex items-center gap-1.5 text-xs data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
            >
              <Ambulance className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Driver</span>
              <span className="sm:hidden">Drive</span>
            </TabsTrigger>
            <TabsTrigger
              value="hospital"
              className="flex items-center gap-1.5 text-xs data-[state=active]:bg-success data-[state=active]:text-success-foreground"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Hospital</span>
              <span className="sm:hidden">Hosp</span>
            </TabsTrigger>
            <TabsTrigger
              value="admin"
              className="flex items-center gap-1.5 text-xs data-[state=active]:bg-foreground data-[state=active]:text-background"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
              <span className="sm:hidden">Ctrl</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="citizen">
            <CitizenPortal />
          </TabsContent>

          <TabsContent value="driver">
            <DriverDashboard />
          </TabsContent>

          <TabsContent value="hospital">
            <HospitalDashboard />
          </TabsContent>

          <TabsContent value="admin">
            <AdminDashboard />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-4">
        <div className="mx-auto max-w-4xl px-4">
          <p className="text-center text-[10px] text-muted-foreground">
            {"Smart Ambulance Dispatch & Emergency Response System \u2022 Hyderabad, Telangana \u2022 Powered by Govt. of Telangana"}
          </p>
        </div>
      </footer>
    </main>
  );
}

export default function Home() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
