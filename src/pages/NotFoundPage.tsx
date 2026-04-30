import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="relative mb-8">
        <div className="absolute inset-0 animate-pulse bg-primary/20 blur-3xl" />
        <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-muted shadow-2xl">
          <FileQuestion className="h-16 w-16 text-primary" />
        </div>
      </div>
      
      <h1 className="mb-2 text-6xl font-bold tracking-tighter sm:text-7xl">
        404
      </h1>
      <h2 className="mb-6 text-2xl font-semibold tracking-tight text-muted-foreground">
        Page Not Found
      </h2>
      
      <p className="mb-10 max-w-[500px] text-muted-foreground">
        The page you are looking for doesn't exist or has been moved. 
        Please check the URL or return to the dashboard.
      </p>

      <div className="flex flex-col gap-4 sm:flex-row">
        <Button 
          variant="outline" 
          onClick={() => navigate(-1)}
          className="group flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Go Back
        </Button>
        <Button 
          onClick={() => navigate("/dashboard/home")}
          className="group flex items-center gap-2 shadow-lg shadow-primary/20"
        >
          <Home className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>

      <div className="mt-20 text-sm text-muted-foreground/50">
        © {new Date().getFullYear()} GZ Wholesale Club. All rights reserved.
      </div>
    </div>
  );
}
