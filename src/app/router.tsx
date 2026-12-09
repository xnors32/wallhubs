import { Link, Route, Routes } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Discover } from "@/pages/Discover";
import { Explore } from "@/pages/Explore";
import { Collections } from "@/pages/Collections";
import { Downloads } from "@/pages/Downloads";
import { Settings } from "@/pages/Settings";
import { Button } from "@/components/ui/button";

function NotFound() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-[80px] font-semibold leading-none tracking-[-0.06em] text-white/[0.08]">
        404
      </p>
      <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em]">
        This wall doesn't exist
      </h1>
      <p className="mt-2 max-w-sm text-[13px] text-mist-500">
        The page you're after may have moved, or the link was mistyped.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="primary">
          <ArrowLeft className="h-4 w-4" />
          Back to Discover
        </Button>
      </Link>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Discover />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/collections" element={<Collections />} />
      <Route path="/downloads" element={<Downloads />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
